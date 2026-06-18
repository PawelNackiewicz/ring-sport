import { Star } from "lucide-react";

import { Container } from "@/components/shared/container";
import { trustPoints, company } from "@/lib/site-data";

export function TrustSection() {
  return (
    <section className="border-y border-border bg-card/30 py-12 sm:py-14">
      <Container className="flex flex-col gap-8">
        <div className="grid gap-px overflow-hidden rounded-xl border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
          {trustPoints.map((point) => {
            const Icon = point.icon;
            return (
              <div
                key={point.label}
                className="flex items-center gap-3 bg-card p-5"
              >
                <span className="grid size-10 shrink-0 place-items-center rounded-lg border border-border bg-secondary text-primary">
                  <Icon className="size-5" />
                </span>
                <span className="text-sm font-medium leading-snug">
                  {point.label}
                </span>
              </div>
            );
          })}
        </div>

        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <span className="flex items-center gap-0.5 text-primary">
            {Array.from({ length: 5 }).map((_, i) => (
              <Star key={i} className="size-4 fill-current" />
            ))}
          </span>
          <span>
            <span className="font-semibold text-foreground">
              {company.rating.score}/{company.rating.scale}
            </span>{" "}
            na podstawie {company.rating.count} opinii
          </span>
        </div>
      </Container>
    </section>
  );
}
