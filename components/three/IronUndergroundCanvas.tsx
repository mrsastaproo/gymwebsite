"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import {
  JOURNEY_RANGES,
  rangeProgress,
  type BakedWeightsData,
  type ModelManifest,
} from "@/lib/bakedPhysics";
import { BasementEnvironment } from "./BasementEnvironment";
import { BakedWeights } from "./BakedWeights";
import { SteelShutter } from "./SteelShutter";

type CameraRigProps = {
  progressRef: React.MutableRefObject<number>;
  bakedData: BakedWeightsData | null;
  isMobile: boolean;
};

/**
 * Curved CatmullRomCurve3 camera path through the opening steel shutter into the
 * basement drop floor, plus subtle forward-only impact micro-shake.
 */
function CameraRig({ progressRef, bakedData, isMobile }: CameraRigProps) {
  const { camera } = useThree();

  const positionCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, isMobile ? 2.05 : 1.85, isMobile ? 7.6 : 6.7),
        new THREE.Vector3(-0.38, 1.85, 3.5),
        new THREE.Vector3(0.32, 1.72, -1.35),
        new THREE.Vector3(-0.48, isMobile ? 2.35 : 1.98, isMobile ? -3.0 : -3.45),
        new THREE.Vector3(0.36, isMobile ? 2.15 : 1.82, isMobile ? -3.65 : -4.45),
        new THREE.Vector3(0.0, isMobile ? 2.05 : 1.72, isMobile ? -3.95 : -4.95),
      ]),
    [isMobile]
  );

  const lookCurve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, 1.92, 0.0),
        new THREE.Vector3(0.0, 1.96, -3.4),
        new THREE.Vector3(0.0, 1.45, -7.8),
        new THREE.Vector3(0.0, 0.92, -9.15),
        new THREE.Vector3(0.0, 0.72, -9.2),
        new THREE.Vector3(0.0, 0.78, -9.2),
      ]),
    []
  );

  const posScratchRef = useRef(new THREE.Vector3());
  const lookScratchRef = useRef(new THREE.Vector3());
  const prevProgressRef = useRef(0);
  const shakeEnergyRef = useRef(0);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = Math.max(0, Math.min(1, progressRef.current));
    const prevP = prevProgressRef.current;
    const scrollDelta = p - prevP;
    prevProgressRef.current = p;

    // Trigger subtle micro-shake ONLY while scrolling forward across an impact
    if (bakedData && scrollDelta > 0.0002) {
      const prevLocal = rangeProgress(
        prevP,
        JOURNEY_RANGES.physicsStart,
        JOURNEY_RANGES.physicsEnd
      );
      const currLocal = rangeProgress(
        p,
        JOURNEY_RANGES.physicsStart,
        JOURNEY_RANGES.physicsEnd
      );
      for (const impact of bakedData.impacts) {
        if (prevLocal < impact.t && currLocal >= impact.t) {
          shakeEnergyRef.current = Math.min(
            1,
            shakeEnergyRef.current + 0.55 * impact.strength
          );
        }
      }
    } else if (scrollDelta < -0.0002) {
      // Immediately damp shake when rewinding backward
      shakeEnergyRef.current *= 0.65;
    }

    shakeEnergyRef.current = Math.max(0, shakeEnergyRef.current - dt * 4.5);

    const posScratch = posScratchRef.current;
    const lookScratch = lookScratchRef.current;
    positionCurve.getPointAt(p, posScratch);
    lookCurve.getPointAt(p, lookScratch);

    if (shakeEnergyRef.current > 0.001) {
      const amp = shakeEnergyRef.current * shakeEnergyRef.current * 0.042;
      const t = performance.now() * 0.055;
      posScratch.x += Math.sin(t * 1.9) * amp;
      posScratch.y += Math.cos(t * 2.3) * amp * 0.85;
    }

    camera.position.copy(posScratch);
    camera.lookAt(lookScratch);
  });

  return null;
}

type IronUndergroundCanvasProps = {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  isVisible: boolean;
  onReady: () => void;
  onContextLost: () => void;
};

export function IronUndergroundCanvas({
  progressRef,
  isMobile,
  isVisible,
  onReady,
  onContextLost,
}: IronUndergroundCanvasProps) {
  const [bakedData, setBakedData] = useState<BakedWeightsData | null>(null);
  const [manifest, setManifest] = useState<ModelManifest>({
    shutter: null,
    dumbbell: null,
    weightPlate: null,
  });
  const readyFiredRef = useRef(false);

  useEffect(() => {
    let active = true;

    Promise.all([
      fetch("/data/baked-weights.json").then((r) =>
        r.ok ? (r.json() as Promise<BakedWeightsData>) : null
      ),
      fetch("/models/manifest.json")
        .then((r) => (r.ok ? (r.json() as Promise<ModelManifest>) : null))
        .catch(() => null),
    ])
      .then(([weights, models]) => {
        if (!active) return;
        if (weights) setBakedData(weights);
        if (models) setManifest(models);
      })
      .catch(() => {
        // Non-fatal: shutter and environment still render cleanly
      });

    return () => {
      active = false;
    };
  }, []);

  const markReady = () => {
    if (readyFiredRef.current) return;
    readyFiredRef.current = true;
    onReady();
  };

  return (
    <Canvas
      dpr={isMobile ? [1, 1.25] : [1, 1.75]}
      shadows={!isMobile}
      frameloop={isVisible ? "always" : "never"}
      camera={{
        fov: isMobile ? 54 : 44,
        near: 0.1,
        far: 45,
        position: [0, isMobile ? 2.05 : 1.85, isMobile ? 7.6 : 6.7],
      }}
      gl={{
        antialias: !isMobile,
        alpha: false,
        powerPreference: isMobile ? "low-power" : "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.05,
      }}
      onCreated={({ gl }) => {
        const canvas = gl.domElement;
        const handleLost = (event: Event) => {
          event.preventDefault();
          onContextLost();
        };
        canvas.addEventListener("webglcontextlost", handleLost, false);
        markReady();
      }}
      className="h-full w-full"
    >
      <CameraRig
        progressRef={progressRef}
        bakedData={bakedData}
        isMobile={isMobile}
      />
      <BasementEnvironment isMobile={isMobile} />
      <SteelShutter
        progressRef={progressRef}
        modelUrl={manifest.shutter}
        isMobile={isMobile}
      />
      {bakedData ? (
        <BakedWeights
          data={bakedData}
          progressRef={progressRef}
          dumbbellUrl={manifest.dumbbell}
          weightPlateUrl={manifest.weightPlate}
          isMobile={isMobile}
        />
      ) : null}
    </Canvas>
  );
}
