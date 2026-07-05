"use client";

/* -------------------------------------------------------------------------- */
/*  Bag configurator — wizard shell                                           */
/*                                                                            */
/*  Owns the layout: stepper on top, current step on the left, live summary   */
/*  on the right (bottom bar on mobile). All state lives in the provider.     */
/* -------------------------------------------------------------------------- */

import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  BagConfiguratorProvider,
  useBagConfigurator,
} from "@/lib/bag-configurator/context";
import type { BagConfiguratorStepId } from "@/lib/bag-configurator/types";

import { BAG_STEP_META } from "./step-meta";
import { BagStepper } from "./stepper";
import { BagMobileSummaryBar, BagSummaryPanel } from "./summary-panel";
import { BagTypeStep } from "./steps/bag-type-step";
import { BagDimensionsStep } from "./steps/dimensions-step";
import { BagMaterialsStep } from "./steps/materials-step";
import { BagDesignStep } from "./steps/design-step";
import { BagPersonalizationStep } from "./steps/personalization-step";
import { BagMountingStep } from "./steps/mounting-step";
import { BagReviewStep } from "./steps/review-step";

const STEP_COMPONENTS: Record<BagConfiguratorStepId, React.ComponentType> = {
  bagType: BagTypeStep,
  dimensions: BagDimensionsStep,
  materialsAndFill: BagMaterialsStep,
  colorsAndDesign: BagDesignStep,
  personalization: BagPersonalizationStep,
  mounting: BagMountingStep,
  review: BagReviewStep,
};

/* ------------------------------- 3D preview ------------------------------- */

function SceneSkeleton() {
  return (
    <div className="flex h-full w-full flex-col items-center justify-center gap-3">
      <Spinner className="size-6 text-primary" />
      <p className="text-xs text-muted-foreground">Ładowanie podglądu 3D…</p>
    </div>
  );
}

// three.js is client-only and heavy — load it lazily, outside the SSR bundle.
const BagScene = dynamic(
  () => import("@/components/bag-3d/bag-scene").then((m) => m.BagScene),
  { ssr: false, loading: () => <SceneSkeleton /> },
);

/** Live 3D preview of the configured bag, re-rendered on every change. */
function ScenePreview() {
  const { config } = useBagConfigurator();
  return (
    <div className="relative isolate h-64 shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:h-80 lg:h-[26rem]">
      {/* Brand atmosphere behind the model, matching the section treatments */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,oklch(0.585_0.214_23.5/0.1),transparent_65%)]" />
      <BagScene config={config} className="relative h-full w-full" />
    </div>
  );
}

function WizardBody() {
  const {
    step,
    stepIndex,
    stepCount,
    goNext,
    goBack,
    currentErrors,
    errorsRevealed,
  } = useBagConfigurator();
  const StepComponent = STEP_COMPONENTS[step];
  const meta = BAG_STEP_META[step];
  const hasErrors = Object.keys(currentErrors).length > 0;
  const isReview = step === "review";

  return (
    <div className="grid items-start gap-8 pb-24 lg:grid-cols-[minmax(0,1fr)_minmax(0,26rem)] lg:gap-10 lg:pb-0 xl:grid-cols-[minmax(0,1fr)_minmax(0,30rem)]">
      {/* Form column (below the 3D preview on mobile) */}
      <div className="order-2 flex flex-col gap-8 lg:order-1">
        {/* Re-mounting on step change replays the entrance animation. */}
        <div
          key={step}
          className="animate-in fade-in slide-in-from-bottom-2 flex flex-col gap-8 duration-300"
        >
          <div className="flex flex-col gap-2">
            <p className="font-mono text-xs text-muted-foreground">
              Krok {String(stepIndex + 1).padStart(2, "0")} /{" "}
              {String(stepCount).padStart(2, "0")}
            </p>
            <h2 className="font-display text-2xl font-bold tracking-tight uppercase sm:text-3xl">
              {meta.title}
            </h2>
            <p className="max-w-xl text-sm leading-relaxed text-muted-foreground sm:text-base">
              {meta.description}
            </p>
          </div>

          <StepComponent />
        </div>

        {/* Step navigation */}
        {!isReview ? (
          <div className="flex items-center justify-between gap-4 border-t border-border pt-6">
            <Button
              type="button"
              variant="ghost"
              onClick={goBack}
              disabled={stepIndex === 0}
            >
              <ChevronLeft className="size-4" />
              Wstecz
            </Button>
            <div className="flex items-center gap-3">
              {errorsRevealed && hasErrors ? (
                <p className="text-sm font-medium text-destructive">
                  Popraw błędy, aby przejść dalej.
                </p>
              ) : null}
              <Button type="button" size="lg" onClick={goNext}>
                {stepIndex === stepCount - 2 ? "Do podsumowania" : "Dalej"}
                <ChevronRight className="size-4" />
              </Button>
            </div>
          </div>
        ) : (
          <div className="border-t border-border pt-6">
            <Button type="button" variant="ghost" onClick={goBack}>
              <ChevronLeft className="size-4" />
              Wstecz
            </Button>
          </div>
        )}
      </div>

      {/* Preview column: sticky on desktop, first (stacked) on mobile */}
      <div className="order-1 flex flex-col gap-6 lg:order-2 lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto lg:pb-2 scrollbar-none">
        <ScenePreview />
        <BagSummaryPanel />
      </div>

      <BagMobileSummaryBar />
    </div>
  );
}

export function BagConfigurator() {
  return (
    <BagConfiguratorProvider>
      <div className="flex flex-col gap-8">
        <BagStepper />
        <WizardBody />
      </div>
    </BagConfiguratorProvider>
  );
}
