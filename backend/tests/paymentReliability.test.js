import "dotenv/config";

import crypto from "crypto";
import mongoose from "mongoose";
import {
  afterAll,
  beforeAll,
  beforeEach,
  describe,
  expect,
  it,
} from "vitest";

import { connectDB } from "../src/config/database.js";
import Order from "../src/models/Order.js";
import Product from "../src/models/Product.js";
import {
  handleRazorpayWebhook,
  processCapturedPayment,
} from "../src/controllers/paymentController.js";

process.env.RAZORPAY_WEBHOOK_SECRET ||= "shopgenius-test-webhook-secret";

let product;

async function createRazorpayOrder(overrides = {}) {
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
      fullName: "Payment Test",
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
    inventoryReservedUntil: new Date(Date.now() + 15 * 60_000),
    stockRestored: false,
    razorpayOrderId: "order_test_shopgenius",
    ...overrides,
  });
}

function capturedPayment(order, overrides = {}) {
  return {
    id: "pay_test_shopgenius",
    order_id: order.razorpayOrderId,
    amount: 200000,
    currency: "INR",
    status: "captured",
    ...overrides,
  };
}

async function callSignedWebhook(payload) {
  const rawBody = Buffer.from(JSON.stringify(payload));
  const signature = crypto
    .createHmac("sha256", process.env.RAZORPAY_WEBHOOK_SECRET)
    .update(rawBody)
    .digest("hex");

  const response = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(body) {
      this.body = body;
      return this;
    },
  };

  await handleRazorpayWebhook(
    {
      rawBody,
      headers: { "x-razorpay-signature": signature },
      body: payload,
    },
    response
  );

  return response;
}

beforeAll(async () => {
  if (!process.env.TEST_MONGODB_URI) {
    throw new Error("TEST_MONGODB_URI is required for payment tests.");
  }

  await connectDB(process.env.TEST_MONGODB_URI, {
    dbName: "shopgenius_ai_payments_test",
  });
}, 30_000);

beforeEach(async () => {
  await Order.deleteMany({});
  await Product.deleteMany({});

  product = await Product.create({
    name: "Payment Test Phone",
    description: "Temporary product used only by automated payment tests.",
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

describe("Razorpay payment reliability", () => {
  it("confirms a captured payment once and treats duplicate notifications as already paid", async () => {
    const order = await createRazorpayOrder();
    const payment = capturedPayment(order);

    const first = await processCapturedPayment(payment);
    const duplicate = await processCapturedPayment(payment);

    const updatedOrder = await Order.findById(order._id);
    const updatedProduct = await Product.findById(product._id);

    expect(first).toMatchObject({ status: "paid", newlyPaid: true });
    expect(duplicate).toMatchObject({ status: "already_paid", newlyPaid: false });
    expect(updatedOrder.paymentStatus).toBe("paid");
    expect(updatedOrder.inventoryStatus).toBe("deducted");
    expect(updatedOrder.razorpayPaymentId).toBe(payment.id);
    expect(updatedProduct.stock).toBe(3);
  });

  it("allows only one successful transition when captured notifications arrive concurrently", async () => {
    const order = await createRazorpayOrder();
    const payment = capturedPayment(order);

    const results = await Promise.all([
      processCapturedPayment(payment),
      processCapturedPayment(payment),
    ]);

    const updatedOrder = await Order.findById(order._id);
    const updatedProduct = await Product.findById(product._id);

    expect(results.filter((result) => result.newlyPaid)).toHaveLength(1);
    expect(results.every((result) => ["paid", "already_paid"].includes(result.status))).toBe(true);
    expect(updatedOrder.paymentStatus).toBe("paid");
    expect(updatedProduct.stock).toBe(3);
  });

  it("does not reactivate an order when payment arrives after reservation expiry", async () => {
    const order = await createRazorpayOrder({
      inventoryReservedUntil: new Date(Date.now() - 60_000),
    });

    const result = await processCapturedPayment(capturedPayment(order));
    const updatedOrder = await Order.findById(order._id);
    const updatedProduct = await Product.findById(product._id);

    expect(result.status).toBe("late_payment");
    expect(updatedOrder.paymentStatus).toBe("failed");
    expect(updatedOrder.orderStatus).toBe("cancelled");
    expect(updatedOrder.inventoryStatus).toBe("released");
    expect(updatedOrder.stockRestored).toBe(true);
    expect(updatedOrder.paymentFailureReason).toMatch(/manual refund review/i);
    expect(updatedProduct.stock).toBe(5);
  });

  it("records duplicate payment-failed webhooks without releasing the reservation", async () => {
    const order = await createRazorpayOrder();
    const payload = {
      event: "payment.failed",
      payload: {
        payment: {
          entity: {
            id: "pay_failed_shopgenius",
            order_id: order.razorpayOrderId,
            error_description: "Test bank decline",
          },
        },
      },
    };

    const first = await callSignedWebhook(payload);
    const duplicate = await callSignedWebhook(payload);

    const updatedOrder = await Order.findById(order._id);
    const updatedProduct = await Product.findById(product._id);

    expect(first.statusCode).toBe(200);
    expect(duplicate.statusCode).toBe(200);
    expect(updatedOrder.paymentStatus).toBe("pending");
    expect(updatedOrder.inventoryStatus).toBe("reserved");
    expect(updatedOrder.paymentFailureReason).toBe("Test bank decline");
    expect(updatedProduct.stock).toBe(3);
  });

  it("rejects a webhook with an invalid signature", async () => {
    const payload = { event: "payment.failed", payload: { payment: { entity: {} } } };
    const response = {
      statusCode: 200,
      body: null,
      status(code) {
        this.statusCode = code;
        return this;
      },
      json(body) {
        this.body = body;
        return this;
      },
    };

    await handleRazorpayWebhook(
      {
        rawBody: Buffer.from(JSON.stringify(payload)),
        headers: { "x-razorpay-signature": "0".repeat(64) },
        body: payload,
      },
      response
    );

    expect(response.statusCode).toBe(400);
    expect(response.body.success).toBe(false);
  });
});
