"use client";

import { Fieldset, ChipGroup, NumberField, OptionTiles } from "../form-fields";
import { useConfigurator } from "@/lib/configurator/context";
import {
  assemblyPreferenceOptions,
  transportOptionOptions,
  usageModeOptions,
} from "@/lib/configurator/options";
import { LIMITS } from "@/lib/configurator/validation";

export function MobilityStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useConfigurator();
  const group = config.mobilityAndInstallation;
  const errors = errorsRevealed ? currentErrors : {};

  return (
    <div className="flex flex-col gap-8">
      <Fieldset legend="Tryb użytkowania">
        <OptionTiles
          name="usageMode"
          columns={2}
          options={usageModeOptions}
          value={group.usageMode}
          onChange={(usageMode) =>
            updateGroup("mobilityAndInstallation", { usageMode })
          }
        />
      </Fieldset>

      <Fieldset legend="Czas montażu">
        <OptionTiles
          name="assemblyTimePreference"
          columns={2}
          options={assemblyPreferenceOptions}
          value={group.assemblyTimePreference}
          onChange={(assemblyTimePreference) =>
            updateGroup("mobilityAndInstallation", { assemblyTimePreference })
          }
        />
      </Fieldset>

      <Fieldset legend="Transport">
        <ChipGroup
          options={transportOptionOptions}
          values={group.transportOptions}
          onChange={(transportOptions) =>
            updateGroup("mobilityAndInstallation", { transportOptions })
          }
        />
      </Fieldset>

      <Fieldset
        legend="Przestrzeń wokół ringu"
        description="Minimalna wolna przestrzeń wokół konstrukcji — sędziowie, trenerzy, media."
      >
        <NumberField
          label="Wolna przestrzeń"
          unit="m"
          min={LIMITS.clearSpaceMeters.min}
          max={LIMITS.clearSpaceMeters.max}
          step={0.5}
          value={group.minClearSpaceAroundRingMeters}
          error={errors.minClearSpaceAroundRingMeters}
          onChange={(minClearSpaceAroundRingMeters) =>
            updateGroup("mobilityAndInstallation", {
              minClearSpaceAroundRingMeters:
                minClearSpaceAroundRingMeters ?? Number.NaN,
            })
          }
          className="sm:max-w-xs"
        />
      </Fieldset>
    </div>
  );
}
