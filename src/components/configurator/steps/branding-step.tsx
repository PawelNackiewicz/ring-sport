"use client";

import { Plus, Trash2, Upload } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Fieldset, FieldError, OptionTiles, SwatchPicker } from "../form-fields";
import { useConfigurator } from "@/lib/configurator/context";
import { stylePresetColors } from "@/lib/configurator/defaults";
import {
  brandingAssetTypeOptions,
  brandingPositionsFor,
  colorSwatches,
  stylePresetOptions,
} from "@/lib/configurator/options";
import type {
  BrandingAsset,
  ColorsAndBrandingConfig,
} from "@/lib/configurator/types";
import { cn } from "@/lib/utils";

export function BrandingStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useConfigurator();
  const group = config.colorsAndBranding;
  const errors = errorsRevealed ? currentErrors : {};
  const isCage = config.equipmentType.equipmentType === "mma_cage";
  const ropeCount = config.structureAndSafety.ropeCount ?? 4;
  const positionOptions = brandingPositionsFor(
    config.equipmentType.equipmentType,
  );

  const selectPreset = (preset: ColorsAndBrandingConfig["stylePreset"]) => {
    updateGroup(
      "colorsAndBranding",
      preset === "custom"
        ? { stylePreset: preset }
        : { stylePreset: preset, ...stylePresetColors(preset, ropeCount) },
    );
  };

  // Any manual color change turns the preset into "custom".
  const setColors = (values: Partial<ColorsAndBrandingConfig>) => {
    updateGroup("colorsAndBranding", { ...values, stylePreset: "custom" });
  };

  const setAsset = (index: number, values: Partial<BrandingAsset>) => {
    updateGroup("colorsAndBranding", {
      brandingAssets: group.brandingAssets.map((asset, i) =>
        i === index ? { ...asset, ...values } : asset,
      ),
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Styl kolorystyczny"
        description="Gotowe zestawy kolorów — każdy kolor możesz potem zmienić ręcznie."
      >
        <OptionTiles
          name="stylePreset"
          options={stylePresetOptions}
          value={group.stylePreset}
          onChange={selectPreset}
        />
      </Fieldset>

      <Fieldset legend="Kolory" error={errors.canvasColor}>
        <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-4">
          <SwatchPicker
            label="Mata"
            swatches={colorSwatches}
            value={group.canvasColor}
            onChange={(canvasColor) => setColors({ canvasColor })}
          />
          {!isCage
            ? group.ropeColors.map((color, index) => (
                <SwatchPicker
                  key={index}
                  label={`Lina ${index + 1}`}
                  swatches={colorSwatches}
                  value={color}
                  onChange={(hex) =>
                    setColors({
                      ropeColors: group.ropeColors.map((current, i) =>
                        i === index ? hex : current,
                      ),
                    })
                  }
                />
              ))
            : null}
          <SwatchPicker
            label="Narożnik czerwony"
            swatches={colorSwatches}
            value={group.cornerColorRed}
            onChange={(cornerColorRed) => setColors({ cornerColorRed })}
          />
          <SwatchPicker
            label="Narożnik niebieski"
            swatches={colorSwatches}
            value={group.cornerColorBlue}
            onChange={(cornerColorBlue) => setColors({ cornerColorBlue })}
          />
          <SwatchPicker
            label="Narożniki neutralne"
            swatches={colorSwatches}
            value={group.cornerColorNeutral}
            onChange={(cornerColorNeutral) => setColors({ cornerColorNeutral })}
          />
        </div>
      </Fieldset>

      <Fieldset
        legend="Logo i banery"
        description="Dodaj grafiki klubu lub sponsorów i wskaż, gdzie mają się znaleźć."
      >
        <div className="flex flex-col gap-3">
          {group.brandingAssets.map((asset, index) => {
            const fileError = errors[`brandingAssets.${index}.fileRef`];
            return (
              <div
                key={index}
                className="flex flex-col gap-3 rounded-lg border border-border bg-card p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex flex-wrap gap-2">
                    {brandingAssetTypeOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setAsset(index, { type: option.value })}
                        className={cn(
                          "rounded-md border px-3 py-1.5 text-xs font-medium transition-colors",
                          asset.type === option.value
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
                    aria-label="Usuń grafikę"
                    onClick={() =>
                      updateGroup("colorsAndBranding", {
                        brandingAssets: group.brandingAssets.filter(
                          (_, i) => i !== index,
                        ),
                      })
                    }
                  >
                    <Trash2 className="size-4" />
                  </Button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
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

                  <select
                    value={asset.position}
                    onChange={(event) =>
                      setAsset(index, {
                        position: event.target
                          .value as BrandingAsset["position"],
                      })
                    }
                    className="w-full rounded-md border border-input bg-card px-3 py-2 text-sm outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50"
                  >
                    {positionOptions.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                </div>
                <FieldError error={fileError} />
              </div>
            );
          })}

          <Button
            type="button"
            variant="outline"
            className="self-start"
            onClick={() =>
              updateGroup("colorsAndBranding", {
                brandingAssets: [
                  ...group.brandingAssets,
                  {
                    type: "club_logo",
                    fileRef: "",
                    position: positionOptions[0].value,
                  },
                ],
              })
            }
          >
            <Plus className="size-4" />
            Dodaj grafikę
          </Button>
        </div>
      </Fieldset>
    </div>
  );
}
