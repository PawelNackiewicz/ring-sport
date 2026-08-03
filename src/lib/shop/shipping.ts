/* -------------------------------------------------------------------------- */
/*  Shipping — mock rule                                                      */
/*                                                                            */
/*  A flat rate that drops to zero above a threshold. Deliberately says        */
/*  nothing about carriers or delivery times: we do not have that data, so we  */
/*  do not invent it. Isomorphic — imported by the cart API and by the UI.     */
/* -------------------------------------------------------------------------- */

export const SHIPPING = {
  /** Flat shipping cost in grosze (25,00 zł). */
  flatRate: 2500,
  /** Order value in grosze from which shipping is free (500,00 zł). */
  freeFrom: 50_000,
} as const;

/** Shipping cost in grosze for a given subtotal in grosze. */
export function shippingCostFor(subtotal: number): number {
  if (subtotal <= 0) return 0;
  return subtotal >= SHIPPING.freeFrom ? 0 : SHIPPING.flatRate;
}

/** Grosze still missing to reach free shipping, or `0` once it is reached. */
export function amountToFreeShipping(subtotal: number): number {
  return Math.max(0, SHIPPING.freeFrom - subtotal);
}
