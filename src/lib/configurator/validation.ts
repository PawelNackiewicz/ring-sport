/* -------------------------------------------------------------------------- */
/*  Ring configurator — per-step validation                                   */
/*                                                                            */
/*  Pure functions: step id + state in, field errors out. The wizard blocks   */
/*  "next" while the current step has errors; the review step re-checks       */
/*  everything before allowing add-to-cart.                                   */
/* -------------------------------------------------------------------------- */

import type {
  ConfiguratorStepId,
  RingConfiguratorState,
  StepErrors,
} from "./types";

export const LIMITS = {
  fightAreaFt: { min: 12, max: 40 },
  outerSizeFt: { min: 12, max: 60 },
  platformHeightCm: { min: 20, max: 200 },
  paddingThicknessMm: { min: 20, max: 100 },
  ropeCount: { min: 2, max: 6 },
  meshBarThicknessMm: { min: 3, max: 8 },
  meshOpeningMm: { min: 30, max: 80 },
  stairSets: { min: 1, max: 3 },
  cageDoors: { min: 1, max: 4 },
  clearSpaceMeters: { min: 0.5, max: 10 },
} as const;

function requireRange(
  errors: StepErrors,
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

function validateDimensions(state: RingConfiguratorState): StepErrors {
  const errors: StepErrors = {};
  const dimensions = state.dimensions;

  if (dimensions.fightAreaSizePreset === "custom") {
    requireRange(
      errors,
      "fightAreaWidthFt",
      dimensions.fightAreaWidthFt,
      LIMITS.fightAreaFt,
      "szerokość pola walki (ft)",
    );
    requireRange(
      errors,
      "fightAreaLengthFt",
      dimensions.fightAreaLengthFt,
      LIMITS.fightAreaFt,
      "długość pola walki (ft)",
    );
  }

  requireRange(
    errors,
    "totalOuterSizeWidthFt",
    dimensions.totalOuterSizeWidthFt,
    LIMITS.outerSizeFt,
    "szerokość całkowitą (ft)",
  );
  requireRange(
    errors,
    "totalOuterSizeLengthFt",
    dimensions.totalOuterSizeLengthFt,
    LIMITS.outerSizeFt,
    "długość całkowitą (ft)",
  );

  const width = dimensions.fightAreaWidthFt;
  const length = dimensions.fightAreaLengthFt;
  if (
    width !== undefined &&
    !errors.totalOuterSizeWidthFt &&
    dimensions.totalOuterSizeWidthFt < width
  ) {
    errors.totalOuterSizeWidthFt =
      "Wymiar całkowity nie może być mniejszy niż pole walki.";
  }
  if (
    length !== undefined &&
    !errors.totalOuterSizeLengthFt &&
    dimensions.totalOuterSizeLengthFt < length
  ) {
    errors.totalOuterSizeLengthFt =
      "Wymiar całkowity nie może być mniejszy niż pole walki.";
  }

  if (dimensions.platformHeightCustomCm !== undefined) {
    requireRange(
      errors,
      "platformHeightCustomCm",
      dimensions.platformHeightCustomCm,
      LIMITS.platformHeightCm,
      "wysokość podestu (cm)",
    );
  }

  return errors;
}

function validateStructure(state: RingConfiguratorState): StepErrors {
  const errors: StepErrors = {};
  const structure = state.structureAndSafety;
  const isCage = state.equipmentType.equipmentType === "mma_cage";

  requireRange(
    errors,
    "paddingThicknessMm",
    structure.paddingThicknessMm,
    LIMITS.paddingThicknessMm,
    "grubość pianki (mm)",
  );

  if (isCage) {
    requireRange(
      errors,
      "cageMeshSpec.barThicknessMm",
      structure.cageMeshSpec?.barThicknessMm,
      LIMITS.meshBarThicknessMm,
      "grubość drutu siatki (mm)",
    );
    requireRange(
      errors,
      "cageMeshSpec.meshOpeningMm",
      structure.cageMeshSpec?.meshOpeningMm,
      LIMITS.meshOpeningMm,
      "oczko siatki (mm)",
    );
  } else {
    requireRange(
      errors,
      "ropeCount",
      structure.ropeCount,
      LIMITS.ropeCount,
      "liczbę lin",
    );
  }

  return errors;
}

const HEX_COLOR = /^#[0-9a-f]{6}$/i;

function validateBranding(state: RingConfiguratorState): StepErrors {
  const errors: StepErrors = {};
  const branding = state.colorsAndBranding;

  if (!HEX_COLOR.test(branding.canvasColor)) {
    errors.canvasColor = "Wybierz kolor maty.";
  }
  branding.brandingAssets.forEach((asset, index) => {
    if (!asset.fileRef.trim()) {
      errors[`brandingAssets.${index}.fileRef`] =
        "Dodaj plik z grafiką lub usuń pozycję.";
    }
  });

  return errors;
}

function validateAccess(state: RingConfiguratorState): StepErrors {
  const errors: StepErrors = {};
  const access = state.accessAndAccessories;
  const isCage = state.equipmentType.equipmentType === "mma_cage";

  requireRange(
    errors,
    "stairSetsCount",
    access.stairSetsCount,
    LIMITS.stairSets,
    "liczbę kompletów schodków",
  );
  if (!errors.stairSetsCount && access.stairPositions.length !== access.stairSetsCount) {
    errors.stairPositions = `Wskaż ${access.stairSetsCount} ${
      access.stairSetsCount === 1 ? "pozycję" : "pozycje"
    } schodków (wybrano ${access.stairPositions.length}).`;
  }

  if (isCage) {
    requireRange(
      errors,
      "cageDoorsCount",
      access.cageDoorsCount,
      LIMITS.cageDoors,
      "liczbę drzwi",
    );
  }

  return errors;
}

function validateMobility(state: RingConfiguratorState): StepErrors {
  const errors: StepErrors = {};
  requireRange(
    errors,
    "minClearSpaceAroundRingMeters",
    state.mobilityAndInstallation.minClearSpaceAroundRingMeters,
    LIMITS.clearSpaceMeters,
    "wolną przestrzeń wokół ringu (m)",
  );
  return errors;
}

/** Validate a single wizard step. Steps with only pre-set choices never fail. */
export function validateStep(
  step: ConfiguratorStepId,
  state: RingConfiguratorState,
): StepErrors {
  switch (step) {
    case "dimensions":
      return validateDimensions(state);
    case "structureAndSafety":
      return validateStructure(state);
    case "colorsAndBranding":
      return validateBranding(state);
    case "accessAndAccessories":
      return validateAccess(state);
    case "mobilityAndInstallation":
      return validateMobility(state);
    case "review":
      return {
        ...validateDimensions(state),
        ...validateStructure(state),
        ...validateBranding(state),
        ...validateAccess(state),
        ...validateMobility(state),
      };
    default:
      return {};
  }
}

export function isStepValid(
  step: ConfiguratorStepId,
  state: RingConfiguratorState,
): boolean {
  return Object.keys(validateStep(step, state)).length === 0;
}
