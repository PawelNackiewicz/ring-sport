/* -------------------------------------------------------------------------- */
/*  Cart — domain types                                                       */
/*                                                                            */
/*  First cart implementation for the prototype: client-side, persisted in    */
/*  localStorage. TODO(backend): sync with a server-side cart / checkout      */
/*  session; `CartItem` is shaped so line items can be posted as-is.          */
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
      /** Human-readable selection, for cart UI / order e-mails. */
      summary: SummaryRow[];
    }
  | {
      kind: "custom-bag";
      /** Bump when BagConfiguratorState changes shape. */
      version: 1;
      state: BagConfiguratorState;
      /** Human-readable selection, for cart UI / order e-mails. */
      summary: SummaryRow[];
    };

export type CartItem = {
  /** Unique line-item id (one per add-to-cart, configs are never merged). */
  id: string;
  /** Catalog product id, or a synthetic id for configured products. */
  productId: string;
  name: string;
  /** Short second line under the name, e.g. "20 × 20 ft · podest 90 cm". */
  variantLabel?: string;
  /** Unit price in PLN; `null` when priced on request. */
  unitPrice: number | null;
  /** True when `unitPrice` is a non-binding estimate (e.g. configurator). */
  isEstimate: boolean;
  quantity: number;
  /** Where clicking the item navigates (product page or configurator). */
  href?: string;
  configuration?: CartItemConfiguration;
};

export type Cart = {
  items: CartItem[];
};
