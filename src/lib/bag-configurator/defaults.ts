/* -------------------------------------------------------------------------- */
/*  Bag configurator — default state, style presets and normalization         */
/* -------------------------------------------------------------------------- */

import { isPresetAvailable, presetDimensions, sizePresetsFor } from "./options";
import type {
  BagConfiguratorState,
  BagDimensionsConfig,
  ColorsAndDesignConfig,
} from "./types";

/** A sensible, fully-valid starting configuration: 120×35 cm home boxing bag. */
export function createDefaultBagState(): BagConfiguratorState {
  return {
    bagType: {
      bagShape: "classic",
      discipline: "boxing",
      usage: "home",
    },
    dimensions: {
      sizePreset: "h120_d35",
      heightCm: 120,
      diameterCm: 35,
    },
    materialsAndFill: {
      shellMaterial: "tarpaulin_pvc",
      filling: "textile_cut",
      firmness: "medium",
      weightMode: "recommended",
      reinforcements: ["double_stitching"],
    },
    colorsAndDesign: {
      pattern: "solid",
      baseColor: "#17171a",
      accentColor: "#c8102e",
      capColor: "#c8102e",
      stylePreset: "classic_black",
    },
    personalization: {
      assets: [],
    },
    mounting: {
      mountingType: "ceiling",
      suspension: "chain_4point",
      swivel: true,
      springDamper: false,
      bottomAnchor: false,
    },
  };
}

/* ------------------------------ Style presets ----------------------------- */

type DesignColors = Pick<
  ColorsAndDesignConfig,
  "pattern" | "baseColor" | "accentColor" | "capColor"
>;

const STYLE_PRESET_DESIGNS: Record<
  Exclude<ColorsAndDesignConfig["stylePreset"], "custom">,
  DesignColors
> = {
  classic_black: {
    pattern: "solid",
    baseColor: "#17171a",
    accentColor: "#c8102e",
    capColor: "#c8102e",
  },
  club_red: {
    pattern: "vertical_panels",
    baseColor: "#2b2b30",
    accentColor: "#c8102e",
    capColor: "#17171a",
  },
  retro_leather: {
    pattern: "two_tone",
    baseColor: "#6b3f23",
    accentColor: "#f5f5f4",
    capColor: "#3d2413",
  },
  competition_blue: {
    pattern: "horizontal_stripes",
    baseColor: "#1f4e9c",
    accentColor: "#f5f5f4",
    capColor: "#17171a",
  },
};

/** Pattern and colors implied by a style preset. */
export function bagStylePresetDesign(
  preset: Exclude<ColorsAndDesignConfig["stylePreset"], "custom">,
): DesignColors {
  return { ...STYLE_PRESET_DESIGNS[preset] };
}

/* ------------------------------ Normalization ----------------------------- */

/**
 * Repair cross-field invariants after any update:
 * - a non-custom size preset dictates height and diameter,
 * - changing the bag shape re-targets the preset to one the shape offers,
 * - embossing personalization only survives on natural leather.
 *
 * Kept pure so the reducer can call it on every transition.
 */
export function normalizeBagState(
  state: BagConfiguratorState,
): BagConfiguratorState {
  let next = state;

  if (!isPresetAvailable(next.dimensions.sizePreset, next.bagType.bagShape)) {
    const fallback = sizePresetsFor(next.bagType.bagShape)[0];
    next = {
      ...next,
      dimensions: { ...next.dimensions, sizePreset: fallback.value },
    };
  }

  const preset = presetDimensions(next.dimensions.sizePreset);
  if (
    preset &&
    (next.dimensions.heightCm !== preset.heightCm ||
      next.dimensions.diameterCm !== preset.diameterCm)
  ) {
    next = {
      ...next,
      dimensions: {
        ...next.dimensions,
        heightCm: preset.heightCm,
        diameterCm: preset.diameterCm,
      },
    };
  }

  if (
    next.materialsAndFill.shellMaterial !== "natural_leather" &&
    next.personalization.assets.some((asset) => asset.technique === "embossing")
  ) {
    next = {
      ...next,
      personalization: {
        assets: next.personalization.assets.map((asset) =>
          asset.technique === "embossing"
            ? { ...asset, technique: "embroidery" }
            : asset,
        ),
      },
    };
  }

  return next;
}

/* -------------------------------- Dimensions ------------------------------- */

/** "120 × ⌀ 35 cm" from whatever dimensions are set. */
export function bagSizeLabel(dimensions: BagDimensionsConfig): string {
  if (
    !Number.isFinite(dimensions.heightCm) ||
    !Number.isFinite(dimensions.diameterCm)
  ) {
    return "—";
  }
  return `${dimensions.heightCm} × ⌀ ${dimensions.diameterCm} cm`;
}
