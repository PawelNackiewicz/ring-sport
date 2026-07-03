import type { Metadata } from "next";

import { Header } from "@/components/sections/header";
import { Footer } from "@/components/sections/footer";
import { Container } from "@/components/shared/container";
import { RingConfigurator } from "@/components/configurator/ring-configurator";

export const metadata: Metadata = {
  title: "Zaprojektuj swój ring — konfigurator | Ring-Sport",
  description:
    "Skonfiguruj ring bokserski lub klatkę MMA na wymiar: wymiary, konstrukcja, kolory i branding. Wycena wstępna od ręki, produkcja w Krasiejowie.",
};

export default function ConfiguratorPage() {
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
              Zaprojektuj swój ring
            </h1>
            <p className="text-base leading-relaxed text-muted-foreground sm:text-lg">
              Przejdź przez kolejne kroki, a my wyprodukujemy ring lub klatkę
              dokładnie pod Twój obiekt. Konfiguracja zapisuje się automatycznie
              — możesz wrócić do niej w każdej chwili.
            </p>
          </div>

          <RingConfigurator />
        </Container>
      </main>
      <Footer />
    </>
  );
}
