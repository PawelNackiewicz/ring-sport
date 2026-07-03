"use client";

/* -------------------------------------------------------------------------- */
/*  Ring 3D — procedural boxing ring                                          */
/*                                                                            */
/*  Built entirely from primitives so the visualization works without any     */
/*  binary assets. When real GLTF models are produced, drop them into         */
/*  `public/models/ring.glb`, load with `useGLTF("/models/ring.glb")` and     */
/*  re-apply the same `RingSceneModel`-driven materials to the named meshes   */
/*  (canvas / ropes / corner pads / frame) instead of these primitives.       */
/* -------------------------------------------------------------------------- */

import type { EdgePlacement, RingSceneModel } from "./scene-config";

const POST_HEIGHT = 1.47; // above platform top, meters
const POST_RADIUS = 0.055;
const ROPE_RADIUS = 0.026;

/** Rope heights above the platform top, spread between 0.4 m and 1.3 m. */
function ropeHeights(count: number): number[] {
  if (count === 1) return [0.85];
  return Array.from(
    { length: count },
    (_, i) => 0.4 + (i * (1.3 - 0.4)) / (count - 1),
  );
}

/** One full rope loop: four straight tubes between the corner posts. */
function RopeLoop({
  y,
  halfW,
  halfL,
  color,
  glossy,
}: {
  y: number;
  halfW: number;
  halfL: number;
  color: string;
  glossy: boolean;
}) {
  const roughness = glossy ? 0.35 : 0.8;
  return (
    <group position-y={y}>
      {/* Along X (front/back) */}
      {[halfL, -halfL].map((z) => (
        <mesh key={`x${z}`} position={[0, 0, z]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[ROPE_RADIUS, ROPE_RADIUS, halfW * 2, 10]} />
          <meshStandardMaterial color={color} roughness={roughness} />
        </mesh>
      ))}
      {/* Along Z (left/right) */}
      {[halfW, -halfW].map((x) => (
        <mesh key={`z${x}`} position={[x, 0, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[ROPE_RADIUS, ROPE_RADIUS, halfL * 2, 10]} />
          <meshStandardMaterial color={color} roughness={roughness} />
        </mesh>
      ))}
    </group>
  );
}

/** Simple stair block (with optional handrails) attached to one edge. */
export function Stairs({
  edge,
  platform,
  frame,
  withHandrails,
}: {
  edge: EdgePlacement;
  platform: RingSceneModel["platform"];
  frame: RingSceneModel["frame"];
  withHandrails: boolean;
}) {
  const steps = 3;
  const width = 0.8;
  const run = 0.3;
  const rise = platform.height / steps;
  const alongX = edge === "+z" || edge === "-z";
  const sign = edge === "+x" || edge === "+z" ? 1 : -1;
  const offset =
    (alongX ? platform.length / 2 : platform.width / 2) * sign;

  return (
    <group
      position={alongX ? [0, 0, offset] : [offset, 0, 0]}
      rotation-y={
        edge === "+x"
          ? -Math.PI / 2
          : edge === "-x"
            ? Math.PI / 2
            : edge === "-z"
              ? Math.PI
              : 0
      }
    >
      {Array.from({ length: steps }, (_, i) => (
        <mesh
          key={i}
          position={[0, rise * (i + 0.5), run * (steps - i) - run / 2]}
        >
          <boxGeometry args={[width, rise, run]} />
          <meshStandardMaterial
            color={frame.color}
            metalness={frame.metalness}
            roughness={frame.roughness}
          />
        </mesh>
      ))}
      {withHandrails
        ? [-width / 2, width / 2].map((x) => (
            <mesh
              key={x}
              position={[x, platform.height * 0.75, (run * steps) / 2]}
              rotation={[Math.PI / 5, 0, 0]}
            >
              <cylinderGeometry
                args={[0.02, 0.02, platform.height * 1.35, 8]}
              />
              <meshStandardMaterial
                color={frame.color}
                metalness={frame.metalness}
                roughness={frame.roughness}
              />
            </mesh>
          ))
        : null}
    </group>
  );
}

export function RingModel({ model }: { model: RingSceneModel }) {
  const { platform, fight, frame } = model;
  const halfW = fight.width / 2;
  const halfL = fight.length / 2;
  const top = platform.height;
  const ropes = model.ropes ?? { colors: ["#c8102e"], material: "PVC_covered" };
  const heights = ropeHeights(ropes.colors.length);

  // Diagonal red/blue corners, neutral on the remaining two — like a real ring.
  const cornerColor = (x: number, z: number): string =>
    x > 0 && z > 0
      ? model.cornerColors.red
      : x < 0 && z < 0
        ? model.cornerColors.blue
        : model.cornerColors.neutral;

  return (
    <group>
      {/* Platform body (apron sides) */}
      <mesh position-y={top / 2}>
        <boxGeometry args={[platform.width, platform.height, platform.length]} />
        <meshStandardMaterial color={model.apronColor} roughness={0.85} />
      </mesh>

      {/* Canvas */}
      <mesh position-y={top + 0.015}>
        <boxGeometry args={[platform.width - 0.04, 0.03, platform.length - 0.04]} />
        <meshStandardMaterial color={model.canvasColor} roughness={0.92} />
      </mesh>

      {/* Optional padded edge protection around the platform rim */}
      {model.edgeProtection ? (
        <group position-y={top + 0.05}>
          {[platform.length / 2 - 0.06, -(platform.length / 2 - 0.06)].map((z) => (
            <mesh key={`ex${z}`} position={[0, 0, z]}>
              <boxGeometry args={[platform.width, 0.07, 0.12]} />
              <meshStandardMaterial
                color={model.cornerColors.neutral}
                roughness={0.7}
              />
            </mesh>
          ))}
          {[platform.width / 2 - 0.06, -(platform.width / 2 - 0.06)].map((x) => (
            <mesh key={`ez${x}`} position={[x, 0, 0]}>
              <boxGeometry args={[0.12, 0.07, platform.length]} />
              <meshStandardMaterial
                color={model.cornerColors.neutral}
                roughness={0.7}
              />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Corner posts, pads and ropes live on the fight-area rectangle */}
      {[
        [halfW, halfL],
        [halfW, -halfL],
        [-halfW, halfL],
        [-halfW, -halfL],
      ].map(([x, z]) => (
        <group key={`${x},${z}`} position={[x, top, z]}>
          {/* Post */}
          <mesh position-y={POST_HEIGHT / 2}>
            <cylinderGeometry args={[POST_RADIUS, POST_RADIUS, POST_HEIGHT, 14]} />
            <meshStandardMaterial
              color={frame.color}
              metalness={frame.metalness}
              roughness={frame.roughness}
            />
          </mesh>
          {/* Corner pad, facing the ring center */}
          {model.cornerCushions ? (
            <mesh
              position={[
                -Math.sign(x) * model.padDepth * 0.55,
                0.85,
                -Math.sign(z) * model.padDepth * 0.55,
              ]}
              rotation-y={Math.atan2(-Math.sign(x), -Math.sign(z))}
            >
              <boxGeometry args={[0.34, 1.05, model.padDepth]} />
              <meshStandardMaterial color={cornerColor(x, z)} roughness={0.65} />
            </mesh>
          ) : (
            // Without cushions the turnbuckle post still gets a colored cap.
            <mesh position-y={POST_HEIGHT + 0.03}>
              <cylinderGeometry args={[POST_RADIUS * 1.3, POST_RADIUS * 1.3, 0.06, 14]} />
              <meshStandardMaterial color={cornerColor(x, z)} roughness={0.6} />
            </mesh>
          )}
        </group>
      ))}

      {/* Ropes — one loop per configured rope, individually colored */}
      {heights.map((h, i) => (
        <RopeLoop
          key={i}
          y={top + h}
          halfW={halfW}
          halfL={halfL}
          color={ropes.colors[i] ?? ropes.colors[0]}
          glossy={ropes.material === "PVC_covered"}
        />
      ))}

      {/* Stairs at their configured positions */}
      {model.stairs.placements.map((edge) => (
        <Stairs
          key={edge}
          edge={edge}
          platform={platform}
          frame={frame}
          withHandrails={model.stairs.withHandrails}
        />
      ))}
    </group>
  );
}
