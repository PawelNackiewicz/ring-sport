"use client";

import { Fieldset, ChipGroup, OptionTiles } from "../form-fields";
import { useConfigurator } from "@/lib/configurator/context";
import {
  equipmentTypeOptions,
  federationOptions,
  locationOptions,
  usageOptions,
} from "@/lib/configurator/options";

export function EquipmentStep() {
  const { config, updateGroup } = useConfigurator();
  const group = config.equipmentType;

  return (
    <div className="flex flex-col gap-8">
      <Fieldset legend="Konstrukcja">
        <OptionTiles
          name="equipmentType"
          columns={2}
          options={equipmentTypeOptions}
          value={group.equipmentType}
          onChange={(equipmentType) =>
            updateGroup("equipmentType", { equipmentType })
          }
        />
      </Fieldset>

      <Fieldset legend="Przeznaczenie">
        <OptionTiles
          name="usage"
          options={usageOptions}
          value={group.usage}
          onChange={(usage) => updateGroup("equipmentType", { usage })}
        />
      </Fieldset>

      <Fieldset legend="Miejsce instalacji">
        <OptionTiles
          name="location"
          columns={2}
          options={locationOptions}
          value={group.location}
          onChange={(location) => updateGroup("equipmentType", { location })}
        />
      </Fieldset>

      <Fieldset
        legend="Zgodność z federacjami"
        description="Zaznacz, jeśli ring ma spełniać wymogi konkretnej federacji — dobierzemy wymiary i materiały."
      >
        <ChipGroup
          options={federationOptions}
          values={group.federationCompliance}
          onChange={(federationCompliance) =>
            updateGroup("equipmentType", { federationCompliance })
          }
        />
      </Fieldset>
    </div>
  );
}
