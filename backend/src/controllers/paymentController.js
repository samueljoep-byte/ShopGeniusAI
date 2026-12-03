
import Razorpay from "razorpay";
import crypto from "crypto";
import mongoose from "mongoose";

import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { sendPaymentSuccessEmail } from "../services/emailService.js";

function getRazorpay() {
  if (
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw new Error("Razorpay credentials are not configured.");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
}

function safeSignatureCompare(receivedSignature, expectedSignature) {
  if (
    typeof receivedSignature !== "string" ||
    !/^[a-f0-9]{64}$/i.test(receivedSignature)
  ) {
    return false;
  }

  const received = Buffer.from(receivedSignature, "hex");
  const expected = Buffer.from(expectedSignature, "hex");

  return (
    received.length === expected.length &&
    crypto.timingSafeEqual(received, expected)
  );
}

function verifyWebhookSignature(req) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  const signature = req.headers["x-razorpay-signature"];

  if (!secret || !req.rawBody || !signature) {
    return false;
  }

  const expected = crypto
    .createHmac("sha256", secret)
    .update(req.rawBody)
    .digest("hex");

  return safeSignatureCompare(signature, expected);
}

// Restore reserved stock exactly once inside a transaction.
async function releaseReservedInventory(order, session) {
  const result = await Order.updateOne(
    {
      _id: order._id,
      inventoryStatus: "reserved",
      paymentStatus: "pending",
      orderStatus: { $ne: "cancelled" },
      stockRestored: false,
    },
    {
      $set: {
        inventoryStatus: "released",
        inventoryReservedUntil: null,
        stockRestored: true,
        paymentStatus: "failed",
        orderStatus: "cancelled",
      },
      $push: {
        statusHistory: {
          status: "cancelled",
          updatedAt: new Date(),
          note: "Payment failed or reservation expired. Reserved inventory released.",
        },
      },
    },
    { session }
  );

  if (result.modifiedCount !== 1) {
    return false;
  }

  for (const item of order.items) {
    await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } },
      { session }
    );
  }

  return true;
}

// Process a captured payment from either checkout verification or webhook.
export async function processCapturedPayment(payment) {
  const session = await mongoose.startSession();

  try {
    let result = { status: "not_found", newlyPaid: false };

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        razorpayOrderId: payment.order_id,
        paymentMethod: "razorpay",
      }).session(session);

      if (!order) {
        result = { status: "not_found", newlyPaid: false };
        return;
      }

      const expectedAmount = Math.round(order.totalAmount * 100);

      if (
        payment.amount !== expectedAmount ||
        payment.currency !== "INR" ||
        payment.status !== "captured"
      ) {
        result = { status: "invalid_payment", newlyPaid: false };
        return;
      }

      if (order.paymentStatus === "paid") {
        result = {
          status: "already_paid",
          newlyPaid: false,
          orderId: order._id,
        };
        return;
      }

      const now = new Date();

      const reservationExpired =
        order.inventoryStatus === "reserved" &&
        order.inventoryReservedUntil &&
        order.inventoryReservedUntil <= now;

      const canConfirm =
        order.paymentStatus === "pending" &&
        order.orderStatus !== "cancelled" &&
        ["reserved", "deducted"].includes(order.inventoryStatus) &&
        !reservationExpired;

      if (canConfirm) {
        const updated = await Order.updateOne(
          {
            _id: order._id,
            paymentStatus: "pending",
            orderStatus: { $ne: "cancelled" },
            inventoryStatus: order.inventoryStatus,
            ...(order.inventoryStatus === "reserved"
              ? { inventoryReservedUntil: { $gt: now } }
              : {}),
          },
          {
            $set: {
              paymentStatus: "paid",
              inventoryStatus: "deducted",
              inventoryReservedUntil: null,
              razorpayPaymentId: payment.id,
              paymentFailureReason: "",
            },
          },
          { session }
        );

        if (updated.modifiedCount === 1) {
          result = {
            status: "paid",
            newlyPaid: true,
            orderId: order._id,
          };
          return;
        }
      }

      // A captured payment after cancellation or expiry must not
      // reactivate the order. Release any remaining reservation.
      if (order.inventoryStatus === "reserved") {
        await releaseReservedInventory(order, session);
      }

      await Order.updateOne(
        { _id: order._id, paymentStatus: { $ne: "paid" } },
        {
          $set: {
            razorpayPaymentId: payment.id,
            paymentFailureReason:
              "Payment was captured after the order reservation expired or the order became unavailable. Manual refund review is required.",
          },
        },
        { session }
      );

      result = {
        status: "late_payment",
        newlyPaid: false,
        orderId: order._id,
      };
    });

    return result;
  } finally {
    await session.endSession();
  }
}

