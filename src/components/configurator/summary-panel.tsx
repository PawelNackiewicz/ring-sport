"use client";

/* -------------------------------------------------------------------------- */
/*  Configurator — live summary panel                                         */
/*                                                                            */
/*  Nameplate-style spec card: key selections + mock price estimate. Sticky   */
/*  aside on desktop; compact bottom bar with a bottom sheet on mobile.       */
/* -------------------------------------------------------------------------- */

import { ChevronRight, RotateCcw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { useConfigurator } from "@/lib/configurator/context";
import { fightAreaLabel } from "@/lib/configurator/defaults";
import {
  equipmentTypeOptions,
  frameTypeOptions,
  optionLabel,
  platformHeightOptions,
  usageOptions,
} from "@/lib/configurator/options";
import { estimatePrice } from "@/lib/configurator/pricing";
import { formatPLN } from "@/lib/products/format";

function ColorDot({ hex, label }: { hex: string; label: string }) {
  return (
    <span
      title={`${label}: ${hex.toUpperCase()}`}
      className="inline-block size-4 rounded-full border border-foreground/15"
      style={{ backgroundColor: hex }}
    />
  );
}

function SpecRow({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div className="flex items-baseline justify-between gap-4 py-2 [&:not(:last-child)]:border-b [&:not(:last-child)]:border-border/70">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-right text-sm font-medium">{value}</dd>
    </div>
  );
}

/** Shared body for the desktop aside and the mobile sheet. */
export function SummaryContent() {
  const { config, reset } = useConfigurator();
  const isCage = config.equipmentType.equipmentType === "mma_cage";
  const estimate = estimatePrice(config);

  return (
    <div className="flex flex-col gap-4">
      <dl>
        <SpecRow
          label="Konstrukcja"
          value={optionLabel(
            equipmentTypeOptions,
            config.equipmentType.equipmentType,
          )}
        />
        <SpecRow
          label="Przeznaczenie"
          value={optionLabel(usageOptions, config.equipmentType.usage)}
        />
        <SpecRow label="Pole walki" value={fightAreaLabel(config.dimensions)} />
        <SpecRow
          label="Wymiar całkowity"
          value={`${config.dimensions.totalOuterSizeWidthFt} × ${config.dimensions.totalOuterSizeLengthFt} ft`}
        />
        <SpecRow
          label="Podest"
          value={
            config.dimensions.platformHeightCustomCm !== undefined
              ? `${config.dimensions.platformHeightCustomCm} cm`
              : optionLabel(
                  platformHeightOptions,
                  config.dimensions.platformHeightPreset,
                )
          }
        />
        <SpecRow
          label="Rama"
          value={optionLabel(
            frameTypeOptions,
            config.structureAndSafety.frameType,
          )}
        />
        <SpecRow
          label="Kolory"
          value={
            <span className="inline-flex items-center gap-1.5">
              <ColorDot hex={config.colorsAndBranding.canvasColor} label="Mata" />
              {!isCage && config.colorsAndBranding.ropeColors[0] ? (
                <ColorDot
                  hex={config.colorsAndBranding.ropeColors[0]}
                  label="Liny"
                />
              ) : null}
              <ColorDot
                hex={config.colorsAndBranding.cornerColorRed}
                label="Narożnik czerwony"
              />
              <ColorDot
                hex={config.colorsAndBranding.cornerColorBlue}
                label="Narożnik niebieski"
              />
            </span>
          }
        />
      </dl>

      <Separator />

      <details className="group">
        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 text-sm font-medium [&::-webkit-details-marker]:hidden">
          Składowe wyceny
          <ChevronRight className="size-4 text-muted-foreground transition-transform group-open:rotate-90" />
        </summary>
        <ul className="mt-2 flex flex-col gap-1.5">
          {estimate.lines.map((line) => (
            <li
              key={line.label}
              className="flex items-baseline justify-between gap-3 text-xs"
            >
              <span className="text-muted-foreground">{line.label}</span>
              <span className="shrink-0 font-mono">{formatPLN(line.amount)}</span>
            </li>
          ))}
        </ul>
      </details>

      <div className="rounded-lg border border-primary/30 bg-primary/[0.05] p-4">
        <p className="kicker text-primary">Szacunkowa wycena</p>
        <p className="mt-1 font-display text-3xl font-bold tracking-tight">
          {formatPLN(estimate.total)}
        </p>
        <p className="mt-1.5 text-xs leading-relaxed text-muted-foreground">
          Wycena poglądowa. Ostateczną ofertę przygotujemy po konsultacji
          projektu z działem produkcji.
        </p>
      </div>

      <Button
        type="button"
        variant="ghost"
        size="sm"
        onClick={() => {
          if (window.confirm("Zacząć konfigurację od nowa?")) reset();
        }}
        className="self-start text-muted-foreground"
      >
        <RotateCcw className="size-3.5" />
        Zacznij od nowa
      </Button>
    </div>
  );
}

/** Summary card, desktop only — the preview column handles stickiness. */
export function SummaryPanel() {
  return (
    <aside className="hidden lg:block">
      <div className="rounded-xl border border-border bg-card p-5 shadow-sm">
        <p className="kicker mb-4 flex items-center gap-2 text-muted-foreground">
          <span className="inline-block h-px w-5 bg-primary" />
          Twoja konfiguracja
        </p>
        <SummaryContent />
      </div>
    </aside>
  );
}

/** Fixed bottom bar with the running total, mobile only. */
export function MobileSummaryBar() {
  const { config } = useConfigurator();
  const estimate = estimatePrice(config);

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 backdrop-blur-md lg:hidden">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-5 py-3 sm:px-8">
        <div>
          <p className="text-[11px] text-muted-foreground uppercase tracking-wide">
            Szacunkowa wycena
          </p>
          <p className="font-display text-xl font-bold">
            {formatPLN(estimate.total)}
          </p>
        </div>
        <Sheet>
          <SheetTrigger asChild>
            <Button variant="outline" size="sm">
              Szczegóły
            </Button>
          </SheetTrigger>
          <SheetContent side="bottom" className="max-h-[80svh] overflow-y-auto">
            <SheetHeader>
              <SheetTitle>Twoja konfiguracja</SheetTitle>
            </SheetHeader>
            <div className="px-6 pb-8">
              <SummaryContent />
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </div>
  );
}
