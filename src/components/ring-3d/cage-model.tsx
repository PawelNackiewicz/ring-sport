"use client";

/* -------------------------------------------------------------------------- */
/*  Ring 3D — procedural MMA cage (octagon)                                   */
/*                                                                            */
/*  Primitives only — see ring-model.tsx for the note on swapping in a GLTF   */
/*  (`public/models/cage.glb` + useGLTF) once real assets exist. The chain-   */
/*  link fill uses a subdivided plane rendered as wireframe: its triangle     */
/*  diagonals read as the fence pattern, and the subdivision density comes    */
/*  from the configured mesh opening. WebGL caps wireframe lines at 1 px, so  */
/*  wire gauge is conveyed through rail and frame tube radii instead.         */
/* -------------------------------------------------------------------------- */

import type { RingSceneModel } from "./scene-config";
import { Stairs } from "./ring-model";

const FENCE_HEIGHT = 1.85;
const POST_PAD_RADIUS = 0.09;

/** Framed gate panel (single or double leaf) replacing a fence segment. */
function DoorPanel({
  width,
  cellSize,
  frame,
  accent,
  doubleLeaf,
}: {
  width: number;
  cellSize: number;
  frame: RingSceneModel["frame"];
  accent: string;
  doubleLeaf: boolean;
}) {
  const bar = 0.045;
  const frameMaterial = (
    <meshStandardMaterial
      color={frame.color}
      metalness={frame.metalness}
      roughness={frame.roughness}
    />
  );
  return (
    <group>
      {/* Door frame */}
      {[FENCE_HEIGHT - bar / 2, bar / 2].map((y) => (
        <mesh key={y} position-y={y}>
          <boxGeometry args={[width, bar, bar]} />
          {frameMaterial}
        </mesh>
      ))}
      {[-width / 2 + bar / 2, width / 2 - bar / 2].map((x) => (
        <mesh key={x} position={[x, FENCE_HEIGHT / 2, 0]}>
          <boxGeometry args={[bar, FENCE_HEIGHT, bar]} />
          {frameMaterial}
        </mesh>
      ))}
      {doubleLeaf ? (
        <mesh position={[0, FENCE_HEIGHT / 2, 0]}>
          <boxGeometry args={[bar, FENCE_HEIGHT, bar]} />
          {frameMaterial}
        </mesh>
      ) : null}
      {/* Latch accent so the gate is readable at a glance */}
      <mesh position={[doubleLeaf ? 0.09 : width / 2 - 0.16, FENCE_HEIGHT * 0.5, 0.03]}>
        <boxGeometry args={[0.12, 0.05, 0.05]} />
        <meshStandardMaterial color={accent} roughness={0.5} />
      </mesh>
      {/* Mesh infill */}
      <mesh position-y={FENCE_HEIGHT / 2}>
        <planeGeometry
          args={[
            width - bar * 2,
            FENCE_HEIGHT - bar * 2,
            Math.max(2, Math.round(width / cellSize)),
            Math.max(2, Math.round(FENCE_HEIGHT / cellSize)),
          ]}
        />
        <meshStandardMaterial
          color={frame.color}
          metalness={frame.metalness}
          roughness={frame.roughness}
          wireframe
        />
      </mesh>
    </group>
  );
}

