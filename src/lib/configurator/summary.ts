/* -------------------------------------------------------------------------- */
/*  Ring configurator — human-readable summary                                */
/*                                                                            */
/*  One source of truth for "what did I actually configure": rendered on the  */
/*  review step, in the live summary panel and stored on the cart line item.  */
/* -------------------------------------------------------------------------- */

import { fightAreaLabel } from "./defaults";
import {
  assemblyPreferenceOptions,
  brandingAssetTypeOptions,
  brandingPositionOptions,
  cageDoorDirectionOptions,
  cageDoorTypeOptions,
  cameraMountOptions,
  cornerAccessoryOptions,
  equipmentTypeOptions,
  federationOptions,
  floorBaseOptions,
  foamTypeOptions,
  frameMaterialOptions,
  frameTypeOptions,
  lightingRigOptions,
  locationOptions,
  optionLabel,
  platformHeightOptions,
  refereeOptionOptions,
  ropeMaterialOptions,
  safetyOptionOptions,
  stairPositionOptions,
  stairTypeOptions,
  stylePresetOptions,
  transportOptionOptions,
  usageModeOptions,
  usageOptions,
  type Option,
} from "./options";
import type { RingConfiguratorState, SummarySection } from "./types";

function listLabel<V extends string>(
  options: readonly Option<V>[],
  values: readonly V[],
  empty = "Brak",
): string {
  if (values.length === 0) return empty;
  return values.map((value) => optionLabel(options, value)).join(", ");
}

