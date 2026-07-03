/* -------------------------------------------------------------------------- */
/*  Ring configurator — option catalogs                                       */
/*                                                                            */
/*  Every choice the wizard offers, as data. Steps render straight from these */
/*  lists, so adding an option is a one-line change here (plus its price rule */
/*  in pricing.ts when it costs something).                                   */
/* -------------------------------------------------------------------------- */

import type {
  AccessAndAccessoriesConfig,
  ColorsAndBrandingConfig,
  BrandingAsset,
  DimensionsConfig,
  EquipmentTypeConfig,
  EventIntegrationsConfig,
  MobilityAndInstallationConfig,
  StructureAndSafetyConfig,
} from "./types";

export type Option<V extends string> = {
  value: V;
  label: string;
  description?: string;
};

/** Label lookup used by summaries and the cart line item. */
export function optionLabel<V extends string>(
  options: readonly Option<V>[],
  value: V,
): string {
  return options.find((option) => option.value === value)?.label ?? value;
}

/* ----------------------------- 1. Equipment ------------------------------ */

export const equipmentTypeOptions: readonly Option<
  EquipmentTypeConfig["equipmentType"]
>[] = [
  {
    value: "boxing_ring",
    label: "Ring bokserski",
    description: "Klasyczny ring linowy — boks, kickboxing, muay thai.",
  },
  {
    value: "mma_cage",
    label: "Klatka MMA",
    description: "Ośmiokątna klatka z siatką — MMA i grappling.",
  },
];

export const usageOptions: readonly Option<EquipmentTypeConfig["usage"]>[] = [
  {
    value: "training",
    label: "Treningowy",
    description: "Codzienna praca klubowa, sparingi.",
  },
  {
    value: "club_standard",
    label: "Klubowy standard",
    description: "Treningi plus lokalne zawody i pokazy.",
  },
  {
    value: "professional_competition",
    label: "Zawody profesjonalne",
    description: "Gale i turnieje — pełna zgodność wymiarowa.",
  },
];

export const locationOptions: readonly Option<
  EquipmentTypeConfig["location"]
>[] = [
  {
    value: "indoor",
    label: "Wewnątrz",
    description: "Hala, sala treningowa, klub.",
  },
  {
    value: "outdoor",
    label: "Na zewnątrz",
    description: "Wydarzenia plenerowe — materiały odporne na warunki.",
  },
];

export const federationOptions: readonly Option<
  EquipmentTypeConfig["federationCompliance"][number]
>[] = [
  { value: "AIBA_IBA", label: "AIBA / IBA" },
  { value: "Olympic", label: "Standard olimpijski" },
  { value: "USA_Boxing", label: "USA Boxing" },
  { value: "None_Other", label: "Brak / inna federacja" },
];

/* ----------------------------- 2. Dimensions ----------------------------- */

export const sizePresetOptions: readonly Option<
  DimensionsConfig["fightAreaSizePreset"]
>[] = [
  { value: "16x16_ft", label: "16 × 16 ft", description: "≈ 4,9 × 4,9 m" },
  { value: "18x18_ft", label: "18 × 18 ft", description: "≈ 5,5 × 5,5 m" },
  { value: "20x20_ft", label: "20 × 20 ft", description: "≈ 6,1 × 6,1 m" },
  { value: "22x22_ft", label: "22 × 22 ft", description: "≈ 6,7 × 6,7 m" },
  { value: "24x24_ft", label: "24 × 24 ft", description: "≈ 7,3 × 7,3 m" },
  { value: "custom", label: "Wymiar niestandardowy", description: "Podaj własne wymiary pola walki." },
];

/** Fight-area dimensions implied by a preset; `null` for `custom`. */
export function presetFightArea(
  preset: DimensionsConfig["fightAreaSizePreset"],
): { widthFt: number; lengthFt: number } | null {
  if (preset === "custom") return null;
  const side = Number(preset.split("x")[0]);
  return { widthFt: side, lengthFt: side };
}

export const platformHeightOptions: readonly Option<
  DimensionsConfig["platformHeightPreset"]
>[] = [
  { value: "floor_level", label: "Poziom podłogi", description: "Bez podestu — mata na posadzce." },
  { value: "60cm", label: "60 cm", description: "Niski podest treningowy." },
  { value: "90cm", label: "90 cm", description: "Standard klubowy i turniejowy." },
  { value: "120cm", label: "120 cm", description: "Wysoki podest — gale i widownia." },
  { value: "dual_height", label: "Dwie wysokości", description: "Konstrukcja z regulacją, np. 60/100 cm." },
];