export function CageModel({ model }: { model: RingSceneModel }) {
  const { platform, fight, frame } = model;
  const cage = model.cage ?? {
    meshCellSize: 0.15,
    barRadius: 0.032,
    topEdgeProtection: true,
    doorCount: 1,
    doubleLeaf: false,
  };

  // Octagon of the fence: `fight.width` is the across-flats diameter.
  const apothem = fight.width / 2;
  const circumR = apothem / Math.cos(Math.PI / 8);
  const chord = 2 * circumR * Math.sin(Math.PI / 8);
  // Platform octagon extends past the fence as a walkway.
  const platformApothem = Math.max(platform.width, platform.length) / 2;
  const platformCircumR = platformApothem / Math.cos(Math.PI / 8);
  const top = platform.height;

  const postAngles = Array.from({ length: 8 }, (_, i) => Math.PI / 8 + (i * Math.PI) / 4);
  const panelAngles = Array.from({ length: 8 }, (_, i) => ((i + 1) * Math.PI) / 4);

  return (
    <group>
      {/* Octagonal platform + canvas (8-segment cylinders, flats aligned
          with the fence panels) */}
      <mesh position-y={top / 2} rotation-y={Math.PI / 8}>
        <cylinderGeometry args={[platformCircumR, platformCircumR, platform.height, 8]} />
        <meshStandardMaterial color={model.apronColor} roughness={0.85} />
      </mesh>
      <mesh position-y={top + 0.015} rotation-y={Math.PI / 8}>
        <cylinderGeometry args={[platformCircumR - 0.03, platformCircumR - 0.03, 0.03, 8]} />
        <meshStandardMaterial color={model.canvasColor} roughness={0.92} />
      </mesh>

      {/* Padded posts with colored caps (red and blue on opposite posts) */}
      {postAngles.map((angle, i) => {
        const x = Math.sin(angle) * circumR;
        const z = Math.cos(angle) * circumR;
        const capColor =
          i === 0
            ? model.cornerColors.red
            : i === 4
              ? model.cornerColors.blue
              : model.cornerColors.neutral;
        return (
          <group key={i} position={[x, top, z]}>
            <mesh position-y={FENCE_HEIGHT / 2}>
              <cylinderGeometry
                args={[POST_PAD_RADIUS, POST_PAD_RADIUS, FENCE_HEIGHT, 12]}
              />
              <meshStandardMaterial color="#232328" roughness={0.75} />
            </mesh>
            <mesh position-y={FENCE_HEIGHT + 0.035}>
              <cylinderGeometry
                args={[POST_PAD_RADIUS * 1.15, POST_PAD_RADIUS * 1.15, 0.07, 12]}
              />
              <meshStandardMaterial color={capColor} roughness={0.6} />
            </mesh>
          </group>
        );
      })}

      {/* Fence panels — the first `doorCount` become gates */}
      {panelAngles.map((angle, i) => {
        const x = Math.sin(angle) * apothem;
        const z = Math.cos(angle) * apothem;
        const isDoor = i < cage.doorCount;
        const panelWidth = chord - POST_PAD_RADIUS;
        return (
          <group key={i} position={[x, top, z]} rotation-y={angle}>
            {isDoor ? (
              <DoorPanel
                width={panelWidth}
                cellSize={cage.meshCellSize}
                frame={frame}
                accent={model.cornerColors.red}
                doubleLeaf={cage.doubleLeaf}
              />
            ) : (
              <>
                <mesh position-y={FENCE_HEIGHT / 2}>
                  <planeGeometry
                    args={[
                      panelWidth,
                      FENCE_HEIGHT,
                      Math.max(2, Math.round(panelWidth / cage.meshCellSize)),
                      Math.max(2, Math.round(FENCE_HEIGHT / cage.meshCellSize)),
                    ]}
                  />
                  <meshStandardMaterial
                    color={frame.color}
                    metalness={frame.metalness}
                    roughness={frame.roughness}
                    wireframe
                  />
                </mesh>
                {/* Bottom rail */}
                <mesh position-y={0.03} rotation-z={Math.PI / 2}>
                  <cylinderGeometry
                    args={[cage.barRadius, cage.barRadius, panelWidth, 10]}
                  />
                  <meshStandardMaterial
                    color={frame.color}
                    metalness={frame.metalness}
                    roughness={frame.roughness}
                  />
                </mesh>
              </>
            )}
            {/* Top rail — padded when top edge protection is configured */}
            <mesh position-y={FENCE_HEIGHT} rotation-z={Math.PI / 2}>
              <cylinderGeometry
                args={
                  cage.topEdgeProtection
                    ? [cage.barRadius * 2.4, cage.barRadius * 2.4, panelWidth, 12]
                    : [cage.barRadius, cage.barRadius, panelWidth, 10]
                }
              />
              {cage.topEdgeProtection ? (
                <meshStandardMaterial color={model.cornerColors.red} roughness={0.7} />
              ) : (
                <meshStandardMaterial
                  color={frame.color}
                  metalness={frame.metalness}
                  roughness={frame.roughness}
                />
              )}
            </mesh>
          </group>
        );
      })}

      {/* Stairs at their configured positions */}
      {model.stairs.placements.map((edge) => (
        <Stairs
          key={edge}
          edge={edge}
          platform={{
            width: platformApothem * 2,
            length: platformApothem * 2,
            height: platform.height,
          }}
          frame={frame}
          withHandrails={model.stairs.withHandrails}
        />
      ))}
    </group>
  );
}
