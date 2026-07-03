"use client";

import { Fieldset, ChipGroup, OptionTiles, ToggleRow } from "../form-fields";
import { useConfigurator } from "@/lib/configurator/context";
import {
  cameraMountOptions,
  lightingRigOptions,
} from "@/lib/configurator/options";

export function EventsStep() {
  const { config, updateGroup } = useConfigurator();
  const group = config.eventIntegrations;

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Mocowania kamer"
        description="Przygotowanie konstrukcji pod transmisje i nagrania."
      >
        <ChipGroup
          options={cameraMountOptions}
          values={group.cameraMounts}
          onChange={(cameraMounts) =>
            updateGroup("eventIntegrations", { cameraMounts })
          }
        />
      </Fieldset>

      <Fieldset legend="Oświetlenie">
        <OptionTiles
          name="lightingRig"
          options={lightingRigOptions}
          value={group.lightingRig}
          onChange={(lightingRig) =>
            updateGroup("eventIntegrations", { lightingRig })
          }
        />
      </Fieldset>

      <Fieldset legend="Ekspozycja sponsorów">
        <ToggleRow
          label="Dodatkowe banery wokół ringu"
          description="Ramy na banery sponsorskie montowane do konstrukcji podestu."
          checked={group.extraBannersAroundRing}
          onChange={(extraBannersAroundRing) =>
            updateGroup("eventIntegrations", { extraBannersAroundRing })
          }
        />
      </Fieldset>
    </div>
  );
}
