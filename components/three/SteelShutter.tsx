"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { JOURNEY_RANGES, rangeProgress } from "@/lib/bakedPhysics";
import { createBrushedSteelTextures } from "@/lib/pbrTextures";

type SteelShutterProps = {
  progressRef: React.MutableRefObject<number>;
  modelUrl: string | null;
  isMobile: boolean;
};

const SLAT_COUNT = 16;
const OPENING_HEIGHT = 4.0;
const OPENING_WIDTH = 5.2;

function ShutterGlb({
  url,
  progressRef,
}: {
  url: string;
  progressRef: React.MutableRefObject<number>;
}) {
  const { scene } = useGLTF(url);
  const groupRef = useRef<THREE.Group | null>(null);
  const cloned = useMemo(() => scene.clone(true), [scene]);

  useFrame(() => {
    if (!groupRef.current) return;
    const t = rangeProgress(
      progressRef.current,
      JOURNEY_RANGES.shutterStart,
      JOURNEY_RANGES.shutterEnd
    );
    const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
    groupRef.current.position.y = eased * OPENING_HEIGHT * 0.96;
  });

  return (
    <group ref={groupRef}>
      <primitive object={cloned} />
    </group>
  );
}

/**
 * Procedural PBR heavy steel roll-up shutter at z = 0.
 * Slats translate smoothly upward into the header drum based purely on scrollProgress,
 * so scrolling backward closes the shutter cleanly frame-for-frame.
 */
