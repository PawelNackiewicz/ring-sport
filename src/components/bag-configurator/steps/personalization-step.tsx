"use client";

import { Plus, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Fieldset, FieldError } from "@/components/configurator/form-fields";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import {
  personalizationKindOptions,
  personalizationPositionOptions,
  techniqueOptions,
} from "@/lib/bag-configurator/options";
import type { PersonalizationAsset } from "@/lib/bag-configurator/types";
import { cn } from "@/lib/utils";

export function BagPersonalizationStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useBagConfigurator();
  const assets = config.personalization.assets;
  const errors = errorsRevealed ? currentErrors : {};
  const isLeather =
    config.materialsAndFill.shellMaterial === "natural_leather";

  const setAsset = (index: number, values: Partial<PersonalizationAsset>) => {
    updateGroup("personalization", {
      assets: assets.map((asset, i) =>
        i === index ? { ...asset, ...values } : asset,
      ),
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Nadruki i hafty"
        description="Dodaj logo klubu albo własny napis — wskaż technikę wykonania i miejsce na worku."
      >
        <div className="flex flex-col gap-3">
          {assets.map((asset, index) => {
            const fileError = errors[`assets.${index}.fileRef`];
            const textError = errors[`assets.${index}.text`];
            return (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {personalizationKindOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setAsset(index, { kind: option.value })}
                        className={cn(
                          "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                          asset.kind === option.value
                            ? "border-primary bg-primary/[0.08]"
                            : "border-border text-muted-foreground hover:text-foreground",
                        )}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    aria-label="Usuń personalizację"
                    onClick={() =>
                      updateGroup("personalization", {
                        assets: assets.filter((_, i) => i !== index),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                {asset.kind === "club_logo" ? (
                  <label
                    className={cn(
                      "flex cursor-pointer items-center gap-2 rounded-md border border-dashed px-3 py-2 text-sm transition-colors hover:border-foreground/40",
                      fileError ? "border-destructive" : "border-border",
                    )}
                  >
                    <Upload className="size-4 shrink-0 text-muted-foreground" />
                    <span className="truncate">
                      {asset.fileRef || "Wybierz plik (PDF, PNG, SVG)"}
                    </span>
                    <input
                      type="file"
                      accept=".pdf,.png,.svg,.jpg,.jpeg,.eps,.ai"
                      className="sr-only"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        // TODO(backend): upload the file and store the returned
                        // asset ID/URL; for now only the file name travels as
                        // the temporary `fileRef`.
                        if (file) setAsset(index, { fileRef: file.name });
                      }}
                    />
                  </label>
                ) : (
                  <div className="flex flex-col gap-1.5">
                    <input
                      type="text"
                      value={asset.text ?? ""}
                      maxLength={24}
                      placeholder="Np. TEAM KRASIEJÓW (maks. 24 znaki)"
                      aria-invalid={textError ? true : undefined}
                      onChange={(event) =>
                        setAsset(index, { text: event.target.value })
                      }
                      className={cn(
                        "w-full rounded-md border bg-card px-3 py-2 text-sm outline-none transition-colors focus-visible:ring-[3px] focus-visible:ring-ring/50",
                        textError ? "border-destructive" : "border-input",
                      )}
                    />
                  </div>
                )}

                <div className="grid gap-3 sm:grid-cols-2">
                  <select
                    value={asset.technique}
                    aria-label="Technika wykonania"
                    onChange={(event) =>
                      setAsset(index, {
                        technique: event.target
                          .value as PersonalizationAsset["technique"],
                      })
                    }
                    className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {techniqueOptions.map((option) => (
                      <option
                        key={option.value}
                        value={option.value}
                        disabled={option.value === "embossing" && !isLeather}
                      >
                        {option.label}
                        {option.value === "embossing" && !isLeather
                          ? " (tylko skóra naturalna)"
                          : ""}
                      </option>
                    ))}
                  </select>

                  <select
                    value={asset.position}
                    aria-label="Miejsce na worku"
                    onChange={(event) =>
                      setAsset(index, {
                        position: event.target
                          .value as PersonalizationAsset["position"],
                      })
                    }
                    className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {personalizationPositionOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <FieldError error={fileError ?? textError} />
              </div>
            );
          })}

          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() =>
              updateGroup("personalization", {
                assets: [
                  ...assets,
                  {
                    kind: "club_logo",
                    fileRef: "",
                    technique: "print",
                    position: "front_center",
                  },
                ],
              })
            }
          >
            <Plus className="size-4" />
            Dodaj logo lub napis
          </Button>
        </div>
      </Fieldset>

      {assets.length === 0 ? (
        <div className="rounded-lg border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
          Personalizacja jest opcjonalna — możesz przejść dalej bez dodawania
          grafik. Haft jest najtrwalszy w strefie uderzeń; nadruk pozwala na
          pełnokolorowe grafiki.
        </div>
      ) : null}
    </div>
  );
}
