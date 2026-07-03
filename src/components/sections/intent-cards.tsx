import { ArrowUpRight } from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";

import { Card, CardContent } from "@/components/ui/card";
import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { intents } from "@/lib/site-data";

export function IntentCards() {
  return (
    <section className="py-16 sm:py-20">
      <Container className="flex flex-col gap-10">
        <SectionHeading
          kicker="Czego potrzebujesz?"
          title="Zacznij od swojego celu"
          description="Wybierz ścieżkę — od pojedynczego sprzętu po kompletne wyposażenie obiektu."
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {intents.map((intent) => {
            const Icon = intent.icon;
            return (
              <Link
                key={intent.title}
                href={intent.href}
                className="group focus-visible:ring-ring/50 rounded-xl outline-none focus-visible:ring-[3px]"
              >
                <Card className="h-full justify-between gap-6 transition-colors group-hover:border-primary/60 group-hover:bg-accent/40">
                  <CardContent className="flex flex-col gap-4">
                    <span className="grid size-11 place-items-center rounded-lg border border-border bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-display text-lg font-semibold uppercase tracking-tight leading-tight">
                        {intent.title}
                      </h3>
                      <p className="text-muted-foreground text-sm leading-relaxed">
                        {intent.description}
                      </p>
                    </div>
                  </CardContent>
                  <CardContent>
                    <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
                      {intent.cta}
                      <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </span>
                  </CardContent>
                </Card>
              </Link>
            );
          })}
        </div>
      </Container>
    </section>
  );
}
