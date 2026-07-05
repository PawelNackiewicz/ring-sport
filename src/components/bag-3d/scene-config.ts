/* -------------------------------------------------------------------------- */
/*  Bag 3D — configuration → scene mapping                                    */
/*                                                                            */
/*  Pure module (no three.js imports): translates BagConfiguratorState into   */
/*  a `BagSceneModel` — dimensions in meters, resolved colors, material       */
/*  parameters and a rotational silhouette profile. Every numeric input is    */
/*  clamped so half-typed values (NaN, empty custom fields) can never         */
/*  produce a broken scene.                                                   */
/* -------------------------------------------------------------------------- */

import { effectiveWeightKg } from "@/lib/bag-configurator/weight";
import type {
  BagConfiguratorState,
  BagTypeConfig,
  ColorsAndDesignConfig,
  MaterialsAndFillConfig,
  MountingConfig,
} from "@/lib/bag-configurator/types";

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
  const n =
    typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return clamp(n, min, max);
}

/* --------------------------------- Types ---------------------------------- */

export type ShellMaterialParams = { roughness: number; metalness: number };

/** One colored lathe band of the bag body: t ∈ [0,1] runs bottom → top. */
export type BagBand = { tFrom: number; tTo: number; color: string };

/**
 * Everything the 3D model needs, pre-resolved. `BagModel` renders
 * exclusively from this — it never touches BagConfiguratorState.
 */
export type BagSceneModel = {
  shape: BagTypeConfig["bagShape"];
  /** Bag body size in meters (radius = the widest point). */
  height: number;
  radius: number;
  /** Bottom of the bag above the floor, meters. */
  clearance: number;
  bands: BagBand[];
  /** Vertical panels override band colors with alternating wedges. */
  verticalPanels: { colors: [string, string] } | null;
  capColor: string;
  shell: ShellMaterialParams;
  suspension: {
    kind: MountingConfig["suspension"];
    swivel: boolean;
    springDamper: boolean;
  };
  mounting: MountingConfig["mountingType"];
  bottomAnchor: boolean;
  /** Personalization patch on the body front (and back for both sides). */
  badge: { t: number; bothSides: boolean } | null;
  weightKg: number;
  /** Style-preset driven scene mood. */
  lighting: { ambient: number; key: number };
};

/* -------------------------------- Silhouette ------------------------------- */

/** Quarter-circle rounding that closes the profile at both ends. */
function closeEnds(t: number, w: number): number {
  if (t < w) {
    const d = (w - t) / w;
    return Math.sqrt(Math.max(0, 1 - d * d));
  }
  if (t > 1 - w) {
    const d = (t - (1 - w)) / w;
    return Math.sqrt(Math.max(0, 1 - d * d));
  }
  return 1;
}

/**
 * Radius multiplier (0–1 of the max radius) along the bag, t = 0 at the
 * bottom, t = 1 at the top. Shapes close to ~0 at both ends so lathe
 * surfaces come out watertight and naturally rounded.
 */
export function bagProfile(
  shape: BagTypeConfig["bagShape"],
  t: number,
): number {
  const x = clamp(t, 0, 1);
  switch (shape) {
    case "classic":
      return closeEnds(x, 0.07);
    case "muay_thai":
      return closeEnds(x, 0.045);
    case "teardrop":
      // Bulge low, narrowing towards the hanging point.
      return Math.sin(Math.PI * Math.pow(1 - x, 1.4)) ** 0.9;
    case "wrecking_ball":
      // Squat, flattened sphere.
      return Math.sin(Math.PI * x) ** 0.55;
    case "uppercut_angle":
      // Slim trunk widening towards the top.
      return (0.7 + 0.3 * x) * closeEnds(x, 0.08);
  }
}

/** Sample the profile over a t-range as [radius, y] pairs in meters. */
export function sampleProfile(
  model: Pick<BagSceneModel, "shape" | "height" | "radius">,
  tFrom: number,
  tTo: number,
): Array<[number, number]> {
  const steps = Math.max(8, Math.ceil((tTo - tFrom) * 48));
  return Array.from({ length: steps + 1 }, (_, i) => {
    const t = tFrom + ((tTo - tFrom) * i) / steps;
    // Tiny floor keeps end rings non-degenerate for lathe normals.
    const r = Math.max(model.radius * bagProfile(model.shape, t), 0.004);
    return [r, model.height * t];
  });
}

/* ------------------------------- Dimensions ------------------------------- */

/** Bottom-of-bag height above the floor — how each bag is hung in practice. */
const CLEARANCE_M: Record<BagTypeConfig["bagShape"], number> = {
  classic: 0.7,
  muay_thai: 0.25,
  teardrop: 1.05,
  wrecking_ball: 1.0,
  uppercut_angle: 0.8,
};

