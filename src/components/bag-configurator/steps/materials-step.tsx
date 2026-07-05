"use client";

import {
  ChipGroup,
  Fieldset,
  NumberField,
  OptionTiles,
} from "@/components/configurator/form-fields";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import {
  fillingOptions,
  firmnessOptions,
  reinforcementOptions,
  shellMaterialOptions,
  weightModeOptions,
} from "@/lib/bag-configurator/options";
import {
  customWeightRange,
  recommendedWeightKg,
} from "@/lib/bag-configurator/weight";

export function BagMaterialsStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useBagConfigurator();
  const group = config.materialsAndFill;
  const errors = errorsRevealed ? currentErrors : {};
  const isUnfilled = group.filling === "unfilled";
  const weightRange = customWeightRange(config);

  return (
    <div className="flex flex-col gap-8">
      <Fieldset legend="Poszycie">
        <OptionTiles
          name="shellMaterial"
          columns={2}
          options={shellMaterialOptions}
          value={group.shellMaterial}
          onChange={(shellMaterial) =>
            updateGroup("materialsAndFill", { shellMaterial })
          }
        />
      </Fieldset>

      <Fieldset legend="Wypełnienie">
        <OptionTiles
          name="filling"
          columns={2}
          options={fillingOptions}
          value={group.filling}
          onChange={(filling) => updateGroup("materialsAndFill", { filling })}
        />
      </Fieldset>

      {!isUnfilled ? (
        <>
          <Fieldset legend="Twardość (ubicie)">
            <OptionTiles
              name="firmness"
              options={firmnessOptions}
              value={group.firmness}
              onChange={(firmness) =>
                updateGroup("materialsAndFill", { firmness })
              }
            />
          </Fieldset>

          <Fieldset
            legend="Waga worka"
            description={`Z obecnych wymiarów i wypełnienia wychodzi ok. ${recommendedWeightKg(config)} kg. Zasada kciuka: worek to około połowa wagi ciała trenującego.`}
          >
            <OptionTiles
              name="weightMode"
              columns={2}
              options={weightModeOptions}
              value={group.weightMode}
              onChange={(weightMode) =>
                updateGroup("materialsAndFill", { weightMode })
              }
            />
            {group.weightMode === "custom" ? (
              <NumberField
                label={`Waga docelowa (${weightRange.min}–${weightRange.max} kg dla tego rozmiaru)`}
                unit="kg"
                min={weightRange.min}
                max={weightRange.max}
                value={group.customWeightKg}
                error={errors.customWeightKg}
                onChange={(customWeightKg) =>
                  updateGroup("materialsAndFill", { customWeightKg })
                }
                className="max-w-xs"
              />
            ) : null}
          </Fieldset>
        </>
      ) : (
        <div className="rounded-lg border border-border bg-card p-4 text-sm leading-relaxed text-muted-foreground">
          Worek bez wypełnienia wysyłamy jako samo poszycie — wypełnisz go we
          własnym zakresie (ścinki tekstylne, stare ubrania). Twardość i wagę
          kontrolujesz wtedy samodzielnie.
        </div>
      )}

      <Fieldset
        legend="Wzmocnienia"
        description="Przy intensywnym użytkowaniu polecamy podwójne szwy i wzmocnione ucha."
      >
        <ChipGroup
          options={reinforcementOptions}
          values={group.reinforcements}
          onChange={(reinforcements) =>
            updateGroup("materialsAndFill", { reinforcements })
          }
        />
      </Fieldset>
    </div>
  );
}
