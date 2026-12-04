import "dotenv/config";

import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";
import mongoose from "mongoose";

import { connectDB } from "../src/config/database.js";
import Order from "../src/models/Order.js";
import Product from "../src/models/Product.js";
import { releaseExpiredReservations } from "../src/services/inventoryReservationService.js";

let product;

async function createReservedOrder(overrides = {}) {
  return Order.create({
    user: new mongoose.Types.ObjectId(),
    items: [
      {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: 2,
      },
    ],
    shippingAddress: {
      fullName: "Inventory Test",
      phone: "9876543210",
      addressLine: "Test Street",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500001",
      country: "India",
    },
    subtotal: 2000,
    shippingFee: 0,
    totalAmount: 2000,
    paymentMethod: "razorpay",
    paymentStatus: "pending",
    orderStatus: "placed",
    inventoryStatus: "reserved",
    inventoryReservedUntil: new Date(Date.now() - 60_000),
    stockRestored: false,
    ...overrides,
  });
}

beforeAll(async () => {
  if (!process.env.TEST_MONGODB_URI) {
    throw new Error("TEST_MONGODB_URI is required for inventory tests.");
  }

  await connectDB(process.env.TEST_MONGODB_URI, {
    dbName: "shopgenius_ai_inventory_test",
  });
}, 30_000);

beforeEach(async () => {
  await Order.deleteMany({});
  await Product.deleteMany({});

  product = await Product.create({
    name: "Inventory Test Phone",
    description: "Temporary product used only by automated tests.",
    price: 1000,
    category: "Electronics",
    brand: "Test",
    stock: 3,
  });
}, 30_000);

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await Order.deleteMany({});
    await Product.deleteMany({});
  }
  await mongoose.disconnect();
}, 15_000);

describe("Inventory reservation expiry worker", () => {
  it("releases an expired reservation and restores stock exactly once", async () => {
    const order = await createReservedOrder();

    const firstSweep = await releaseExpiredReservations();
    const secondSweep = await releaseExpiredReservations();

    const updatedOrder = await Order.findById(order._id);
    const updatedProduct = await Product.findById(product._id);

    expect(firstSweep).toBe(1);
    expect(secondSweep).toBe(0);
    expect(updatedOrder.inventoryStatus).toBe("released");
    expect(updatedOrder.inventoryReservedUntil).toBeNull();
    expect(updatedOrder.stockRestored).toBe(true);
    expect(updatedOrder.paymentStatus).toBe("failed");
    expect(updatedOrder.orderStatus).toBe("cancelled");
    expect(updatedProduct.stock).toBe(5);
  });

  it("does not release a reservation that has not expired", async () => {
    const order = await createReservedOrder({
      inventoryReservedUntil: new Date(Date.now() + 15 * 60_000),
    });

    const released = await releaseExpiredReservations();
    const unchangedOrder = await Order.findById(order._id);
    const unchangedProduct = await Product.findById(product._id);

    expect(released).toBe(0);
    expect(unchangedOrder.inventoryStatus).toBe("reserved");
    expect(unchangedOrder.stockRestored).toBe(false);
    expect(unchangedProduct.stock).toBe(3);
  });

  it("does not release a reservation after payment is marked paid", async () => {
    const order = await createReservedOrder({
      paymentStatus: "paid",
    });

    const released = await releaseExpiredReservations();
    const unchangedOrder = await Order.findById(order._id);
    const unchangedProduct = await Product.findById(product._id);

    expect(released).toBe(0);
    expect(unchangedOrder.paymentStatus).toBe("paid");
    expect(unchangedOrder.inventoryStatus).toBe("reserved");
    expect(unchangedProduct.stock).toBe(3);
  });

  it("restores stock only once when two expiry sweeps run concurrently", async () => {
    const order = await createReservedOrder();

    const results = await Promise.all([
      releaseExpiredReservations(),
      releaseExpiredReservations(),
    ]);

    const updatedOrder = await Order.findById(order._id);
    const updatedProduct = await Product.findById(product._id);

    expect(results.reduce((total, count) => total + count, 0)).toBe(1);
    expect(updatedOrder.stockRestored).toBe(true);
    expect(updatedOrder.inventoryStatus).toBe("released");
    expect(updatedProduct.stock).toBe(5);
  });
});
