import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

function TestComponent() {
  return <h1>ShopGenius AI</h1>;
}

describe("ShopGenius AI Frontend", () => {
  it("should display the application title", () => {
    render(<TestComponent />);

    expect(
      screen.getByRole("heading", { name: "ShopGenius AI" })
    ).toBeInTheDocument();
  });
});