function clearanceM(bagType: BagTypeConfig): number {
  // Kickers work the full length, so a classic bag hangs lower for them.
  if (
    bagType.bagShape === "classic" &&
    (bagType.discipline === "kickboxing" || bagType.discipline === "mma")
  ) {
    return 0.45;
  }
  return CLEARANCE_M[bagType.bagShape];
}

/* -------------------------------- Materials ------------------------------- */

const SHELL_MATERIALS: Record<
  MaterialsAndFillConfig["shellMaterial"],
  ShellMaterialParams
> = {
  tarpaulin_pvc: { roughness: 0.38, metalness: 0.05 },
  synthetic_leather_pu: { roughness: 0.5, metalness: 0.02 },
  cordura: { roughness: 0.92, metalness: 0 },
  natural_leather: { roughness: 0.6, metalness: 0.02 },
};

/* --------------------------------- Pattern -------------------------------- */

/** The body between the caps; caps are always rendered in `capColor`. */
const CAP_T = 0.09;

function patternBands(design: ColorsAndDesignConfig): BagBand[] {
  const { pattern, baseColor, accentColor, capColor } = design;
  const caps: BagBand[] = [
    { tFrom: 0, tTo: CAP_T, color: capColor },
    { tFrom: 1 - CAP_T, tTo: 1, color: capColor },
  ];
  const body = (from: number, to: number, color: string): BagBand => ({
    tFrom: from,
    tTo: to,
    color,
  });

  switch (pattern) {
    case "horizontal_stripes": {
      const stripes = 6;
      const bands = Array.from({ length: stripes }, (_, i) => {
        const from = CAP_T + ((1 - 2 * CAP_T) * i) / stripes;
        const to = CAP_T + ((1 - 2 * CAP_T) * (i + 1)) / stripes;
        return body(from, to, i % 2 === 0 ? baseColor : accentColor);
      });
      return [...caps, ...bands];
    }
    case "two_tone":
      return [
        ...caps,
        body(CAP_T, 0.5, accentColor),
        body(0.5, 1 - CAP_T, baseColor),
      ];
    // Vertical panels keep a single band; the wedges recolor it in the model.
    case "vertical_panels":
    case "solid":
    default:
      return [...caps, body(CAP_T, 1 - CAP_T, baseColor)];
  }
}

/* --------------------------------- Builder -------------------------------- */

/** Map the full configurator state to render-ready scene parameters. */
export function buildBagSceneModel(state: BagConfiguratorState): BagSceneModel {
  const { bagType, dimensions, materialsAndFill, colorsAndDesign, mounting } =
    state;

  const height = safe(dimensions.heightCm, 120, 40, 250) / 100;
  const radius = safe(dimensions.diameterCm, 35, 20, 60) / 200;

  const stylePreset = colorsAndDesign.stylePreset;
  const assets = state.personalization.assets;
  const firstAsset = assets[0];

  return {
    shape: bagType.bagShape,
    height,
    radius,
    clearance: clearanceM(bagType),
    bands: patternBands(colorsAndDesign),
    verticalPanels:
      colorsAndDesign.pattern === "vertical_panels"
        ? {
            colors: [colorsAndDesign.baseColor, colorsAndDesign.accentColor],
          }
        : null,
    capColor: colorsAndDesign.capColor,
    shell: SHELL_MATERIALS[materialsAndFill.shellMaterial],
    suspension: {
      kind: mounting.suspension,
      swivel: mounting.swivel,
      springDamper: mounting.springDamper,
    },
    mounting: mounting.mountingType,
    bottomAnchor: mounting.bottomAnchor,
    badge: firstAsset
      ? {
          t: firstAsset.position === "top_band" ? 0.82 : 0.58,
          bothSides: firstAsset.position === "both_sides",
        }
      : null,
    weightKg: effectiveWeightKg(state),
    // Subtle mood shift per style preset: retro is warm, competition is flat
    // and bright, dark presets get a moodier key light.
    lighting:
      stylePreset === "retro_leather"
        ? { ambient: 0.55, key: 1.8 }
        : stylePreset === "competition_blue"
          ? { ambient: 0.7, key: 1.6 }
          : { ambient: 0.45, key: 2.2 },
  };
}

/* --------------------------------- Camera --------------------------------- */

/** Total scene height: bag top plus suspension hardware and mount. */
export function mountTopY(model: BagSceneModel): number {
  return model.clearance + model.height + 0.42;
}

/** Camera start position scaled to the configured bag. */
export function suggestedCamera(model: BagSceneModel): {
  position: [number, number, number];
  target: [number, number, number];
} {
  const top = mountTopY(model);
  const spread = Math.max(top * 1.05, model.radius * 7, 1.9);
  const targetY = model.clearance + model.height * 0.5 + 0.15;
  return {
    position: [spread * 1.05, targetY + top * 0.3, spread * 1.3],
    target: [0, targetY, 0],
  };
}
