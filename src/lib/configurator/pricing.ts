/* -------------------------------------------------------------------------- */
/*  Ring configurator — MOCK pricing                                          */
/*                                                                            */
/*  TODO(backend): replace with a quote endpoint (POST the serialized         */
/*  RingConfiguratorState, receive a priced offer). Every number below is a   */
/*  placeholder so the summary panel has something believable to show; keep   */
/*  the `PriceEstimate` shape when swapping the implementation.               */
/* -------------------------------------------------------------------------- */

import type { PriceEstimate, PriceLine, RingConfiguratorState } from "./types";

const BASE_PRICE = { boxing_ring: 24_000, mma_cage: 36_000 } as const;
/** PLN per ft² of outer platform above the 20×20 ft baseline. */
const AREA_RATE = { boxing_ring: 45, mma_cage: 60 } as const;
const BASELINE_AREA_SQFT = 24 * 24;

const PLATFORM_HEIGHT_PRICE = {
  floor_level: 0,
  "60cm": 2_500,
  "90cm": 4_000,
  "120cm": 5_500,
  dual_height: 9_000,
} as const;

const FRAME_TYPE_PRICE = { fixed: 0, foldable: 3_500, liftable: 8_000 } as const;
const FRAME_MATERIAL_PRICE = {
  steel_standard: 0,
  steel_powder_coated: 1_800,
  steel_galvanized: 3_200,
} as const;
const FLOOR_BASE_PRICE = { wood: 0, steel: 2_600 } as const;
const FOAM_PRICE = { EVA_HD: 0, PU: 900, other: 0 } as const;

const SAFETY_OPTION_PRICE = {
  corner_cushions: 900,
  turnbuckle_covers: 450,
  rope_spacers: 350,
  extra_edge_protection: 1_200,
} as const;

const STAIR_PRICE = { simple: 700, handrails: 1_100 } as const;
const DOOR_PRICE = { single_leaf: 2_800, double_leaf: 4_200 } as const;
const CORNER_ACCESSORY_PRICE = {
  stools: 600,
  towel_hooks: 150,
  bottle_holders: 250,
} as const;
const REFEREE_OPTION_PRICE = {
  referee_table_space: 500,
  ring_apron_extended: 1_500,
  extra_barriers: 1_800,
} as const;

const CAMERA_MOUNT_PRICE = {
  corner_posts: 800,
  overhead_rig: 4_500,
  side_rail_mounts: 1_100,
} as const;
const LIGHTING_PRICE = { none: 0, basic_spots: 6_500, full_arena: 24_000 } as const;

const BRANDING_ASSET_PRICE = 350;

/** Indicative price estimate for the current configuration (PLN, mock). */
export function estimatePrice(state: RingConfiguratorState): PriceEstimate {
  const {
    equipmentType,
    dimensions,
    structureAndSafety,
    colorsAndBranding,
    accessAndAccessories,
    mobilityAndInstallation,
    eventIntegrations,
  } = state;
  const isCage = equipmentType.equipmentType === "mma_cage";
  const lines: PriceLine[] = [];
  const add = (label: string, amount: number) => {
    if (amount !== 0) lines.push({ label, amount });
  };

  add(
    isCage ? "Klatka MMA — konstrukcja bazowa" : "Ring bokserski — konstrukcja bazowa",
    BASE_PRICE[equipmentType.equipmentType],
  );

  const area =
    dimensions.totalOuterSizeWidthFt * dimensions.totalOuterSizeLengthFt;
  const extraArea = Math.max(0, area - BASELINE_AREA_SQFT);
  add(
    "Powierzchnia ponad standard 24 × 24 ft",
    Math.round(extraArea * AREA_RATE[equipmentType.equipmentType]),
  );

  if (equipmentType.location === "outdoor") add("Wykonanie zewnętrzne", 3_500);
  if (equipmentType.usage === "professional_competition")
    add("Certyfikacja turniejowa", 2_800);

  add("Podest", PLATFORM_HEIGHT_PRICE[dimensions.platformHeightPreset]);
  add("Rama", FRAME_TYPE_PRICE[structureAndSafety.frameType]);
  add("Materiał ramy", FRAME_MATERIAL_PRICE[structureAndSafety.frameMaterial]);
  add("Blat podestu", FLOOR_BASE_PRICE[structureAndSafety.floorBase]);
  add("Pianka", FOAM_PRICE[structureAndSafety.paddingFoamType]);
  add(
    "Pianka — grubość ponad 40 mm",
    Math.max(0, structureAndSafety.paddingThicknessMm - 40) * 40,
  );

  if (isCage) {
    const mesh = structureAndSafety.cageMeshSpec;
    if (mesh?.topEdgeProtection) add("Ochrona górnej krawędzi siatki", 1_400);
    if (mesh && mesh.barThicknessMm > 4)
      add("Wzmocniona siatka", (mesh.barThicknessMm - 4) * 600);
  } else {
    add(
      "Liny ponad standard (4 szt.)",
      Math.max(0, (structureAndSafety.ropeCount ?? 4) - 4) * 900,
    );
  }

  add(
    "Opcje bezpieczeństwa",
    structureAndSafety.safetyOptions.reduce(
      (sum, option) => sum + SAFETY_OPTION_PRICE[option],
      0,
    ),
  );

  add(
    "Branding (nadruki)",
    colorsAndBranding.brandingAssets.length * BRANDING_ASSET_PRICE,
  );

  add(
    "Schodki",
    accessAndAccessories.stairSetsCount *
      STAIR_PRICE[accessAndAccessories.stairType],
  );
  if (isCage) {
    add(
      "Drzwi klatki",
      (accessAndAccessories.cageDoorsCount ?? 1) *
        DOOR_PRICE[accessAndAccessories.cageDoorType ?? "single_leaf"],
    );
  }
  add(
    "Akcesoria narożne",
    accessAndAccessories.cornerAccessories.reduce(
      (sum, option) => sum + CORNER_ACCESSORY_PRICE[option],
      0,
    ),
  );
  add(
    "Strefa sędziowska",
    accessAndAccessories.refereeAndRingSideOptions.reduce(
      (sum, option) => sum + REFEREE_OPTION_PRICE[option],
      0,
    ),
  );

  if (mobilityAndInstallation.usageMode === "event_detachable")
    add("Wersja eventowa (rozbieralna)", 4_500);
  if (mobilityAndInstallation.assemblyTimePreference === "quick_assembly")
    add("System szybkiego montażu", 2_200);
  if (mobilityAndInstallation.transportOptions.includes("flight_cases"))
    add("Skrzynie transportowe", 3_800);
  if (mobilityAndInstallation.transportOptions.includes("labeled_parts"))
    add("Znakowanie elementów", 600);

  add(
    "Mocowania kamer",
    eventIntegrations.cameraMounts.reduce(
      (sum, mount) => sum + CAMERA_MOUNT_PRICE[mount],
      0,
    ),
  );
  add("Oświetlenie", LIGHTING_PRICE[eventIntegrations.lightingRig]);
  if (eventIntegrations.extraBannersAroundRing)
    add("Banery wokół ringu", 1_200);

  return {
    total: lines.reduce((sum, line) => sum + line.amount, 0),
    lines,
  };
}
