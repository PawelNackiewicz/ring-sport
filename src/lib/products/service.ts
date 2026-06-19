import { categoryDefinitions, products } from "./data";
import {
  INTENTS,
  SORT_OPTIONS,
  type Category,
  type Intent,
  type ListResponse,
  type Product,
  type SortOption,
} from "./types";

/* -------------------------------------------------------------------------- */
/*  Defaults & limits                                                         */
/* -------------------------------------------------------------------------- */

const DEFAULT_PAGE = 1;
const DEFAULT_LIMIT = 12;
const MAX_LIMIT = 100;

/* -------------------------------------------------------------------------- */
/*  Query parsing & validation                                                */
/* -------------------------------------------------------------------------- */

export type ProductQuery = {
  category?: string;
  intent?: Intent;
  featured?: boolean;
  sort?: SortOption;
  page: number;
  limit: number;
};

/** Discriminated result so callers can branch into a 400 without throwing. */
export type ParseResult<T> =
  | { ok: true; value: T }
  | { ok: false; error: string };

function isIntent(value: string): value is Intent {
  return (INTENTS as readonly string[]).includes(value);
}

function isSortOption(value: string): value is SortOption {
  return (SORT_OPTIONS as readonly string[]).includes(value);
}

/** Coerce a query param into a positive integer, falling back when invalid. */
function parsePositiveInt(value: string | null, fallback: number): number {
  if (value === null) return fallback;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return fallback;
  return parsed;
}

/**
 * Parse and validate the query string for the product list endpoints.
 * Invalid `intent` or `sort` values produce a descriptive error (→ 400).
 */
export function parseProductQuery(
  searchParams: URLSearchParams,
): ParseResult<ProductQuery> {
  const query: ProductQuery = {
    page: parsePositiveInt(searchParams.get("page"), DEFAULT_PAGE),
    limit: Math.min(
      parsePositiveInt(searchParams.get("limit"), DEFAULT_LIMIT),
      MAX_LIMIT,
    ),
  };

  const category = searchParams.get("category");
  if (category) query.category = category;

  const intent = searchParams.get("intent");
  if (intent !== null) {
    if (!isIntent(intent)) {
      return {
        ok: false,
        error: `Nieprawidłowy intent: "${intent}". Dozwolone wartości: ${INTENTS.join(", ")}.`,
      };
    }
    query.intent = intent;
  }

  const sort = searchParams.get("sort");
  if (sort !== null) {
    if (!isSortOption(sort)) {
      return {
        ok: false,
        error: `Nieprawidłowy sort: "${sort}". Dozwolone wartości: ${SORT_OPTIONS.join(", ")}.`,
      };
    }
    query.sort = sort;
  }

  const featured = searchParams.get("featured");
  if (featured !== null) {
    if (featured !== "true" && featured !== "false") {
      return {
        ok: false,
        error: `Nieprawidłowy featured: "${featured}". Dozwolone wartości: true, false.`,
      };
    }
    query.featured = featured === "true";
  }

  return { ok: true, value: query };
}

/* -------------------------------------------------------------------------- */
/*  Filtering, sorting, pagination                                            */
/* -------------------------------------------------------------------------- */

function filterProducts(items: Product[], query: ProductQuery): Product[] {
  return items.filter((product) => {
    if (query.category && product.categorySlug !== query.category) return false;
    if (query.intent && !product.intents.includes(query.intent)) return false;
    if (query.featured !== undefined && product.featured !== query.featured) {
      return false;
    }
    return true;
  });
}

/** Compare by price; on-request products (basePrice === null) always go last. */
function compareByPrice(a: Product, b: Product, direction: "asc" | "desc"): number {
  if (a.basePrice === null && b.basePrice === null) return 0;
  if (a.basePrice === null) return 1;
  if (b.basePrice === null) return -1;
  return direction === "asc"
    ? a.basePrice - b.basePrice
    : b.basePrice - a.basePrice;
}

function sortProducts(items: Product[], sort: SortOption | undefined): Product[] {
  if (!sort) return items;
  const sorted = [...items];
  switch (sort) {
    case "price_asc":
      return sorted.sort((a, b) => compareByPrice(a, b, "asc"));
    case "price_desc":
      return sorted.sort((a, b) => compareByPrice(a, b, "desc"));
    case "name":
      return sorted.sort((a, b) => a.name.localeCompare(b.name, "pl"));
  }
}

/** Apply filtering, sorting and pagination, returning the list envelope. */
export function queryProducts(query: ProductQuery): ListResponse<Product> {
  const filtered = sortProducts(filterProducts(products, query), query.sort);

  const total = filtered.length;
  const totalPages = total === 0 ? 0 : Math.ceil(total / query.limit);
  const start = (query.page - 1) * query.limit;
  const data = filtered.slice(start, start + query.limit);

  return {
    data,
    meta: { total, page: query.page, limit: query.limit, totalPages },
  };
}

/* -------------------------------------------------------------------------- */
/*  Single-resource lookups                                                   */
/* -------------------------------------------------------------------------- */

export function getProductBySlug(slug: string): Product | null {
  return products.find((product) => product.slug === slug) ?? null;
}

export function getFeaturedProducts(): Product[] {
  return products.filter((product) => product.featured);
}

/* -------------------------------------------------------------------------- */
/*  Categories                                                                */
/* -------------------------------------------------------------------------- */

function countProductsInCategory(slug: string): number {
  return products.reduce(
    (count, product) => (product.categorySlug === slug ? count + 1 : count),
    0,
  );
}

export function listCategories(): Category[] {
  return categoryDefinitions.map((definition) => ({
    ...definition,
    productCount: countProductsInCategory(definition.slug),
  }));
}

export function getCategoryBySlug(slug: string): Category | null {
  const definition = categoryDefinitions.find((item) => item.slug === slug);
  if (!definition) return null;
  return { ...definition, productCount: countProductsInCategory(slug) };
}
