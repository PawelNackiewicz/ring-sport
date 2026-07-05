/* -------------------------------------------------------------------------- */
/*  Bag configurator — MOCK pricing                                           */
/*                                                                            */
/*  TODO(backend): replace with a quote endpoint (POST the serialized         */
/*  BagConfiguratorState, receive a priced offer). Every number below is a    */
/*  placeholder so the summary panel has something believable to show; keep   */
/*  the `PriceEstimate` shape when swapping the implementation.               */
/* -------------------------------------------------------------------------- */

import { bagVolumeL } from "./weight";
import type { BagConfiguratorState, PriceEstimate, PriceLine } from "./types";

const BASE_PRICE = {
  classic: 490,
  muay_thai: 690,
  teardrop: 450,
  wrecking_ball: 520,
  uppercut_angle: 560,
} as const;

/** PLN per liter of volume above the 100 l baseline (more shell + seams). */
const VOLUME_RATE = 3;
const BASELINE_VOLUME_L = 100;

const SHELL_PRICE = {
  tarpaulin_pvc: 0,
  synthetic_leather_pu: 140,
  cordura: 220,
  natural_leather: 590,
} as const;

/** PLN per liter of filled volume. */
const FILLING_RATE = {
  unfilled: 0,
  textile_cut: 1.2,
  rubber_foam_granulate: 1.8,
  sand_textile_layers: 1.5,
} as const;

const USAGE_PRICE = { home: 0, club: 80, commercial: 150 } as const;

const REINFORCEMENT_PRICE = {
  double_stitching: 70,
  reinforced_loops: 60,
  double_bottom: 90,
  transport_handle: 40,
} as const;

const PATTERN_PRICE = {
  solid: 0,
  vertical_panels: 90,
  horizontal_stripes: 90,
  two_tone: 60,
} as const;

const TECHNIQUE_PRICE = { print: 90, embroidery: 160, embossing: 190 } as const;
const BOTH_SIDES_SURCHARGE = 60;

const MOUNTING_PRICE = {
  ceiling: 0,
  wall_bracket: 260,
  freestanding_frame: 990,
} as const;

/** Indicative price estimate for the current configuration (PLN, mock). */
export function estimateBagPrice(state: BagConfiguratorState): PriceEstimate {
  const { bagType, materialsAndFill, colorsAndDesign, personalization, mounting } =
    state;
  const lines: PriceLine[] = [];
  const add = (label: string, amount: number) => {
    if (amount !== 0) lines.push({ label, amount: Math.round(amount) });
  };

  add("Worek — wykonanie bazowe", BASE_PRICE[bagType.bagShape]);

  const volume = bagVolumeL(state);
  add(
    "Rozmiar ponad standard (100 l)",
    Math.max(0, volume - BASELINE_VOLUME_L) * VOLUME_RATE,
  );

  add("Poszycie", SHELL_PRICE[materialsAndFill.shellMaterial]);
  add("Wypełnienie", volume * FILLING_RATE[materialsAndFill.filling]);
  if (materialsAndFill.firmness === "hard" && materialsAndFill.filling !== "unfilled")
    add("Ubicie twarde (więcej wypełnienia)", 60);
  if (materialsAndFill.weightMode === "custom" && materialsAndFill.filling !== "unfilled")
    add("Kalibracja wagi docelowej", 40);

  add("Wykonanie wzmocnione", USAGE_PRICE[bagType.usage]);
  add(
    "Wzmocnienia",
    materialsAndFill.reinforcements.reduce(
      (sum, option) => sum + REINFORCEMENT_PRICE[option],
      0,
    ),
  );

  add("Wzór z paneli", PATTERN_PRICE[colorsAndDesign.pattern]);

  add(
    "Personalizacja",
    personalization.assets.reduce(
      (sum, asset) =>
        sum +
        TECHNIQUE_PRICE[asset.technique] +
        (asset.position === "both_sides" ? BOTH_SIDES_SURCHARGE : 0),
      0,
    ),
  );

  add("Zestaw montażowy", MOUNTING_PRICE[mounting.mountingType]);
  if (mounting.swivel) add("Krętlik obrotowy", 70);
  if (mounting.springDamper) add("Sprężyna tłumiąca", 90);
  if (mounting.bottomAnchor) add("Kotwienie dolne (D-ring)", 60);

  return {
    total: lines.reduce((sum, line) => sum + line.amount, 0),
    lines,
  };
}
