
import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("ShopGenius AI API", () => {
  it("should return a successful health check", async () => {
    const response = await request(app)
      .get("/api/v1/health");

    expect(response.status).toBe(200);
  });

  it("should protect the inventory API from unauthenticated users", async () => {
    const response = await request(app)
      .get("/api/v1/inventory");

    expect(response.status).toBe(401);
  });
});
