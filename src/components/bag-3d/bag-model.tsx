"use client";

/* -------------------------------------------------------------------------- */
/*  Bag 3D — procedural punching bag                                          */
/*                                                                            */
/*  Built entirely from primitives (lathe bands over the shape silhouette)    */
/*  so the visualization works without any binary assets. When real GLTF      */
/*  models are produced, drop them into `public/models/bag.glb`, load with    */
/*  `useGLTF` and re-apply the same `BagSceneModel`-driven materials to the   */
/*  named meshes instead of these primitives.                                 */
/* -------------------------------------------------------------------------- */

import { useMemo } from "react";
import * as THREE from "three";

import {
  bagProfile,
  mountTopY,
  sampleProfile,
  type BagSceneModel,
} from "./scene-config";

const STEEL = { color: "#3d3d44", metalness: 0.6, roughness: 0.42 } as const;
const CHAIN = { color: "#b9bec6", metalness: 0.9, roughness: 0.3 } as const;
const STRAP = { color: "#26262b", metalness: 0, roughness: 0.9 } as const;

type Vec3 = [number, number, number];

/** Cylinder (or thin box for straps) stretched between two points. */
function Strut({
  from,
  to,
  radius,
  flat = false,
  material,
}: {
  from: Vec3;
  to: Vec3;
  radius: number;
  /** Render as a flat webbing strap instead of a round tube. */
  flat?: boolean;
  material: { color: string; metalness: number; roughness: number };
}) {
  const { position, quaternion, length } = useMemo(() => {
    const a = new THREE.Vector3(...from);
    const b = new THREE.Vector3(...to);
    const direction = b.clone().sub(a);
    return {
      position: a.clone().add(b).multiplyScalar(0.5),
      quaternion: new THREE.Quaternion().setFromUnitVectors(
        new THREE.Vector3(0, 1, 0),
        direction.clone().normalize(),
      ),
      length: direction.length(),
    };
  }, [from, to]);

  return (
    <mesh position={position} quaternion={quaternion}>
      {flat ? (
        <boxGeometry args={[radius * 4, length, radius * 0.6]} />
      ) : (
        <cylinderGeometry args={[radius, radius, length, 8]} />
      )}
      <meshStandardMaterial {...material} />
    </mesh>
  );
}

/** One colored lathe band of the bag body. */
function BagBand({
  model,
  tFrom,
  tTo,
  color,
  phiStart = 0,
  phiLength = Math.PI * 2,
}: {
  model: BagSceneModel;
  tFrom: number;
  tTo: number;
  color: string;
  phiStart?: number;
  phiLength?: number;
}) {
  const points = useMemo(
    () =>
      sampleProfile(model, tFrom, tTo).map(([r, y]) => new THREE.Vector2(r, y)),
    [model, tFrom, tTo],
  );
  return (
    <mesh>
      <latheGeometry args={[points, 48, phiStart, phiLength]} />
      <meshStandardMaterial
        color={color}
        roughness={model.shell.roughness}
        metalness={model.shell.metalness}
      />
    </mesh>
  );
}

/** The bag body: pattern bands, with the middle band split into vertical
 *  wedges when the panel pattern is active. */
function BagBody({ model }: { model: BagSceneModel }) {
  const PANEL_COUNT = 8;
  return (
    <group>
      {model.bands.map((band) => {
        const isBodyBand = band.tFrom > 0 && band.tTo < 1;
        if (model.verticalPanels && isBodyBand) {
          return Array.from({ length: PANEL_COUNT }, (_, i) => (
            <BagBand
              key={`${band.tFrom}-panel-${i}`}
              model={model}
              tFrom={band.tFrom}
              tTo={band.tTo}
              color={model.verticalPanels!.colors[i % 2]}
              phiStart={(i * Math.PI * 2) / PANEL_COUNT}
              phiLength={(Math.PI * 2) / PANEL_COUNT}
            />
          ));
        }
        return (
          <BagBand
            key={band.tFrom}
            model={model}
            tFrom={band.tFrom}
            tTo={band.tTo}
            color={band.color}
          />
        );
      })}
    </group>
  );
}

