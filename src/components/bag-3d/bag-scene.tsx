"use client";

/* -------------------------------------------------------------------------- */
/*  Bag 3D — live preview scene                                               */
/*                                                                            */
/*  <BagScene config={...}> renders the configured punching bag and updates   */
/*  in place as the wizard state changes. Import through `next/dynamic`       */
/*  with `ssr: false` — three.js stays out of the server bundle and loads     */
/*  lazily. The environment is built from Lightformers (no HDR download), so  */
/*  the preview also works offline.                                           */
/* -------------------------------------------------------------------------- */

import { Suspense, useMemo, useRef, type ComponentRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import { RotateCcw } from "lucide-react";

import type { BagConfiguratorState } from "@/lib/bag-configurator/types";

import { buildBagSceneModel, mountTopY, suggestedCamera } from "./scene-config";
import { BagModel } from "./bag-model";

interface BagSceneProps {
  config: BagConfiguratorState;
  className?: string;
}

export function BagScene({ config, className }: BagSceneProps) {
  const model = useMemo(() => buildBagSceneModel(config), [config]);
  // Between reframes the camera is owned by the user; "reset view" restores
  // the framed pose via OrbitControls.reset(). Shape, mounting or a large
  // size change remounts the canvas so the camera reframes the new bag.
  const frameKey = `${model.shape}-${model.mounting}-${Math.round(mountTopY(model) * 2)}`;
  const initialCamera = useMemo(
    () => suggestedCamera(model),
    // eslint-disable-next-line react-hooks/exhaustive-deps -- reframe only on frameKey changes
    [frameKey],
  );
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  const spread = Math.max(mountTopY(model), model.radius * 6, 1.6);

  return (
    <div className={className ?? "relative h-full w-full"}>
      <Canvas
        key={frameKey}
        dpr={[1, 2]}
        frameloop="demand"
        camera={{ position: initialCamera.position, fov: 38 }}
        className="touch-none"
      >
        <Suspense fallback={null}>
          {/* Key light follows the style preset (retro = warm and soft) */}
          <ambientLight intensity={model.lighting.ambient} />
          <directionalLight
            position={[4, 6, 3]}
            intensity={model.lighting.key}
          />
          <directionalLight position={[-5, 4, -4]} intensity={0.6} />

          {/* Procedural studio environment — reflections for the steelwork */}
          <Environment resolution={64} frames={1}>
            <Lightformer
              intensity={2}
              position={[0, 5, 0]}
              rotation-x={Math.PI / 2}
              scale={[7, 7, 1]}
            />
            <Lightformer intensity={1.2} position={[-5, 2, -3]} scale={[4, 2, 1]} />
            <Lightformer intensity={0.8} position={[5, 2.5, 4]} scale={[3, 2, 1]} />
          </Environment>

          <BagModel model={model} />

          <ContactShadows
            position={[0, -0.001, 0]}
            scale={spread * 2.2}
            opacity={0.45}
            blur={2.2}
            far={3}
          />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            target={initialCamera.target}
            enablePan={false}
            minDistance={spread * 0.55}
            maxDistance={spread * 3}
            // Keep the orbit above the floor so the model never disappears.
            maxPolarAngle={Math.PI / 2 - 0.05}
          />
        </Suspense>
      </Canvas>

      {/* Overlay: reset view */}
      <button
        type="button"
        onClick={() => controlsRef.current?.reset()}
        aria-label="Zresetuj widok"
        title="Zresetuj widok"
        className="absolute top-3 right-3 grid size-8 place-items-center rounded-md border border-border bg-background/70 text-muted-foreground backdrop-blur-sm transition-colors hover:text-foreground"
      >
        <RotateCcw className="size-4" />
      </button>

      {/* Overlay: weight + color legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-md border border-border bg-background/70 px-2.5 py-1.5 backdrop-blur-sm">
        <span className="font-mono text-[11px] font-semibold text-foreground">
          ok. {model.weightKg} kg
        </span>
        {(
          [
            [config.colorsAndDesign.baseColor, "baza"],
            [config.colorsAndDesign.capColor, "denka"],
          ] as const
        ).map(([hex, label]) => (
          <span
            key={label}
            className="flex items-center gap-1.5 text-[11px] text-muted-foreground"
          >
            <span
              className="size-2.5 rounded-full border border-foreground/20"
              style={{ backgroundColor: hex }}
            />
            {label}
          </span>
        ))}
        <span className="text-[11px] text-muted-foreground/70">
          przeciągnij, aby obrócić
        </span>
      </div>
    </div>
  );
}
