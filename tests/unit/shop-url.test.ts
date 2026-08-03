import { describe, expect, it } from "vitest";

import { hasActiveFilters, patchShopParams, shopHref } from "@/lib/shop/shop-url";
import { DEFAULT_PER_PAGE } from "@/lib/validation/catalog";

const params = (query: string) => new URLSearchParams(query);
const patched = (query: string, patch: Parameters<typeof patchShopParams>[1]) =>
  patchShopParams(params(query), patch).toString();

describe("patchShopParams", () => {
  it("sets a value", () => {
    expect(patched("", { category: "rekawice" })).toBe("category=rekawice");
  });

  it("removes a param on null or empty string", () => {
    expect(patched("category=rekawice", { category: null })).toBe("");
    expect(patched("q=worek", { q: "" })).toBe("");
  });

  it("keeps parameters it does not own", () => {
    expect(patched("utm_source=fb", { category: "rekawice" })).toContain(
      "utm_source=fb",
    );
  });

  /**
   * Narrowing the results while staying on page 4 would usually land the
   * visitor on an empty page, so any filter change resets paging.
   */
  it("resets the page when a filter changes", () => {
    expect(patched("page=4", { category: "rekawice" })).toBe(
      "category=rekawice",
    );
    expect(patched("page=4&q=stare", { q: "nowe" })).toBe("q=nowe");
  });

  it("keeps the page when paging is what changed", () => {
    expect(patched("category=rekawice", { page: "3" })).toBe(
      "category=rekawice&page=3",
    );
  });

  it("clears the page when paging back to the first one", () => {
    expect(patched("category=rekawice&page=3", { page: null })).toBe(
      "category=rekawice",
    );
  });
});

describe("shopHref", () => {
  it("omits the question mark when there is no query", () => {
    expect(shopHref(params(""))).toBe("/sklep");
  });

  it("appends the query when there is one", () => {
    expect(shopHref(params("category=rekawice"))).toBe(
      "/sklep?category=rekawice",
    );
  });
});

describe("hasActiveFilters", () => {
  const base = { page: 1, perPage: DEFAULT_PER_PAGE };

  it("ignores sorting and paging", () => {
    expect(hasActiveFilters({ ...base, page: 3, sort: "price-asc" })).toBe(false);
  });

  it("detects each filter", () => {
    expect(hasActiveFilters({ ...base, q: "worek" })).toBe(true);
    expect(hasActiveFilters({ ...base, category: "rekawice" })).toBe(true);
    expect(hasActiveFilters({ ...base, minPrice: 1000 })).toBe(true);
    expect(hasActiveFilters({ ...base, inStock: true })).toBe(true);
    expect(hasActiveFilters({ ...base, tags: ["nowosc"] })).toBe(true);
  });

  /** `inStock=false` is a real choice, not an absent filter. */
  it("treats inStock=false as an active filter", () => {
    expect(hasActiveFilters({ ...base, inStock: false })).toBe(true);
  });
});
