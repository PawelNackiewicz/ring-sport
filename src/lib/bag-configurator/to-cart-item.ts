/* -------------------------------------------------------------------------- */
/*  Bag configurator → cart line item                                         */
/* -------------------------------------------------------------------------- */

import type { CartItem } from "@/lib/cart/types";

import { bagSizeLabel } from "./defaults";
import { bagShapeOptions, optionLabel } from "./options";
import { estimateBagPrice } from "./pricing";
import { summarizeBagConfiguration } from "./summary";
import { effectiveWeightKg } from "./weight";
import type { BagConfiguratorState } from "./types";

/** Synthetic catalog id for made-to-order bags from the configurator. */
export const CUSTOM_BAG_PRODUCT_ID = "custom-bag";

/**
 * Serialize the finished configuration into a cart line item.
 * The full state travels as `configuration` metadata, so the backend order
 * (TODO: POST /api/orders) receives the exact factory spec.
 */
export function bagConfigurationToCartItem(
  state: BagConfiguratorState,
): CartItem {
  const estimate = estimateBagPrice(state);

  return {
    id: crypto.randomUUID(),
    productId: CUSTOM_BAG_PRODUCT_ID,
    name: `Worek bokserski na wymiar — ${optionLabel(bagShapeOptions, state.bagType.bagShape).toLowerCase()}`,
    variantLabel: `${bagSizeLabel(state.dimensions)} · ok. ${effectiveWeightKg(state)} kg`,
    // Mock estimate — flagged so the UI can label it as indicative.
    unitPrice: estimate.total,
    isEstimate: true,
    quantity: 1,
    href: "/konfigurator-worka",
    configuration: {
      kind: "custom-bag",
      version: 1,
      state,
      summary: summarizeBagConfiguration(state).flatMap((section) =>
        section.rows.map((row) => ({
          label: `${section.title} — ${row.label}`,
          value: row.value,
        })),
      ),
    },
  };
}
