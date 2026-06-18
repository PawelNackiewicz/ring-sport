import { Container } from "@/components/shared/container";
import { SectionHeading } from "@/components/shared/section-heading";
import { processSteps } from "@/lib/site-data";

export function ProcessSection() {
  return (
    <section id="realizacje" className="scroll-mt-20 py-16 sm:py-20">
      <Container className="flex flex-col gap-12">
        <SectionHeading
          kicker="Realizacje"
          title="Jak wygląda realizacja?"
          description="Od pierwszej rozmowy po wsparcie w eksploatacji — prowadzimy projekt na każdym etapie."
        />

        <ol className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-5">
          {processSteps.map((step, index) => {
            const Icon = step.icon;
            return (
              <li
                key={step.title}
                className="flex flex-col gap-4 bg-card p-6 transition-colors hover:bg-accent/40"
              >
                <div className="flex items-center justify-between">
                  <span className="grid size-11 place-items-center rounded-lg border border-border bg-secondary text-primary">
                    <Icon className="size-5" />
                  </span>
                  <span className="font-display text-3xl font-bold text-muted-foreground/30">
                    {String(index + 1).padStart(2, "0")}
                  </span>
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-display text-base font-semibold uppercase leading-tight tracking-tight">
                    {step.title}
                  </h3>
                  <p className="text-muted-foreground text-sm leading-relaxed">
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </Container>
    </section>
  );
}
