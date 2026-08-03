/* -------------------------------------------------------------------------- */
/*  Money                                                                     */
/*                                                                            */
/*  The shop stores every amount as an integer number of grosze. The two      */
/*  configurators predate that and work in whole złoty, so their values are   */
/*  converted here — the one place the two units meet.                        */
/* -------------------------------------------------------------------------- */

const plnFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const plnRoundFormatter = new Intl.NumberFormat("pl-PL", {
  style: "currency",
  currency: "PLN",
  maximumFractionDigits: 0,
});

/** Grosze → `349,00 zł`. */
export function formatPrice(grosze: number): string {
  return plnFormatter.format(grosze / 100);
}

/** Whole złoty → grosze. */
export function toGrosze(pln: number): number {
  return Math.round(pln * 100);
}

/**
 * Złoty → `24 000 zł`.
 *
 * For the ring and bag configurators only, which compute their estimates in
 * whole złoty. Everything in the shop itself is in grosze — use `formatPrice`.
 */
export function formatPln(pln: number): string {
  return plnRoundFormatter.format(pln);
}
