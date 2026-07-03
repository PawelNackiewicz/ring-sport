"use client";

import { Fieldset, ChipGroup, NumberField, OptionTiles, ToggleRow } from "../form-fields";
import { useConfigurator } from "@/lib/configurator/context";
import {
  floorBaseOptions,
  foamTypeOptions,
  frameMaterialOptions,
  frameTypeOptions,
  ropeMaterialOptions,
  safetyOptionOptions,
} from "@/lib/configurator/options";
import { LIMITS } from "@/lib/configurator/validation";

const DEFAULT_MESH = {
  barThicknessMm: 4,
  meshOpeningMm: 50,
  topEdgeProtection: true,
};

export function StructureStep() {
  const { config, updateGroup, currentErrors, errorsRevealed } =
    useConfigurator();
  const group = config.structureAndSafety;
  const errors = errorsRevealed ? currentErrors : {};
  const isCage = config.equipmentType.equipmentType === "mma_cage";
  const mesh = group.cageMeshSpec ?? DEFAULT_MESH;

  // Rope spacers and turnbuckle covers only exist on a roped ring.
  const safetyOptions = isCage
    ? safetyOptionOptions.filter(
        (option) =>
          option.value !== "rope_spacers" &&
          option.value !== "turnbuckle_covers",
      )
    : safetyOptionOptions;

  return (
    <div className="flex flex-col gap-8">
      <Fieldset legend="Typ ramy">
        <OptionTiles
          name="frameType"
          options={frameTypeOptions}
          value={group.frameType}
          onChange={(frameType) =>
            updateGroup("structureAndSafety", { frameType })
          }
        />
      </Fieldset>

      <Fieldset legend="Materiał ramy">
        <OptionTiles
          name="frameMaterial"
          options={frameMaterialOptions}
          value={group.frameMaterial}
          onChange={(frameMaterial) =>
            updateGroup("structureAndSafety", { frameMaterial })
          }
        />
      </Fieldset>

      <Fieldset legend="Blat podestu">
        <OptionTiles
          name="floorBase"
          columns={2}
          options={floorBaseOptions}
          value={group.floorBase}
          onChange={(floorBase) =>
            updateGroup("structureAndSafety", { floorBase })
          }
        />
      </Fieldset>

      <Fieldset legend="Pianka podestu">
        <OptionTiles
          name="paddingFoamType"
          options={foamTypeOptions}
          value={group.paddingFoamType}
          onChange={(paddingFoamType) =>
            updateGroup("structureAndSafety", { paddingFoamType })
          }
        />
        <NumberField
          label="Grubość pianki"
          unit="mm"
          min={LIMITS.paddingThicknessMm.min}
          max={LIMITS.paddingThicknessMm.max}
          step={5}
          value={group.paddingThicknessMm}
          error={errors.paddingThicknessMm}
          onChange={(paddingThicknessMm) =>
            updateGroup("structureAndSafety", {
              paddingThicknessMm: paddingThicknessMm ?? Number.NaN,
            })
          }
          className="sm:max-w-xs"
        />
      </Fieldset>

      {isCage ? (
        <Fieldset
          legend="Siatka klatki"
          description="Parametry ogrodzenia — wpływają na sztywność i bezpieczeństwo."
        >
          <div className="grid gap-4 sm:grid-cols-2">
            <NumberField
              label="Grubość drutu"
              unit="mm"
              min={LIMITS.meshBarThicknessMm.min}
              max={LIMITS.meshBarThicknessMm.max}
              step={0.5}
              value={mesh.barThicknessMm}
              error={errors["cageMeshSpec.barThicknessMm"]}
              onChange={(barThicknessMm) =>
                updateGroup("structureAndSafety", {
                  cageMeshSpec: {
                    ...mesh,
                    barThicknessMm: barThicknessMm ?? Number.NaN,
                  },
                })
              }
            />
            <NumberField
              label="Oczko siatki"
              unit="mm"
              min={LIMITS.meshOpeningMm.min}
              max={LIMITS.meshOpeningMm.max}
              step={5}
              value={mesh.meshOpeningMm}
              error={errors["cageMeshSpec.meshOpeningMm"]}
              onChange={(meshOpeningMm) =>
                updateGroup("structureAndSafety", {
                  cageMeshSpec: {
                    ...mesh,
                    meshOpeningMm: meshOpeningMm ?? Number.NaN,
                  },
                })
              }
            />
          </div>
          <ToggleRow
            label="Ochrona górnej krawędzi"
            description="Miękka osłona na całym obwodzie siatki."
            checked={mesh.topEdgeProtection}
            onChange={(topEdgeProtection) =>
              updateGroup("structureAndSafety", {
                cageMeshSpec: { ...mesh, topEdgeProtection },
              })
            }
          />
        </Fieldset>
      ) : (
        <Fieldset legend="Liny">
          <NumberField
            label="Liczba lin"
            unit="szt."
            min={LIMITS.ropeCount.min}
            max={LIMITS.ropeCount.max}
            value={group.ropeCount}
            error={errors.ropeCount}
            onChange={(ropeCount) =>
              updateGroup("structureAndSafety", {
                ropeCount: ropeCount ?? Number.NaN,
              })
            }
            className="sm:max-w-xs"
          />
          <OptionTiles
            name="ropeMaterial"
            options={ropeMaterialOptions}
            value={group.ropeMaterial ?? "PVC_covered"}
            onChange={(ropeMaterial) =>
              updateGroup("structureAndSafety", { ropeMaterial })
            }
          />
        </Fieldset>
      )}

      <Fieldset legend="Opcje bezpieczeństwa">
        <ChipGroup
          options={safetyOptions}
          values={group.safetyOptions}
          onChange={(safetyOptions) =>
            updateGroup("structureAndSafety", { safetyOptions })
          }
        />
      </Fieldset>
    </div>
  );
}