async function sendPaymentEmail(orderId) {
  try {
    const order = await Order.findById(orderId).populate(
      "user",
      "email"
    );

    if (!order) return;

    await sendPaymentSuccessEmail({
      ...order.toObject(),
      userEmail: order.user?.email,
    });
  } catch (error) {
    console.error(
      "Payment confirmation email failed:",
      error.message
    );
  }
}

// CREATE RAZORPAY PAYMENT ORDER
export async function createPaymentOrder(req, res) {
  try {
    const { orderId } = req.body;

    if (!mongoose.isValidObjectId(orderId)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (order.paymentMethod !== "razorpay") {
      return res.status(400).json({
        success: false,
        message: "This order does not support online payment.",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(409).json({
        success: false,
        message: "Order is already paid.",
      });
    }

    if (
      order.orderStatus === "cancelled" ||
      order.inventoryStatus === "released" ||
      (
        order.inventoryStatus === "reserved" &&
        (
          !order.inventoryReservedUntil ||
          order.inventoryReservedUntil <= new Date()
        )
      )
    ) {
      return res.status(409).json({
        success: false,
        message: "This order's inventory reservation has expired. Please place a new order.",
      });
    }

    if (order.paymentStatus !== "pending") {
      return res.status(409).json({
        success: false,
        message: "This order cannot accept payment.",
      });
    }

    if (order.razorpayOrderId) {
      return res.status(200).json({
        success: true,
        data: {
          razorpayOrderId: order.razorpayOrderId,
          amount: Math.round(order.totalAmount * 100),
          currency: "INR",
          keyId: process.env.RAZORPAY_KEY_ID,
        },
      });
    }

    const razorpay = getRazorpay();

    const payment = await razorpay.orders.create({
      amount: Math.round(order.totalAmount * 100),
      currency: "INR",
      receipt: String(order._id),
    });

    const saved = await Order.updateOne(
      {
        _id: order._id,
        paymentStatus: "pending",
        orderStatus: { $ne: "cancelled" },
        inventoryStatus: order.inventoryStatus,
      },
      {
        $set: { razorpayOrderId: payment.id },
      }
    );

    if (saved.modifiedCount !== 1) {
      return res.status(409).json({
        success: false,
        message: "Order status changed. Please check your orders.",
      });
    }

    return res.status(201).json({
      success: true,
      data: {
        razorpayOrderId: payment.id,
        amount: payment.amount,
        currency: payment.currency,
        keyId: process.env.RAZORPAY_KEY_ID,
      },
    });
  } catch (error) {
    console.error("Create payment order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order.",
    });
  }
}

// VERIFY RAZORPAY PAYMENT
export async function verifyPayment(req, res) {
  try {
    const {
      orderId,
      razorpay_payment_id,
      razorpay_order_id,
      razorpay_signature,
    } = req.body;

    if (
      !mongoose.isValidObjectId(orderId) ||
      !razorpay_payment_id ||
      !razorpay_order_id ||
      typeof razorpay_signature !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment details.",
      });
    }

    const order = await Order.findOne({
      _id: orderId,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    if (
      order.paymentMethod !== "razorpay" ||
      order.razorpayOrderId !== razorpay_order_id
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment does not match this order.",
      });
    }

    if (order.paymentStatus === "paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        data: {
          orderId: order._id,
          paymentStatus: "paid",
        },
      });
    }

    const secret = process.env.RAZORPAY_KEY_SECRET;

    if (!secret) {
      throw new Error("Razorpay secret is not configured.");
    }

    const expectedSignature = crypto
      .createHmac("sha256", secret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (!safeSignatureCompare(
      razorpay_signature,
      expectedSignature
    )) {
      return res.status(400).json({
        success: false,
        message: "Payment signature verification failed.",
      });
    }

    const razorpay = getRazorpay();

    const payment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      payment.order_id !== razorpay_order_id ||
      payment.amount !== Math.round(order.totalAmount * 100) ||
      payment.currency !== "INR"
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match the order.",
      });
    }

    if (
      payment.status !== "captured" ||
      payment.captured !== true
    ) {
      return res.status(409).json({
        success: false,
        message: "Payment has not been captured yet.",
      });
    }

    const result = await processCapturedPayment(payment);

    if (result.status === "paid") {
      await sendPaymentEmail(result.orderId);
    }

    if (
      result.status === "paid" ||
      result.status === "already_paid"
    ) {
      return res.status(200).json({
        success: true,
        message: "Payment verified successfully.",
        data: {
          orderId: result.orderId,
          paymentStatus: "paid",
        },
      });
    }

    if (result.status === "late_payment") {
      return res.status(409).json({
        success: false,
        message: "Payment was captured, but the order reservation is no longer valid. The payment requires refund review. Please contact support.",
      });
    }

    return res.status(409).json({
      success: false,
      message: "Unable to confirm payment against this order.",
    });
  } catch (error) {
    console.error("Payment verification error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to verify payment. Please check your order status.",
    });
  }
}

