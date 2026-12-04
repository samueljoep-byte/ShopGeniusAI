
import "dotenv/config";

import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
  beforeEach
} from "vitest";

import request from "supertest";
import mongoose from "mongoose";
import jwt from "jsonwebtoken";

import app from "../src/app.js";
import { connectDB } from "../src/config/database.js";

import User from "../src/models/User.js";
import Product from "../src/models/Product.js";
import Order from "../src/models/Order.js";

let customer;
let admin;
let customerCookie;
let adminCookie;
let product;

function createCookie(user) {
  const token = jwt.sign(
    { sub: user._id.toString() },
    process.env.JWT_SECRET,
    { expiresIn: "1d" }
  );

  return `accessToken=${token}`;
}

async function createOrder(overrides = {}) {
  return Order.create({
    user: customer._id,
    items: [
      {
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: 2
      }
    ],
    shippingAddress: {
      fullName: "Test Customer",
      phone: "9876543210",
      addressLine: "Test Street",
      city: "Hyderabad",
      state: "Telangana",
      postalCode: "500001",
      country: "India"
    },
    subtotal: 2000,
    shippingFee: 0,
    totalAmount: 2000,
    paymentMethod: "cod",
    paymentStatus: "pending",
    orderStatus: "placed",
    ...overrides
  });
}

beforeAll(async () => {
  if (!process.env.TEST_MONGODB_URI) {
    throw new Error("TEST_MONGODB_URI is missing");
  }

  if (!process.env.JWT_SECRET) {
    throw new Error("JWT_SECRET is missing");
  }

  await connectDB(process.env.TEST_MONGODB_URI, {
    dbName: "shopgenius_ai_returns_test"
  });
}, 30000);

beforeEach(async () => {
  await Order.deleteMany({});
  await Product.deleteMany({});
  await User.deleteMany({});

  customer = await User.create({
    name: "Test Customer",
    email: `customer-${Date.now()}@example.com`,
    password: "TestPassword123",
    role: "customer"
  });

  admin = await User.create({
    name: "Test Admin",
    email: `admin-${Date.now()}@example.com`,
    password: "TestPassword123",
    role: "admin"
  });

  customerCookie = createCookie(customer);
  adminCookie = createCookie(admin);

  product = await Product.create({
    name: "Test Smartphone",
    description: "Product created for automated testing",
    price: 1000,
    category: "Electronics",
    brand: "Test Brand",
    stock: 5
  });
}, 30000);

afterAll(async () => {
  if (mongoose.connection.readyState === 1) {
    await Order.deleteMany({});
    await Product.deleteMany({});
    await User.deleteMany({});
  }

  await mongoose.disconnect();
}, 15000);

describe("ShopGenius AI Return and Cancellation API", () => {
  it("should reject unauthenticated cancellation requests", async () => {
    const order = await createOrder();

    const response = await request(app)
      .patch(`/api/v1/returns/cancel/${order._id}`);

    expect(response.status).toBe(401);
    expect(response.body.success).toBe(false);
  });

  it("should prevent customers from accessing admin return endpoints", async () => {
    const order = await createOrder({
      orderStatus: "delivered",
      returnStatus: "requested",
      returnReason: "Test return"
    });

    const response = await request(app)
      .patch(`/api/v1/returns/admin/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ action: "approve" });

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });

  it("should prevent cancellation of shipped orders", async () => {
    const order = await createOrder({
      orderStatus: "shipped"
    });

    const response = await request(app)
      .patch(`/api/v1/returns/cancel/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ reason: "Changed my mind" });

    expect(response.status).toBe(400);

    const unchangedOrder = await Order.findById(order._id);

    expect(unchangedOrder.orderStatus).toBe("shipped");
  });

  it("should restore stock only once during cancellation", async () => {
    const order = await createOrder();

    const firstResponse = await request(app)
      .patch(`/api/v1/returns/cancel/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ reason: "Customer requested cancellation" });

    expect(firstResponse.status).toBe(200);

    let updatedProduct = await Product.findById(product._id);

    expect(updatedProduct.stock).toBe(7);

    const secondResponse = await request(app)
      .patch(`/api/v1/returns/cancel/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ reason: "Duplicate cancellation" });

    expect(secondResponse.status).toBe(400);

    updatedProduct = await Product.findById(product._id);

    expect(updatedProduct.stock).toBe(7);
  });

  it("should reject return requests for undelivered orders", async () => {
    const order = await createOrder({
      orderStatus: "processing"
    });

    const response = await request(app)
      .post(`/api/v1/returns/request/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ reason: "Product issue" });

    expect(response.status).toBe(400);
  });

  it("should accept a return request for a delivered order", async () => {
    const order = await createOrder({
      orderStatus: "delivered"
    });

    const response = await request(app)
      .post(`/api/v1/returns/request/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ reason: "Product arrived damaged" });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.returnStatus).toBe("requested");
  });

  it("should reject duplicate return requests", async () => {
    const order = await createOrder({
      orderStatus: "delivered"
    });

    const firstResponse = await request(app)
      .post(`/api/v1/returns/request/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ reason: "Product issue" });

    expect(firstResponse.status).toBe(200);

    const secondResponse = await request(app)
      .post(`/api/v1/returns/request/${order._id}`)
      .set("Cookie", customerCookie)
      .send({ reason: "Another reason" });

    expect(secondResponse.status).toBe(409);
  });

  it("should allow an admin to approve a return", async () => {
    const order = await createOrder({
      orderStatus: "delivered",
      returnStatus: "requested",
      returnReason: "Damaged product"
    });

    const response = await request(app)
      .patch(`/api/v1/returns/admin/${order._id}`)
      .set("Cookie", adminCookie)
      .send({ action: "approve" });

    expect(response.status).toBe(200);
    expect(response.body.data.returnStatus).toBe("approved");
  });

  it("should reject duplicate admin return decisions", async () => {
    const order = await createOrder({
      orderStatus: "delivered",
      returnStatus: "requested",
      returnReason: "Damaged product"
    });

    const firstResponse = await request(app)
      .patch(`/api/v1/returns/admin/${order._id}`)
      .set("Cookie", adminCookie)
      .send({ action: "approve" });

    expect(firstResponse.status).toBe(200);

    const secondResponse = await request(app)
      .patch(`/api/v1/returns/admin/${order._id}`)
      .set("Cookie", adminCookie)
      .send({ action: "reject" });

    expect(secondResponse.status).toBe(409);
  });

  it("should reject online refunds for COD orders", async () => {
    const order = await createOrder({
      orderStatus: "delivered",
      returnStatus: "approved",
      paymentMethod: "cod",
      paymentStatus: "pending"
    });

    const response = await request(app)
      .patch(`/api/v1/returns/admin/${order._id}/refund`)
      .set("Cookie", adminCookie)
      .send({
        refundStatus: "processed",
        refundId: "test_refund_id"
      });

    expect(response.status).toBe(409);
  });
});
