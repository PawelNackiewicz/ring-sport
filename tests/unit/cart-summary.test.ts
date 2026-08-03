import { describe, expect, it } from "vitest";

import type { CartLineView } from "@/lib/db/types";
import { EMPTY_CART, summarizeLines } from "@/lib/shop/cart-summary";
import { amountToFreeShipping, SHIPPING } from "@/lib/shop/shipping";

function line(overrides: Partial<CartLineView> = {}): CartLineView {
  const quantity = overrides.quantity ?? 1;
  const unitPrice = overrides.unitPrice ?? 10_000;
  return {
    id: overrides.id ?? "line-1",
    productId: "prd_001",
    quantity,
    name: "Worek",
    unitPrice,
    lineTotal: overrides.lineTotal ?? unitPrice * quantity,
    image: "/products/worki-bokserskie-1.svg",
    sku: "RS-WBX-001",
    href: "/sklep/worek",
    isEstimate: false,
    stock: 50,
    ...overrides,
  };
}

describe("summarizeLines", () => {
  it("sums units and line totals", () => {
    const summary = summarizeLines([
      line({ id: "a", quantity: 2, unitPrice: 34_900 }),
      line({ id: "b", quantity: 1, unitPrice: 22_000 }),
    ]);

    expect(summary.itemsCount).toBe(3);
    expect(summary.subtotal).toBe(91_800);
  });

  it("charges nothing for shipping on an empty cart", () => {
    const summary = summarizeLines([]);

    expect(summary).toEqual({
      itemsCount: 0,
      subtotal: 0,
      shippingCost: 0,
      total: 0,
      hasEstimates: false,
    });
  });

  it("flags a cart that contains a configurator estimate", () => {
    const summary = summarizeLines([
      line({ id: "a" }),
      line({ id: "b", isEstimate: true, stock: null }),
    ]);

    expect(summary.hasEstimates).toBe(true);
  });
});

/**
 * The free-shipping threshold is the one number a customer will notice being
 * off by a grosz, so both sides of the boundary are pinned.
 */
describe("free shipping threshold", () => {
  it("charges shipping one grosz below the threshold", () => {
    const summary = summarizeLines([
      line({ quantity: 1, unitPrice: SHIPPING.freeFrom - 1 }),
    ]);

    expect(summary.shippingCost).toBe(SHIPPING.flatRate);
    expect(summary.total).toBe(SHIPPING.freeFrom - 1 + SHIPPING.flatRate);
  });

  it("is free exactly at the threshold", () => {
    const summary = summarizeLines([
      line({ quantity: 1, unitPrice: SHIPPING.freeFrom }),
    ]);

    expect(summary.shippingCost).toBe(0);
    expect(summary.total).toBe(SHIPPING.freeFrom);
  });

  it("reports how much is still missing, never a negative amount", () => {
    expect(amountToFreeShipping(0)).toBe(SHIPPING.freeFrom);
    expect(amountToFreeShipping(SHIPPING.freeFrom - 1)).toBe(1);
    expect(amountToFreeShipping(SHIPPING.freeFrom)).toBe(0);
    expect(amountToFreeShipping(SHIPPING.freeFrom + 10_000)).toBe(0);
  });
});

describe("EMPTY_CART", () => {
  it("carries a zeroed summary so the UI never renders NaN", () => {
    expect(EMPTY_CART.items).toEqual([]);
    expect(EMPTY_CART.summary.total).toBe(0);
    expect(EMPTY_CART.warnings).toEqual([]);
  });
});