// RAZORPAY WEBHOOK
export async function handleRazorpayWebhook(req, res) {
  try {
    if (!verifyWebhookSignature(req)) {
      return res.status(400).json({
        success: false,
        message: "Invalid webhook signature.",
      });
    }

    const event = req.body?.event;
    const payment = req.body?.payload?.payment?.entity;

    if (
      event === "payment.captured" &&
      payment?.id &&
      payment?.order_id
    ) {
      const result = await processCapturedPayment(payment);

      if (result.status === "paid") {
        await sendPaymentEmail(result.orderId);
      }

      return res.status(200).json({
        success: true,
        message: result.status,
      });
    }

    if (
      event === "payment.failed" &&
      payment?.order_id
    ) {
      const session = await mongoose.startSession();

      try {
        await session.withTransaction(async () => {
          const order = await Order.findOne({
            razorpayOrderId: payment.order_id,
            paymentMethod: "razorpay",
          }).session(session);

          if (
            order &&
            order.paymentStatus === "pending" &&
            order.inventoryStatus === "reserved"
          ) {
            await Order.updateOne(
              {
                _id: order._id,
                paymentStatus: "pending",
                inventoryStatus: "reserved",
                orderStatus: { $ne: "cancelled" },
                stockRestored: false,
              },
              {
                $set: {
                  paymentFailureReason:
                    String(payment.error_description || "Razorpay payment failed").slice(0, 500),
                },
              },
              { session }
            );

            // Failed payment events are recorded. The reservation
            // remains until expiry so transient failures can be retried.
          }
        });
      } finally {
        await session.endSession();
      }

      return res.status(200).json({
        success: true,
        message: "Payment failure event received.",
      });
    }

    // Acknowledge other valid Razorpay events.
    return res.status(200).json({
      success: true,
      message: "Webhook event received.",
    });
  } catch (error) {
    console.error("Razorpay webhook error:", error);

    return res.status(500).json({
      success: false,
      message: "Webhook processing failed.",
    });
  }
}
