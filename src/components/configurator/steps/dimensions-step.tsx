"use client";

import { Fieldset, NumberField, OptionTiles, ToggleRow } from "../form-fields";
import { useConfigurator } from "@/lib/configurator/context";
import { suggestedOuterSize } from "@/lib/configurator/defaults";
import {
  platformHeightOptions,
  presetFightArea,
  sizePresetOptions,
} from "@/lib/configurator/options";
import { LIMITS } from "@/lib/configurator/validation";
import type { DimensionsConfig } from "@/lib/configurator/types";

export function DimensionsStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useConfigurator();
  const group = config.dimensions;
  const errors = errorsRevealed ? currentErrors : {};
  const isCustomSize = group.fightAreaSizePreset === "custom";
  const hasCustomHeight = group.platformHeightCustomCm !== undefined;

  const selectPreset = (preset: DimensionsConfig["fightAreaSizePreset"]) => {
    const area = presetFightArea(preset);
    updateGroup("dimensions", {
      fightAreaSizePreset: preset,
      // A preset also proposes the outer platform size (fight area + apron);
      // both stay editable below.
      ...(area
        ? {
            totalOuterSizeWidthFt: suggestedOuterSize(area.widthFt),
            totalOuterSizeLengthFt: suggestedOuterSize(area.lengthFt),
          }
        : {}),
    });
  };

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Pole walki"
        description="Wymiar wewnętrzny — między linami lub ścianami klatki."
      >
        <OptionTiles
          name="fightAreaSizePreset"
          options={sizePresetOptions}
          value={group.fightAreaSizePreset}
          onChange={selectPreset}
        />
        {isCustomSize ? (
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Szerokość pola walki"
              unit="ft"
              min={LIMITS.fightAreaFt.min}
              max={LIMITS.fightAreaFt.max}
              value={group.fightAreaWidthFt}
              error={errors.fightAreaWidthFt}
              onChange={(fightAreaWidthFt) =>
                updateGroup("dimensions", { fightAreaWidthFt })
              }
            />
            <NumberField
              label="Długość pola walki"
              unit="ft"
              min={LIMITS.fightAreaFt.min}
              max={LIMITS.fightAreaFt.max}
              value={group.fightAreaLengthFt}
              error={errors.fightAreaLengthFt}
              onChange={(fightAreaLengthFt) =>
                updateGroup("dimensions", { fightAreaLengthFt })
              }
            />
          </div>
        ) : null}
      </Fieldset>

      <Fieldset
        legend="Wymiar całkowity"
        description="Zewnętrzny obrys podestu razem z fartuchem — tyle miejsca zajmie konstrukcja."
      >
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Szerokość całkowita"
            unit="ft"
            min={LIMITS.outerSizeFt.min}
            max={LIMITS.outerSizeFt.max}
            value={group.totalOuterSizeWidthFt}
            error={errors.totalOuterSizeWidthFt}
            onChange={(totalOuterSizeWidthFt) =>
              updateGroup("dimensions", {
                totalOuterSizeWidthFt: totalOuterSizeWidthFt ?? Number.NaN,
              })
            }
          />
          <NumberField
            label="Długość całkowita"
            unit="ft"
            min={LIMITS.outerSizeFt.min}
            max={LIMITS.outerSizeFt.max}
            value={group.totalOuterSizeLengthFt}
            error={errors.totalOuterSizeLengthFt}
            onChange={(totalOuterSizeLengthFt) =>
              updateGroup("dimensions", {
                totalOuterSizeLengthFt: totalOuterSizeLengthFt ?? Number.NaN,
              })
            }
          />
        </div>
      </Fieldset>

      <Fieldset legend="Wysokość podestu">
        <OptionTiles
          name="platformHeightPreset"
          options={platformHeightOptions}
          value={group.platformHeightPreset}
          onChange={(platformHeightPreset) =>
            updateGroup("dimensions", { platformHeightPreset })
          }
        />
        <ToggleRow
          label="Niestandardowa wysokość"
          description="Podaj dokładną wysokość podestu w centymetrach."
          checked={hasCustomHeight}
          onChange={(checked) =>
            updateGroup("dimensions", {
              platformHeightCustomCm: checked ? 90 : undefined,
            })
          }
        />
        {hasCustomHeight ? (
          <NumberField
            label="Wysokość podestu"
            unit="cm"
            min={LIMITS.platformHeightCm.min}
            max={LIMITS.platformHeightCm.max}
            value={group.platformHeightCustomCm}
            error={errors.platformHeightCustomCm}
            onChange={(platformHeightCustomCm) =>
              updateGroup("dimensions", { platformHeightCustomCm })
            }
            className="sm:max-w-xs"
          />
        ) : null}
      </Fieldset>
    </div>
  );
}
