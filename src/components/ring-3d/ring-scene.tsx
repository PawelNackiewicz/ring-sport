"use client";

/* -------------------------------------------------------------------------- */
/*  Ring 3D — live preview scene                                              */
/*                                                                            */
/*  <RingScene config={...}> renders the configured ring or cage and updates  */
/*  in place as the wizard state changes. Import through `next/dynamic`       */
/*  with `ssr: false` — three.js stays out of the server bundle and loads     */
/*  lazily. The environment is built from Lightformers (no HDR download), so  */
/*  the preview also works offline.                                           */
/* -------------------------------------------------------------------------- */

import { Suspense, useMemo, useRef, useState, type ComponentRef } from "react";
import { Canvas } from "@react-three/fiber";
import {
  ContactShadows,
  Environment,
  Lightformer,
  OrbitControls,
} from "@react-three/drei";
import { RotateCcw } from "lucide-react";

import type { RingConfiguratorState } from "@/lib/configurator/types";

import { buildSceneModel, suggestedCamera } from "./scene-config";
import { CageModel } from "./cage-model";
import { RingModel } from "./ring-model";

interface RingSceneProps {
  config: RingConfiguratorState;
  className?: string;
}

export function RingScene({ config, className }: RingSceneProps) {
  const model = useMemo(() => buildSceneModel(config), [config]);
  // The camera starts framed for the initial footprint and is then owned by
  // the user; "reset view" restores this pose via OrbitControls.reset().
  const [initialCamera] = useState(() => suggestedCamera(model));
  const controlsRef = useRef<ComponentRef<typeof OrbitControls>>(null);

  const spread = Math.max(model.platform.width, model.platform.length);

  return (
    <div className={className ?? "relative h-full w-full"}>
      <Canvas
        dpr={[1, 2]}
        frameloop="demand"
        camera={{ position: initialCamera.position, fov: 38 }}
        className="touch-none"
      >
        <Suspense fallback={null}>
          {/* Key light follows the style preset (PPV = moody spotlight) */}
          <ambientLight intensity={model.lighting.ambient} />
          <directionalLight
            position={[6, 9, 4]}
            intensity={model.lighting.key}
          />
          <directionalLight position={[-7, 5, -6]} intensity={0.6} />

          {/* Procedural studio environment — reflections for the steelwork */}
          <Environment resolution={64} frames={1}>
            <Lightformer
              intensity={2}
              position={[0, 6, 0]}
              rotation-x={Math.PI / 2}
              scale={[9, 9, 1]}
            />
            <Lightformer intensity={1.2} position={[-6, 2, -4]} scale={[4, 2, 1]} />
            <Lightformer intensity={0.8} position={[6, 3, 5]} scale={[3, 2, 1]} />
          </Environment>

          {model.kind === "mma_cage" ? (
            <CageModel model={model} />
          ) : (
            <RingModel model={model} />
          )}

          <ContactShadows
            position={[0, -0.001, 0]}
            scale={spread * 2.4}
            opacity={0.45}
            blur={2.2}
            far={3.5}
          />

          <OrbitControls
            ref={controlsRef}
            makeDefault
            target={initialCamera.target}
            enablePan={false}
            minDistance={spread * 0.7}
            maxDistance={spread * 3.5}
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

      {/* Overlay: corner-color legend */}
      <div className="pointer-events-none absolute bottom-3 left-3 flex items-center gap-3 rounded-md border border-border bg-background/70 px-2.5 py-1.5 backdrop-blur-sm">
        {(
          [
            [model.cornerColors.red, "czerwony"],
            [model.cornerColors.blue, "niebieski"],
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
