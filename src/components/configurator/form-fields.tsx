"use client";

/* -------------------------------------------------------------------------- */
/*  Configurator — form primitives                                            */
/*                                                                            */
/*  Native inputs (radio / checkbox / number / color) dressed as tiles,       */
/*  chips and spec fields, so the wizard stays keyboard- and screen-reader-   */
/*  accessible without extra dependencies.                                    */
/* -------------------------------------------------------------------------- */

import { Check } from "lucide-react";
import { useId } from "react";

import { cn } from "@/lib/utils";
import type { Option } from "@/lib/configurator/options";

/* --------------------------------- Fieldset ------------------------------- */

export function Fieldset({
  legend,
  description,
  error,
  children,
  className,
}: {
  legend: string;
  description?: string;
  error?: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <fieldset className={cn("flex flex-col gap-3", className)}>
      <legend className="kicker text-muted-foreground">{legend}</legend>
      {description ? (
        <p className="-mt-1 text-sm leading-relaxed text-muted-foreground">
          {description}
        </p>
      ) : null}
      {children}
      <FieldError error={error} />
    </fieldset>
  );
}

export function FieldError({ error }: { error?: string }) {
  if (!error) return null;
  return (
    <p role="alert" className="text-sm font-medium text-destructive">
      {error}
    </p>
  );
}

/* ------------------------------- Option tiles ----------------------------- */

/** Radio group rendered as selectable spec tiles. */
export function OptionTiles<V extends string>({
  name,
  value,
  onChange,
  options,
  columns = 3,
}: {
  name: string;
  value: V;
  onChange: (value: V) => void;
  options: readonly Option<V>[];
  columns?: 2 | 3;
}) {
  const groupId = useId();
  return (
    <div
      className={cn(
        "grid gap-2.5 sm:grid-cols-2",
        columns === 3 && "lg:grid-cols-3",
      )}
    >
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.value}
            className={cn(
              "relative flex cursor-pointer flex-col gap-1 rounded-lg border p-4 transition-colors",
              checked
                ? "border-primary bg-primary/[0.06]"
                : "border-border bg-card hover:border-foreground/25",
            )}
          >
            <input
              type="radio"
              name={`${groupId}-${name}`}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="peer sr-only"
            />
            <span
              aria-hidden
              className={cn(
                "absolute top-3 right-3 grid size-5 place-items-center rounded-full border transition-colors",
                checked
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-border bg-background",
              )}
            >
              {checked ? <Check className="size-3.5" /> : null}
            </span>
            <span className="pr-7 text-sm font-semibold">{option.label}</span>
            {option.description ? (
              <span className="pr-7 text-xs leading-relaxed text-muted-foreground">
                {option.description}
              </span>
            ) : null}
            {/* Keyboard focus ring for the sr-only input */}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-lg peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50"
            />
          </label>
        );
      })}
    </div>
  );
}

/* ---------------------------------- Chips --------------------------------- */

/** Multi-select rendered as checkbox chips. */
export function ChipGroup<V extends string>({
  options,
  values,
  onChange,
  maxSelected,
}: {
  options: readonly Option<V>[];
  values: readonly V[];
  onChange: (values: V[]) => void;
  /** When set, unchecked chips are disabled once the limit is reached. */
  maxSelected?: number;
}) {
  const toggle = (value: V) => {
    onChange(
      values.includes(value)
        ? values.filter((current) => current !== value)
        : [...values, value],
    );
  };

  return (
    <div className="flex flex-wrap gap-2">
      {options.map((option) => {
        const checked = values.includes(option.value);
        const disabled =
          !checked && maxSelected !== undefined && values.length >= maxSelected;
        return (
          <label
            key={option.value}
            className={cn(
              "relative inline-flex cursor-pointer items-center gap-1.5 rounded-md border px-3 py-2 text-sm font-medium transition-colors",
              checked
                ? "border-primary bg-primary/[0.08] text-foreground"
                : "border-border bg-card text-muted-foreground hover:border-foreground/25 hover:text-foreground",
              disabled && "cursor-not-allowed opacity-45 hover:border-border",
            )}
          >
            <input
              type="checkbox"
              checked={checked}
              disabled={disabled}
              onChange={() => toggle(option.value)}
              className="peer sr-only"
            />
            <Check
              aria-hidden
              className={cn("size-3.5 text-primary", !checked && "hidden")}
            />
            {option.label}
            <span
              aria-hidden
              className="pointer-events-none absolute inset-0 rounded-md peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50"
            />
          </label>
        );
      })}
    </div>
  );
}

/* ------------------------------- Number field ----------------------------- */