/* ------------------------ 3. Structure & safety --------------------------- */

export const frameTypeOptions: readonly Option<
  StructureAndSafetyConfig["frameType"]
>[] = [
  { value: "fixed", label: "Stała", description: "Montaż na stałe — najsztywniejsza rama." },
  { value: "foldable", label: "Składana", description: "Demontaż bez narzędzi specjalnych." },
  { value: "liftable", label: "Podnoszona", description: "System podnoszenia — sprzątanie pod ringiem." },
];

export const frameMaterialOptions: readonly Option<
  StructureAndSafetyConfig["frameMaterial"]
>[] = [
  { value: "steel_standard", label: "Stal standardowa", description: "Malowana antykorozyjnie." },
  { value: "steel_powder_coated", label: "Stal lakierowana proszkowo", description: "Trwalsza powłoka, kolor RAL." },
  { value: "steel_galvanized", label: "Stal ocynkowana", description: "Najwyższa odporność — zalecana na zewnątrz." },
];

export const floorBaseOptions: readonly Option<
  StructureAndSafetyConfig["floorBase"]
>[] = [
  { value: "wood", label: "Drewno", description: "Sklejka konstrukcyjna — standard." },
  { value: "steel", label: "Stal", description: "Blat stalowy — maksymalna trwałość." },
];

export const foamTypeOptions: readonly Option<
  StructureAndSafetyConfig["paddingFoamType"]
>[] = [
  { value: "EVA_HD", label: "Pianka EVA HD", description: "Wysoka gęstość, standard turniejowy." },
  { value: "PU", label: "Pianka PU", description: "Bardziej miękka — sale treningowe." },
  { value: "other", label: "Inna", description: "Do ustalenia z działem produkcji." },
];

export const ropeMaterialOptions: readonly Option<
  NonNullable<StructureAndSafetyConfig["ropeMaterial"]>
>[] = [
  { value: "PVC_covered", label: "Liny w otulinie PVC", description: "Standard — łatwe w czyszczeniu." },
  { value: "synthetic", label: "Liny syntetyczne", description: "Miękkie pokrycie tekstylne." },
  { value: "other", label: "Inne", description: "Do ustalenia z działem produkcji." },
];

export const safetyOptionOptions: readonly Option<
  StructureAndSafetyConfig["safetyOptions"][number]
>[] = [
  { value: "corner_cushions", label: "Poduchy narożne" },
  { value: "turnbuckle_covers", label: "Osłony napinaczy" },
  { value: "rope_spacers", label: "Rozpórki lin" },
  { value: "extra_edge_protection", label: "Dodatkowa ochrona krawędzi" },
];

/* ------------------------- 4. Colors & branding --------------------------- */

/** Named swatches used across canvas, ropes and corner pads. */
export const colorSwatches = [
  { hex: "#c8102e", label: "Czerwony Ring-Sport" },
  { hex: "#1f4e9c", label: "Niebieski" },
  { hex: "#17171a", label: "Czarny" },
  { hex: "#2b2b30", label: "Grafitowy" },
  { hex: "#9ca3af", label: "Szary" },
  { hex: "#f5f5f4", label: "Biały" },
  { hex: "#eab308", label: "Żółty" },
  { hex: "#166534", label: "Zielony" },
] as const;

export const stylePresetOptions: readonly Option<
  ColorsAndBrandingConfig["stylePreset"]
>[] = [
  { value: "gym", label: "Sala treningowa", description: "Grafitowa mata, czerwone liny." },
  { value: "ppv_event", label: "Gala / PPV", description: "Czarna mata, białe liny, mocne akcenty." },
  { value: "amateur_competition", label: "Zawody amatorskie", description: "Niebieska mata, białe liny." },
  { value: "custom", label: "Własna kolorystyka", description: "Dobierz każdy kolor osobno." },
];

export const brandingAssetTypeOptions: readonly Option<
  BrandingAsset["type"]
>[] = [
  { value: "club_logo", label: "Logo klubu" },
  { value: "sponsor_banner", label: "Baner sponsora" },
];

export const brandingPositionOptions: readonly Option<
  BrandingAsset["position"]
>[] = [
  { value: "canvas_center", label: "Środek maty" },
  { value: "canvas_corner", label: "Narożnik maty" },
  { value: "apron", label: "Fartuch ringu" },
  { value: "corner_pads", label: "Poduchy narożne" },
  { value: "cage_mesh", label: "Siatka klatki" },
];

