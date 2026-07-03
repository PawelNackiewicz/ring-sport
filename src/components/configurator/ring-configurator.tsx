"use client";

/* -------------------------------------------------------------------------- */
/*  Ring configurator — wizard shell                                          */
/*                                                                            */
/*  Owns the layout: stepper on top, current step on the left, live summary   */
/*  on the right (bottom bar on mobile). All state lives in the provider.     */
/* -------------------------------------------------------------------------- */

import dynamic from "next/dynamic";
import { ChevronLeft, ChevronRight } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Spinner } from "@/components/ui/spinner";
import {
  ConfiguratorProvider,
  useConfigurator,
} from "@/lib/configurator/context";
import type { ConfiguratorStepId } from "@/lib/configurator/types";

import { STEP_META } from "./step-meta";
import { Stepper } from "./stepper";
import { MobileSummaryBar, SummaryPanel } from "./summary-panel";
import { AccessStep } from "./steps/access-step";
import { BrandingStep } from "./steps/branding-step";
import { DimensionsStep } from "./steps/dimensions-step";
import { EquipmentStep } from "./steps/equipment-step";
import { EventsStep } from "./steps/events-step";
import { MobilityStep } from "./steps/mobility-step";
import { ReviewStep } from "./steps/review-step";
import { StructureStep } from "./steps/structure-step";

const STEP_COMPONENTS: Record<ConfiguratorStepId, React.ComponentType> = {
  equipmentType: EquipmentStep,
  dimensions: DimensionsStep,
  structureAndSafety: StructureStep,
  colorsAndBranding: BrandingStep,
  accessAndAccessories: AccessStep,
  mobilityAndInstallation: MobilityStep,
  eventIntegrations: EventsStep,
  review: ReviewStep,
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
const RingScene = dynamic(
  () => import("@/components/ring-3d/ring-scene").then((m) => m.RingScene),
  { ssr: false, loading: () => <SceneSkeleton /> },
);

/** Live 3D preview of the configured ring/cage, re-rendered on every change. */
function ScenePreview() {
  const { config } = useConfigurator();
  return (
    <div className="relative isolate h-64 shrink-0 overflow-hidden rounded-xl border border-border bg-card shadow-sm sm:h-80 lg:h-[26rem]">
      {/* Brand atmosphere behind the model, matching the section treatments */}
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(60%_50%_at_50%_0%,oklch(0.585_0.214_23.5/0.1),transparent_65%)]" />
      <RingScene config={config} className="relative h-full w-full" />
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
  } = useConfigurator();
  const StepComponent = STEP_COMPONENTS[step];
  const meta = STEP_META[step];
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
        <SummaryPanel />
      </div>

      <MobileSummaryBar />
    </div>
  );
}

export function RingConfigurator() {
  return (
    <ConfiguratorProvider>
      <div className="flex flex-col gap-8">
        <Stepper />
        <WizardBody />
      </div>
    </ConfiguratorProvider>
  );
}
