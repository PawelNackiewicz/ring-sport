/* -------------------------------------------------------------------------- */
/*  Ring configurator → cart line                                             */
/*                                                                            */
/*  Pure and isomorphic. The SERVER calls this when accepting                 */
/*  `POST /api/cart/custom-items`, so the name, the label and above all the   */
/*  price are derived from the posted state instead of being trusted from the */
/*  client. The wizard only ever sends `state`.                               */
/* -------------------------------------------------------------------------- */

import type { CustomLine } from "@/lib/db/types";
import { toGrosze } from "@/lib/shop/money";

import { fightAreaLabel } from "./defaults";
import { optionLabel, platformHeightOptions } from "./options";
import { estimatePrice } from "./pricing";
import { summarizeConfiguration } from "./summary";
import type { RingConfiguratorState } from "./types";

/** Synthetic catalog id for made-to-order rings/cages from the configurator. */
export const CUSTOM_RING_PRODUCT_ID = "custom-ring";

/**
 * Serialize the finished configuration into a cart line.
 * The full state travels as `configuration` metadata, so an order placed later
 * carries the exact factory spec.
 */
export function configurationToCartLine(
  state: RingConfiguratorState,
): CustomLine {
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
    name: isCage ? "Klatka MMA na wymiar" : "Ring bokserski na wymiar",
    variantLabel: `${fightAreaLabel(state.dimensions)} · ${heightLabel}`,
    // Mock estimate, converted to grosze. Flagged downstream as indicative.
    unitPrice: toGrosze(estimate.total),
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
