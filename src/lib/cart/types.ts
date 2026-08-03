/* -------------------------------------------------------------------------- */
/*  Cart — configuration payload                                              */
/*                                                                            */
/*  The cart itself now lives on the server; see `lib/db/types.ts` for `Cart`, */
/*  `CartItem` and `CartView`. What stays here is the serialized configurator  */
/*  state attached to a made-to-order line, which both sides need to know.     */
/* -------------------------------------------------------------------------- */

import type { BagConfiguratorState } from "@/lib/bag-configurator/types";
import type {
  RingConfiguratorState,
  SummaryRow,
} from "@/lib/configurator/types";

/**
 * Serialized product configuration attached to a line item as metadata.
 * A discriminated union so future configurators (mats, bag racks, …) can add
 * their own `kind` without touching cart logic.
 */
export type CartItemConfiguration =
  | {
      kind: "custom-ring";
      /** Bump when RingConfiguratorState changes shape. */
      version: 1;
      state: RingConfiguratorState;
      /** Human-readable selection, for the cart UI and the order record. */
      summary: SummaryRow[];
    }
  | {
      kind: "custom-bag";
      /** Bump when BagConfiguratorState changes shape. */
      version: 1;
      state: BagConfiguratorState;
      /** Human-readable selection, for the cart UI and the order record. */
      summary: SummaryRow[];
    };
