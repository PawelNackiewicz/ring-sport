/* -------------------------------------------------------------------------- */
/*  Bag configurator — option catalogs                                        */
/*                                                                            */
/*  Every choice the wizard offers, as data. Steps render straight from these */
/*  lists, so adding an option is a one-line change here (plus its price rule */
/*  in pricing.ts when it costs something).                                   */
/* -------------------------------------------------------------------------- */

// Reuse the generic option primitives so both wizards share form components.
import { optionLabel, type Option } from "@/lib/configurator/options";

import type {
  BagSizePresetId,
  BagTypeConfig,
  ColorsAndDesignConfig,
  MaterialsAndFillConfig,
  MountingConfig,
  PersonalizationAsset,
} from "./types";

export { optionLabel, type Option };

/* ------------------------------- 1. Bag type ------------------------------ */

export const bagShapeOptions: readonly Option<BagTypeConfig["bagShape"]>[] = [
  {
    value: "classic",
    label: "Klasyczny worek",
    description: "Cylindryczny worek treningowy — praca pięściami, uniwersalny.",
  },
  {
    value: "muay_thai",
    label: "Muay thai („banan”)",
    description: "Długi i smukły — low kicki, kolana, pełny zakres kopnięć.",
  },
  {
    value: "teardrop",
    label: "Łezka (teardrop)",
    description: "Kształt kropli — uppercuty, kolana i praca w zwarciu.",
  },
  {
    value: "wrecking_ball",
    label: "Kula (wrecking ball)",
    description: "Krótki, ciężki i szeroki — haki i uppercuty, mało się buja.",
  },
  {
    value: "uppercut_angle",
    label: "Kątowy (uppercut)",
    description: "Szerszy u góry — proste, haki i uppercuty pod ciałem.",
  },
];

export const disciplineOptions: readonly Option<BagTypeConfig["discipline"]>[] =
  [
    {
      value: "boxing",
      label: "Boks",
      description: "Praca wyłącznie pięściami.",
    },
    {
      value: "kickboxing",
      label: "Kickboxing / muay thai",
      description: "Pięści, kopnięcia i kolana — worek pracuje na całej długości.",
    },
    {
      value: "mma",
      label: "MMA",
      description: "Uderzenia, kopnięcia i klincz.",
    },
    {
      value: "fitness",
      label: "Fitness / cardio",
      description: "Lżejszy worek do treningu kondycyjnego.",
    },
  ];

export const bagUsageOptions: readonly Option<BagTypeConfig["usage"]>[] = [
  {
    value: "home",
    label: "Do domu",
    description: "Garaż, piwnica, domowa siłownia.",
  },
  {
    value: "club",
    label: "Do klubu",
    description: "Regularne treningi grupowe.",
  },
  {
    value: "commercial",
    label: "Komercyjny / intensywny",
    description: "Siłownie sieciowe — wzmocnione wykonanie w standardzie.",
  },
];

/* ------------------------------ 2. Dimensions ----------------------------- */

export type BagSizePreset = Option<BagSizePresetId> & {
  heightCm?: number;
  diameterCm?: number;
};

const CUSTOM_SIZE: BagSizePreset = {
  value: "custom",
  label: "Wymiar niestandardowy",
  description: "Podaj własną wysokość i średnicę worka.",
};

function sizePreset(
  heightCm: number,
  diameterCm: number,
  description: string,
): BagSizePreset {
  return {
    value: `h${heightCm}_d${diameterCm}` as BagSizePresetId,
    label: `${heightCm} × ⌀ ${diameterCm} cm`,
    description,
    heightCm,
    diameterCm,
  };
}

