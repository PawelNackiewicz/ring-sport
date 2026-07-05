/* -------------------------------------------------------------------------- */
/*  Bag configurator — domain types                                           */
/*                                                                            */
/*  The shape of a custom punching-bag order. These interfaces are the        */
/*  contract shared by the wizard UI, pricing, validation and the cart line   */
/*  item, and will later be the payload sent to the backend.                  */
/* -------------------------------------------------------------------------- */

// Shared row/estimate primitives are owned by the ring configurator module.
import type { PriceEstimate, PriceLine, SummaryRow } from "@/lib/configurator/types";

export type { PriceEstimate, PriceLine, SummaryRow };

export interface BagTypeConfig {
  bagShape:
    | "classic"
    | "muay_thai"
    | "teardrop"
    | "wrecking_ball"
    | "uppercut_angle";
  discipline: "boxing" | "kickboxing" | "mma" | "fitness";
  usage: "home" | "club" | "commercial";
}

/** Size preset ids encode dimensions: `h150_d40` → 150 cm tall, ⌀ 40 cm. */
export type BagSizePresetId =
  | "h60_d35"
  | "h75_d45"
  | "h80_d40"
  | "h100_d35"
  | "h120_d35"
  | "h120_d45"
  | "h150_d40"
  | "h180_d35"
  | "h210_d40"
  | "custom";

export interface BagDimensionsConfig {
  sizePreset: BagSizePresetId;
  heightCm: number;
  /** Largest diameter of the bag (bulge for teardrop / wrecking ball). */
  diameterCm: number;
}

export interface MaterialsAndFillConfig {
  shellMaterial:
    | "tarpaulin_pvc"
    | "synthetic_leather_pu"
    | "cordura"
    | "natural_leather";
  filling:
    | "unfilled"
    | "textile_cut"
    | "rubber_foam_granulate"
    | "sand_textile_layers";
  firmness: "soft" | "medium" | "hard";
  /** `recommended` derives the weight from volume × filling density. */
  weightMode: "recommended" | "custom";
  customWeightKg?: number;
  reinforcements: Array<
    | "double_stitching"
    | "reinforced_loops"
    | "double_bottom"
    | "transport_handle"
  >;
}

export interface ColorsAndDesignConfig {
  pattern: "solid" | "vertical_panels" | "horizontal_stripes" | "two_tone";
  baseColor: string; // hex
  accentColor: string; // hex — panels / stripes / lower half
  capColor: string; // hex — top and bottom caps
  stylePreset:
    | "classic_black"
    | "club_red"
    | "retro_leather"
    | "competition_blue"
    | "custom";
}

export interface PersonalizationAsset {
  kind: "club_logo" | "custom_text";
  /** Temp file ID or URL for logos, to be wired to the backend later. */
  fileRef?: string;
  /** The embroidered / printed text for `custom_text`. */
  text?: string;
  technique: "print" | "embroidery" | "embossing";
  position: "front_center" | "top_band" | "both_sides";
}

export interface PersonalizationConfig {
  assets: PersonalizationAsset[];
}

export interface MountingConfig {
  mountingType: "ceiling" | "wall_bracket" | "freestanding_frame";
  suspension: "chain_4point" | "webbing_straps";
  swivel: boolean;
  springDamper: boolean;
  /** Lower D-ring + elastic tether that limits swing. */
  bottomAnchor: boolean;
}

export interface BagConfiguratorState {
  bagType: BagTypeConfig;
  dimensions: BagDimensionsConfig;
  materialsAndFill: MaterialsAndFillConfig;
  colorsAndDesign: ColorsAndDesignConfig;
  personalization: PersonalizationConfig;
  mounting: MountingConfig;
}

export type BagConfigGroupKey = keyof BagConfiguratorState;

/* -------------------------------------------------------------------------- */
/*  Wizard steps                                                              */
/* -------------------------------------------------------------------------- */

/** One wizard step per configuration group, plus the final review step. */
export const BAG_CONFIGURATOR_STEPS = [
  "bagType",
  "dimensions",
  "materialsAndFill",
  "colorsAndDesign",
  "personalization",
  "mounting",
  "review",
] as const;

export type BagConfiguratorStepId = (typeof BAG_CONFIGURATOR_STEPS)[number];

/** Field-level validation errors for a single step. */
export type BagStepErrors = Record<string, string>;

/* -------------------------------------------------------------------------- */
/*  Human-readable summary                                                    */
/* -------------------------------------------------------------------------- */

export type BagSummarySection = {
  group: BagConfigGroupKey;
  title: string;
  rows: SummaryRow[];
};
