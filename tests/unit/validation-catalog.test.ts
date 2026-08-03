import { describe, expect, it } from "vitest";

import {
  DEFAULT_PER_PAGE,
  MAX_PER_PAGE,
  parseProductQueryLoose,
  productQueryInput,
  productQuerySchema,
} from "@/lib/validation/catalog";

const parse = (query: string) =>
  productQuerySchema.safeParse(productQueryInput(new URLSearchParams(query)));

describe("productQueryInput", () => {
  it("drops empty values so a cleared filter does not match nothing", () => {
    expect(productQueryInput(new URLSearchParams("category=&q=worek"))).toEqual({
      q: "worek",
    });
  });

  it("ignores parameters the listing does not own", () => {
    expect(productQueryInput(new URLSearchParams("utm_source=fb"))).toEqual({});
  });
});

describe("productQuerySchema", () => {
  it("applies defaults for paging", () => {
    const result = parse("");
    expect(result.data).toMatchObject({ page: 1, perPage: DEFAULT_PER_PAGE });
  });

  it("clamps perPage to the maximum instead of erroring", () => {
    expect(parse("perPage=500").data?.perPage).toBe(MAX_PER_PAGE);
  });

  it("falls back to defaults for nonsense paging rather than 400ing", () => {
    expect(parse("page=0").data?.page).toBe(1);
    expect(parse("page=-3").data?.page).toBe(1);
    expect(parse("page=abc").data?.page).toBe(1);
  });

  it("rejects an unknown sort — a typo should not silently return everything", () => {
    const result = parse("sort=cena");
    expect(result.success).toBe(false);
  });

  it("accepts every documented sort", () => {
    for (const sort of ["price-asc", "price-desc", "newest", "name-asc"]) {
      expect(parse(`sort=${sort}`).success).toBe(true);
    }
  });

  it("splits comma-separated tags and trims them", () => {
    expect(parse("tags=nowosc,%20produkcja-wlasna").data?.tags).toEqual([
      "nowosc",
      "produkcja-wlasna",
    ]);
  });

  it("turns inStock into a boolean and rejects anything else", () => {
    expect(parse("inStock=true").data?.inStock).toBe(true);
    expect(parse("inStock=false").data?.inStock).toBe(false);
    expect(parse("inStock=1").success).toBe(false);
  });

  it("reads prices as grosze", () => {
    const result = parse("minPrice=20000&maxPrice=40000");
    expect(result.data).toMatchObject({ minPrice: 20_000, maxPrice: 40_000 });
  });

  it("rejects a negative price bound", () => {
    expect(parse("minPrice=-100").success).toBe(false);
  });
});

describe("parseProductQueryLoose", () => {
  /**
   * The page must survive a hand-edited URL: rendering an error screen because
   * somebody mistyped a sort value would be a worse experience than ignoring it.
   */
  it("falls back to defaults when the query is invalid", () => {
    expect(parseProductQueryLoose(new URLSearchParams("sort=bzdura"))).toEqual({
      page: 1,
      perPage: DEFAULT_PER_PAGE,
    });
  });

  it("passes a valid query through untouched", () => {
    const query = parseProductQueryLoose(
      new URLSearchParams("category=rekawice&sort=price-asc&page=2"),
    );

    expect(query).toMatchObject({
      category: "rekawice",
      sort: "price-asc",
      page: 2,
    });
  });
});
