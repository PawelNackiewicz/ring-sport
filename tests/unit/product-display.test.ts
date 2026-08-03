import { describe, expect, it } from "vitest";

import type { Product } from "@/lib/db/types";
import {
  badgeTag,
  descriptionParagraphs,
  isPurchasable,
  plural,
  priceLabel,
  QUOTE_PRICE_LABEL,
  stockState,
} from "@/lib/shop/product-display";

import { normalizePrice } from "../setup/format";

function product(overrides: Partial<Product> = {}): Product {
  return {
    id: "prd_001",
    slug: "worek",
    name: "Worek",
    shortDescription: "Krótki opis.",
    description: "Akapit pierwszy.\n\nAkapit drugi.",
    categorySlug: "worki-bokserskie",
    price: 34_900,
    pricingMode: "retail",
    currency: "PLN",
    images: ["/products/worki-bokserskie-1.svg"],
    stock: 10,
    sku: "RS-WBX-001",
    attributes: {},
    tags: [],
    createdAt: "2025-03-11T09:00:00.000Z",
    ...overrides,
  };
}

describe("priceLabel", () => {
  it("formats a retail price", () => {
    expect(normalizePrice(priceLabel(product({ price: 34_900 })))).toBe(
      "349,00 zł",
    );
  });

  it("shows the phone label for quote-priced products", () => {
    expect(
      priceLabel(product({ pricingMode: "quote", price: null })),
    ).toBe(QUOTE_PRICE_LABEL);
  });

  it("never shows 0 zł when a retail price is somehow missing", () => {
    expect(priceLabel(product({ price: null }))).toBe(QUOTE_PRICE_LABEL);
  });
});

describe("isPurchasable", () => {
  it("requires a retail product with stock", () => {
    expect(isPurchasable(product({ stock: 1 }))).toBe(true);
    expect(isPurchasable(product({ stock: 0 }))).toBe(false);
    expect(
      isPurchasable(product({ pricingMode: "quote", price: null, stock: 99 })),
    ).toBe(false);
  });
});

describe("stockState", () => {
  it("describes made-to-order products as unavailable to buy", () => {
    const state = stockState(product({ pricingMode: "quote", price: null, stock: 0 }));
    expect(state).toEqual({ label: "Produkcja na wymiar", available: false });
  });

  it("marks an out-of-stock product", () => {
    expect(stockState(product({ stock: 0 })).available).toBe(false);
  });

  it("warns at five units or fewer, and says how many are left", () => {
    expect(stockState(product({ stock: 5 }))).toEqual({
      label: "Ostatnie sztuki (5)",
      available: true,
    });
    expect(stockState(product({ stock: 6 })).label).toBe("Dostępny");
  });
});

describe("badgeTag", () => {
  it("returns the first displayable tag", () => {
    expect(badgeTag(product({ tags: ["nowosc"] }))).toBe("Nowość");
  });

  it("ignores `polecany`, which drives the homepage rather than a badge", () => {
    expect(badgeTag(product({ tags: ["polecany"] }))).toBeNull();
    expect(badgeTag(product({ tags: ["polecany", "nowosc"] }))).toBe("Nowość");
  });

  it("returns null for an unknown tag", () => {
    expect(badgeTag(product({ tags: ["cokolwiek"] }))).toBeNull();
  });
});

describe("descriptionParagraphs", () => {
  it("splits on blank lines and drops empties", () => {
    expect(descriptionParagraphs(product())).toEqual([
      "Akapit pierwszy.",
      "Akapit drugi.",
    ]);
  });
});

/**
 * Polish plurals are a classic off-by-one source: 2–4 take the "few" form, but
 * 12–14 fall back to "many" despite ending in 2–4.
 */
describe("plural", () => {
  const forms = (n: number) => plural(n, "produkt", "produkty", "produktów");

  it("uses the singular only for exactly one", () => {
    expect(forms(1)).toBe("produkt");
  });

  it("uses the few form for 2-4", () => {
    expect(forms(2)).toBe("produkty");
    expect(forms(4)).toBe("produkty");
    expect(forms(22)).toBe("produkty");
    expect(forms(104)).toBe("produkty");
  });

  it("uses the many form for the teens, despite the last digit", () => {
    expect(forms(12)).toBe("produktów");
    expect(forms(13)).toBe("produktów");
    expect(forms(14)).toBe("produktów");
    expect(forms(112)).toBe("produktów");
  });

  it("uses the many form for 0, 5+ and 11", () => {
    expect(forms(0)).toBe("produktów");
    expect(forms(5)).toBe("produktów");
    expect(forms(11)).toBe("produktów");
    expect(forms(46)).toBe("produktów");
  });
});
