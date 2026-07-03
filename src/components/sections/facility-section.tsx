import { ArrowRight, Check } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { facilities } from "@/lib/site-data";

export function FacilitySection() {
  return (
    <section id="wyposazenie" className="scroll-mt-20 py-16 sm:py-20">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          kicker="Wyposażenie sal"
          title="Kompletne wyposażenie sal treningowych"
          description="Dobieramy sprzęt do sal bokserskich, klubów MMA, szkół, siłowni i obiektów sportowych."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {facilities.map((facility) => {
            const Icon = facility.icon;
            return (
              <Card key={facility.title} className="h-full gap-5">
                <CardContent className="flex flex-col gap-4">
                  <span className="grid size-11 place-items-center rounded-lg border border-border bg-secondary text-primary">
                    <Icon className="size-5" />
                  </span>
                  <div className="flex flex-col gap-1.5">
                    <h3 className="font-display text-lg font-semibold uppercase leading-tight tracking-tight">
                      {facility.title}
                    </h3>
                    <p className="text-muted-foreground text-sm leading-relaxed">
                      {facility.description}
                    </p>
                  </div>
                  <ul className="flex flex-col gap-2 border-t border-border pt-4">
                    {facility.items.map((item) => (
                      <li
                        key={item}
                        className="flex items-center gap-2 text-sm text-foreground/90"
                      >
                        <Check className="size-4 shrink-0 text-primary" />
                        {item}
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            );
          })}
        </div>

        <div>
          <Button asChild size="lg">
            <Link href="#kontakt">
              Dobierz wyposażenie sali
              <ArrowRight />
            </Link>
          </Button>
        </div>
      </Container>
    </section>
  );
}
