/* -------------------------------------------------------------------------- */
/*  Ring configurator → cart line item                                        */
/* -------------------------------------------------------------------------- */

import type { CartItem } from "@/lib/cart/types";

import { fightAreaLabel } from "./defaults";
import { optionLabel, platformHeightOptions } from "./options";
import { estimatePrice } from "./pricing";
import { summarizeConfiguration } from "./summary";
import type { RingConfiguratorState } from "./types";

/** Synthetic catalog id for made-to-order rings/cages from the configurator. */
export const CUSTOM_RING_PRODUCT_ID = "custom-ring";

/**
 * Serialize the finished configuration into a cart line item.
 * The full state travels as `configuration` metadata, so the backend order
 * (TODO: POST /api/orders) receives the exact factory spec.
 */
export function configurationToCartItem(
  state: RingConfiguratorState,
): CartItem {
  const isCage = state.equipmentType.equipmentType === "mma_cage";
  const estimate = estimatePrice(state);

  const heightLabel =
    state.dimensions.platformHeightCustomCm !== undefined
      ? `podest ${state.dimensions.platformHeightCustomCm} cm`
      : `podest: ${optionLabel(
          platformHeightOptions,
          state.dimensions.platformHeightPreset,
        ).toLowerCase()}`;

  return {
    id: crypto.randomUUID(),
    productId: CUSTOM_RING_PRODUCT_ID,
    name: isCage ? "Klatka MMA na wymiar" : "Ring bokserski na wymiar",
    variantLabel: `${fightAreaLabel(state.dimensions)} · ${heightLabel}`,
    // Mock estimate — flagged so the UI can label it as indicative.
    unitPrice: estimate.total,
    isEstimate: true,
    quantity: 1,
    href: "/konfigurator",
    configuration: {
      kind: "custom-ring",
      version: 1,
      state,
      summary: summarizeConfiguration(state).flatMap((section) =>
        section.rows.map((row) => ({
          label: `${section.title} — ${row.label}`,
          value: row.value,
        })),
      ),
    },
  };
}
