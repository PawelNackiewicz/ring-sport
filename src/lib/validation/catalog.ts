/* -------------------------------------------------------------------------- */
/*  Catalog — query schema                                                    */
/*                                                                            */
/*  Shared by `GET /api/products` and the `/sklep` page, so a filter URL means */
/*  exactly the same thing on both sides.                                     */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

import { grosze, positiveInt } from "./common";

export type ProductSort = "price-asc" | "price-desc" | "newest" | "name-asc";

export const PRODUCT_SORTS = [
  "price-asc",
  "price-desc",
  "newest",
  "name-asc",
] as const satisfies readonly ProductSort[];

export const DEFAULT_PER_PAGE = 12;
export const MAX_PER_PAGE = 48;

export const productQuerySchema = z.object({
  /** Free-text search over name, short description and SKU. */
  q: z.string().trim().max(120).optional(),
  category: z.string().trim().max(80).optional(),
  /** Inclusive price bounds in grosze. */
  minPrice: grosze.optional(),
  maxPrice: grosze.optional(),
  /** Comma-separated in the URL, e.g. `tags=bestseller,produkcja-wlasna`. */
  tags: z
    .string()
    .transform((value) =>
      value
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean),
    )
    .pipe(z.array(z.string().max(40)).max(10))
    .optional(),
  inStock: z
    .enum(["true", "false"], {
      error: "Parametr inStock przyjmuje wartości true lub false.",
    })
    .transform((value) => value === "true")
    .optional(),
  sort: z
    .enum(PRODUCT_SORTS, {
      error: `Parametr sort przyjmuje wartości: ${PRODUCT_SORTS.join(", ")}.`,
    })
    .optional(),
  page: positiveInt(1),
  perPage: positiveInt(DEFAULT_PER_PAGE, MAX_PER_PAGE),
});

export type ProductQuery = z.infer<typeof productQuerySchema>;

/**
 * Build the schema input from a `URLSearchParams`, dropping empty values so an
 * `?category=` left over from a cleared filter does not match nothing.
 */
export function productQueryInput(
  searchParams: URLSearchParams,
): Record<string, string> {
  const input: Record<string, string> = {};
  for (const key of [
    "q",
    "category",
    "minPrice",
    "maxPrice",
    "tags",
    "inStock",
    "sort",
    "page",
    "perPage",
  ]) {
    const value = searchParams.get(key);
    if (value !== null && value !== "") input[key] = value;
  }
  return input;
}

/** Lenient parse for page rendering: a hand-edited URL falls back to defaults. */
export function parseProductQueryLoose(
  searchParams: URLSearchParams,
): ProductQuery {
  const result = productQuerySchema.safeParse(productQueryInput(searchParams));
  return result.success
    ? result.data
    : { page: 1, perPage: DEFAULT_PER_PAGE };
}