/** Size presets sensible for each bag shape (plus the custom escape hatch). */
export function sizePresetsFor(
  shape: BagTypeConfig["bagShape"],
): readonly BagSizePreset[] {
  switch (shape) {
    case "classic":
      return [
        sizePreset(100, 35, "Kompaktowy — dom i młodzież."),
        sizePreset(120, 35, "Najpopularniejszy rozmiar treningowy."),
        sizePreset(120, 45, "Szerszy — mocna praca sylwetkowa."),
        sizePreset(150, 40, "Standard klubowy."),
        CUSTOM_SIZE,
      ];
    case "muay_thai":
      return [
        sizePreset(150, 40, "Krótszy banan — niższe pomieszczenia."),
        sizePreset(180, 35, "Klasyczny banan muay thai."),
        sizePreset(210, 40, "Pełnowymiarowy — od głowy po łydki."),
        CUSTOM_SIZE,
      ];
    case "teardrop":
      return [
        sizePreset(60, 35, "Mała łezka — szybkie kombinacje."),
        sizePreset(80, 40, "Duża łezka — kolana i klincz."),
        CUSTOM_SIZE,
      ];
    case "wrecking_ball":
      return [
        sizePreset(60, 45, "Standardowa kula bokserska."),
        sizePreset(75, 45, "Wyższa kula — szerszy zakres haków."),
        CUSTOM_SIZE,
      ];
    case "uppercut_angle":
      return [
        sizePreset(100, 35, "Kompaktowy worek kątowy."),
        sizePreset(120, 45, "Klubowy worek kątowy."),
        CUSTOM_SIZE,
      ];
  }
}

/** Dimensions implied by a preset id; `null` for `custom`. */
export function presetDimensions(
  preset: BagSizePresetId,
): { heightCm: number; diameterCm: number } | null {
  if (preset === "custom") return null;
  const match = /^h(\d+)_d(\d+)$/.exec(preset);
  if (!match) return null;
  return { heightCm: Number(match[1]), diameterCm: Number(match[2]) };
}

/** Keep the stored preset valid when the shape changes underneath it. */
export function isPresetAvailable(
  preset: BagSizePresetId,
  shape: BagTypeConfig["bagShape"],
): boolean {
  return sizePresetsFor(shape).some((option) => option.value === preset);
}

/* --------------------------- 3. Materials & fill --------------------------- */

export const shellMaterialOptions: readonly Option<
  MaterialsAndFillConfig["shellMaterial"]
>[] = [
  {
    value: "tarpaulin_pvc",
    label: "Plandeka PVC",
    description: "Odporna na wilgoć i przetarcia — standard klubowy.",
  },
  {
    value: "synthetic_leather_pu",
    label: "Skóra syntetyczna PU",
    description: "Miękka w dotyku, łatwa w czyszczeniu.",
  },
  {
    value: "cordura",
    label: "Cordura",
    description: "Tkanina balistyczna — maksymalna żywotność szwów.",
  },
  {
    value: "natural_leather",
    label: "Skóra naturalna",
    description: "Wykończenie premium — z czasem nabiera charakteru.",
  },
];

export const fillingOptions: readonly Option<
  MaterialsAndFillConfig["filling"]
>[] = [
  {
    value: "unfilled",
    label: "Bez wypełnienia",
    description: "Sam worek — wypełnisz go we własnym zakresie.",
  },
  {
    value: "textile_cut",
    label: "Ścinki tekstylne",
    description: "Klasyczne, równomierne wypełnienie — ~0,28 kg/l.",
  },
  {
    value: "rubber_foam_granulate",
    label: "Granulat gumowo-piankowy",
    description: "Trzyma kształt latami, stabilna twardość — ~0,33 kg/l.",
  },
  {
    value: "sand_textile_layers",
    label: "Piasek + tekstylia (warstwowo)",
    description: "Najcięższy wariant — rdzeń piaskowy, ~0,38 kg/l.",
  },
];

export const firmnessOptions: readonly Option<
  MaterialsAndFillConfig["firmness"]
>[] = [
  {
    value: "soft",
    label: "Miękki",
    description: "Luźniejsze ubicie — początkujący, trening bez owijek.",
  },
  {
    value: "medium",
    label: "Standardowy",
    description: "Klubowe ubicie — uniwersalny kompromis.",
  },
  {
    value: "hard",
    label: "Twardy",
    description: "Mocno ubity — praca siłowa, zawodnicy.",
  },
];

export const weightModeOptions: readonly Option<
  MaterialsAndFillConfig["weightMode"]
>[] = [
  {
    value: "recommended",
    label: "Waga rekomendowana",
    description: "Wyliczona z wymiarów i wypełnienia.",
  },
  {
    value: "custom",
    label: "Waga docelowa",
    description: "Podaj wagę — dostosujemy ubicie wypełnienia.",
  },
];

export const reinforcementOptions: readonly Option<
  MaterialsAndFillConfig["reinforcements"][number]
>[] = [
  { value: "double_stitching", label: "Podwójne szwy" },
  { value: "reinforced_loops", label: "Wzmocnione ucha zawiesia" },
  { value: "double_bottom", label: "Podwójne dno" },
  { value: "transport_handle", label: "Uchwyt transportowy" },
];

