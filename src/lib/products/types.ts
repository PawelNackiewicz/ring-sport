/* -------------------------------------------------------------------------- */
/*  Product catalog — domain types                                            */
/*                                                                            */
/*  Note: this is the catalog/API `Product`, distinct from the lightweight    */
/*  homepage `Product` exported from `@/lib/site-data`.                        */
/* -------------------------------------------------------------------------- */

/** Business intent a product serves. Drives navigation and filtering. */
export type Intent = "training" | "gym-equipment" | "rings-cages" | "wholesale";

/** Single source of truth for valid intents — reused for runtime validation. */
export const INTENTS = [
  "training",
  "gym-equipment",
  "rings-cages",
  "wholesale",
] as const satisfies readonly Intent[];

/** Supported sort orders for product lists. */
export type SortOption = "price_asc" | "price_desc" | "name";

export const SORT_OPTIONS = [
  "price_asc",
  "price_desc",
  "name",
] as const satisfies readonly SortOption[];

export type ProductBadge = "bestseller" | "nowość" | "hit cenowy" | "premium";

export type ProductVariant = {
  id: string;
  /** Human label, e.g. "140 x 40 cm / 40 kg". */
  label: string;
  /** Price in PLN, or `null` when the variant is priced on request. */
  price: number | null;
  priceOnRequest: boolean;
  inStock: boolean;
  sku: string;
  /** Structured variant attributes, e.g. `{ weight: "40kg", color: "czerwony" }`. */
  attributes: Record<string, string>;
};

export type ProductImage = {
  url: string;
  alt: string;
};

export type ProductSpec = {
  label: string;
  value: string;
};

export type Product = {
  id: string;
  slug: string;
  name: string;
  /** 1–2 sentences with concrete data (dimensions, material, weight). */
  shortDescription: string;
  /** 3–5 selling sentences. */
  description: string;
  categorySlug: string;
  intents: Intent[];
  images: ProductImage[];
  variants: ProductVariant[];
  /** Lowest priced variant, or `null` when every variant is on request. */
  basePrice: number | null;
  /** `true` only when ALL variants are priced on request. */
  priceOnRequest: boolean;
  specs: ProductSpec[];
  badge?: ProductBadge;
  featured: boolean;
  relatedSlugs: string[];
};

export type Category = {
  slug: string;
  name: string;
  description: string;
  intents: Intent[];
  /** Number of products assigned to this category. */
  productCount: number;
};

/* -------------------------------------------------------------------------- */
/*  Response envelopes                                                        */
/* -------------------------------------------------------------------------- */

export type ListMeta = {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
};

export type ListResponse<T> = {
  data: T[];
  meta: ListMeta;
};

export type ItemResponse<T> = {
  data: T;
};

export type ErrorResponse = {
  error: string;
  status: number;
};
