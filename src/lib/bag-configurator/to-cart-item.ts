/* -------------------------------------------------------------------------- */
/*  Bag configurator → cart line                                              */
/*                                                                            */
/*  Pure and isomorphic — see the note in `lib/configurator/to-cart-item.ts`. */
/*  The server re-derives this from the posted state, so the estimate cannot  */
/*  be forged by the client.                                                  */
/* -------------------------------------------------------------------------- */

import type { CustomLine } from "@/lib/db/types";
import { toGrosze } from "@/lib/shop/money";

import { bagSizeLabel } from "./defaults";
import { bagShapeOptions, optionLabel } from "./options";
import { estimateBagPrice } from "./pricing";
import { summarizeBagConfiguration } from "./summary";
import { effectiveWeightKg } from "./weight";
import type { BagConfiguratorState } from "./types";

/** Synthetic catalog id for made-to-order bags from the configurator. */
export const CUSTOM_BAG_PRODUCT_ID = "custom-bag";

/**
 * Serialize the finished configuration into a cart line.
 * The full state travels as `configuration` metadata, so an order placed later
 * carries the exact factory spec.
 */
export function bagConfigurationToCartLine(
  state: BagConfiguratorState,
): CustomLine {
  const estimate = estimateBagPrice(state);

  return {
    name: `Worek bokserski na wymiar — ${optionLabel(bagShapeOptions, state.bagType.bagShape).toLowerCase()}`,
    variantLabel: `${bagSizeLabel(state.dimensions)} · ok. ${effectiveWeightKg(state)} kg`,
    // Mock estimate, converted to grosze. Flagged downstream as indicative.
    unitPrice: toGrosze(estimate.total),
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
