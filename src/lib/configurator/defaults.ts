/* -------------------------------------------------------------------------- */
/*  Ring configurator — default state, style presets and normalization        */
/* -------------------------------------------------------------------------- */

import { presetFightArea } from "./options";
import type {
  ColorsAndBrandingConfig,
  DimensionsConfig,
  RingConfiguratorState,
} from "./types";

/** Extra apron/walkway added to the fight area when suggesting outer size. */
const OUTER_SIZE_MARGIN_FT = 4;

export function suggestedOuterSize(fightSideFt: number): number {
  return fightSideFt + OUTER_SIZE_MARGIN_FT;
}

/** A sensible, fully-valid starting configuration: 20×20 ft club boxing ring. */
export function createDefaultState(): RingConfiguratorState {
  return {
    equipmentType: {
      equipmentType: "boxing_ring",
      usage: "training",
      location: "indoor",
      federationCompliance: [],
    },
    dimensions: {
      fightAreaSizePreset: "20x20_ft",
      fightAreaWidthFt: 20,
      fightAreaLengthFt: 20,
      totalOuterSizeWidthFt: suggestedOuterSize(20),
      totalOuterSizeLengthFt: suggestedOuterSize(20),
      platformHeightPreset: "90cm",
    },
    structureAndSafety: {
      frameType: "fixed",
      frameMaterial: "steel_standard",
      floorBase: "wood",
      paddingFoamType: "EVA_HD",
      paddingThicknessMm: 40,
      ropeCount: 4,
      ropeMaterial: "PVC_covered",
      // Kept even for a boxing ring so switching to a cage restores sane values;
      // serialization strips whatever does not apply to the chosen equipment.
      cageMeshSpec: {
        barThicknessMm: 4,
        meshOpeningMm: 50,
        topEdgeProtection: true,
      },
      safetyOptions: ["corner_cushions", "turnbuckle_covers"],
    },
    colorsAndBranding: {
      canvasColor: "#2b2b30",
      ropeColors: ["#c8102e", "#c8102e", "#c8102e", "#c8102e"],
      cornerColorRed: "#c8102e",
      cornerColorBlue: "#1f4e9c",
      cornerColorNeutral: "#f5f5f4",
      stylePreset: "gym",
      brandingAssets: [],
    },
    accessAndAccessories: {
      stairSetsCount: 1,
      stairType: "simple",
      stairPositions: ["near_red_corner"],
      cageDoorsCount: 1,
      cageDoorType: "single_leaf",
      cageDoorOpenDirection: "outwards",
      cornerAccessories: ["stools"],
      refereeAndRingSideOptions: [],
    },
    mobilityAndInstallation: {
      usageMode: "permanent",
      assemblyTimePreference: "standard",
      transportOptions: [],
      minClearSpaceAroundRingMeters: 2,
    },
    eventIntegrations: {
      cameraMounts: [],
      lightingRig: "none",
      extraBannersAroundRing: false,
    },
  };
}

/* ------------------------------ Style presets ----------------------------- */

type StyleColors = Pick<
  ColorsAndBrandingConfig,
  | "canvasColor"
  | "ropeColors"
  | "cornerColorRed"
  | "cornerColorBlue"
  | "cornerColorNeutral"
>;

const STYLE_PRESET_COLORS: Record<
  Exclude<ColorsAndBrandingConfig["stylePreset"], "custom">,
  Omit<StyleColors, "ropeColors"> & { ropeColor: string }
> = {
  gym: {
    canvasColor: "#2b2b30",
    ropeColor: "#c8102e",
    cornerColorRed: "#c8102e",
    cornerColorBlue: "#1f4e9c",
    cornerColorNeutral: "#f5f5f4",
  },
  ppv_event: {
    canvasColor: "#17171a",
    ropeColor: "#f5f5f4",
    cornerColorRed: "#c8102e",
    cornerColorBlue: "#1f4e9c",
    cornerColorNeutral: "#17171a",
  },
  amateur_competition: {
    canvasColor: "#1f4e9c",
    ropeColor: "#f5f5f4",
    cornerColorRed: "#c8102e",
    cornerColorBlue: "#1f4e9c",
    cornerColorNeutral: "#f5f5f4",
  },
};

/** Colors implied by a style preset, sized to the current rope count. */
export function stylePresetColors(
  preset: Exclude<ColorsAndBrandingConfig["stylePreset"], "custom">,
  ropeCount: number,
): StyleColors {
  const { ropeColor, ...colors } = STYLE_PRESET_COLORS[preset];
  const count = Number.isFinite(ropeCount) ? Math.max(ropeCount, 0) : 4;
  return { ...colors, ropeColors: Array(count).fill(ropeColor) };
}

/* ------------------------------ Normalization ----------------------------- */

/**
 * Repair cross-field invariants after any update:
 * - a non-custom size preset dictates the fight-area dimensions,
 * - `ropeColors` always has exactly `ropeCount` entries,
 * - stair positions never outnumber stair sets.
 *
 * Kept pure so the reducer can call it on every transition.
 */
export function normalizeState(
  state: RingConfiguratorState,
): RingConfiguratorState {
  let next = state;

  const preset = presetFightArea(next.dimensions.fightAreaSizePreset);
  if (
    preset &&
    (next.dimensions.fightAreaWidthFt !== preset.widthFt ||
      next.dimensions.fightAreaLengthFt !== preset.lengthFt)
  ) {
    next = {
      ...next,
      dimensions: {
        ...next.dimensions,
        fightAreaWidthFt: preset.widthFt,
        fightAreaLengthFt: preset.lengthFt,
      },
    };
  }

  const ropeCount = next.structureAndSafety.ropeCount ?? 4;
  if (next.colorsAndBranding.ropeColors.length !== ropeCount) {
    const previous = next.colorsAndBranding.ropeColors;
    const fill = previous[previous.length - 1] ?? "#c8102e";
    next = {
      ...next,
      colorsAndBranding: {
        ...next.colorsAndBranding,
        ropeColors: Array.from(
          { length: ropeCount },
          (_, index) => previous[index] ?? fill,
        ),
      },
    };
  }

  const { stairSetsCount, stairPositions } = next.accessAndAccessories;
  if (stairPositions.length > stairSetsCount) {
    next = {
      ...next,
      accessAndAccessories: {
        ...next.accessAndAccessories,
        stairPositions: stairPositions.slice(0, stairSetsCount),
      },
    };
  }

  return next;
}

/* ------------------------------- Dimensions -------------------------------- */

/** "20 × 20 ft" / "20 × 24 ft" from whatever dimensions are set. */
export function fightAreaLabel(dimensions: DimensionsConfig): string {
  const width = dimensions.fightAreaWidthFt;
  const length = dimensions.fightAreaLengthFt;
  if (width === undefined || length === undefined) return "—";
  return `${width} × ${length} ft`;
}
