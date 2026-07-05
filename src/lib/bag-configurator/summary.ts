/* -------------------------------------------------------------------------- */
/*  Bag configurator — human-readable summary                                 */
/*                                                                            */
/*  One source of truth for "what did I actually configure": rendered on the  */
/*  review step, in the live summary panel and stored on the cart line item.  */
/* -------------------------------------------------------------------------- */

import { bagSizeLabel } from "./defaults";
import {
  bagShapeOptions,
  bagStylePresetOptions,
  bagUsageOptions,
  disciplineOptions,
  fillingOptions,
  firmnessOptions,
  mountingTypeOptions,
  optionLabel,
  patternOptions,
  personalizationKindOptions,
  personalizationPositionOptions,
  reinforcementOptions,
  shellMaterialOptions,
  suspensionOptions,
  techniqueOptions,
  type Option,
} from "./options";
import { effectiveWeightKg, recommendedWeightKg } from "./weight";
import type { BagConfiguratorState, BagSummarySection } from "./types";

function listLabel<V extends string>(
  options: readonly Option<V>[],
  values: readonly V[],
  empty = "Brak",
): string {
  if (values.length === 0) return empty;
  return values.map((value) => optionLabel(options, value)).join(", ");
}

/** Full configuration as labelled sections, ready to render or serialize. */
export function summarizeBagConfiguration(
  state: BagConfiguratorState,
): BagSummarySection[] {
  const {
    bagType,
    dimensions,
    materialsAndFill,
    colorsAndDesign,
    personalization,
    mounting,
  } = state;
  const weight = effectiveWeightKg(state);
  const isCustomWeight =
    materialsAndFill.filling !== "unfilled" &&
    materialsAndFill.weightMode === "custom" &&
    weight !== recommendedWeightKg(state);

  return [
    {
      group: "bagType",
      title: "Typ worka",
      rows: [
        {
          label: "Kształt",
          value: optionLabel(bagShapeOptions, bagType.bagShape),
        },
        {
          label: "Dyscyplina",
          value: optionLabel(disciplineOptions, bagType.discipline),
        },
        {
          label: "Użytkowanie",
          value: optionLabel(bagUsageOptions, bagType.usage),
        },
      ],
    },
    {
      group: "dimensions",
      title: "Wymiary",
      rows: [{ label: "Rozmiar", value: bagSizeLabel(dimensions) }],
    },
    {
      group: "materialsAndFill",
      title: "Materiały i wypełnienie",
      rows: [
        {
          label: "Poszycie",
          value: optionLabel(
            shellMaterialOptions,
            materialsAndFill.shellMaterial,
          ),
        },
        {
          label: "Wypełnienie",
          value:
            materialsAndFill.filling === "unfilled"
              ? optionLabel(fillingOptions, materialsAndFill.filling)
              : `${optionLabel(fillingOptions, materialsAndFill.filling)}, ${optionLabel(firmnessOptions, materialsAndFill.firmness).toLowerCase()}`,
        },
        {
          label: "Waga",
          value:
            materialsAndFill.filling === "unfilled"
              ? `ok. ${weight} kg (bez wypełnienia)`
              : `ok. ${weight} kg${isCustomWeight ? " (docelowa)" : ""}`,
        },
        {
          label: "Wzmocnienia",
          value: listLabel(
            reinforcementOptions,
            materialsAndFill.reinforcements,
          ),
        },
      ],
    },
    {
      group: "colorsAndDesign",
      title: "Kolory i wzór",
      rows: [
        {
          label: "Styl",
          value: optionLabel(bagStylePresetOptions, colorsAndDesign.stylePreset),
        },
        {
          label: "Wzór",
          value: optionLabel(patternOptions, colorsAndDesign.pattern),
        },
        {
          label: "Kolory",
          value:
            colorsAndDesign.pattern === "solid"
              ? `baza ${colorsAndDesign.baseColor.toUpperCase()}, denka ${colorsAndDesign.capColor.toUpperCase()}`
              : `baza ${colorsAndDesign.baseColor.toUpperCase()}, akcent ${colorsAndDesign.accentColor.toUpperCase()}, denka ${colorsAndDesign.capColor.toUpperCase()}`,
        },
      ],
    },
    {
      group: "personalization",
      title: "Personalizacja",
      rows: [
        {
          label: "Nadruki i hafty",
          value:
            personalization.assets.length === 0
              ? "Brak"
              : personalization.assets
                  .map((asset) => {
                    const what =
                      asset.kind === "custom_text"
                        ? `„${asset.text?.trim() || "…"}”`
                        : optionLabel(personalizationKindOptions, asset.kind);
                    return `${what} — ${optionLabel(techniqueOptions, asset.technique).toLowerCase()}, ${optionLabel(personalizationPositionOptions, asset.position).toLowerCase()}`;
                  })
                  .join("; "),
        },
      ],
    },
    {
      group: "mounting",
      title: "Montaż",
      rows: [
        {
          label: "Mocowanie",
          value: optionLabel(mountingTypeOptions, mounting.mountingType),
        },
        {
          label: "Zawiesie",
          value: optionLabel(suspensionOptions, mounting.suspension),
        },
        {
          label: "Akcesoria",
          value:
            [
              mounting.swivel ? "krętlik" : null,
              mounting.springDamper ? "sprężyna tłumiąca" : null,
              mounting.bottomAnchor ? "kotwienie dolne" : null,
            ]
              .filter(Boolean)
              .join(", ") || "Brak",
        },
      ],
    },
  ];
}
