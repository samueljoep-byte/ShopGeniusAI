import mongoose from "mongoose";
import Order from "../models/Order.js";
import Product from "../models/Product.js";

/**
 * Release a still-unrestored order's inventory exactly once.
 * Call only inside an active MongoDB transaction.
 */
export async function releaseOrderInventory(order, session, note) {
  const transition = await Order.updateOne(
    {
      _id: order._id,
      stockRestored: false,
      inventoryStatus: { $in: ["reserved", "deducted"] },
      paymentStatus: { $ne: "paid" },
      orderStatus: { $ne: "cancelled" },
    },
    {
      $set: {
        inventoryStatus: "released",
        inventoryReservedUntil: null,
        stockRestored: true,
        orderStatus: "cancelled",
        ...(order.paymentStatus === "pending" ? { paymentStatus: "failed" } : {}),
      },
      $push: {
        statusHistory: {
          status: "cancelled",
          updatedAt: new Date(),
          note: String(note || "Inventory released.").slice(0, 500),
        },
      },
    },
    { session }
  );

  if (transition.modifiedCount !== 1) return false;

  for (const item of order.items) {
    const restored = await Product.updateOne(
      { _id: item.product },
      { $inc: { stock: item.quantity } },
      { session }
    );

    if (restored.matchedCount !== 1) {
      const error = new Error(`Unable to restore inventory for ${item.name || item.product}.`);
      error.statusCode = 409;
      throw error;
    }
  }

  return true;
}

/**
 * Sweep expired online-payment reservations. Conditional updates inside
 * transactions make this safe if multiple app instances run the worker.
 */
export async function releaseExpiredReservations(batchSize = 50) {
  const now = new Date();
  const expired = await Order.find({
    paymentMethod: "razorpay",
    paymentStatus: "pending",
    orderStatus: { $ne: "cancelled" },
    inventoryStatus: "reserved",
    inventoryReservedUntil: { $lte: now },
    stockRestored: false,
  })
    .select("_id")
    .sort({ inventoryReservedUntil: 1 })
    .limit(batchSize)
    .lean();

  let released = 0;

  for (const candidate of expired) {
    const session = await mongoose.startSession();
    try {
      await session.withTransaction(async () => {
        const order = await Order.findById(candidate._id).session(session);
        if (!order) return;

        const didRelease = await releaseOrderInventory(
          order,
          session,
          "Online payment reservation expired after 15 minutes. Inventory released automatically."
        );
        if (didRelease) released += 1;
      });
    } finally {
      await session.endSession();
    }
  }

  return released;
}
