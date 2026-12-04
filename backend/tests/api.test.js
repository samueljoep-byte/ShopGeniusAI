import { describe, it, expect } from "vitest";
import request from "supertest";
import app from "../src/app.js";

describe("ShopGenius AI API", () => {
  it("should return a successful liveness health check", async () => {
    const response = await request(app)
      .get("/api/v1/health");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
  });

  it("should expose database readiness status", async () => {
    const response = await request(app)
      .get("/api/v1/ready");

    expect([200, 503]).toContain(response.status);
    expect(response.body).toHaveProperty("success");
    expect(response.body.data).toHaveProperty("database");
  });

  it("should protect the inventory API from unauthenticated users", async () => {
    const response = await request(app)
      .get("/api/v1/inventory");

    expect(response.status).toBe(401);
  });

  it("should allow logout to clear a missing or expired session", async () => {
    const response = await request(app)
      .post("/api/v1/auth/logout");

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.headers["set-cookie"]).toBeDefined();
  });

  it("should reject state-changing requests from untrusted browser origins", async () => {
    const response = await request(app)
      .post("/api/v1/auth/logout")
      .set("Origin", "https://malicious-example.invalid");

    expect(response.status).toBe(403);
    expect(response.body.success).toBe(false);
  });
});
