import { describe, expect, test } from "bun:test";
import { hasConfirmedPrice } from "./product-pricing";

describe("prices will be supplied later", () => {
  test("unpriced products cannot be sold for Shopify's default zero price", () => {
    expect(hasConfirmedPrice("0.00")).toBe(false);
    expect(hasConfirmedPrice(0)).toBe(false);
    expect(hasConfirmedPrice("")).toBe(false);
  });
  test("a supplied positive price can enable purchasing", () => {
    expect(hasConfirmedPrice("250.00")).toBe(true);
  });
});