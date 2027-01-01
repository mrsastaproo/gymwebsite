"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { JOURNEY_TIMELINE } from "@/config/journey";
import { clamp01, easeOutCubic, rangeProgress } from "@/lib/bakedPhysics";
import {
  createBrushedSteelTextures,
  createConcreteTextures,
  createDustSpriteTexture,
} from "@/lib/pbrTextures";
import { GALLERY_EXIT_WALL_Z } from "./IronGalleryScene";

export const CHALK_WALL_Z = GALLERY_EXIT_WALL_Z;

function makeSeeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

type ChalkWallFinaleSceneProps = {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
};

/**
 * Scene 6 — Reviews & Simple Well-Lit Logo Reveal.
 * Purely math-driven & reversible (no kettlebell smash, no debris, no live physics):
 * - 0.00 -> 0.56: Subtle chalk dust sweeps across the lit concrete wall while 3 HTML reviews display
 * - 0.54 -> 0.70: Brushed steel backing plate + lime neon frame brighten in smoothly
 * - 0.68 -> 0.96: Clean, well-lit logo frame HOLD before flowing into normal HTML Free Trial
 */
export function ChalkWallFinaleScene({
  progressRef,
  isMobile,
}: ChalkWallFinaleSceneProps) {
  const accent = gymConfig.colors.accent;
  const concrete = useMemo(() => createConcreteTextures(3, 2), []);
  const steel = useMemo(() => createBrushedSteelTextures(), []);
  const dustSprite = useMemo(() => createDustSpriteTexture(), []);

  const rootRef = useRef<THREE.Group | null>(null);
  const sweepDustRef = useRef<THREE.Points | null>(null);
  const logoStageRef = useRef<THREE.Group | null>(null);
  const keyLightRef = useRef<THREE.PointLight | null>(null);
  const limeLightRef = useRef<THREE.PointLight | null>(null);
  const plateMatRef = useRef<THREE.MeshStandardMaterial | null>(null);
  const tubeMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const lastLocalPRef = useRef(-1);

  const sweepGeo = useMemo(() => {
    const sweepCount = isMobile ? 20 : 40;
    const sweepPos = new Float32Array(sweepCount * 3);
    const rng = makeSeeded(314);
    for (let i = 0; i < sweepCount; i++) {
      sweepPos[i * 3] = (rng() - 0.5) * 4.8;
      sweepPos[i * 3 + 1] = 1.2 + rng() * 2.2;
      sweepPos[i * 3 + 2] = 0.25 + rng() * 0.55;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(sweepPos, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      steel.map.dispose();
      steel.roughnessMap.dispose();
      dustSprite.dispose();
      sweepGeo.dispose();
    };
  }, [concrete, steel, dustSprite, sweepGeo]);

  useFrame(() => {
    const { ironGallery, chalkWallFinale } = JOURNEY_TIMELINE.scenes;
    const p = progressRef.current;

    const nearFinale = p >= ironGallery.start + ironGallery.length * 0.7;
    if (rootRef.current) {
      rootRef.current.visible = nearFinale;
    }

    const localP = rangeProgress(p, chalkWallFinale.start, chalkWallFinale.end);
    if (Math.abs(localP - lastLocalPRef.current) < 0.0001 && !nearFinale) return;
    lastLocalPRef.current = localP;

    const reveal = easeOutCubic(rangeProgress(localP, 0.54, 0.72));

    // Gentle sweeping chalk dust during reviews, fading cleanly out as logo illuminates
    if (sweepDustRef.current) {
      const dustFade = clamp01(1 - rangeProgress(localP, 0.48, 0.62));
      sweepDustRef.current.visible = dustFade > 0.01;
      if (dustFade > 0.01) {
        sweepDustRef.current.position.x = Math.sin(localP * Math.PI * 2.5) * 0.75;
        const mat = sweepDustRef.current.material as THREE.PointsMaterial;
        mat.opacity = 0.24 * dustFade;
      }
    }

    // Simple, crisp logo backdrop plate + lime neon frame scales softly into place
    if (logoStageRef.current) {
      logoStageRef.current.visible = reveal > 0.01;
      const scale = 0.94 + reveal * 0.06;
      logoStageRef.current.scale.set(scale, scale, 1);
    }

    if (plateMatRef.current) {
      plateMatRef.current.opacity = reveal * 0.94;
    }

    for (let i = 0; i < 4; i++) {
      const m = tubeMatRefs.current[i];
      if (m) m.opacity = reveal;
    }

    // Warm overhead white key light keeps the concrete wall & logo brightly lit (never gloomy/dark)
    if (keyLightRef.current) {
      keyLightRef.current.intensity = (isMobile ? 16 : 24) + reveal * (isMobile ? 20 : 28);
    }
    if (limeLightRef.current) {
      limeLightRef.current.intensity = reveal * (isMobile ? 14 : 22);
    }
  });

  const frameHalfW = isMobile ? 1.68 : 2.35;
  const frameHalfH = isMobile ? 1.08 : 1.18;

  return (
    <group ref={rootRef} position={[0, 0, CHALK_WALL_Z]} visible={false}>
      {/* Lit concrete backing wall */}
      <mesh position={[0, 2.5, 0.02]}>
        <planeGeometry args={[12.4, 5.4]} />
        <meshStandardMaterial
          map={concrete.map}
          bumpMap={concrete.bumpMap}
          bumpScale={0.03}
          color="#3a403a"
          roughness={0.84}
          metalness={0.08}
        />
      </mesh>

      {/* Subtle sweeping chalk dust during sample reviews */}
      <points ref={sweepDustRef} geometry={sweepGeo}>
        <pointsMaterial
          map={dustSprite}
          size={isMobile ? 0.14 : 0.12}
          transparent
          opacity={0.24}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#eef3ec"
          sizeAttenuation
        />
      </points>

      {/* Simple, well-lit brushed-steel backing plate + lime neon frame */}
      <group ref={logoStageRef} position={[0, 2.32, 0.22]} visible={false}>
        <mesh position={[0, 0, -0.05]}>
          <boxGeometry args={[frameHalfW * 2, frameHalfH * 2, 0.08]} />
          <meshStandardMaterial
            ref={plateMatRef}
            map={steel.map}
            roughnessMap={steel.roughnessMap}
            color="#1c201c"
            roughness={0.48}
            metalness={0.55}
            transparent
            opacity={0}
          />
        </mesh>

        {/* Crisp lime border frame (all 4 tubes fade in smoothly together) */}
        <mesh position={[0, frameHalfH - 0.04, 0.04]}>
          <boxGeometry args={[frameHalfW * 2, 0.05, 0.05]} />
          <meshBasicMaterial
            ref={(m) => {
              tubeMatRefs.current[0] = m;
            }}
            color={accent}
            transparent
            opacity={0}
          />
        </mesh>
        <mesh position={[0, -(frameHalfH - 0.04), 0.04]}>
          <boxGeometry args={[frameHalfW * 2, 0.05, 0.05]} />
          <meshBasicMaterial
            ref={(m) => {
              tubeMatRefs.current[1] = m;
            }}
            color={accent}
            transparent
            opacity={0}
          />
        </mesh>
        <mesh position={[-(frameHalfW - 0.04), 0, 0.04]}>
          <boxGeometry args={[0.05, frameHalfH * 2, 0.05]} />
          <meshBasicMaterial
            ref={(m) => {
              tubeMatRefs.current[2] = m;
            }}
            color={accent}
            transparent
            opacity={0}
          />
        </mesh>
        <mesh position={[frameHalfW - 0.04, 0, 0.04]}>
          <boxGeometry args={[0.05, frameHalfH * 2, 0.05]} />
          <meshBasicMaterial
            ref={(m) => {
              tubeMatRefs.current[3] = m;
            }}
            color={accent}
            transparent
            opacity={0}
          />
        </mesh>
      </group>

      {/* Clean overhead white fill + soft lime wash */}
      <pointLight
        ref={keyLightRef}
        position={[0, 3.8, 3.6]}
        intensity={24}
        distance={16}
        decay={2}
        color="#f4f7f2"
      />
      <pointLight
        ref={limeLightRef}
        position={[0, 2.32, 2.8]}
        intensity={0}
        distance={14}
        decay={2}
        color={accent}
      />
    </group>
  );
}
