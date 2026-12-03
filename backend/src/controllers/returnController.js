
import mongoose from "mongoose";
import Razorpay from "razorpay";

import Order from "../models/Order.js";
import Product from "../models/Product.js";

// --------------------------------------------------
// RAZORPAY CLIENT
// --------------------------------------------------

function getRazorpayClient() {
  const keyId = process.env.RAZORPAY_KEY_ID;
  const keySecret = process.env.RAZORPAY_KEY_SECRET;

  if (!keyId || !keySecret) {
    const error = new Error(
      "Payment service is not configured."
    );
    error.statusCode = 503;
    throw error;
  }

  return new Razorpay({
    key_id: keyId,
    key_secret: keySecret
  });
}

// --------------------------------------------------
// ERROR RESPONSE
// --------------------------------------------------

function sendError(res, error, message = "Something went wrong.") {
  const statusCode =
    Number.isInteger(error.statusCode) &&
    error.statusCode >= 400 &&
    error.statusCode <= 599
      ? error.statusCode
      : 500;

  if (statusCode >= 500) {
    console.error("Return controller error:", error);
  }

  return res.status(statusCode).json({
    success: false,
    message:
      statusCode >= 500
        ? message
        : error.message || message
  });
}

// --------------------------------------------------
// VALIDATE ORDER ID
// --------------------------------------------------

function isValidOrderId(id) {
  return mongoose.isValidObjectId(id);
}

// --------------------------------------------------
// CUSTOMER: CANCEL ORDER
// --------------------------------------------------

export const cancelOrder = async (req, res) => {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const reason = String(req.body?.reason || "").trim();

    if (!isValidOrderId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    if (reason.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Cancellation reason cannot exceed 500 characters."
      });
    }

    let updatedOrder = null;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: id,
        user: req.user._id
      }).session(session);

      if (!order) {
        const error = new Error("Order not found.");
        error.statusCode = 404;
        throw error;
      }

      if (
        ["shipped", "delivered", "cancelled"].includes(
          order.orderStatus
        )
      ) {
        const error = new Error(
          "This order cannot be cancelled."
        );
        error.statusCode = 400;
        throw error;
      }

      if (
        order.paymentMethod === "razorpay" &&
        order.paymentStatus === "paid"
      ) {
        const error = new Error(
          "A paid online order cannot be cancelled directly. Please request a return."
        );
        error.statusCode = 400;
        throw error;
      }

      if (!order.stockRestored) {
        for (const item of order.items) {
          const result = await Product.updateOne(
            {
              _id: item.product,
              isActive: true
            },
            {
              $inc: {
                stock: item.quantity
              }
            },
            {
              session
            }
          );

          if (result.matchedCount !== 1) {
            const error = new Error(
              "Unable to restore product inventory."
            );
            error.statusCode = 409;
            throw error;
          }
        }

        order.stockRestored = true;
      }

      order.orderStatus = "cancelled";

      order.statusHistory.push({
        status: "cancelled",
        note: reason || "Cancelled by customer."
      });

      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully.",
      data: updatedOrder,
      order: updatedOrder
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to cancel order."
    );
  } finally {
    await session.endSession();
  }
};

// --------------------------------------------------
// CUSTOMER: REQUEST RETURN
// --------------------------------------------------