/** Full configuration as labelled sections, ready to render or serialize. */
export function summarizeConfiguration(
  state: RingConfiguratorState,
): SummarySection[] {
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

  const sections: SummarySection[] = [
    {
      group: "equipmentType",
      title: "Typ sprzętu",
      rows: [
        {
          label: "Konstrukcja",
          value: optionLabel(equipmentTypeOptions, equipmentType.equipmentType),
        },
        {
          label: "Przeznaczenie",
          value: optionLabel(usageOptions, equipmentType.usage),
        },
        {
          label: "Lokalizacja",
          value: optionLabel(locationOptions, equipmentType.location),
        },
        {
          label: "Zgodność z federacjami",
          value: listLabel(
            federationOptions,
            equipmentType.federationCompliance,
            "Nie dotyczy",
          ),
        },
      ],
    },
    {
      group: "dimensions",
      title: "Wymiary",
      rows: [
        { label: "Pole walki", value: fightAreaLabel(dimensions) },
        {
          label: "Wymiar całkowity",
          value: `${dimensions.totalOuterSizeWidthFt} × ${dimensions.totalOuterSizeLengthFt} ft`,
        },
        {
          label: "Wysokość podestu",
          value:
            dimensions.platformHeightCustomCm !== undefined
              ? `${dimensions.platformHeightCustomCm} cm (niestandardowa)`
              : optionLabel(
                  platformHeightOptions,
                  dimensions.platformHeightPreset,
                ),
        },
      ],
    },
    {
      group: "structureAndSafety",
      title: "Konstrukcja i bezpieczeństwo",
      rows: [
        {
          label: "Rama",
          value: `${optionLabel(frameTypeOptions, structureAndSafety.frameType)}, ${optionLabel(frameMaterialOptions, structureAndSafety.frameMaterial).toLowerCase()}`,
        },
        {
          label: "Blat podestu",
          value: optionLabel(floorBaseOptions, structureAndSafety.floorBase),
        },
        {
          label: "Pianka",
          value: `${optionLabel(foamTypeOptions, structureAndSafety.paddingFoamType)}, ${structureAndSafety.paddingThicknessMm} mm`,
        },
        ...(isCage
          ? [
              {
                label: "Siatka",
                value: structureAndSafety.cageMeshSpec
                  ? `drut ${structureAndSafety.cageMeshSpec.barThicknessMm} mm, oczko ${structureAndSafety.cageMeshSpec.meshOpeningMm} mm${structureAndSafety.cageMeshSpec.topEdgeProtection ? ", ochrona górnej krawędzi" : ""}`
                  : "—",
              },
            ]
          : [
              {
                label: "Liny",
                value: `${structureAndSafety.ropeCount ?? 4} szt., ${optionLabel(ropeMaterialOptions, structureAndSafety.ropeMaterial ?? "PVC_covered").toLowerCase()}`,
              },
            ]),
        {
          label: "Opcje bezpieczeństwa",
          value: listLabel(safetyOptionOptions, structureAndSafety.safetyOptions),
        },
      ],
    },
    {
      group: "colorsAndBranding",
      title: "Kolory i branding",
      rows: [
        {
          label: "Styl",
          value: optionLabel(stylePresetOptions, colorsAndBranding.stylePreset),
        },
        { label: "Mata", value: colorsAndBranding.canvasColor.toUpperCase() },
        ...(isCage
          ? []
          : [
              {
                label: "Liny (kolory)",
                value: colorsAndBranding.ropeColors
                  .map((color) => color.toUpperCase())
                  .join(", "),
              },
            ]),
        {
          label: "Narożniki",
          value: `czerwony ${colorsAndBranding.cornerColorRed.toUpperCase()}, niebieski ${colorsAndBranding.cornerColorBlue.toUpperCase()}, neutralne ${colorsAndBranding.cornerColorNeutral.toUpperCase()}`,
        },
        {
          label: "Branding",
          value:
            colorsAndBranding.brandingAssets.length === 0
              ? "Brak"
              : colorsAndBranding.brandingAssets
                  .map(
                    (asset) =>
                      `${optionLabel(brandingAssetTypeOptions, asset.type)} — ${optionLabel(brandingPositionOptions, asset.position).toLowerCase()}`,
                  )
                  .join("; "),
        },
      ],
    },
    {
      group: "accessAndAccessories",
      title: "Dostęp i akcesoria",
      rows: [
        {
          label: "Schodki",
          value: `${accessAndAccessories.stairSetsCount} × ${optionLabel(stairTypeOptions, accessAndAccessories.stairType).toLowerCase()} (${listLabel(stairPositionOptions, accessAndAccessories.stairPositions).toLowerCase()})`,
        },
        ...(isCage
          ? [
              {
                label: "Drzwi klatki",
                value: `${accessAndAccessories.cageDoorsCount ?? 1} × ${optionLabel(cageDoorTypeOptions, accessAndAccessories.cageDoorType ?? "single_leaf").toLowerCase()}, otwierane ${optionLabel(cageDoorDirectionOptions, accessAndAccessories.cageDoorOpenDirection ?? "outwards").toLowerCase()}`,
              },
            ]
          : []),
        {
          label: "Akcesoria narożne",
          value: listLabel(
            cornerAccessoryOptions,
            accessAndAccessories.cornerAccessories,
          ),
        },
        {
          label: "Strefa sędziowska",
          value: listLabel(
            refereeOptionOptions,
            accessAndAccessories.refereeAndRingSideOptions,
          ),
        },
      ],
    },
    {
      group: "mobilityAndInstallation",
      title: "Mobilność i montaż",
      rows: [
        {
          label: "Tryb użytkowania",
          value: optionLabel(usageModeOptions, mobilityAndInstallation.usageMode),
        },
        {
          label: "Montaż",
          value: optionLabel(
            assemblyPreferenceOptions,
            mobilityAndInstallation.assemblyTimePreference,
          ),
        },
        {
          label: "Transport",
          value: listLabel(
            transportOptionOptions,
            mobilityAndInstallation.transportOptions,
          ),
        },
        {
          label: "Wolna przestrzeń wokół",
          value: `min. ${mobilityAndInstallation.minClearSpaceAroundRingMeters} m`,
        },
      ],
    },
    {
      group: "eventIntegrations",
      title: "Integracje eventowe",
      rows: [
        {
          label: "Mocowania kamer",
          value: listLabel(cameraMountOptions, eventIntegrations.cameraMounts),
        },
        {
          label: "Oświetlenie",
          value: optionLabel(lightingRigOptions, eventIntegrations.lightingRig),
        },
        {
          label: "Banery wokół ringu",
          value: eventIntegrations.extraBannersAroundRing ? "Tak" : "Nie",
        },
      ],
    },
  ];

  return sections;
}
