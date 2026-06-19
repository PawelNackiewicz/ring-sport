import type { Product } from "./types";

const plnFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});

/** Format a PLN amount, e.g. `330 zł`. */
export function formatPLN(value: number): string {
  return plnFormatter.format(value);
}

/** Number of variants that carry a concrete price. */
export function pricedVariantCount(product: Product): number {
  return product.variants.filter((variant) => variant.price !== null).length;
}

/**
 * Short price label for a product card.
 * - all variants on request → "Cena na zapytanie"
 * - several priced variants → "od 120 zł"
 * - single price            → "120 zł"
 */
export function priceLabel(product: Product): string {
  if (product.priceOnRequest || product.basePrice === null) {
    return "Cena na zapytanie";
  }
  const prefix = pricedVariantCount(product) > 1 ? "od " : "";
  return `${prefix}${formatPLN(product.basePrice)}`;
}
