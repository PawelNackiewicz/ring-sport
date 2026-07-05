"use client";

import {
  Fieldset,
  OptionTiles,
  ToggleRow,
} from "@/components/configurator/form-fields";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import {
  mountingTypeOptions,
  suspensionOptions,
} from "@/lib/bag-configurator/options";
import { effectiveWeightKg } from "@/lib/bag-configurator/weight";

export function BagMountingStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useBagConfigurator();
  const group = config.mounting;
  const errors = errorsRevealed ? currentErrors : {};

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Sposób montażu"
        description={`Skonfigurowany worek waży ok. ${effectiveWeightKg(config)} kg — dobierz montaż z zapasem nośności.`}
        error={errors.mountingType}
      >
        <OptionTiles
          name="mountingType"
          options={mountingTypeOptions}
          value={group.mountingType}
          onChange={(mountingType) => updateGroup("mounting", { mountingType })}
        />
      </Fieldset>

      <Fieldset legend="Zawiesie">
        <OptionTiles
          name="suspension"
          columns={2}
          options={suspensionOptions}
          value={group.suspension}
          onChange={(suspension) => updateGroup("mounting", { suspension })}
        />
      </Fieldset>

      <Fieldset legend="Akcesoria montażowe">
        <div className="flex flex-col gap-2.5">
          <ToggleRow
            label="Krętlik obrotowy"
            description="Worek obraca się swobodnie — mniejsze skręcanie zawiesia i cichsza praca."
            checked={group.swivel}
            onChange={(swivel) => updateGroup("mounting", { swivel })}
          />
          <ToggleRow
            label="Sprężyna tłumiąca"
            description="Amortyzuje szarpnięcia — chroni strop i wycisza trening w bloku."
            checked={group.springDamper}
            onChange={(springDamper) =>
              updateGroup("mounting", { springDamper })
            }
          />
          <ToggleRow
            label="Kotwienie dolne (D-ring)"
            description="Guma do podłogi ogranicza bujanie — worek szybciej wraca na miejsce."
            checked={group.bottomAnchor}
            onChange={(bottomAnchor) =>
              updateGroup("mounting", { bottomAnchor })
            }
          />
        </div>
      </Fieldset>
    </div>
  );
}