/** Personalization patch (logo / text placeholder) on the body front. */
function Badge({ model }: { model: BagSceneModel }) {
  if (!model.badge) return null;
  const { t, bothSides } = model.badge;
  const surfaceR = model.radius * bagProfile(model.shape, t);
  const badgeR = Math.min(0.11, model.radius * 0.55);
  const sides = bothSides ? [1, -1] : [1];
  return (
    <>
      {sides.map((side) => (
        <group
          key={side}
          position={[0, model.height * t, side * (surfaceR - 0.004)]}
          rotation-x={Math.PI / 2}
          rotation-z={side < 0 ? Math.PI : 0}
        >
          <mesh>
            <cylinderGeometry args={[badgeR, badgeR, 0.018, 24]} />
            <meshStandardMaterial color="#f4f4f2" roughness={0.7} />
          </mesh>
          <mesh position-y={0.004}>
            <cylinderGeometry args={[badgeR * 0.62, badgeR * 0.62, 0.014, 24]} />
            <meshStandardMaterial color="#c8102e" roughness={0.65} />
          </mesh>
        </group>
      ))}
    </>
  );
}

/** Chains or straps from the top cap to the swivel/spring hardware stack. */
function Suspension({ model }: { model: BagSceneModel }) {
  const bagTop = model.height;
  // Attachment ring sits on the top-cap shoulder.
  const attachT = 0.94;
  const attachR = Math.max(
    model.radius * bagProfile(model.shape, attachT) * 0.8,
    0.05,
  );
  const attachY = model.height * attachT;
  const ringY = bagTop + 0.2;
  const isChain = model.suspension.kind === "chain_4point";
  const strapCount = isChain ? 4 : 3;
  // Hardware stacks upwards from the collector ring: swivel, then spring.
  const swivelY = model.suspension.swivel ? ringY + 0.08 : null;
  const springY = model.suspension.springDamper
    ? ringY + 0.08 + (model.suspension.swivel ? 0.1 : 0)
    : null;
  const hardwareTop =
    ringY +
    0.06 +
    (model.suspension.swivel ? 0.1 : 0) +
    (model.suspension.springDamper ? 0.14 : 0);

  return (
    <group>
      {Array.from({ length: strapCount }, (_, i) => {
        const angle = (i * Math.PI * 2) / strapCount + Math.PI / strapCount;
        return (
          <Strut
            key={i}
            from={[
              Math.cos(angle) * attachR,
              attachY,
              Math.sin(angle) * attachR,
            ]}
            to={[0, ringY, 0]}
            radius={isChain ? 0.011 : 0.012}
            flat={!isChain}
            material={isChain ? CHAIN : STRAP}
          />
        );
      })}

      {/* Collector ring */}
      <mesh position-y={ringY + 0.02} rotation-x={Math.PI / 2}>
        <torusGeometry args={[0.035, 0.009, 10, 24]} />
        <meshStandardMaterial {...CHAIN} />
      </mesh>

      {/* Swivel body */}
      {swivelY !== null ? (
        <mesh position-y={swivelY + 0.02}>
          <cylinderGeometry args={[0.028, 0.028, 0.07, 14]} />
          <meshStandardMaterial {...CHAIN} />
        </mesh>
      ) : null}

      {/* Spring damper — stacked coils */}
      {springY !== null ? (
        <group position-y={springY}>
          {[0, 0.033, 0.066, 0.099].map((offset) => (
            <mesh key={offset} position-y={offset} rotation-x={Math.PI / 2}>
              <torusGeometry args={[0.042, 0.011, 10, 24]} />
              <meshStandardMaterial {...STEEL} />
            </mesh>
          ))}
        </group>
      ) : null}

      {/* Riser rod up to the mount */}
      <Strut
        from={[0, hardwareTop, 0]}
        to={[0, mountTopY(model) - model.clearance, 0]}
        radius={0.014}
        material={STEEL}
      />
    </group>
  );
}