function ProceduralShutter({
  progressRef,
  isMobile,
}: {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
}) {
  const accent = gymConfig.colors.accent;
  const slatPanelRef = useRef<THREE.Group | null>(null);
  const rimLightRef = useRef<THREE.PointLight | null>(null);
  const steel = useMemo(() => createBrushedSteelTextures(), []);

  useEffect(() => {
    return () => {
      steel.map.dispose();
      steel.roughnessMap.dispose();
    };
  }, [steel]);

  const slatHeight = OPENING_HEIGHT / SLAT_COUNT;

  useFrame(() => {
    const raw = rangeProgress(
      progressRef.current,
      JOURNEY_RANGES.shutterStart,
      JOURNEY_RANGES.shutterEnd
    );
    // Smooth heavy steel ease-in-out
    const eased =
      raw < 0.5 ? 2 * raw * raw : 1 - Math.pow(-2 * raw + 2, 2) / 2;

    if (slatPanelRef.current) {
      slatPanelRef.current.position.y = eased * (OPENING_HEIGHT - 0.12);
    }
    if (rimLightRef.current) {
      // Spill more lime backlight as the shutter opens
      rimLightRef.current.intensity =
        (isMobile ? 4 : 8) + eased * (isMobile ? 16 : 26);
    }
  });

  return (
    <group position={[0, 0, 0]}>
      {/* Concrete doorway surround framing the shutter opening */}
      <mesh position={[-4.5, 2.55, 0.1]}>
        <boxGeometry args={[3.8, 5.2, 0.45]} />
        <meshStandardMaterial color="#141714" roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh position={[4.5, 2.55, 0.1]}>
        <boxGeometry args={[3.8, 5.2, 0.45]} />
        <meshStandardMaterial color="#141714" roughness={0.92} metalness={0.08} />
      </mesh>
      <mesh position={[0, 4.65, 0.1]}>
        <boxGeometry args={[12.8, 1.3, 0.5]} />
        <meshStandardMaterial color="#141714" roughness={0.9} metalness={0.12} />
      </mesh>

      {/* Heavy steel guide channels on both sides */}
      <mesh position={[-OPENING_WIDTH / 2 - 0.08, OPENING_HEIGHT / 2, 0.12]}>
        <boxGeometry args={[0.18, OPENING_HEIGHT + 0.1, 0.34]} />
        <meshStandardMaterial color="#2a2f2b" roughness={0.48} metalness={0.78} />
      </mesh>
      <mesh position={[OPENING_WIDTH / 2 + 0.08, OPENING_HEIGHT / 2, 0.12]}>
        <boxGeometry args={[0.18, OPENING_HEIGHT + 0.1, 0.34]} />
        <meshStandardMaterial color="#2a2f2b" roughness={0.48} metalness={0.78} />
      </mesh>

      {/* Overhead roll-up housing drum */}
      <mesh position={[0, OPENING_HEIGHT + 0.25, 0.28]}>
        <boxGeometry args={[OPENING_WIDTH + 0.55, 0.58, 0.58]} />
        <meshStandardMaterial
          map={steel.map}
          roughnessMap={steel.roughnessMap}
          roughness={0.55}
          metalness={0.75}
        />
      </mesh>

      {/* Vertical lime beacon strips along the doorway inner edges */}
      <mesh position={[-OPENING_WIDTH / 2 + 0.04, OPENING_HEIGHT / 2, -0.06]}>
        <boxGeometry args={[0.04, OPENING_HEIGHT - 0.2, 0.04]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2.0}
          roughness={0.2}
        />
      </mesh>
      <mesh position={[OPENING_WIDTH / 2 - 0.04, OPENING_HEIGHT / 2, -0.06]}>
        <boxGeometry args={[0.04, OPENING_HEIGHT - 0.2, 0.04]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2.0}
          roughness={0.2}
        />
      </mesh>

      {/* Lime glow spilling through the rising gap */}
      <pointLight
        ref={rimLightRef}
        position={[0, 1.0, -1.4]}
        distance={10}
        decay={2}
        color={accent}
        intensity={8}
      />

      {/* Rising steel slats group (clipped naturally behind header box) */}
      <group ref={slatPanelRef} position={[0, 0, 0.05]}>
        {Array.from({ length: SLAT_COUNT }).map((_, i) => {
          const y = i * slatHeight + slatHeight / 2;
          const isBottomBar = i === 0;
          return (
            <group key={i} position={[0, y, 0]}>
              <mesh>
                <boxGeometry
                  args={[OPENING_WIDTH, slatHeight - 0.018, isBottomBar ? 0.14 : 0.085]}
                />
                <meshStandardMaterial
                  map={steel.map}
                  roughnessMap={steel.roughnessMap}
                  color={isBottomBar ? "#1b1f1c" : i % 2 === 0 ? "#303531" : "#272b28"}
                  roughness={isBottomBar ? 0.45 : 0.56}
                  metalness={0.82}
                />
              </mesh>
              {/* Raised horizontal rib */}
              <mesh position={[0, 0, 0.046]}>
                <boxGeometry args={[OPENING_WIDTH - 0.08, 0.035, 0.025]} />
                <meshStandardMaterial
                  color="#3b413c"
                  roughness={0.42}
                  metalness={0.88}
                />
              </mesh>
              {/* Crisp lime accent stripe on the heavy bottom lock bar */}
              {isBottomBar ? (
                <mesh position={[0, 0, 0.075]}>
                  <boxGeometry args={[OPENING_WIDTH - 0.6, 0.045, 0.02]} />
                  <meshStandardMaterial
                    color={accent}
                    emissive={accent}
                    emissiveIntensity={1.8}
                    roughness={0.25}
                  />
                </mesh>
              ) : null}
            </group>
          );
        })}

        {/* Central lock latch handle */}
        <mesh position={[0, 0.42, 0.1]}>
          <boxGeometry args={[0.72, 0.14, 0.06]} />
          <meshStandardMaterial color="#181b18" roughness={0.4} metalness={0.88} />
        </mesh>
      </group>
    </group>
  );
}

export function SteelShutter({
  progressRef,
  modelUrl,
  isMobile,
}: SteelShutterProps) {
  if (modelUrl) {
    return (
      <Suspense fallback={<ProceduralShutter progressRef={progressRef} isMobile={isMobile} />}>
        <ShutterGlb url={modelUrl} progressRef={progressRef} />
      </Suspense>
    );
  }
  return <ProceduralShutter progressRef={progressRef} isMobile={isMobile} />;
}
