"use client";

import { Fieldset, ChipGroup, NumberField, OptionTiles } from "../form-fields";
import { useConfigurator } from "@/lib/configurator/context";
import {
  cageDoorDirectionOptions,
  cageDoorTypeOptions,
  cornerAccessoryOptions,
  refereeOptionOptions,
  stairPositionOptions,
  stairTypeOptions,
} from "@/lib/configurator/options";
import { LIMITS } from "@/lib/configurator/validation";

export function AccessStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useConfigurator();
  const group = config.accessAndAccessories;
  const errors = errorsRevealed ? currentErrors : {};
  const isCage = config.equipmentType.equipmentType === "mma_cage";

  return (
    <div className="flex flex-col gap-8">
      <Fieldset legend="Schodki" error={errors.stairPositions}>
        <div className="grid gap-4 sm:grid-cols-2">
          <NumberField
            label="Liczba kompletów"
            unit="szt."
            min={LIMITS.stairSets.min}
            max={LIMITS.stairSets.max}
            value={group.stairSetsCount}
            error={errors.stairSetsCount}
            onChange={(stairSetsCount) =>
              updateGroup("accessAndAccessories", {
                stairSetsCount: stairSetsCount ?? Number.NaN,
              })
            }
          />
        </div>
        <OptionTiles
          name="stairType"
          columns={2}
          options={stairTypeOptions}
          value={group.stairType}
          onChange={(stairType) =>
            updateGroup("accessAndAccessories", { stairType })
          }
        />
        <p className="text-sm text-muted-foreground">
          Rozmieszczenie — wybierz tyle pozycji, ile kompletów schodków:
        </p>
        <ChipGroup
          options={stairPositionOptions}
          values={group.stairPositions}
          maxSelected={
            Number.isFinite(group.stairSetsCount)
              ? group.stairSetsCount
              : undefined
          }
          onChange={(stairPositions) =>
            updateGroup("accessAndAccessories", { stairPositions })
          }
        />
      </Fieldset>

      {isCage ? (
        <Fieldset legend="Drzwi klatki">
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Liczba drzwi"
              unit="szt."
              min={LIMITS.cageDoors.min}
              max={LIMITS.cageDoors.max}
              value={group.cageDoorsCount}
              error={errors.cageDoorsCount}
              onChange={(cageDoorsCount) =>
                updateGroup("accessAndAccessories", {
                  cageDoorsCount: cageDoorsCount ?? Number.NaN,
                })
              }
            />
          </div>
          <OptionTiles
            name="cageDoorType"
            columns={2}
            options={cageDoorTypeOptions}
            value={group.cageDoorType ?? "single_leaf"}
            onChange={(cageDoorType) =>
              updateGroup("accessAndAccessories", { cageDoorType })
            }
          />
          <OptionTiles
            name="cageDoorOpenDirection"
            columns={2}
            options={cageDoorDirectionOptions}
            value={group.cageDoorOpenDirection ?? "outwards"}
            onChange={(cageDoorOpenDirection) =>
              updateGroup("accessAndAccessories", { cageDoorOpenDirection })
            }
          />
        </Fieldset>
      ) : null}

      <Fieldset legend="Akcesoria narożne">
        <ChipGroup
          options={cornerAccessoryOptions}
          values={group.cornerAccessories}
          onChange={(cornerAccessories) =>
            updateGroup("accessAndAccessories", { cornerAccessories })
          }
        />
      </Fieldset>

      <Fieldset legend="Strefa sędziowska i ringside">
        <ChipGroup
          options={refereeOptionOptions}
          values={group.refereeAndRingSideOptions}
          onChange={(refereeAndRingSideOptions) =>
            updateGroup("accessAndAccessories", { refereeAndRingSideOptions })
          }
        />
      </Fieldset>
    </div>
  );
}
