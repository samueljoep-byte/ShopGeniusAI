
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Product from "../models/Product.js";
import { sendOrderConfirmationEmail } from "../services/emailService.js";

const INVENTORY_RESERVATION_MINUTES = 15;

// CREATE ORDER FROM CART
export async function createOrder(req, res) {
  const {
    shippingAddress,
    paymentMethod = "cod",
  } = req.body;

  const requiredFields = [
    "fullName",
    "phone",
    "addressLine",
    "city",
    "state",
    "postalCode",
  ];

  if (
    !shippingAddress ||
    requiredFields.some(
      (field) =>
        typeof shippingAddress[field] !== "string" ||
        !shippingAddress[field].trim()
    )
  ) {
    return res.status(400).json({
      success: false,
      message: "Complete shipping address is required.",
    });
  }

  if (!/^[0-9]{10}$/.test(shippingAddress.phone)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid 10-digit phone number.",
    });
  }

  if (!/^[0-9]{6}$/.test(shippingAddress.postalCode)) {
    return res.status(400).json({
      success: false,
      message: "Enter a valid 6-digit postal code.",
    });
  }

  if (!["cod", "razorpay"].includes(paymentMethod)) {
    return res.status(400).json({
      success: false,
      message: "Invalid payment method.",
    });
  }

  const session = await mongoose.startSession();

  try {
    let createdOrder;

    await session.withTransaction(async () => {
      const cart = await Cart.findOne({
        user: req.user._id,
      }).session(session);

      if (!cart || cart.items.length === 0) {
        const error = new Error("Your cart is empty.");
        error.statusCode = 400;
        throw error;
      }

      const orderItems = [];
      let subtotal = 0;

      for (const cartItem of cart.items) {
        const quantity = Number(cartItem.quantity);

        if (!Number.isInteger(quantity) || quantity <= 0) {
          const error = new Error("Invalid product quantity.");
          error.statusCode = 400;
          throw error;
        }

        const product = await Product.findOne({
          _id: cartItem.product,
          isActive: true,
        }).session(session);

        if (!product) {
          const error = new Error(
            "A product in your cart is unavailable."
          );
          error.statusCode = 400;
          throw error;
        }

        const stockUpdate = await Product.updateOne(
          {
            _id: product._id,
            isActive: true,
            stock: { $gte: quantity },
          },
          {
            $inc: { stock: -quantity },
          },
          { session }
        );

        if (stockUpdate.modifiedCount !== 1) {
          const error = new Error(
            `Insufficient stock for ${product.name}. Please try again.`
          );
          error.statusCode = 409;
          throw error;
        }

        subtotal += product.price * quantity;

        orderItems.push({
          product: product._id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity,
        });
      }

      const shippingFee = subtotal >= 1000 ? 0 : 80;
      const totalAmount = subtotal + shippingFee;

      const reservationExpiry =
        paymentMethod === "razorpay"
          ? new Date(
              Date.now() +
              INVENTORY_RESERVATION_MINUTES * 60 * 1000
            )
          : null;

      const [order] = await Order.create(
        [
          {
            user: req.user._id,
            items: orderItems,
            shippingAddress: {
              ...shippingAddress,
              country: shippingAddress.country || "India",
            },
            subtotal,
            shippingFee,
            totalAmount,
            paymentMethod,
            paymentStatus: "pending",
            orderStatus: "placed",

            // Razorpay stock is temporarily reserved.
            // COD stock is immediately deducted.
            inventoryStatus:
              paymentMethod === "razorpay"
                ? "reserved"
                : "deducted",

            inventoryReservedUntil: reservationExpiry,
            stockRestored: false,

            statusHistory: [
              {
                status: "placed",
                updatedAt: new Date(),
                note:
                  paymentMethod === "razorpay"
                    ? "Order placed and inventory reserved for 15 minutes."
                    : "Order placed and inventory deducted.",
              },
            ],
          },
        ],
        { session }
      );

      cart.items = [];
      await cart.save({ session });

      createdOrder = order;
    });

    // Email errors must not affect committed orders.
    try {
      await sendOrderConfirmationEmail({
        ...createdOrder.toObject(),
        userEmail: req.user.email,
      });
    } catch (emailError) {
      console.error(
        "Order confirmation email failed:",
        emailError.message
      );
    }

    return res.status(201).json({
      success: true,
      message:
        paymentMethod === "razorpay"
          ? "Order placed. Complete payment within 15 minutes."
          : "Order placed successfully.",
      data: createdOrder,
    });
  } catch (error) {
    console.error("Create order error:", error);

    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to place order.",
    });
  } finally {
    await session.endSession();
  }
}

// GET MY ORDERS
export async function getMyOrders(req, res) {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      results: orders.length,
      data: orders,
    });
  } catch (error) {
    console.error("Get my orders error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch orders.",
    });
  }
}

// GET SINGLE ORDER
export async function getOrderById(req, res) {
  try {
    const { id } = req.params;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID.",
      });
    }

    const order = await Order.findOne({
      _id: id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    return res.status(200).json({
      success: true,
      data: order,
    });
  } catch (error) {
    console.error("Get order error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to fetch order.",
    });
  }
}
