
import "dotenv/config";

import {
  describe,
  it,
  expect,
  beforeAll,
  afterAll,
} from "vitest";

import request from "supertest";
import mongoose from "mongoose";

import app from "../src/app.js";
import { connectDB } from "../src/config/database.js";

beforeAll(async () => {
  if (!process.env.TEST_MONGODB_URI) {
    throw new Error(
      "TEST_MONGODB_URI is missing. Configure it in backend/.env."
    );
  }

  await connectDB(process.env.TEST_MONGODB_URI, {
    dbName: "shopgenius_ai_test",
  });
}, 30000);

afterAll(async () => {
  await mongoose.disconnect();
}, 10000);

describe("ShopGenius AI Product API", () => {
  it("should return products successfully", async () => {
    const response = await request(app)
      .get("/api/v1/products");

    console.log("PRODUCT API STATUS:", response.status);
    console.log("PRODUCT API RESPONSE:", response.body);

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body).toHaveProperty("data");
  });
});
