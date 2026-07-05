import type { BagConfiguratorStepId } from "@/lib/bag-configurator/types";

/** UI copy per wizard step: short stepper label + heading + intro line. */
export const BAG_STEP_META: Record<
  BagConfiguratorStepId,
  { label: string; title: string; description: string }
> = {
  bagType: {
    label: "Typ worka",
    title: "Jaki worek trenujesz?",
    description:
      "Kształt worka i dyscyplina — od tego zależą rozmiary i sposób zawieszenia.",
  },
  dimensions: {
    label: "Wymiary",
    title: "Wysokość i średnica",
    description:
      "Wybierz sprawdzony rozmiar albo podaj własne wymiary — wagę wyliczymy z wypełnienia.",
  },
  materialsAndFill: {
    label: "Materiały",
    title: "Poszycie, wypełnienie i waga",
    description:
      "Materiał zewnętrzny, rodzaj wypełnienia i twardość — z nich wynika waga worka.",
  },
  colorsAndDesign: {
    label: "Kolory",
    title: "Kolory i wzór",
    description:
      "Wzór z paneli, kolor bazowy, akcenty i denka — worek w barwach Twojego klubu.",
  },
  personalization: {
    label: "Personalizacja",
    title: "Logo i napisy",
    description:
      "Nadruk lub haft logo klubu, własny tekst — wskaż technikę i miejsce.",
  },
  mounting: {
    label: "Montaż",
    title: "Zawieszenie i montaż",
    description:
      "Sufit, wysięgnik ścienny albo rama wolnostojąca — plus krętlik i tłumienie.",
  },
  review: {
    label: "Podsumowanie",
    title: "Podsumowanie konfiguracji",
    description:
      "Sprawdź specyfikację i dodaj skonfigurowany worek do koszyka.",
  },
};