export function NumberField({
  label,
  value,
  onChange,
  unit,
  min,
  max,
  step = 1,
  error,
  className,
}: {
  label: string;
  /** `undefined` renders an empty input (e.g. optional custom dimensions). */
  value: number | undefined;
  onChange: (value: number | undefined) => void;
  unit?: string;
  min?: number;
  max?: number;
  step?: number;
  error?: string;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium">
        {label}
      </label>
      <div
        className={cn(
          "flex items-center overflow-hidden rounded-md border bg-card transition-colors focus-within:ring-[3px] focus-within:ring-ring/50",
          error ? "border-destructive" : "border-input",
        )}
      >
        <input
          id={id}
          type="number"
          inputMode="decimal"
          value={value === undefined || Number.isNaN(value) ? "" : value}
          min={min}
          max={max}
          step={step}
          aria-invalid={error ? true : undefined}
          onChange={(event) => {
            const raw = event.target.value;
            onChange(raw === "" ? undefined : Number(raw));
          }}
          className="w-full bg-transparent px-3 py-2 font-mono text-sm outline-none"
        />
        {unit ? (
          <span className="border-l border-border bg-secondary px-3 py-2 font-mono text-xs text-muted-foreground">
            {unit}
          </span>
        ) : null}
      </div>
      <FieldError error={error} />
    </div>
  );
}

/* ------------------------------ Swatch picker ----------------------------- */

export function SwatchPicker({
  label,
  value,
  onChange,
  swatches,
}: {
  label: string;
  value: string;
  onChange: (hex: string) => void;
  swatches: readonly { hex: string; label: string }[];
}) {
  const id = useId();
  const isCustom = !swatches.some(
    (swatch) => swatch.hex.toLowerCase() === value.toLowerCase(),
  );
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium">{label}</span>
        <span className="font-mono text-xs text-muted-foreground uppercase">
          {value}
        </span>
      </div>
      <div className="flex flex-wrap items-center gap-1.5" role="radiogroup" aria-label={label}>
        {swatches.map((swatch) => {
          const selected = swatch.hex.toLowerCase() === value.toLowerCase();
          return (
            <button
              key={swatch.hex}
              type="button"
              role="radio"
              aria-checked={selected}
              title={swatch.label}
              onClick={() => onChange(swatch.hex)}
              className={cn(
                "size-8 rounded-full border border-foreground/15 transition-transform hover:scale-110 focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none",
                selected && "ring-2 ring-primary ring-offset-2 ring-offset-background",
              )}
              style={{ backgroundColor: swatch.hex }}
            >
              <span className="sr-only">{swatch.label}</span>
            </button>
          );
        })}
        {/* Free color choice for club colors outside the standard palette */}
        <label
          htmlFor={id}
          className={cn(
            "relative grid size-8 cursor-pointer place-items-center overflow-hidden rounded-full border border-dashed border-foreground/30 text-[10px] font-semibold uppercase",
            isCustom && "ring-2 ring-primary ring-offset-2 ring-offset-background",
          )}
          style={isCustom ? { backgroundColor: value } : undefined}
          title="Własny kolor"
        >
          <span className={cn(isCustom && "sr-only")}>+</span>
          <input
            id={id}
            type="color"
            value={value}
            onChange={(event) => onChange(event.target.value)}
            className="absolute inset-0 cursor-pointer opacity-0"
          />
        </label>
      </div>
    </div>
  );
}

/* -------------------------------- Toggle row ------------------------------ */

export function ToggleRow({
  label,
  description,
  checked,
  onChange,
}: {
  label: string;
  description?: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="flex cursor-pointer items-start justify-between gap-4 rounded-lg border border-border bg-card p-4 transition-colors hover:border-foreground/25">
      <span className="flex flex-col gap-1">
        <span className="text-sm font-semibold">{label}</span>
        {description ? (
          <span className="text-xs leading-relaxed text-muted-foreground">
            {description}
          </span>
        ) : null}
      </span>
      <span className="relative inline-flex shrink-0">
        <input
          type="checkbox"
          checked={checked}
          onChange={(event) => onChange(event.target.checked)}
          className="peer sr-only"
        />
        <span
          aria-hidden
          className={cn(
            "block h-5 w-9 rounded-full transition-colors peer-focus-visible:ring-[3px] peer-focus-visible:ring-ring/50",
            checked ? "bg-primary" : "bg-input",
          )}
        />
        <span
          aria-hidden
          className={cn(
            "absolute top-0.5 left-0.5 size-4 rounded-full bg-background shadow-xs transition-transform",
            checked && "translate-x-4",
          )}
        />
      </span>
    </label>
  );
}
