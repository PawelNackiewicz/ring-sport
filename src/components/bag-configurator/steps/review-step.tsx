"use client";

import { useState } from "react";
import {
  ArrowRight,
  ChevronRight,
  CircleCheck,
  Info,
  ShoppingCart,
} from "lucide-react";

import { LocaleLink as Link } from "@/components/shared/locale-link";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { useCart } from "@/lib/cart/context";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import { estimateBagPrice } from "@/lib/bag-configurator/pricing";
import { summarizeBagConfiguration } from "@/lib/bag-configurator/summary";
import { BAG_CONFIGURATOR_STEPS } from "@/lib/bag-configurator/types";
import { validateBagStep } from "@/lib/bag-configurator/validation";
import { formatPln } from "@/lib/shop/money";

import { BAG_STEP_META } from "../step-meta";

export function BagReviewStep() {
  const { config, goToStep, reset } = useBagConfigurator();
  const { addCustom, setOpen, pending } = useCart();
  const [added, setAdded] = useState(false);

  const sections = summarizeBagConfiguration(config);
  const estimate = estimateBagPrice(config);

  // Steps that still have validation problems block adding to the cart.
  const invalidSteps = BAG_CONFIGURATOR_STEPS.filter(
    (step) =>
      step !== "review" &&
      Object.keys(validateBagStep(step, config)).length > 0,
  );
  const canAddToCart = invalidSteps.length === 0;

  // The server prices the configuration — we only send the state.
  const handleAddToCart = async () => {
    await addCustom({ kind: "custom-bag", state: config });
    setAdded(true);
    setOpen(true); // show the cart sheet as confirmation
  };

  return (
    <div className="flex flex-col gap-8">
      {invalidSteps.length > 0 ? (
        <div
          role="alert"
          className="flex flex-col gap-3 rounded-lg border border-destructive/40 bg-destructive/[0.06] p-4"
        >
          <p className="text-sm font-semibold text-destructive">
            Niektóre kroki wymagają poprawek, zanim dodasz produkt do koszyka:
          </p>
          <ul className="flex flex-wrap gap-2">
            {invalidSteps.map((step) => (
              <li key={step}>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => goToStep(BAG_CONFIGURATOR_STEPS.indexOf(step))}
                >
                  {BAG_STEP_META[step].label}
                  <ChevronRight className="size-3.5" />
                </Button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}

      {/* Human-readable specification */}
      <div className="flex flex-col gap-4">
        {sections.map((section) => (
          <section
            key={section.group}
            className="overflow-hidden rounded-xl border border-border"
          >
            <header className="flex items-center justify-between gap-3 border-b border-border bg-card/60 px-4 py-2.5">
              <h3 className="font-display text-sm font-semibold tracking-wide uppercase">
                {section.title}
              </h3>
              <button
                type="button"
                onClick={() =>
                  goToStep(BAG_CONFIGURATOR_STEPS.indexOf(section.group))
                }
                className="text-xs font-medium text-primary transition-colors hover:text-primary/80"
              >
                Edytuj
              </button>
            </header>
            <dl>
              {section.rows.map((row, index) => (
                <div
                  key={row.label}
                  className={
                    index % 2 === 0
                      ? "flex justify-between gap-4 px-4 py-2.5 bg-card/40"
                      : "flex justify-between gap-4 px-4 py-2.5"
                  }
                >
                  <dt className="text-sm text-muted-foreground">{row.label}</dt>
                  <dd className="text-right text-sm font-medium">{row.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        ))}
      </div>

      {/* Price estimate */}
      <div className="rounded-xl border border-border bg-card p-5">
        <h3 className="font-display text-sm font-semibold tracking-wide uppercase">
          Szacunkowa wycena
        </h3>
        <ul className="mt-3 flex flex-col gap-1.5">
          {estimate.lines.map((line) => (
            <li
              key={line.label}
              className="flex items-baseline justify-between gap-3 text-sm"
            >
              <span className="text-muted-foreground">{line.label}</span>
              <span className="shrink-0 font-mono">{formatPln(line.amount)}</span>
            </li>
          ))}
        </ul>
        <Separator className="my-3" />
        <div className="flex items-baseline justify-between gap-3">
          <span className="text-sm font-semibold">Razem (netto)</span>
          <span className="font-display text-2xl font-bold">
            {formatPln(estimate.total)}
          </span>
        </div>
        <p className="mt-2 flex items-start gap-1.5 text-xs leading-relaxed text-muted-foreground">
          <Info className="mt-0.5 size-3.5 shrink-0" />
          Wycena poglądowa — ostateczna oferta powstaje po konsultacji z działem
          produkcji i potwierdzeniu specyfikacji.
        </p>
      </div>

      {/* Raw configuration for the technically curious (and for QA) */}
      <details className="group rounded-xl border border-border">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 px-4 py-3 text-sm font-medium [&::-webkit-details-marker]:hidden">
          Podgląd konfiguracji (JSON)
          <ChevronRight className="size-4 text-muted-foreground transition-transform group-open:rotate-90" />
        </summary>
        <pre className="overflow-x-auto border-t border-border bg-card/60 p-4 font-mono text-xs leading-relaxed">
          {JSON.stringify(config, null, 2)}
        </pre>
      </details>

      {/* Add to cart */}
      {added ? (
        <div className="flex flex-col gap-4 rounded-xl border border-primary/40 bg-primary/[0.06] p-5">
          <p className="flex items-center gap-2 font-display text-lg font-semibold uppercase">
            <CircleCheck className="size-5 text-primary" />
            Dodano do koszyka
          </p>
          <p className="text-sm leading-relaxed text-muted-foreground">
            Konfiguracja trafiła do koszyka jako produkt na wymiar. Możesz dalej
            przeglądać sklep albo zaprojektować kolejny worek.
          </p>
          <div className="flex flex-wrap gap-3">
            <Button asChild>
              <Link href="/sklep">
                Przejdź do sklepu
                <ArrowRight className="size-4" />
              </Link>
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setAdded(false);
              }}
            >
              Nowa konfiguracja
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <Button
            type="button"
            size="xl"
            disabled={!canAddToCart || pending}
            onClick={() => void handleAddToCart()}
            className="sm:self-start"
          >
            <ShoppingCart className="size-5" />
            Dodaj do koszyka
          </Button>
          {!canAddToCart ? (
            <p className="text-sm text-muted-foreground">
              Popraw zaznaczone kroki, aby dodać konfigurację do koszyka.
            </p>
          ) : null}
        </div>
      )}
    </div>
  );
}
