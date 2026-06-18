import { Phone, Mail, MapPin } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Container } from "@/components/shared/container";
import { company } from "@/lib/site-data";

export function ContactSection() {
  const contactItems = [
    {
      icon: Phone,
      label: "Telefon",
      value: company.phone,
      href: company.phoneHref,
    },
    {
      icon: Mail,
      label: "E-mail",
      value: company.email,
      href: company.emailHref,
    },
    {
      icon: MapPin,
      label: "Adres",
      value: `${company.address.street}, ${company.address.city}`,
      href: undefined,
    },
  ];

  return (
    <section id="kontakt" className="scroll-mt-20 py-16 sm:py-20">
      <Container>
        <div className="relative isolate overflow-hidden rounded-2xl border border-border bg-card p-8 sm:p-12">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(80%_120%_at_100%_0%,oklch(0.585_0.214_23.5/0.16),transparent_55%)]" />

          <div className="grid gap-10 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
            <div className="flex flex-col gap-5">
              <span className="kicker flex items-center gap-2 text-primary">
                <span className="inline-block h-px w-6 bg-primary" />
                Kontakt
              </span>
              <h2 className="text-3xl font-bold uppercase leading-[1.05] tracking-tight sm:text-4xl">
                Potrzebujesz pomocy w doborze sprzętu?
              </h2>
              <p className="text-muted-foreground max-w-md text-base leading-relaxed">
                Doradzimy w doborze sprzętu, przygotujemy wycenę wyposażenia sali
                lub produkcji ringu czy klatki MMA.
              </p>
              <div className="mt-2 flex flex-col gap-3 sm:flex-row">
                <Button asChild size="xl">
                  <a href={company.phoneHref}>
                    <Phone />
                    Zadzwoń
                  </a>
                </Button>
                <Button asChild size="xl" variant="outline">
                  <a href={company.emailHref}>
                    <Mail />
                    Wyślij zapytanie
                  </a>
                </Button>
              </div>
            </div>

            <ul className="flex flex-col gap-3">
              {contactItems.map((item) => {
                const Icon = item.icon;
                const content = (
                  <span className="flex items-center gap-4 rounded-xl border border-border bg-background/60 p-4 transition-colors hover:border-primary/50">
                    <span className="grid size-11 shrink-0 place-items-center rounded-lg border border-border bg-secondary text-primary">
                      <Icon className="size-5" />
                    </span>
                    <span className="flex flex-col">
                      <span className="kicker text-muted-foreground">
                        {item.label}
                      </span>
                      <span className="font-display text-lg font-semibold">
                        {item.value}
                      </span>
                    </span>
                  </span>
                );
                return (
                  <li key={item.label}>
                    {item.href ? (
                      <a href={item.href} className="block">
                        {content}
                      </a>
                    ) : (
                      content
                    )}
                  </li>
                );
              })}
            </ul>
          </div>
        </div>
      </Container>
    </section>
  );
}
