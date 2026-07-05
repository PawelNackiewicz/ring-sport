"use client";

/* -------------------------------------------------------------------------- */
/*  Bag configurator — stepper                                                */
/*                                                                            */
/*  Horizontal, scrollable rail of numbered steps. Visited steps are          */
/*  clickable; future steps unlock via the "Dalej" button (validation gate).  */
/* -------------------------------------------------------------------------- */

import { Check } from "lucide-react";

import { cn } from "@/lib/utils";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import { BAG_CONFIGURATOR_STEPS } from "@/lib/bag-configurator/types";

import { BAG_STEP_META } from "./step-meta";

export function BagStepper() {
  const { stepIndex, maxVisitedIndex, goToStep } = useBagConfigurator();

  return (
    <nav aria-label="Kroki konfiguratora" className="-mx-5 sm:-mx-8">
      <ol className="scrollbar-none flex gap-1 overflow-x-auto px-5 sm:px-8">
        {BAG_CONFIGURATOR_STEPS.map((step, index) => {
          const isCurrent = index === stepIndex;
          const isDone = index < stepIndex;
          const isReachable = index <= maxVisitedIndex;
          return (
            <li key={step} className="shrink-0">
              <button
                type="button"
                onClick={() => goToStep(index)}
                disabled={!isReachable}
                aria-current={isCurrent ? "step" : undefined}
                className={cn(
                  "group flex items-center gap-2 border-b-2 px-3 py-3 transition-colors",
                  isCurrent
                    ? "border-primary"
                    : "border-transparent hover:border-border",
                  !isReachable && "cursor-default opacity-40 hover:border-transparent",
                )}
              >
                <span
                  className={cn(
                    "grid size-6 shrink-0 place-items-center rounded-sm border font-mono text-[11px] font-medium transition-colors",
                    isCurrent
                      ? "border-primary bg-primary text-primary-foreground"
                      : isDone
                        ? "border-primary/50 text-primary"
                        : "border-border text-muted-foreground",
                  )}
                >
                  {isDone ? (
                    <Check className="size-3.5" />
                  ) : (
                    String(index + 1).padStart(2, "0")
                  )}
                </span>
                <span
                  className={cn(
                    "font-display text-xs font-semibold tracking-wide uppercase whitespace-nowrap",
                    isCurrent ? "text-foreground" : "text-muted-foreground",
                  )}
                >
                  {BAG_STEP_META[step].label}
                </span>
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
