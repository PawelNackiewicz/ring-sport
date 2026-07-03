import type { ConfiguratorStepId } from "@/lib/configurator/types";

/** UI copy per wizard step: short stepper label + heading + intro line. */
export const STEP_META: Record<
  ConfiguratorStepId,
  { label: string; title: string; description: string }
> = {
  equipmentType: {
    label: "Typ sprzętu",
    title: "Co budujemy?",
    description:
      "Wybierz konstrukcję i sposób użytkowania — od tego zależą kolejne kroki.",
  },
  dimensions: {
    label: "Wymiary",
    title: "Wymiary i podest",
    description:
      "Pole walki, wymiar całkowity konstrukcji oraz wysokość podestu.",
  },
  structureAndSafety: {
    label: "Konstrukcja",
    title: "Konstrukcja i bezpieczeństwo",
    description:
      "Rama, blat, pianka oraz elementy ochronne dopasowane do sposobu użytkowania.",
  },
  colorsAndBranding: {
    label: "Kolory",
    title: "Kolory i branding",
    description:
      "Kolorystyka maty, lin i narożników plus miejsca na logo klubu i sponsorów.",
  },
  accessAndAccessories: {
    label: "Akcesoria",
    title: "Dostęp i akcesoria",
    description:
      "Schodki, drzwi, wyposażenie narożników i strefa sędziowska.",
  },
  mobilityAndInstallation: {
    label: "Montaż",
    title: "Mobilność i montaż",
    description:
      "Czy ring zostaje na stałe, czy jeździ po galach — i ile miejsca potrzebuje.",
  },
  eventIntegrations: {
    label: "Eventy",
    title: "Integracje eventowe",
    description:
      "Mocowania kamer, oświetlenie i ekspozycja sponsorów na galach.",
  },
  review: {
    label: "Podsumowanie",
    title: "Podsumowanie konfiguracji",
    description:
      "Sprawdź specyfikację i dodaj skonfigurowany produkt do koszyka.",
  },
};
