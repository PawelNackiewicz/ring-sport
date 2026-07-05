import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { BagConfigurator } from "@/components/bag-configurator/bag-configurator";

export const metadata: Metadata = {
  title: "Zaprojektuj swój worek bokserski — konfigurator | Ring-Sport",
  description:
    "Skonfiguruj worek bokserski na wymiar: kształt, wymiary, waga, wypełnienie, kolory, wzory i personalizacja. Wycena wstępna od ręki, produkcja w Krasiejowie.",
};

export default function BagConfiguratorPage() {
  return (
    <>
      <Header />
      <main className="flex-1">
        <Container className="py-10 sm:py-14">
          <div className="mb-8 flex max-w-2xl flex-col gap-3">
            <span className="kicker flex items-center gap-2 text-primary">
              <span className="inline-block h-px w-6 bg-primary" />
              Konfigurator
            </span>
            <h1 className="font-display text-3xl leading-[1.02] font-bold tracking-tight uppercase sm:text-4xl lg:text-5xl">
              Zaprojektuj swój worek
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Kształt, rozmiar, wypełnienie, kolory i logo klubu — uszyjemy
              worek dokładnie pod Twój trening. Konfiguracja zapisuje się
              automatycznie — możesz wrócić do niej w każdej chwili.
            </p>
          </div>

          <BagConfigurator />
        </Container>
      </main>
      <Footer />
    </>
  );
}
