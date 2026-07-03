/* -------------------------------------------------------------------------- */
/*  Ring 3D — configuration → scene mapping                                   */
/*                                                                            */
/*  Pure module (no three.js imports): translates RingConfiguratorState into  */
/*  a `RingSceneModel` — dimensions in meters, resolved colors and material   */
/*  parameters. Every numeric input is clamped so half-typed values (NaN,     */
/*  empty custom fields) can never produce a broken scene.                    */
/* -------------------------------------------------------------------------- */

import type {
  AccessAndAccessoriesConfig,
  DimensionsConfig,
  RingConfiguratorState,
  StructureAndSafetyConfig,
} from "@/lib/configurator/types";

export const FT_TO_M = 0.3048;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

/** NaN/undefined-proof number with range clamping. */
function safe(
  value: number | undefined,
  fallback: number,
  min: number,
  max: number,
): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return clamp(n, min, max);
}

/* --------------------------------- Types ---------------------------------- */

/** Which platform edge an accessory (stairs) is attached to. */
export type EdgePlacement = "+x" | "-x" | "+z" | "-z";

export type FrameMaterialParams = {
  color: string;
  metalness: number;
  roughness: number;
};

/**
 * Everything the 3D models need, pre-resolved. `RingModel` / `CageModel`
 * render exclusively from this — they never touch RingConfiguratorState.
 */
export type RingSceneModel = {
  kind: "boxing_ring" | "mma_cage";
  /** Outer platform footprint in meters (cage: octagon bounding size). */
  platform: { width: number; length: number; height: number };
  /** Fight area in meters (cage: across-flats diameter of the octagon). */
  fight: { width: number; length: number };
  canvasColor: string;
  /** Platform side skirt — kept dark and neutral like the real aprons. */
  apronColor: string;
  frame: FrameMaterialParams;
  cornerColors: { red: string; blue: string; neutral: string };
  /** Corner-pad / padding depth in meters, derived from foam thickness. */
  padDepth: number;
  /** Boxing ring only. */
  ropes?: { colors: string[]; material: "PVC_covered" | "synthetic" | "other" };
  cornerCushions: boolean;
  edgeProtection: boolean;
  /** MMA cage only. */
  cage?: {
    /** Visual cell size of the chain-link pattern, meters. */
    meshCellSize: number;
    /** Rail/frame tube radius, meters (exaggerated from bar thickness). */
    barRadius: number;
    topEdgeProtection: boolean;
    doorCount: number;
    doubleLeaf: boolean;
  };
  stairs: { withHandrails: boolean; placements: EdgePlacement[] };
  /** Style-preset driven scene mood. */
  lighting: { ambient: number; key: number };
};

/* ------------------------------- Dimensions ------------------------------- */

const PLATFORM_HEIGHT_M: Record<DimensionsConfig["platformHeightPreset"], number> = {
  floor_level: 0.12,
  "60cm": 0.6,
  "90cm": 0.9,
  "120cm": 1.2,
  // Dual-height frames are shown at their taller (event) setting.
  dual_height: 1.0,
};

function platformHeightM(dimensions: DimensionsConfig): number {
  if (dimensions.platformHeightCustomCm !== undefined) {
    return safe(dimensions.platformHeightCustomCm, 90, 10, 200) / 100;
  }
  return PLATFORM_HEIGHT_M[dimensions.platformHeightPreset];
}

/* -------------------------------- Materials ------------------------------- */

const FRAME_MATERIALS: Record<
  StructureAndSafetyConfig["frameMaterial"],
  FrameMaterialParams
> = {
  steel_standard: { color: "#3d3d44", metalness: 0.55, roughness: 0.55 },
  steel_powder_coated: { color: "#1b1b1f", metalness: 0.4, roughness: 0.32 },
  steel_galvanized: { color: "#a7adb5", metalness: 0.95, roughness: 0.28 },
};

/* ------------------------------ Accessories ------------------------------- */

const STAIR_EDGES: Record<
  AccessAndAccessoriesConfig["stairPositions"][number],
  EdgePlacement
> = {
  near_red_corner: "+x",
  near_blue_corner: "-x",
  neutral_side_1: "+z",
  neutral_side_2: "-z",
};

/* --------------------------------- Builder -------------------------------- */

