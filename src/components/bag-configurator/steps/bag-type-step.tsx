"use client";

import { Fieldset, OptionTiles } from "@/components/configurator/form-fields";
import { useBagConfigurator } from "@/lib/bag-configurator/context";
import {
  bagShapeOptions,
  bagUsageOptions,
  disciplineOptions,
} from "@/lib/bag-configurator/options";

export function BagTypeStep() {
  const { config, updateGroup } = useBagConfigurator();
  const group = config.bagType;

  return (
    <div className="flex flex-col gap-8">
      <Fieldset
        legend="Kształt worka"
        description="Każdy kształt pracuje inaczej — od tego wyboru zależą dostępne rozmiary."
      >
        <OptionTiles
          name="bagShape"
          options={bagShapeOptions}
          value={group.bagShape}
          onChange={(bagShape) => updateGroup("bagType", { bagShape })}
        />
      </Fieldset>

      <Fieldset legend="Dyscyplina">
        <OptionTiles
          name="discipline"
          columns={2}
          options={disciplineOptions}
          value={group.discipline}
          onChange={(discipline) => updateGroup("bagType", { discipline })}
        />
      </Fieldset>

      <Fieldset legend="Intensywność użytkowania">
        <OptionTiles
          name="usage"
          options={bagUsageOptions}
          value={group.usage}
          onChange={(usage) => updateGroup("bagType", { usage })}
        />
      </Fieldset>
    </div>
  );
}