export const requestReturn = async (req, res) => {
  try {
    const { id } = req.params;
    const reason = String(req.body?.reason || "").trim();

    if (!isValidOrderId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    if (!reason) {
      return res.status(400).json({
        success: false,
        message: "Return reason is required."
      });
    }

    if (reason.length > 500) {
      return res.status(400).json({
        success: false,
        message: "Return reason cannot exceed 500 characters."
      });
    }

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        user: req.user._id,
        orderStatus: "delivered",
        returnStatus: "not_requested"
      },
      {
        $set: {
          returnStatus: "requested",
          returnReason: reason
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!order) {
      const existingOrder = await Order.findOne({
        _id: id,
        user: req.user._id
      });

      if (!existingOrder) {
        return res.status(404).json({
          success: false,
          message: "Order not found."
        });
      }

      if (existingOrder.orderStatus !== "delivered") {
        return res.status(400).json({
          success: false,
          message: "Only delivered orders can be returned."
        });
      }

      return res.status(409).json({
        success: false,
        message: "A return request already exists for this order."
      });
    }

    return res.status(200).json({
      success: true,
      message: "Return request submitted successfully.",
      data: order,
      order
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to submit return request."
    );
  }
};

// --------------------------------------------------
// ADMIN: APPROVE OR REJECT RETURN
// --------------------------------------------------

export const updateReturnRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const action = String(req.body?.action || "")
      .trim()
      .toLowerCase();

    if (!isValidOrderId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be approve or reject."
      });
    }

    const existingOrder = await Order.findById(id).select(
      "returnStatus paymentMethod paymentStatus"
    );

    if (!existingOrder) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    if (existingOrder.returnStatus !== "requested") {
      return res.status(409).json({
        success: false,
        message: "This return request has already been processed or was not requested."
      });
    }

    const newReturnStatus =
      action === "approve" ? "approved" : "rejected";

    const newRefundStatus =
      action === "approve" &&
      existingOrder.paymentMethod === "razorpay" &&
      existingOrder.paymentStatus === "paid"
        ? "pending"
        : "not_applicable";

    const order = await Order.findOneAndUpdate(
      {
        _id: id,
        returnStatus: "requested",
        paymentMethod: existingOrder.paymentMethod,
        paymentStatus: existingOrder.paymentStatus
      },
      {
        $set: {
          returnStatus: newReturnStatus,
          refundStatus: newRefundStatus
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!order) {
      return res.status(409).json({
        success: false,
        message: "The return request was updated by another process. Please refresh and try again."
      });
    }

    return res.status(200).json({
      success: true,
      message:
        action === "approve"
          ? "Return request approved successfully."
          : "Return request rejected successfully.",
      data: order,
      order
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to update return request."
    );
  }
};

// --------------------------------------------------
// ADMIN: VERIFY REFUND
// --------------------------------------------------

export const updateRefundStatus = async (req, res) => {
  try {
    const { id } = req.params;

    const refundStatus = String(
      req.body?.refundStatus || ""
    )
      .trim()
      .toLowerCase();

    const refundId = String(
      req.body?.refundId || ""
    ).trim();

    if (!isValidOrderId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID."
      });
    }

    if (!["processed", "failed"].includes(refundStatus)) {
      return res.status(400).json({
        success: false,
        message: "Refund status must be processed or failed."
      });
    }

    if (!refundId) {
      return res.status(400).json({
        success: false,
        message: "Razorpay refund ID is required."
      });
    }

    if (refundId.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Invalid refund ID."
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found."
      });
    }

    if (
      order.paymentMethod !== "razorpay" ||
      order.paymentStatus !== "paid" ||
      !order.razorpayPaymentId
    ) {
      return res.status(409).json({
        success: false,
        message: "This order is not eligible for a Razorpay refund."
      });
    }

    if (order.returnStatus !== "approved") {
      return res.status(409).json({
        success: false,
        message: "Only approved return requests can be refunded."
      });
    }

    if (
      order.refundStatus === "processed" ||
      order.paymentStatus === "refunded"
    ) {
      return res.status(409).json({
        success: false,
        message: "This order has already been refunded."
      });
    }

    const client = getRazorpayClient();

    // Verify refund directly with Razorpay.
    const providerRefund =
      await client.payments.fetchRefund(
        order.razorpayPaymentId,
        refundId
      );

    if (
      !providerRefund ||
      providerRefund.payment_id !== order.razorpayPaymentId
    ) {
      return res.status(400).json({
        success: false,
        message: "Refund does not match the order payment."
      });
    }

    const expectedAmount = Math.round(
      order.totalAmount * 100
    );

    if (providerRefund.amount !== expectedAmount) {
      return res.status(400).json({
        success: false,
        message: "Refund amount does not match the order amount."
      });
    }

    if (providerRefund.currency !== "INR") {
      return res.status(400).json({
        success: false,
        message: "Refund currency does not match the order currency."
      });
    }

    const providerStatus = String(
      providerRefund.status || ""
    ).toLowerCase();

    if (
      !["processed", "failed", "pending"].includes(
        providerStatus
      )
    ) {
      return res.status(400).json({
        success: false,
        message: "Unrecognized Razorpay refund status."
      });
    }

    if (providerStatus !== refundStatus) {
      return res.status(400).json({
        success: false,
        message: `Razorpay reports refund status as ${providerStatus}.`
      });
    }

    const updatedOrder = await Order.findOneAndUpdate(
      {
        _id: id,
        returnStatus: "approved",
        paymentStatus: "paid",
        refundStatus: {
          $in: ["pending", "failed"]
        }
      },
      {
        $set: {
          refundStatus: providerStatus,
          refundId,
          ...(providerStatus === "processed"
            ? { paymentStatus: "refunded" }
            : {})
        }
      },
      {
        new: true,
        runValidators: true
      }
    );

    if (!updatedOrder) {
      return res.status(409).json({
        success: false,
        message: "Refund status was already updated. Please refresh the order."
      });
    }

    return res.status(200).json({
      success: true,
      message:
        providerStatus === "processed"
          ? "Refund verified and marked as processed."
          : providerStatus === "failed"
            ? "Razorpay confirmed that the refund failed."
            : "Razorpay confirms that the refund is pending.",
      data: updatedOrder,
      order: updatedOrder
    });
  } catch (error) {
    return sendError(
      res,
      error,
      "Unable to verify refund with Razorpay."
    );
  }
};
