/* -------------------------------------------------------------------------- */
/*  Cart summary — single source of truth                                     */
/*                                                                            */
/*  Isomorphic on purpose. The server computes this for the authoritative      */
/*  cart, and the client recomputes it for optimistic updates; sharing one     */
/*  implementation is what stops the two from drifting (and what stops the     */
/*  total from flickering when the server response lands).                     */
/* -------------------------------------------------------------------------- */

import type { CartLineView, CartSummary, CartView } from "@/lib/db/types";

import { shippingCostFor } from "./shipping";

export function summarizeLines(lines: CartLineView[]): CartSummary {
  const itemsCount = lines.reduce((sum, line) => sum + line.quantity, 0);
  const subtotal = lines.reduce((sum, line) => sum + line.lineTotal, 0);
  const shippingCost = shippingCostFor(subtotal);

  return {
    itemsCount,
    subtotal,
    shippingCost,
    total: subtotal + shippingCost,
    hasEstimates: lines.some((line) => line.isEstimate),
  };
}

/** The shape returned for a visitor who has no cart yet. */
export const EMPTY_CART: CartView = {
  id: "",
  items: [],
  summary: summarizeLines([]),
  warnings: [],
};