/** `cage_mesh` placement only exists on a cage; the apron/ropes only on a ring. */
export function brandingPositionsFor(
  equipmentType: EquipmentTypeConfig["equipmentType"],
): readonly Option<BrandingAsset["position"]>[] {
  return brandingPositionOptions.filter((option) =>
    equipmentType === "mma_cage"
      ? option.value !== "apron"
      : option.value !== "cage_mesh",
  );
}

/* ------------------------ 5. Access & accessories ------------------------- */

export const stairTypeOptions: readonly Option<
  AccessAndAccessoriesConfig["stairType"]
>[] = [
  { value: "simple", label: "Proste", description: "Lekkie schodki stalowe." },
  { value: "handrails", label: "Z poręczami", description: "Bezpieczniejsze wejście — obiekty publiczne." },
];

export const stairPositionOptions: readonly Option<
  AccessAndAccessoriesConfig["stairPositions"][number]
>[] = [
  { value: "near_red_corner", label: "Przy czerwonym narożniku" },
  { value: "near_blue_corner", label: "Przy niebieskim narożniku" },
  { value: "neutral_side_1", label: "Strona neutralna 1" },
  { value: "neutral_side_2", label: "Strona neutralna 2" },
];

export const cageDoorTypeOptions: readonly Option<
  NonNullable<AccessAndAccessoriesConfig["cageDoorType"]>
>[] = [
  { value: "single_leaf", label: "Jednoskrzydłowe" },
  { value: "double_leaf", label: "Dwuskrzydłowe" },
];

export const cageDoorDirectionOptions: readonly Option<
  NonNullable<AccessAndAccessoriesConfig["cageDoorOpenDirection"]>
>[] = [
  { value: "outwards", label: "Na zewnątrz" },
  { value: "inwards", label: "Do wewnątrz" },
];

export const cornerAccessoryOptions: readonly Option<
  AccessAndAccessoriesConfig["cornerAccessories"][number]
>[] = [
  { value: "stools", label: "Taborety narożne" },
  { value: "towel_hooks", label: "Haczyki na ręczniki" },
  { value: "bottle_holders", label: "Uchwyty na bidony" },
];

export const refereeOptionOptions: readonly Option<
  AccessAndAccessoriesConfig["refereeAndRingSideOptions"][number]
>[] = [
  { value: "referee_table_space", label: "Miejsce na stolik sędziowski" },
  { value: "ring_apron_extended", label: "Poszerzony fartuch ringu" },
  { value: "extra_barriers", label: "Dodatkowe barierki" },
];

/* ----------------------- 6. Mobility & installation ----------------------- */

export const usageModeOptions: readonly Option<
  MobilityAndInstallationConfig["usageMode"]
>[] = [
  { value: "permanent", label: "Instalacja stała", description: "Ring zostaje w jednym miejscu." },
  { value: "event_detachable", label: "Eventowy / rozbieralny", description: "Częsty montaż i transport." },
];

export const assemblyPreferenceOptions: readonly Option<
  MobilityAndInstallationConfig["assemblyTimePreference"]
>[] = [
  { value: "standard", label: "Standardowy montaż", description: "Ekipa 3–4 osób, pełny dzień." },
  { value: "quick_assembly", label: "Szybki montaż", description: "Złącza szybkomocujące — do 4 godzin." },
];

export const transportOptionOptions: readonly Option<
  MobilityAndInstallationConfig["transportOptions"][number]
>[] = [
  { value: "flight_cases", label: "Skrzynie transportowe (flight cases)" },
  { value: "labeled_parts", label: "Znakowanie elementów" },
];

/* -------------------------- 7. Event integrations ------------------------- */

export const cameraMountOptions: readonly Option<
  EventIntegrationsConfig["cameraMounts"][number]
>[] = [
  { value: "corner_posts", label: "Uchwyty na słupkach narożnych" },
  { value: "overhead_rig", label: "Rig kamerowy nad ringiem" },
  { value: "side_rail_mounts", label: "Mocowania boczne" },
];

export const lightingRigOptions: readonly Option<
  EventIntegrationsConfig["lightingRig"]
>[] = [
  { value: "none", label: "Bez oświetlenia", description: "Wykorzystasz oświetlenie obiektu." },
  { value: "basic_spots", label: "Podstawowe punktowe", description: "Zestaw reflektorów nad ringiem." },
  { value: "full_arena", label: "Pełne arenowe", description: "Konstrukcja z oświetleniem galowym." },
];
