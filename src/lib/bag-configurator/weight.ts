/* -------------------------------------------------------------------------- */
/*  Bag configurator — volume & weight model                                  */
/*                                                                            */
/*  Weight follows physics instead of a lookup table: cylinder volume from    */
/*  the configured dimensions, corrected per shape (a teardrop holds less     */
/*  than a full cylinder), times the filling density and firmness packing.    */
/*  Every input is clamped so half-typed values never produce NaN.            */
/* -------------------------------------------------------------------------- */

import type { BagConfiguratorState, BagTypeConfig, MaterialsAndFillConfig } from "./types";

function safe(value: number | undefined, fallback: number, min: number, max: number): number {
  const n = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return Math.min(Math.max(n, min), max);
}

/** How much of the bounding cylinder each silhouette actually occupies. */
const SHAPE_VOLUME_FACTOR: Record<BagTypeConfig["bagShape"], number> = {
  classic: 1,
  muay_thai: 1,
  teardrop: 0.55,
  wrecking_ball: 0.8,
  uppercut_angle: 0.9, // narrow trunk, wide top
};

/** Filling density in kg per liter (matches the option descriptions). */
const FILLING_DENSITY_KG_PER_L: Record<MaterialsAndFillConfig["filling"], number> = {
  unfilled: 0,
  textile_cut: 0.28,
  rubber_foam_granulate: 0.33,
  sand_textile_layers: 0.38,
};

const FIRMNESS_PACKING: Record<MaterialsAndFillConfig["firmness"], number> = {
  soft: 0.85,
  medium: 1,
  hard: 1.15,
};

/** Empty-shell weight — cover, seams and suspension loops. */
function shellWeightKg(heightCm: number, diameterCm: number): number {
  return 2 + (heightCm * diameterCm) / 2500;
}

/** Usable filling volume in liters for the configured shape and size. */
export function bagVolumeL(state: BagConfiguratorState): number {
  const heightCm = safe(state.dimensions.heightCm, 120, 40, 250);
  const diameterCm = safe(state.dimensions.diameterCm, 35, 20, 60);
  const radiusDm = diameterCm / 20;
  const cylinderL = Math.PI * radiusDm * radiusDm * (heightCm / 10);
  return cylinderL * SHAPE_VOLUME_FACTOR[state.bagType.bagShape];
}

/** Weight implied by dimensions, filling and firmness (kg, rounded). */
export function recommendedWeightKg(state: BagConfiguratorState): number {
  const { filling, firmness } = state.materialsAndFill;
  const fillKg =
    bagVolumeL(state) * FILLING_DENSITY_KG_PER_L[filling] * FIRMNESS_PACKING[firmness];
  const heightCm = safe(state.dimensions.heightCm, 120, 40, 250);
  const diameterCm = safe(state.dimensions.diameterCm, 35, 20, 60);
  return Math.round(fillKg + shellWeightKg(heightCm, diameterCm));
}

/** Range accepted for a custom target weight (packing can only stretch so far). */
export function customWeightRange(state: BagConfiguratorState): {
  min: number;
  max: number;
} {
  const recommended = recommendedWeightKg(state);
  return {
    min: Math.max(5, Math.round(recommended * 0.6)),
    max: Math.min(120, Math.round(recommended * 1.4)),
  };
}

/** The weight the order ships at: custom override or the recommendation. */
export function effectiveWeightKg(state: BagConfiguratorState): number {
  const { weightMode, customWeightKg, filling } = state.materialsAndFill;
  if (filling === "unfilled") {
    return Math.round(
      shellWeightKg(
        safe(state.dimensions.heightCm, 120, 40, 250),
        safe(state.dimensions.diameterCm, 35, 20, 60),
      ),
    );
  }
  if (weightMode === "custom" && customWeightKg !== undefined) {
    const { min, max } = customWeightRange(state);
    return Math.round(safe(customWeightKg, recommendedWeightKg(state), min, max));
  }
  return recommendedWeightKg(state);
}

/** Static load limits per mounting type (kg) — checked in validation. */
export const MOUNTING_MAX_WEIGHT_KG = {
  ceiling: 150,
  wall_bracket: 70,
  freestanding_frame: 90,
} as const;
