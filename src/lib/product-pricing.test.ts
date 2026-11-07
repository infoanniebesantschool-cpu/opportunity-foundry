import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { hasConfirmedPrice } from "./product-pricing";

describe("prices will be supplied later", () => {
  test("unpriced products cannot be sold for Shopify's default zero price", () => {
    assert.equal(hasConfirmedPrice("0.00"), false);
    assert.equal(hasConfirmedPrice(0), false);
    assert.equal(hasConfirmedPrice(""), false);
  });
  test("a supplied positive price can enable purchasing", () => {
    assert.equal(hasConfirmedPrice("250.00"), true);
  });
});