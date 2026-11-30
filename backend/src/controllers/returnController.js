
import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

// CUSTOMER: CANCEL ORDER
export async function cancelOrder(req, res) {
  const session = await mongoose.startSession();

  try {
    const { id } = req.params;
    const { reason = "Customer requested cancellation" } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    let updatedOrder;

    await session.withTransaction(async () => {
      const order = await Order.findOne({
        _id: id,
        user: req.user._id
      }).session(session);

      if (!order) {
        const error = new Error("Order not found");
        error.statusCode = 404;
        throw error;
      }

      if (["shipped", "delivered", "cancelled"].includes(order.orderStatus)) {
        const error = new Error(
          "This order cannot be cancelled"
        );
        error.statusCode = 400;
        throw error;
      }

      if (
        order.paymentMethod === "razorpay" &&
        order.paymentStatus === "paid"
      ) {
        const error = new Error(
          "Paid online orders require refund processing before cancellation."
        );
        error.statusCode = 400;
        throw error;
      }

      if (!order.stockRestored) {
        for (const item of order.items) {
          const result = await Product.updateOne(
            { _id: item.product },
            { $inc: { stock: item.quantity } },
            { session }
          );

          if (result.matchedCount !== 1) {
            const error = new Error(
              `Product ${item.name} could not be found for stock restoration`
            );
            error.statusCode = 409;
            throw error;
          }
        }

        order.stockRestored = true;
      }

      order.orderStatus = "cancelled";
      order.paymentStatus =
        order.paymentStatus === "paid" ? "refunded" : order.paymentStatus;

      order.statusHistory.push({
        status: "cancelled",
        updatedAt: new Date(),
        note: String(reason).slice(0, 300)
      });

      await order.save({ session });

      updatedOrder = order;
    });

    return res.status(200).json({
      success: true,
      message: "Order cancelled successfully",
      data: updatedOrder
    });
  } catch (error) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Unable to cancel order"
    });
  } finally {
    await session.endSession();
  }
}

// CUSTOMER: REQUEST RETURN
export async function requestReturn(req, res) {
  try {
    const { id } = req.params;
    const { reason } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    if (!reason || !reason.trim()) {
      return res.status(400).json({
        success: false,
        message: "Return reason is required"
      });
    }

    const order = await Order.findOne({
      _id: id,
      user: req.user._id
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.orderStatus !== "delivered") {
      return res.status(400).json({
        success: false,
        message: "Only delivered orders can be returned"
      });
    }

    if (order.returnStatus !== "not_requested") {
      return res.status(400).json({
        success: false,
        message: "A return request already exists"
      });
    }

    order.returnStatus = "requested";
    order.returnReason = reason.trim().slice(0, 500);

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Return request submitted",
      data: order
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to request return"
    });
  }
}

// ADMIN: APPROVE OR REJECT RETURN
export async function updateReturnRequest(req, res) {
  try {
    const { id } = req.params;
    const { action } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    if (!["approve", "reject"].includes(action)) {
      return res.status(400).json({
        success: false,
        message: "Action must be approve or reject"
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (order.returnStatus !== "requested") {
      return res.status(400).json({
        success: false,
        message: "No pending return request exists"
      });
    }

    order.returnStatus =
      action === "approve" ? "approved" : "rejected";

    if (action === "approve") {
      order.refundStatus =
        order.paymentStatus === "paid" ? "pending" : "not_applicable";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: `Return request ${action}d`,
      data: order
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update return request"
    });
  }
}

// ADMIN: UPDATE REFUND STATUS
export async function updateRefundStatus(req, res) {
  try {
    const { id } = req.params;
    const { refundStatus, refundId } = req.body;

    if (!mongoose.isValidObjectId(id)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order ID"
      });
    }

    if (!["processed", "failed"].includes(refundStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid refund status"
      });
    }

    const order = await Order.findById(id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found"
      });
    }

    if (
      order.returnStatus !== "approved" ||
      order.paymentMethod !== "razorpay" ||
      order.paymentStatus !== "paid"
    ) {
      return res.status(400).json({
        success: false,
        message: "This order is not eligible for an online refund"
      });
    }

    order.refundStatus = refundStatus;

    if (refundId) {
      order.refundId = String(refundId);
    }

    if (refundStatus === "processed") {
      order.paymentStatus = "refunded";
    }

    await order.save();

    return res.status(200).json({
      success: true,
      message: "Refund status updated",
      data: order
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || "Unable to update refund status"
    });
  }
}
