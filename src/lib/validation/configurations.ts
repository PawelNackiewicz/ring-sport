/* -------------------------------------------------------------------------- */
/*  Configurator payloads — request schemas                                   */
/*                                                                            */
/*  The ring and bag wizards post their full state to the cart. The server     */
/*  re-derives the name, the summary and — importantly — the price estimate    */
/*  from this state, so a tampered request cannot set its own price. That only */
/*  works if the state itself is validated, which is what these schemas do.    */
/*                                                                            */
/*  Kept in step with `lib/configurator/types.ts` and                          */
/*  `lib/bag-configurator/types.ts`; `satisfies` at the bottom of the file     */
/*  makes a drift between the two a compile error.                            */
/* -------------------------------------------------------------------------- */

import { z } from "zod";

import type { BagConfiguratorState } from "@/lib/bag-configurator/types";
import type { RingConfiguratorState } from "@/lib/configurator/types";

/** Hex colour as produced by the wizard's colour inputs. */
const hexColor = z.string().regex(/^#[0-9a-fA-F]{6}$/, {
  error: "Kolor musi być zapisany w formacie #rrggbb.",
});

/* -------------------------------------------------------------------------- */
/*  Ring / cage                                                               */
/* -------------------------------------------------------------------------- */

const equipmentTypeSchema = z.object({
  equipmentType: z.enum(["boxing_ring", "mma_cage"]),
  usage: z.enum(["training", "club_standard", "professional_competition"]),
  location: z.enum(["indoor", "outdoor"]),
  federationCompliance: z.array(
    z.enum(["AIBA_IBA", "Olympic", "USA_Boxing", "None_Other"]),
  ),
});

const dimensionsSchema = z.object({
  fightAreaSizePreset: z.enum([
    "16x16_ft",
    "18x18_ft",
    "20x20_ft",
    "22x22_ft",
    "24x24_ft",
    "custom",
  ]),
  fightAreaWidthFt: z.number().min(12).max(40).optional(),
  fightAreaLengthFt: z.number().min(12).max(40).optional(),
  totalOuterSizeWidthFt: z.number().min(12).max(60),
  totalOuterSizeLengthFt: z.number().min(12).max(60),
  platformHeightPreset: z.enum([
    "floor_level",
    "60cm",
    "90cm",
    "120cm",
    "dual_height",
  ]),
  platformHeightCustomCm: z.number().min(20).max(200).optional(),
});

const structureAndSafetySchema = z.object({
  frameType: z.enum(["fixed", "foldable", "liftable"]),
  frameMaterial: z.enum([
    "steel_standard",
    "steel_powder_coated",
    "steel_galvanized",
  ]),
  floorBase: z.enum(["wood", "steel"]),
  paddingFoamType: z.enum(["EVA_HD", "PU", "other"]),
  paddingThicknessMm: z.number().min(20).max(100),
  ropeCount: z.number().int().min(2).max(6).optional(),
  ropeMaterial: z.enum(["PVC_covered", "synthetic", "other"]).optional(),
  cageMeshSpec: z
    .object({
      barThicknessMm: z.number().min(3).max(8),
      meshOpeningMm: z.number().min(30).max(80),
      topEdgeProtection: z.boolean(),
    })
    .optional(),
  safetyOptions: z.array(
    z.enum([
      "corner_cushions",
      "turnbuckle_covers",
      "rope_spacers",
      "extra_edge_protection",
    ]),
  ),
});

const colorsAndBrandingSchema = z.object({
  canvasColor: hexColor,
  ropeColors: z.array(hexColor).max(6),
  cornerColorRed: hexColor,
  cornerColorBlue: hexColor,
  cornerColorNeutral: hexColor,
  stylePreset: z.enum(["gym", "ppv_event", "amateur_competition", "custom"]),
  brandingAssets: z
    .array(
      z.object({
        type: z.enum(["club_logo", "sponsor_banner"]),
        fileRef: z.string().max(500),
        position: z.enum([
          "canvas_center",
          "canvas_corner",
          "apron",
          "corner_pads",
          "cage_mesh",
        ]),
      }),
    )
    .max(20),
});

const accessAndAccessoriesSchema = z.object({
  stairSetsCount: z.number().int().min(1).max(3),
  stairType: z.enum(["simple", "handrails"]),
  stairPositions: z.array(
    z.enum([
      "near_red_corner",
      "near_blue_corner",
      "neutral_side_1",
      "neutral_side_2",
    ]),
  ),
  cageDoorsCount: z.number().int().min(1).max(4).optional(),
  cageDoorType: z.enum(["single_leaf", "double_leaf"]).optional(),
  cageDoorOpenDirection: z.enum(["inwards", "outwards"]).optional(),
  cornerAccessories: z.array(
    z.enum(["stools", "towel_hooks", "bottle_holders"]),
  ),
  refereeAndRingSideOptions: z.array(
    z.enum(["referee_table_space", "ring_apron_extended", "extra_barriers"]),
  ),
});

