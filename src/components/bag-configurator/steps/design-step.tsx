"use client";

import {
  Fieldset,
  OptionTiles,
  SwatchPicker,
} from "@/components/configurator/form-fields";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import { bagStylePresetDesign } from "@/lib/bag-configurator/defaults";
import {
  bagColorSwatches,
  bagStylePresetOptions,
  patternOptions,
} from "@/lib/bag-configurator/options";
import type { ColorsAndDesignConfig } from "@/lib/bag-configurator/types";

export function BagDesignStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useBagConfigurator();
  const group = config.colorsAndDesign;
  const errors = errorsRevealed ? currentErrors : {};
  const showAccent = group.pattern !== "solid";

  const selectPreset = (preset: ColorsAndDesignConfig["stylePreset"]) => {
    updateGroup(
      "colorsAndDesign",
      preset === "custom"
        ? { stylePreset: preset }
        : { stylePreset: preset, ...bagStylePresetDesign(preset) },
    );
  };

  // Any manual pattern/color change turns the preset into "custom".
  const setDesign = (values: Partial<ColorsAndDesignConfig>) => {
    updateGroup("colorsAndDesign", { ...values, stylePreset: "custom" });
  };

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Styl kolorystyczny"
        description="Gotowe zestawy wzoru i kolorów — każdy element możesz potem zmienić ręcznie."
      >
        <OptionTiles
          name="stylePreset"
          options={bagStylePresetOptions}
          value={group.stylePreset}
          onChange={selectPreset}
        />
      </Fieldset>

      <Fieldset legend="Wzór">
        <OptionTiles
          name="pattern"
          columns={2}
          options={patternOptions}
          value={group.pattern}
          onChange={(pattern) => setDesign({ pattern })}
        />
      </Fieldset>

      <Fieldset legend="Kolory" error={errors.baseColor ?? errors.accentColor}>
        <div className="flex flex-col gap-5 rounded-lg border border-border bg-card p-4">
          <SwatchPicker
            label="Kolor bazowy"
            swatches={bagColorSwatches}
            value={group.baseColor}
            onChange={(baseColor) => setDesign({ baseColor })}
          />
          {showAccent ? (
            <SwatchPicker
              label="Kolor akcentu (panele / pasy)"
              swatches={bagColorSwatches}
              value={group.accentColor}
              onChange={(accentColor) => setDesign({ accentColor })}
            />
          ) : null}
          <SwatchPicker
            label="Denka (góra i dół)"
            swatches={bagColorSwatches}
            value={group.capColor}
            onChange={(capColor) => setDesign({ capColor })}
          />
        </div>
      </Fieldset>
    </div>
  );
}