/** Map the full configurator state to render-ready scene parameters. */
export function buildSceneModel(state: RingConfiguratorState): RingSceneModel {
  const {
    equipmentType,
    dimensions,
    structureAndSafety,
    colorsAndBranding,
    accessAndAccessories,
  } = state;
  const isCage = equipmentType.equipmentType === "mma_cage";

  const fightW = safe(dimensions.fightAreaWidthFt, 20, 10, 40) * FT_TO_M;
  const fightL = safe(dimensions.fightAreaLengthFt, 20, 10, 40) * FT_TO_M;
  const outerW = Math.max(
    safe(dimensions.totalOuterSizeWidthFt, 24, 10, 60) * FT_TO_M,
    fightW + 0.4,
  );
  const outerL = Math.max(
    safe(dimensions.totalOuterSizeLengthFt, 24, 10, 60) * FT_TO_M,
    fightL + 0.4,
  );

  const ropeCount = Math.round(safe(structureAndSafety.ropeCount, 4, 2, 6));
  const ropeColors = Array.from(
    { length: ropeCount },
    (_, i) => colorsAndBranding.ropeColors[i] ?? "#c8102e",
  );

  const mesh = structureAndSafety.cageMeshSpec;

  const stylePreset = colorsAndBranding.stylePreset;

  return {
    kind: equipmentType.equipmentType,
    platform: {
      width: outerW,
      length: outerL,
      height: platformHeightM(dimensions),
    },
    fight: { width: fightW, length: fightL },
    canvasColor: colorsAndBranding.canvasColor,
    apronColor: "#1e1e23",
    frame: FRAME_MATERIALS[structureAndSafety.frameMaterial],
    cornerColors: {
      red: colorsAndBranding.cornerColorRed,
      blue: colorsAndBranding.cornerColorBlue,
      neutral: colorsAndBranding.cornerColorNeutral,
    },
    // 40 mm foam → 0.20 m visual pad depth; thicker foam reads as plusher pads.
    padDepth: 0.14 + safe(structureAndSafety.paddingThicknessMm, 40, 20, 100) / 650,
    ropes: isCage
      ? undefined
      : {
          colors: ropeColors,
          material: structureAndSafety.ropeMaterial ?? "PVC_covered",
        },
    cornerCushions: structureAndSafety.safetyOptions.includes("corner_cushions"),
    edgeProtection: structureAndSafety.safetyOptions.includes(
      "extra_edge_protection",
    ),
    cage: isCage
      ? {
          // ×3 visual exaggeration so the chain-link pattern reads at
          // viewing distance instead of dissolving into pixel noise.
          meshCellSize: (safe(mesh?.meshOpeningMm, 50, 30, 80) / 1000) * 3,
          // 4 mm wire → ~3 cm tube; the wireframe itself is fixed-width, so
          // bar gauge is conveyed through the rails and post caps.
          barRadius: (safe(mesh?.barThicknessMm, 4, 3, 8) / 1000) * 8,
          topEdgeProtection: mesh?.topEdgeProtection ?? true,
          doorCount: Math.round(safe(accessAndAccessories.cageDoorsCount, 1, 1, 4)),
          doubleLeaf: accessAndAccessories.cageDoorType === "double_leaf",
        }
      : undefined,
    stairs: {
      withHandrails: accessAndAccessories.stairType === "handrails",
      placements: accessAndAccessories.stairPositions.map(
        (position) => STAIR_EDGES[position],
      ),
    },
    // Subtle mood shift per style preset: PPV galas are spot-lit and moody,
    // amateur competitions are flat and bright.
    lighting:
      stylePreset === "ppv_event"
        ? { ambient: 0.25, key: 2.6 }
        : stylePreset === "amateur_competition"
          ? { ambient: 0.7, key: 1.6 }
          : { ambient: 0.5, key: 2.0 },
  };
}

/** Camera start position scaled to the configured footprint. */
export function suggestedCamera(model: RingSceneModel): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const spread = Math.max(model.platform.width, model.platform.length);
  const d = spread * 1.15 + 2.5;
  const y = model.platform.height + spread * 0.45 + 1.2;
  return {
    position: [d * 0.78, y, d * 0.78],
    target: [0, model.platform.height + 0.6, 0],
  };
}