/* ---------------------------- 4. Colors & design --------------------------- */

/** Named swatches shared by the base, accent and cap pickers. */
export const bagColorSwatches = [
  { hex: "#17171a", label: "Czarny" },
  { hex: "#2b2b30", label: "Grafitowy" },
  { hex: "#c8102e", label: "Czerwony Ring-Sport" },
  { hex: "#1f4e9c", label: "Niebieski" },
  { hex: "#f5f5f4", label: "Biały" },
  { hex: "#eab308", label: "Żółty" },
  { hex: "#166534", label: "Zielony" },
  { hex: "#6b3f23", label: "Brąz (skóra)" },
] as const;

export const patternOptions: readonly Option<
  ColorsAndDesignConfig["pattern"]
>[] = [
  {
    value: "solid",
    label: "Jednolity",
    description: "Cały worek w kolorze bazowym.",
  },
  {
    value: "vertical_panels",
    label: "Panele pionowe",
    description: "Naprzemienne pionowe pasy — klasyka worków klubowych.",
  },
  {
    value: "horizontal_stripes",
    label: "Pasy poziome",
    description: "Poziome pasy — wyznaczają strefy uderzeń.",
  },
  {
    value: "two_tone",
    label: "Dwudzielny",
    description: "Górna i dolna połowa w różnych kolorach.",
  },
];

export const bagStylePresetOptions: readonly Option<
  ColorsAndDesignConfig["stylePreset"]
>[] = [
  {
    value: "classic_black",
    label: "Klasyczna czerń",
    description: "Czarny worek, czerwone denka.",
  },
  {
    value: "club_red",
    label: "Klubowa czerwień",
    description: "Czerwone panele na grafitowej bazie.",
  },
  {
    value: "retro_leather",
    label: "Retro skóra",
    description: "Brązowa skóra, kremowe akcenty.",
  },
  {
    value: "competition_blue",
    label: "Turniejowy błękit",
    description: "Niebieska baza, białe pasy.",
  },
  {
    value: "custom",
    label: "Własna kolorystyka",
    description: "Dobierz każdy kolor osobno.",
  },
];

/* ---------------------------- 5. Personalization --------------------------- */

export const personalizationKindOptions: readonly Option<
  PersonalizationAsset["kind"]
>[] = [
  { value: "club_logo", label: "Logo klubu" },
  { value: "custom_text", label: "Własny tekst" },
];

export const techniqueOptions: readonly Option<
  PersonalizationAsset["technique"]
>[] = [
  {
    value: "print",
    label: "Nadruk",
    description: "Sitodruk — pełny kolor, duże grafiki.",
  },
  {
    value: "embroidery",
    label: "Haft",
    description: "Najtrwalszy — nie ściera się od uderzeń.",
  },
  {
    value: "embossing",
    label: "Tłoczenie",
    description: "Tylko skóra naturalna — dyskretny relief.",
  },
];

export const personalizationPositionOptions: readonly Option<
  PersonalizationAsset["position"]
>[] = [
  { value: "front_center", label: "Front, na środku" },
  { value: "top_band", label: "Pas górny (nad strefą uderzeń)" },
  { value: "both_sides", label: "Obie strony worka" },
];

/* -------------------------------- 6. Mounting ------------------------------ */

export const mountingTypeOptions: readonly Option<
  MountingConfig["mountingType"]
>[] = [
  {
    value: "ceiling",
    label: "Sufit / belka",
    description: "Hak sufitowy z płytą montażową — najstabilniejszy.",
  },
  {
    value: "wall_bracket",
    label: "Wysięgnik ścienny",
    description: "Stalowy wysięgnik — gdy strop nie jest nośny (do 70 kg).",
  },
  {
    value: "freestanding_frame",
    label: "Rama wolnostojąca",
    description: "Bez wiercenia — konstrukcja z balastem (do 90 kg).",
  },
];

export const suspensionOptions: readonly Option<
  MountingConfig["suspension"]
>[] = [
  {
    value: "chain_4point",
    label: "Łańcuch 4-punktowy",
    description: "Stalowe łańcuchy z karabińczykiem — standard.",
  },
  {
    value: "webbing_straps",
    label: "Pasy parciane",
    description: "Cichsza praca — polecane do domu.",
  },
];
