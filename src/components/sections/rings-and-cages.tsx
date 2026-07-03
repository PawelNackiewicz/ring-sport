import { ArrowRight, DraftingCompass } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { ImagePlaceholder } from "@/components/shared/image-placeholder";
import { ringItems } from "@/lib/site-data";

export function RingsAndCages() {
  return (
    <section
      id="ringi"
      className="relative isolate scroll-mt-20 overflow-hidden border-y border-border bg-card/40 py-16 sm:py-20"
    >
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(70%_60%_at_15%_0%,oklch(0.585_0.214_23.5/0.16),transparent_60%)]" />

      <Container className="grid items-center gap-12 lg:grid-cols-2 lg:gap-16">
        <div className="relative order-last lg:order-first">
          <ImagePlaceholder
            label="Zdjęcie realizacji — ring / klatka MMA"
            className="aspect-[4/3] w-full lg:aspect-square"
          />
          <div className="absolute -top-4 right-4 rounded-lg border border-primary/40 bg-background/90 px-4 py-3 shadow-lg backdrop-blur-sm">
            <p className="kicker text-primary">Na wymiar</p>
            <p className="font-display text-lg font-bold uppercase">
              Pod Twój obiekt
            </p>
          </div>
        </div>

        <div className="flex flex-col gap-8">
          <SectionHeading
            kicker="Ringi i klatki"
            title="Ringi bokserskie i klatki MMA produkowane pod Twój obiekt"
          />

          <ul className="flex flex-col">
            {ringItems.map((item, index) => {
              const Icon = item.icon;
              return (
                <li
                  key={item.title}
                  className="flex items-start gap-4 border-border py-4 [&:not(:last-child)]:border-b"
                  style={{ animationDelay: `${index * 60}ms` }}
                >
                  <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-secondary text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="flex flex-col gap-1">
                    <h3 className="font-display text-base font-semibold uppercase leading-tight tracking-tight">
                      {item.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                </li>
              );
            })}
          </ul>

          <div className="flex flex-wrap gap-3">
            <Button asChild size="xl">
              <Link href="#kontakt">
                Poproś o wycenę
                <ArrowRight />
              </Link>
            </Button>
            <Button asChild size="xl" variant="outline">
              <Link href="/konfigurator">
                <DraftingCompass />
                Zaprojektuj swój ring
              </Link>
            </Button>
          </div>
        </div>
      </Container>
    </section>
  );
}
