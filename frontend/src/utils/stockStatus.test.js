
import { describe, it, expect } from "vitest";
import { getStockStatus } from "./stockstatus.js";

describe("Inventory stock status", () => {
  it("should identify zero stock", () => {
    expect(getStockStatus(0).label).toBe("Out of stock");
  });

  it("should identify low stock", () => {
    expect(getStockStatus(5).label).toBe("Low stock");
  });

  it("should identify normal stock", () => {
    expect(getStockStatus(25).label).toBe("In stock");
  });

  it("should respect a custom threshold", () => {
    expect(getStockStatus(15, 20).label).toBe("Low stock");
  });
});

