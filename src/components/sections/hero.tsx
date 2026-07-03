import Image from "next/image";
import { ArrowRight, DraftingCompass, Ruler } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { heroTrust, company } from "@/lib/site-data";
import heroImageDark from "../../../public/ring-hero.png";
import heroImageLight from "../../../public/ring-hero-light.png";

export function Hero() {
  // The photo already conveys place, so drop the standalone location chip.
  const trust = heroTrust.filter((chip) => chip.label !== "Krasiejów");

  return (
    <section className="relative isolate flex min-h-[calc(100svh-4rem)] items-center overflow-hidden border-b border-border">
      {/* Full-bleed hero photograph — swaps with the theme. Only the visible one
          loads: the hidden (display:none) image is skipped by lazy loading. */}
      <Image
        src={heroImageLight}
        alt="Hala treningowa Ring-Sport z profesjonalnym ringiem bokserskim"
        fill
        placeholder="blur"
        sizes="100vw"
        className="-z-20 object-cover object-[62%_50%] dark:hidden"
      />
      <Image
        src={heroImageDark}
        alt="Hala treningowa Ring-Sport z profesjonalnym ringiem bokserskim"
        fill
        placeholder="blur"
        sizes="100vw"
        className="hidden -z-20 object-cover object-[62%_50%] dark:block"
      />

      {/* Legibility scrim — darkest on the left where the copy sits */}
      <div className="absolute inset-0 -z-10 bg-linear-to-r from-background/95 via-background/65 to-background/5" />
      {/* Vertical grounding — fades into the page below and softens the top */}
      <div className="absolute inset-0 -z-10 bg-linear-to-t from-background via-transparent to-background/35" />
      {/* Brand atmosphere — faint red glow toward the ring. Softened in light
          mode, where red over a bright photo reads much stronger. */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(55%_45%_at_82%_18%,oklch(0.585_0.214_23.5/0.16),transparent_60%)] opacity-50 dark:opacity-100" />

      <Container className="py-20 sm:py-24">
        <div className="text-foreground flex max-w-2xl flex-col gap-7">
          <span className="kicker flex items-center gap-2 text-primary">
            <span className="inline-block h-px w-6 bg-primary" />
            {company.tagline}
          </span>

          <h1 className="text-4xl leading-[0.98] font-bold tracking-tight uppercase sm:text-5xl lg:text-6xl xl:text-7xl">
            Od worka bokserskiego
            <br className="hidden sm:block" />{" "}
            <span className="text-primary">po kompletną salę MMA</span>
          </h1>

          <p className="text-muted-foreground max-w-xl text-lg leading-relaxed">
            Produkujemy i dostarczamy sprzęt do treningu, klubów sportowych
            i profesjonalnych aren walki.
          </p>

          <div className="flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <Button asChild size="xl">
              <Link href="/sklep">
                Przejdź do sklepu
                <ArrowRight />
              </Link>
            </Button>
            <Button
              asChild
              size="xl"
              variant="outline"
              className="border-primary/60 bg-background/30 text-primary backdrop-blur-sm hover:bg-primary/10 hover:text-primary"
            >
              <Link href="/konfigurator">
                <DraftingCompass />
                Zaprojektuj swój ring
              </Link>
            </Button>
            <Button
              asChild
              size="xl"
              variant="outline"
              className="bg-background/30 backdrop-blur-sm"
            >
              <Link href="#wyposazenie">
                <Ruler />
                Wyceń wyposażenie sali
              </Link>
            </Button>
          </div>

          {/* trust proof */}
          <ul className="mt-2 flex flex-wrap gap-x-6 gap-y-3 border-t border-border/70 pt-6">
            {trust.map((chip) => {
              const Icon = chip.icon;
              return (
                <li
                  key={chip.label}
                  className="flex items-center gap-2 text-sm font-medium text-muted-foreground"
                >
                  <Icon className="size-4 text-primary" />
                  {chip.label}
                </li>
              );
            })}
          </ul>
        </div>
      </Container>
    </section>
  );
}
