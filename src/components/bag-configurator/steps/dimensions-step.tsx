"use client";

import { Fieldset, NumberField, OptionTiles } from "@/components/configurator/form-fields";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import { optionLabel, sizePresetsFor } from "@/lib/bag-configurator/options";
import { bagShapeOptions } from "@/lib/bag-configurator/options";
import { BAG_LIMITS } from "@/lib/bag-configurator/validation";
import { recommendedWeightKg } from "@/lib/bag-configurator/weight";

export function BagDimensionsStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useBagConfigurator();
  const group = config.dimensions;
  const errors = errorsRevealed ? currentErrors : {};
  const presets = sizePresetsFor(config.bagType.bagShape);
  const isCustom = group.sizePreset === "custom";

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Rozmiar"
        description={`Sprawdzone rozmiary dla kształtu: ${optionLabel(bagShapeOptions, config.bagType.bagShape).toLowerCase()}.`}
      >
        <OptionTiles
          name="sizePreset"
          options={presets}
          value={group.sizePreset}
          onChange={(sizePreset) => updateGroup("dimensions", { sizePreset })}
        />
      </Fieldset>

      {isCustom ? (
        <Fieldset legend="Wymiary niestandardowe">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Wysokość"
              unit="cm"
              min={BAG_LIMITS.heightCm.min}
              max={BAG_LIMITS.heightCm.max}
              value={group.heightCm}
              error={errors.heightCm}
              onChange={(heightCm) =>
                updateGroup("dimensions", { heightCm: heightCm ?? NaN })
              }
            />
            <NumberField
              label="Średnica (w najszerszym miejscu)"
              unit="cm"
              min={BAG_LIMITS.diameterCm.min}
              max={BAG_LIMITS.diameterCm.max}
              value={group.diameterCm}
              error={errors.diameterCm}
              onChange={(diameterCm) =>
                updateGroup("dimensions", { diameterCm: diameterCm ?? NaN })
              }
            />
          </div>
        </Fieldset>
      ) : null}

      <div className="rounded-lg border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
        Przy obecnym wypełnieniu ten rozmiar da worek o wadze około{" "}
        <span className="font-semibold text-foreground">
          {recommendedWeightKg(config)} kg
        </span>
        . Wypełnienie i wagę doprecyzujesz w następnym kroku.
      </div>
    </div>
  );
}
