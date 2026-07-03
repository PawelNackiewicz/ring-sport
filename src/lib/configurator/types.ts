/* -------------------------------------------------------------------------- */
/*  Ring configurator — domain types                                          */
/*                                                                            */
/*  The shape of a custom boxing-ring / MMA-cage order. These interfaces are  */
/*  the contract shared by the wizard UI, pricing, validation and the cart    */
/*  line item, and will later be the payload sent to the backend.             */
/* -------------------------------------------------------------------------- */

export interface EquipmentTypeConfig {
  equipmentType: "boxing_ring" | "mma_cage";
  usage: "training" | "club_standard" | "professional_competition";
  location: "indoor" | "outdoor";
  federationCompliance: Array<"AIBA_IBA" | "Olympic" | "USA_Boxing" | "None_Other">;
}

export interface DimensionsConfig {
  fightAreaSizePreset:
    | "16x16_ft"
    | "18x18_ft"
    | "20x20_ft"
    | "22x22_ft"
    | "24x24_ft"
    | "custom";
  fightAreaWidthFt?: number; // for custom
  fightAreaLengthFt?: number; // for custom
  totalOuterSizeWidthFt: number;
  totalOuterSizeLengthFt: number;
  platformHeightPreset:
    | "floor_level"
    | "60cm"
    | "90cm"
    | "120cm"
    | "dual_height";
  platformHeightCustomCm?: number;
}

export interface StructureAndSafetyConfig {
  frameType: "fixed" | "foldable" | "liftable";
  frameMaterial: "steel_standard" | "steel_powder_coated" | "steel_galvanized";
  floorBase: "wood" | "steel";
  paddingFoamType: "EVA_HD" | "PU" | "other";
  paddingThicknessMm: number;
  ropeCount?: number; // default 4, applicable for boxing ring only
  ropeMaterial?: "PVC_covered" | "synthetic" | "other";
  cageMeshSpec?: {
    barThicknessMm: number;
    meshOpeningMm: number;
    topEdgeProtection: boolean;
  }; // for mma_cage only
  safetyOptions: Array<
    | "corner_cushions"
    | "turnbuckle_covers"
    | "rope_spacers"
    | "extra_edge_protection"
  >;
}

export interface BrandingAsset {
  type: "club_logo" | "sponsor_banner";
  fileRef: string; // temp file ID or URL, to be wired to backend later
  position:
    | "canvas_center"
    | "canvas_corner"
    | "apron"
    | "corner_pads"
    | "cage_mesh";
}

export interface ColorsAndBrandingConfig {
  canvasColor: string; // hex
  ropeColors: string[]; // color per rope
  cornerColorRed: string;
  cornerColorBlue: string;
  cornerColorNeutral: string;
  stylePreset: "gym" | "ppv_event" | "amateur_competition" | "custom";
  brandingAssets: BrandingAsset[];
}

export interface AccessAndAccessoriesConfig {
  stairSetsCount: number; // 1–3
  stairType: "simple" | "handrails";
  stairPositions: Array<
    | "near_red_corner"
    | "near_blue_corner"
    | "neutral_side_1"
    | "neutral_side_2"
  >;
  cageDoorsCount?: number; // mma_cage only
  cageDoorType?: "single_leaf" | "double_leaf";
  cageDoorOpenDirection?: "inwards" | "outwards";
  cornerAccessories: Array<"stools" | "towel_hooks" | "bottle_holders">;
  refereeAndRingSideOptions: Array<
    "referee_table_space" | "ring_apron_extended" | "extra_barriers"
  >;
}

export interface MobilityAndInstallationConfig {
  usageMode: "permanent" | "event_detachable";
  assemblyTimePreference: "quick_assembly" | "standard";
  transportOptions: Array<"flight_cases" | "labeled_parts">;
  minClearSpaceAroundRingMeters: number;
}

export interface EventIntegrationsConfig {
  cameraMounts: Array<"corner_posts" | "overhead_rig" | "side_rail_mounts">;
  lightingRig: "none" | "basic_spots" | "full_arena";
  extraBannersAroundRing: boolean;
}

export interface RingConfiguratorState {
  equipmentType: EquipmentTypeConfig;
  dimensions: DimensionsConfig;
  structureAndSafety: StructureAndSafetyConfig;
  colorsAndBranding: ColorsAndBrandingConfig;
  accessAndAccessories: AccessAndAccessoriesConfig;
  mobilityAndInstallation: MobilityAndInstallationConfig;
  eventIntegrations: EventIntegrationsConfig;
}

export type ConfigGroupKey = keyof RingConfiguratorState;

/* -------------------------------------------------------------------------- */
/*  Wizard steps                                                              */
/* -------------------------------------------------------------------------- */

/** One wizard step per configuration group, plus the final review step. */
export const CONFIGURATOR_STEPS = [
  "equipmentType",
  "dimensions",
  "structureAndSafety",
  "colorsAndBranding",
  "accessAndAccessories",
  "mobilityAndInstallation",
  "eventIntegrations",
  "review",
] as const;

export type ConfiguratorStepId = (typeof CONFIGURATOR_STEPS)[number];

/** Field-level validation errors for a single step. */
export type StepErrors = Record<string, string>;

/* -------------------------------------------------------------------------- */
/*  Pricing (mock)                                                            */
/* -------------------------------------------------------------------------- */

export type PriceLine = {
  label: string;
  /** PLN, already multiplied by quantity where applicable. */
  amount: number;
};

export type PriceEstimate = {
  /** PLN. Non-binding, indicative only — real pricing comes from the backend. */
  total: number;
  lines: PriceLine[];
};

/* -------------------------------------------------------------------------- */
/*  Human-readable summary                                                    */
/* -------------------------------------------------------------------------- */

export type SummaryRow = { label: string; value: string };

export type SummarySection = {
  group: ConfigGroupKey;
  title: string;
  rows: SummaryRow[];
};
