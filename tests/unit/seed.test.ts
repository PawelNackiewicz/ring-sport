import { describe, expect, it } from "vitest";

import categoriesSeed from "@/lib/db/seed/categories.json";
import productsSeed from "@/lib/db/seed/products.json";
import {
  categoriesSeedSchema,
  productsSeedSchema,
} from "@/lib/db/seed/schema";

const products = productsSeedSchema.parse(productsSeed);
const categories = categoriesSeedSchema.parse(categoriesSeed);

describe("seed shape", () => {
  it("parses against its schema", () => {
    expect(products.length).toBeGreaterThanOrEqual(40);
    expect(categories.length).toBeGreaterThanOrEqual(8);
  });

  it("has unique ids and slugs", () => {
    expect(new Set(products.map((p) => p.id)).size).toBe(products.length);
    expect(new Set(products.map((p) => p.slug)).size).toBe(products.length);
    expect(new Set(categories.map((c) => c.slug)).size).toBe(categories.length);
  });

  it("points every product at a known category", () => {
    const known = new Set(categories.map((c) => c.slug));
    const orphans = products
      .filter((p) => !known.has(p.categorySlug))
      .map((p) => p.slug);

    expect(orphans).toEqual([]);
  });

  it("references only local images", () => {
    const remote = products
      .flatMap((p) => p.images)
      .filter((src) => !src.startsWith("/products/"));

    expect(remote).toEqual([]);
  });

  it("gives every product at least one image", () => {
    expect(products.filter((p) => p.images.length === 0)).toEqual([]);
  });
});

describe("pricing invariants", () => {
  it("prices every retail product and none of the quote ones", () => {
    for (const product of products) {
      if (product.pricingMode === "quote") {
        expect(product.price, product.slug).toBeNull();
      } else {
        expect(product.price, product.slug).toBeTypeOf("number");
        expect(product.price, product.slug).toBeGreaterThan(0);
      }
    }
  });

  it("keeps quote-priced products out of stock — they are made to order", () => {
    for (const product of products.filter((p) => p.pricingMode === "quote")) {
      expect(product.stock, product.slug).toBe(0);
    }
  });

  it("has quote-priced rings and cages", () => {
    const quoted = products.filter((p) => p.pricingMode === "quote");
    expect(quoted.length).toBeGreaterThan(0);
    expect(
      quoted.every((p) =>
        ["ringi-bokserskie", "klatki-mma"].includes(p.categorySlug),
      ),
    ).toBe(true);
  });
});

/**
 * These five come from ring-sport.pl with their real names and prices. Everything
 * else in the seed is clearly-labelled demo data, but these must not drift.
 */
describe("real catalogue entries", () => {
  const REAL: { name: string; grosze: number }[] = [
    { name: "Worek bokserski Super 160 x 40 cm 50 kg", grosze: 34_900 },
    { name: "Worek bokserski Kolos 180 x 45 cm 60 kg czerwony", grosze: 37_000 },
    { name: "Worek bokserski Super 140 x 40 cm 40 kg", grosze: 33_000 },
    {
      name: "Materac gimnastyczny 200 x 120 x 5 cm PVC T120 szary",
      grosze: 49_400,
    },
    { name: "Mata ProMat do sportów walki RING-SPORT 4 cm", grosze: 22_000 },
  ];

  it.each(REAL)("$name costs $grosze gr", ({ name, grosze }) => {
    const product = products.find((p) => p.name === name);

    expect(product, `brak produktu: ${name}`).toBeDefined();
    expect(product?.price).toBe(grosze);
    expect(product?.pricingMode).toBe("retail");
  });
});

/**
 * Per-product ratings would be invented data, so the seed deliberately carries
 * none. The field stays optional in the model for when real ones exist.
 */
describe("content restraint", () => {
  it("seeds no product ratings", () => {
    expect(products.filter((p) => p.rating !== undefined)).toEqual([]);
  });
});