const mobilityAndInstallationSchema = z.object({
  usageMode: z.enum(["permanent", "event_detachable"]),
  assemblyTimePreference: z.enum(["quick_assembly", "standard"]),
  transportOptions: z.array(z.enum(["flight_cases", "labeled_parts"])),
  minClearSpaceAroundRingMeters: z.number().min(0.5).max(10),
});

const eventIntegrationsSchema = z.object({
  cameraMounts: z.array(
    z.enum(["corner_posts", "overhead_rig", "side_rail_mounts"]),
  ),
  lightingRig: z.enum(["none", "basic_spots", "full_arena"]),
  extraBannersAroundRing: z.boolean(),
});

export const ringConfiguratorStateSchema = z.object({
  equipmentType: equipmentTypeSchema,
  dimensions: dimensionsSchema,
  structureAndSafety: structureAndSafetySchema,
  colorsAndBranding: colorsAndBrandingSchema,
  accessAndAccessories: accessAndAccessoriesSchema,
  mobilityAndInstallation: mobilityAndInstallationSchema,
  eventIntegrations: eventIntegrationsSchema,
});

/* -------------------------------------------------------------------------- */
/*  Bag                                                                       */
/* -------------------------------------------------------------------------- */

const bagTypeSchema = z.object({
  bagShape: z.enum([
    "classic",
    "muay_thai",
    "teardrop",
    "wrecking_ball",
    "uppercut_angle",
  ]),
  discipline: z.enum(["boxing", "kickboxing", "mma", "fitness"]),
  usage: z.enum(["home", "club", "commercial"]),
});

const bagDimensionsSchema = z.object({
  sizePreset: z.enum([
    "h60_d35",
    "h75_d45",
    "h80_d40",
    "h100_d35",
    "h120_d35",
    "h120_d45",
    "h150_d40",
    "h180_d35",
    "h210_d40",
    "custom",
  ]),
  heightCm: z.number().min(40).max(250),
  diameterCm: z.number().min(20).max(80),
});

const materialsAndFillSchema = z.object({
  shellMaterial: z.enum([
    "tarpaulin_pvc",
    "synthetic_leather_pu",
    "cordura",
    "natural_leather",
  ]),
  filling: z.enum([
    "unfilled",
    "textile_cut",
    "rubber_foam_granulate",
    "sand_textile_layers",
  ]),
  firmness: z.enum(["soft", "medium", "hard"]),
  weightMode: z.enum(["recommended", "custom"]),
  customWeightKg: z.number().min(1).max(200).optional(),
  reinforcements: z.array(
    z.enum([
      "double_stitching",
      "reinforced_loops",
      "double_bottom",
      "transport_handle",
    ]),
  ),
});

const colorsAndDesignSchema = z.object({
  pattern: z.enum([
    "solid",
    "vertical_panels",
    "horizontal_stripes",
    "two_tone",
  ]),
  baseColor: hexColor,
  accentColor: hexColor,
  capColor: hexColor,
  stylePreset: z.enum([
    "classic_black",
    "club_red",
    "retro_leather",
    "competition_blue",
    "custom",
  ]),
});

const personalizationSchema = z.object({
  assets: z
    .array(
      z.object({
        kind: z.enum(["club_logo", "custom_text"]),
        fileRef: z.string().max(500).optional(),
        text: z.string().max(120).optional(),
        technique: z.enum(["print", "embroidery", "embossing"]),
        position: z.enum(["front_center", "top_band", "both_sides"]),
      }),
    )
    .max(10),
});

const mountingSchema = z.object({
  mountingType: z.enum(["ceiling", "wall_bracket", "freestanding_frame"]),
  suspension: z.enum(["chain_4point", "webbing_straps"]),
  swivel: z.boolean(),
  springDamper: z.boolean(),
  bottomAnchor: z.boolean(),
});

export const bagConfiguratorStateSchema = z.object({
  bagType: bagTypeSchema,
  dimensions: bagDimensionsSchema,
  materialsAndFill: materialsAndFillSchema,
  colorsAndDesign: colorsAndDesignSchema,
  personalization: personalizationSchema,
  mounting: mountingSchema,
});

/* -------------------------------------------------------------------------- */
/*  Request payload                                                           */
/* -------------------------------------------------------------------------- */

export const addCustomCartItemSchema = z.discriminatedUnion("kind", [
  z.object({
    kind: z.literal("custom-ring"),
    state: ringConfiguratorStateSchema,
  }),
  z.object({
    kind: z.literal("custom-bag"),
    state: bagConfiguratorStateSchema,
  }),
]);

export type AddCustomCartItemInput = z.infer<typeof addCustomCartItemSchema>;

/* -------------------------------------------------------------------------- */
/*  Drift guards                                                              */
/*                                                                            */
/*  If a configurator type gains a field or changes an enum, the assignment    */
/*  below stops compiling and this file has to be updated with it.            */
/* -------------------------------------------------------------------------- */

type RingSchemaOutput = z.infer<typeof ringConfiguratorStateSchema>;
type BagSchemaOutput = z.infer<typeof bagConfiguratorStateSchema>;

const _ringMatches = {} as RingSchemaOutput satisfies RingConfiguratorState;
const _bagMatches = {} as BagSchemaOutput satisfies BagConfiguratorState;
void _ringMatches;
void _bagMatches;