/** Ceiling plate, wall bracket or freestanding frame carrying the bag. */
function Mount({ model }: { model: BagSceneModel }) {
  const mountY = mountTopY(model);

  if (model.mounting === "ceiling") {
    return (
      <group position-y={mountY}>
        <mesh>
          <boxGeometry args={[0.36, 0.028, 0.36]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
        {/* Anchor bolts */}
        {[
          [0.13, 0.13],
          [0.13, -0.13],
          [-0.13, 0.13],
          [-0.13, -0.13],
        ].map(([x, z]) => (
          <mesh key={`${x},${z}`} position={[x, 0.02, z]}>
            <cylinderGeometry args={[0.016, 0.016, 0.03, 10]} />
            <meshStandardMaterial {...CHAIN} />
          </mesh>
        ))}
      </group>
    );
  }

  if (model.mounting === "wall_bracket") {
    const wallZ = -(model.radius + 0.65);
    const postH = mountY + 0.12;
    return (
      <group>
        {/* Wall post */}
        <mesh position={[0, postH / 2, wallZ]}>
          <boxGeometry args={[0.12, postH, 0.07]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
        {/* Horizontal arm over the bag */}
        <mesh position={[0, mountY, wallZ / 2]}>
          <boxGeometry args={[0.09, 0.07, Math.abs(wallZ)]} />
          <meshStandardMaterial {...STEEL} />
        </mesh>
        {/* Diagonal brace */}
        <Strut
          from={[0, mountY - 0.75, wallZ + 0.04]}
          to={[0, mountY - 0.05, wallZ / 2]}
          radius={0.022}
          material={STEEL}
        />
      </group>
    );
  }

  // Freestanding frame: two A-shaped legs and a crossbar.
  const span = model.radius + 0.8;
  const footZ = 0.62;
  return (
    <group>
      {[span, -span].map((x) => (
        <group key={x}>
          {[footZ, -footZ].map((z) => (
            <Strut
              key={z}
              from={[x * 1.12, 0.02, z]}
              to={[x, mountY, 0]}
              radius={0.026}
              material={STEEL}
            />
          ))}
          {/* Ballasted foot */}
          <mesh position={[x * 1.12, 0.045, 0]}>
            <boxGeometry args={[0.22, 0.09, footZ * 2 + 0.24]} />
            <meshStandardMaterial {...STEEL} />
          </mesh>
        </group>
      ))}
      {/* Crossbar */}
      <Strut
        from={[-span, mountY, 0]}
        to={[span, mountY, 0]}
        radius={0.032}
        material={STEEL}
      />
    </group>
  );
}

/** Lower D-ring with an elastic tether limiting the swing. */
function BottomAnchor({ model }: { model: BagSceneModel }) {
  if (!model.bottomAnchor) return null;
  return (
    <group>
      <Strut
        from={[0, model.clearance + 0.015, 0]}
        to={[0, 0.03, 0]}
        radius={0.009}
        material={STRAP}
      />
      <mesh position-y={0.015}>
        <cylinderGeometry args={[0.075, 0.09, 0.03, 20]} />
        <meshStandardMaterial {...STEEL} />
      </mesh>
    </group>
  );
}

export function BagModel({ model }: { model: BagSceneModel }) {
  return (
    <group>
      {/* Bag body + suspension live in bag-local space (origin = bag bottom) */}
      <group position-y={model.clearance}>
        <BagBody model={model} />
        <Badge model={model} />
        <Suspension model={model} />
      </group>
      <Mount model={model} />
      <BottomAnchor model={model} />
    </group>
  );
}
