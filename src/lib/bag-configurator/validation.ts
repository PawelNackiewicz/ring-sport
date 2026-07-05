/* -------------------------------------------------------------------------- */
/*  Bag configurator — per-step validation                                    */
/*                                                                            */
/*  Pure functions: step id + state in, field errors out. The wizard blocks   */
/*  "next" while the current step has errors; the review step re-checks       */
/*  everything before allowing add-to-cart.                                   */
/* -------------------------------------------------------------------------- */

import {
  customWeightRange,
  effectiveWeightKg,
  MOUNTING_MAX_WEIGHT_KG,
} from "./weight";
import type {
  BagConfiguratorState,
  BagConfiguratorStepId,
  BagStepErrors,
} from "./types";

export const BAG_LIMITS = {
  heightCm: { min: 40, max: 250 },
  diameterCm: { min: 20, max: 60 },
  personalizationTextLength: { min: 1, max: 24 },
} as const;

function requireRange(
  errors: BagStepErrors,
  field: string,
  value: number | undefined,
  { min, max }: { min: number; max: number },
  label: string,
) {
  if (value === undefined || Number.isNaN(value)) {
    errors[field] = `Podaj ${label}.`;
  } else if (value < min || value > max) {
    errors[field] = `${label[0].toUpperCase()}${label.slice(1)} musi być w zakresie ${min}–${max}.`;
  }
}

function validateDimensions(state: BagConfiguratorState): BagStepErrors {
  const errors: BagStepErrors = {};
  if (state.dimensions.sizePreset === "custom") {
    requireRange(
      errors,
      "heightCm",
      state.dimensions.heightCm,
      BAG_LIMITS.heightCm,
      "wysokość worka (cm)",
    );
    requireRange(
      errors,
      "diameterCm",
      state.dimensions.diameterCm,
      BAG_LIMITS.diameterCm,
      "średnicę worka (cm)",
    );
  }
  return errors;
}

function validateMaterials(state: BagConfiguratorState): BagStepErrors {
  const errors: BagStepErrors = {};
  const materials = state.materialsAndFill;

  if (materials.filling !== "unfilled" && materials.weightMode === "custom") {
    const range = customWeightRange(state);
    requireRange(
      errors,
      "customWeightKg",
      materials.customWeightKg,
      range,
      `wagę docelową (kg)`,
    );
  }

  return errors;
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

function validateDesign(state: BagConfiguratorState): BagStepErrors {
  const errors: BagStepErrors = {};
  const design = state.colorsAndDesign;
  if (!HEX_COLOR.test(design.baseColor)) {
    errors.baseColor = "Wybierz kolor bazowy.";
  }
  if (design.pattern !== "solid" && !HEX_COLOR.test(design.accentColor)) {
    errors.accentColor = "Wybierz kolor akcentu.";
  }
  return errors;
}

function validatePersonalization(state: BagConfiguratorState): BagStepErrors {
  const errors: BagStepErrors = {};
  state.personalization.assets.forEach((asset, index) => {
    if (asset.kind === "club_logo" && !asset.fileRef?.trim()) {
      errors[`assets.${index}.fileRef`] =
        "Dodaj plik z grafiką lub usuń pozycję.";
    }
    if (asset.kind === "custom_text") {
      const text = asset.text?.trim() ?? "";
      if (
        text.length < BAG_LIMITS.personalizationTextLength.min ||
        text.length > BAG_LIMITS.personalizationTextLength.max
      ) {
        errors[`assets.${index}.text`] =
          `Tekst musi mieć od ${BAG_LIMITS.personalizationTextLength.min} do ${BAG_LIMITS.personalizationTextLength.max} znaków.`;
      }
    }
  });
  return errors;
}

function validateMounting(state: BagConfiguratorState): BagStepErrors {
  const errors: BagStepErrors = {};
  const weight = effectiveWeightKg(state);
  const limit = MOUNTING_MAX_WEIGHT_KG[state.mounting.mountingType];
  if (weight > limit) {
    errors.mountingType = `Ten montaż udźwignie maks. ${limit} kg, a skonfigurowany worek waży ok. ${weight} kg. Wybierz montaż sufitowy albo zmniejsz wagę.`;
  }
  return errors;
}

/** Validate a single wizard step. Steps with only pre-set choices never fail. */
export function validateBagStep(
  step: BagConfiguratorStepId,
  state: BagConfiguratorState,
): BagStepErrors {
  switch (step) {
    case "dimensions":
      return validateDimensions(state);
    case "materialsAndFill":
      return validateMaterials(state);
    case "colorsAndDesign":
      return validateDesign(state);
    case "personalization":
      return validatePersonalization(state);
    case "mounting":
      return validateMounting(state);
    case "review":
      return {
        ...validateDimensions(state),
        ...validateMaterials(state),
        ...validateDesign(state),
        ...validatePersonalization(state),
        ...validateMounting(state),
      };
    default:
      return {};
  }
}

export function isBagStepValid(
  step: BagConfiguratorStepId,
  state: BagConfiguratorState,
): boolean {
  return Object.keys(validateBagStep(step, state)).length === 0;
}
