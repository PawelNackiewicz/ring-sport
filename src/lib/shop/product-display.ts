/* -------------------------------------------------------------------------- */
/*  Product presentation helpers                                              */
/*                                                                            */
/*  Isomorphic: the same labels are produced on the server (product page,     */
/*  homepage) and in the browser (shop listing), so a product never reads      */
/*  differently depending on where it is rendered.                            */
/* -------------------------------------------------------------------------- */

import type { Product } from "@/lib/db/types";

import { formatPrice } from "./money";

/** What rings and cages show instead of a price. */
export const QUOTE_PRICE_LABEL = "Cena na telefon";

/** Headline price for a card or a product page. */
export function priceLabel(product: Product): string {
  if (product.pricingMode === "quote" || product.price === null) {
    return QUOTE_PRICE_LABEL;
  }
  return formatPrice(product.price);
}

export function isPurchasable(product: Product): boolean {
  return product.pricingMode === "retail" && product.stock > 0;
}

/* -------------------------------------------------------------------------- */
/*  Tags                                                                      */
/* -------------------------------------------------------------------------- */

/**
 * Display names for the seed tags.
 * `polecany` drives the homepage selection rather than a badge, so it is not
 * listed here — badging everything featured would clutter the grid.
 */
const TAG_LABELS: Record<string, string> = {
  nowosc: "Nowość",
  "produkcja-wlasna": "Produkcja własna",
  "dla-dzieci": "Dla dzieci",
};

export function tagLabel(tag: string): string | null {
  return TAG_LABELS[tag] ?? null;
}

/** The one tag worth showing on a product card, if any. */
export function badgeTag(product: Product): string | null {
  for (const tag of product.tags) {
    const label = tagLabel(tag);
    if (label) return label;
  }
  return null;
}

/** Every displayable tag, for the product page. */
export function displayTags(product: Product): string[] {
  return product.tags
    .map(tagLabel)
    .filter((label): label is string => label !== null);
}

/* -------------------------------------------------------------------------- */
/*  Availability                                                              */
/* -------------------------------------------------------------------------- */

export type StockState = {
  label: string;
  /** `true` when the product can go in the cart right now. */
  available: boolean;
};

export function stockState(product: Product): StockState {
  if (product.pricingMode === "quote") {
    return { label: "Produkcja na wymiar", available: false };
  }
  if (product.stock <= 0) {
    return { label: "Chwilowo niedostępny", available: false };
  }
  if (product.stock <= 5) {
    return { label: `Ostatnie sztuki (${product.stock})`, available: true };
  }
  return { label: "Dostępny", available: true };
}

/* -------------------------------------------------------------------------- */
/*  Text                                                                      */
/* -------------------------------------------------------------------------- */

/** Split the stored description into paragraphs for rendering. */
export function descriptionParagraphs(product: Product): string[] {
  return product.description.split("\n\n").filter(Boolean);
}

/** Polish plural: 1 / 2–4 / 5+ (and the teens exception). */
export function plural(n: number, one: string, few: string, many: string): string {
  const mod10 = n % 10;
  const mod100 = n % 100;
  if (n === 1) return one;
  if (mod10 >= 2 && mod10 <= 4 && (mod100 < 12 || mod100 > 14)) return few;
  return many;
}
