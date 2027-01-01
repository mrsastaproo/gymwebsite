"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { JOURNEY_TIMELINE } from "@/config/journey";
import { clamp01, easeInOutCubic, easeOutCubic, rangeProgress } from "@/lib/bakedPhysics";
import {
  createBrushedSteelTextures,
  createConcreteTextures,
  createDustSpriteTexture,
} from "@/lib/pbrTextures";
import { GALLERY_EXIT_WALL_Z } from "./IronGalleryScene";

export const CHALK_WALL_Z = GALLERY_EXIT_WALL_Z;
export const CHALK_IMPACT_LOCAL_P = 0.58;

type DebrisPiece = {
  // Starting intact wall cell
  homeX: number;
  homeY: number;
  // Scattered burst offset
  scatterX: number;
  scatterY: number;
  scatterZ: number;
  spinX: number;
  spinY: number;
  spinZ: number;
  // Assembled logo frame target
  frameX: number;
  frameY: number;
  frameZ: number;
  scaleX: number;
  scaleY: number;
};

function makeSeeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

/** Deterministic debris layout: intact wall -> radial shatter -> assembled frame around logo */
function buildDebrisPieces(isMobile: boolean): DebrisPiece[] {
  const cols = isMobile ? 4 : 8;
  const rows = 4;
  const wallW = 5.4;
  const wallH = 3.2;
  const cellW = wallW / cols;
  const cellH = wallH / rows;
  const total = cols * rows;
  const rng = makeSeeded(608);

  const frameHalfW = isMobile ? 1.62 : 2.2;
  const frameHalfH = isMobile ? 1.06 : 1.15;
  const centerY = 2.32;

  const pieces: DebrisPiece[] = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const idx = r * cols + c;
      const homeX = -wallW / 2 + cellW * (c + 0.5);
      const homeY = centerY - wallH / 2 + cellH * (r + 0.5);

      const angle = Math.atan2(homeY - centerY, homeX || 0.01);
      const dist = 1.6 + rng() * 2.2;

      // Distribute assembled blocks evenly around the rectangular neon logo border
      const perimeterT = idx / total;
      let frameX = 0;
      let frameY = centerY;
      if (perimeterT < 0.25) {
        const u = perimeterT / 0.25;
        frameX = THREE.MathUtils.lerp(-frameHalfW, frameHalfW, u);
        frameY = centerY + frameHalfH;
      } else if (perimeterT < 0.5) {
        const u = (perimeterT - 0.25) / 0.25;
        frameX = frameHalfW;
        frameY = THREE.MathUtils.lerp(centerY + frameHalfH, centerY - frameHalfH, u);
      } else if (perimeterT < 0.75) {
        const u = (perimeterT - 0.5) / 0.25;
        frameX = THREE.MathUtils.lerp(frameHalfW, -frameHalfW, u);
        frameY = centerY - frameHalfH;
      } else {
        const u = (perimeterT - 0.75) / 0.25;
        frameX = -frameHalfW;
        frameY = THREE.MathUtils.lerp(centerY - frameHalfH, centerY + frameHalfH, u);
      }

      pieces.push({
        homeX,
        homeY,
        scatterX: Math.cos(angle) * dist,
        scatterY: Math.sin(angle) * dist * 0.78 + (rng() - 0.35) * 0.9,
        scatterZ: 1.0 + rng() * 2.6,
        spinX: (rng() - 0.5) * 5.0,
        spinY: (rng() - 0.5) * 5.0,
        spinZ: (rng() - 0.5) * 4.0,
        frameX,
        frameY,
        frameZ: 0.14,
        scaleX: cellW * 0.92,
        scaleY: cellH * 0.92,
      });
    }
  }
  return pieces;
}

type ChalkWallFinaleSceneProps = {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
};

/**
 * Scene 6 — Chalk Wall Finale (replaces old Scenes 6–8).
 * Beats (purely math-driven & reversible, zero live physics):
 * - 0.00 -> 0.50: Chalk dust sweeps across the wall while 3 HTML reviews write in
 * - 0.48 -> 0.59: Kettlebell arcs in and smashes the concrete wall
 * - 0.58 -> 0.69: Debris scatters outward with a chalk dust explosion
 * - 0.66 -> 0.80: Debris reassembles into a neon-rimmed frame as lime tubes switch on
 * - 0.80 -> 0.96: Full finished logo HOLD before gentle cross-fade into normal HTML Free Trial
 */
export function ChalkWallFinaleScene({
  progressRef,
  isMobile,
}: ChalkWallFinaleSceneProps) {
  const accent = gymConfig.colors.accent;
  const concrete = useMemo(() => createConcreteTextures(3, 2), []);
  const steel = useMemo(() => createBrushedSteelTextures(), []);
  const dustSprite = useMemo(() => createDustSpriteTexture(), []);

  const pieces = useMemo(() => buildDebrisPieces(isMobile), [isMobile]);

  const rootRef = useRef<THREE.Group | null>(null);
  const kettlebellRef = useRef<THREE.Group | null>(null);
  const debrisRefs = useRef<(THREE.Mesh | null)[]>([]);
  const sweepDustRef = useRef<THREE.Points | null>(null);
  const burstDustRef = useRef<THREE.Points | null>(null);
  const neonGroupRef = useRef<THREE.Group | null>(null);
  const neonMatRef = useRef<THREE.MeshBasicMaterial | null>(null);
  const neonLightRef = useRef<THREE.PointLight | null>(null);
  const lastLocalPRef = useRef(-1);

  const shared = useMemo(() => {
    const debrisGeo = new THREE.BoxGeometry(1, 1, 0.24);
    const debrisMat = new THREE.MeshStandardMaterial({
      map: concrete.map,
      bumpMap: concrete.bumpMap,
      bumpScale: 0.04,
      color: "#2b302b",
      roughness: 0.88,
      metalness: 0.12,
    });
    const kbBodyGeo = new THREE.SphereGeometry(0.42, isMobile ? 16 : 24, isMobile ? 12 : 18);
    const kbHandleGeo = new THREE.TorusGeometry(0.28, 0.075, 10, 20, Math.PI * 1.28);
    const kbBaseGeo = new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16);
    const kbMat = new THREE.MeshStandardMaterial({
      map: steel.map,
      roughnessMap: steel.roughnessMap,
      color: "#1e221e",
      roughness: 0.42,
      metalness: 0.85,
    });

    const sweepCount = isMobile ? 24 : 48;
    const sweepPos = new Float32Array(sweepCount * 3);
    const rng = makeSeeded(314);
    for (let i = 0; i < sweepCount; i++) {
      sweepPos[i * 3] = (rng() - 0.5) * 4.6;
      sweepPos[i * 3 + 1] = 1.2 + rng() * 2.2;
      sweepPos[i * 3 + 2] = 0.25 + rng() * 0.6;
    }
    const sweepGeo = new THREE.BufferGeometry();
    sweepGeo.setAttribute("position", new THREE.BufferAttribute(sweepPos, 3));

    const burstCount = isMobile ? 22 : 44;
    const burstPos = new Float32Array(burstCount * 3);
    const burstDirs: [number, number, number][] = [];
    for (let i = 0; i < burstCount; i++) {
      const a = (i / burstCount) * Math.PI * 2;
      const spd = 0.8 + rng() * 2.6;
      burstDirs.push([
        Math.cos(a) * spd,
        Math.sin(a) * spd * 0.72,
        0.5 + rng() * 2.2,
      ]);
    }
    const burstGeo = new THREE.BufferGeometry();
    burstGeo.setAttribute("position", new THREE.BufferAttribute(burstPos, 3));

    return {
      debrisGeo,
      debrisMat,
      kbBodyGeo,
      kbHandleGeo,
      kbBaseGeo,
      kbMat,
      sweepGeo,
      burstGeo,
      burstDirs,
      burstCount,
    };
  }, [concrete, steel, isMobile]);

  useEffect(() => {
    return () => {
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      steel.map.dispose();
      steel.roughnessMap.dispose();
      dustSprite.dispose();
      shared.debrisGeo.dispose();
      shared.debrisMat.dispose();
      shared.kbBodyGeo.dispose();
      shared.kbHandleGeo.dispose();
      shared.kbBaseGeo.dispose();
      shared.kbMat.dispose();
      shared.sweepGeo.dispose();
      shared.burstGeo.dispose();
    };
  }, [concrete, steel, dustSprite, shared]);

  useFrame(() => {
    const { ironGallery, chalkWallFinale } = JOURNEY_TIMELINE.scenes;
    const p = progressRef.current;

    // Show finale right as camera dives toward exit wall in Scene 5
    const nearFinale = p >= ironGallery.start + ironGallery.length * 0.7;
    if (rootRef.current) {
      rootRef.current.visible = nearFinale;
    }

    const localP = rangeProgress(p, chalkWallFinale.start, chalkWallFinale.end);
    if (Math.abs(localP - lastLocalPRef.current) < 0.0001 && !nearFinale) return;
    lastLocalPRef.current = localP;

    const smashIn = easeInOutCubic(rangeProgress(localP, 0.48, CHALK_IMPACT_LOCAL_P));
    const shatterOut = easeOutCubic(rangeProgress(localP, CHALK_IMPACT_LOCAL_P, 0.69));
    const assembleIn = easeInOutCubic(rangeProgress(localP, 0.66, 0.80));
    const neonOn = easeOutCubic(rangeProgress(localP, 0.73, 0.81));

    // Subtle chalk dust sweeping during review section (0.0 -> 0.50)
    if (sweepDustRef.current) {
      const showSweep = localP < 0.56;
      sweepDustRef.current.visible = showSweep;
      if (showSweep) {
        sweepDustRef.current.position.x = Math.sin(localP * Math.PI * 3) * 0.9;
        const mat = sweepDustRef.current.material as THREE.PointsMaterial;
        mat.opacity = 0.28 + Math.sin(localP * Math.PI * 6) * 0.1;
      }
    }

    // Iron kettlebell flies in, smashes wall at 0.58, recoils slightly then tucks back cleanly
    if (kettlebellRef.current) {
      const kbVisible = localP >= 0.46 && localP <= 0.78;
      kettlebellRef.current.visible = kbVisible;
      if (kbVisible) {
        if (localP <= CHALK_IMPACT_LOCAL_P) {
          const z = THREE.MathUtils.lerp(4.4, 0.25, smashIn);
          const y = 1.6 + Math.sin(smashIn * Math.PI) * 0.95;
          kettlebellRef.current.position.set(0, y, z);
          kettlebellRef.current.rotation.set(smashIn * Math.PI * 2.2, 0, smashIn * 0.4);
        } else {
          const outU = rangeProgress(localP, CHALK_IMPACT_LOCAL_P, 0.78);
          kettlebellRef.current.position.set(0, 2.32 - outU * outU * 3.8, 0.25 + outU * 2.1);
          kettlebellRef.current.rotation.set(Math.PI * 2.2 + outU * 2.8, 0, 0.4 + outU);
        }
      }
    }

    // Impact chalk dust explosion burst
    if (burstDustRef.current) {
      const dt = localP - CHALK_IMPACT_LOCAL_P;
      const showBurst = dt >= 0 && dt <= 0.18;
      burstDustRef.current.visible = showBurst;
      if (showBurst) {
        const u = dt / 0.18;
        const e = easeOutCubic(u);
        const attr = shared.burstGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < shared.burstCount; i++) {
          const [dx, dy, dz] = shared.burstDirs[i];
          attr.setXYZ(i, dx * e, 2.32 + dy * e, 0.25 + dz * e);
        }
        attr.needsUpdate = true;
        const mat = burstDustRef.current.material as THREE.PointsMaterial;
        mat.opacity = (1 - u) * 0.72;
      }
    }

    // Debris blocks: intact wall -> radial shatter -> assemble into heavy logo frame
    for (let i = 0; i < pieces.length; i++) {
      const mesh = debrisRefs.current[i];
      if (!mesh) continue;
      const d = pieces[i];

      const explodedX = d.homeX + d.scatterX * shatterOut;
      const explodedY = d.homeY + d.scatterY * shatterOut;
      const explodedZ = 0.08 + d.scatterZ * shatterOut;

      const x = THREE.MathUtils.lerp(explodedX, d.frameX, assembleIn);
      const y = THREE.MathUtils.lerp(explodedY, d.frameY, assembleIn);
      const z = THREE.MathUtils.lerp(explodedZ, d.frameZ, assembleIn);

      mesh.position.set(x, y, z);

      const spinWeight = shatterOut * (1 - assembleIn);
      mesh.rotation.set(d.spinX * spinWeight, d.spinY * spinWeight, d.spinZ * spinWeight);

      const targetSX = isMobile ? 0.42 : 0.48;
      const targetSY = isMobile ? 0.22 : 0.24;
      mesh.scale.set(
        THREE.MathUtils.lerp(d.scaleX, targetSX, assembleIn),
        THREE.MathUtils.lerp(d.scaleY, targetSY, assembleIn),
        1
      );
    }

    // Lime neon frame switches on smoothly and HOLDS steady from 0.80 -> 0.96
    if (neonGroupRef.current) {
      neonGroupRef.current.visible = neonOn > 0.01;
    }
    if (neonMatRef.current) {
      neonMatRef.current.opacity = clamp01(neonOn);
    }
    if (neonLightRef.current) {
      neonLightRef.current.intensity = neonOn * (isMobile ? 20 : 32);
    }
  });

  const frameHalfW = isMobile ? 1.62 : 2.2;
  const frameHalfH = isMobile ? 1.06 : 1.15;

  return (
    <group ref={rootRef} position={[0, 0, CHALK_WALL_Z]} visible={false}>
      {/* Subtle sweeping chalk dust during reviews */}
      <points ref={sweepDustRef} geometry={shared.sweepGeo}>
        <pointsMaterial
          map={dustSprite}
          size={isMobile ? 0.16 : 0.14}
          transparent
          opacity={0.3}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#edf2eb"
          sizeAttenuation
        />
      </points>

      {/* Smash impact chalk burst */}
      <points ref={burstDustRef} geometry={shared.burstGeo} visible={false}>
        <pointsMaterial
          map={dustSprite}
          size={isMobile ? 0.26 : 0.22}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#f2f7f0"
          sizeAttenuation
        />
      </points>

      {/* Wall rubble pieces that shatter outward and fly back to frame the logo */}
      {pieces.map((_, idx) => (
        <mesh
          key={idx}
          ref={(el) => {
            debrisRefs.current[idx] = el;
          }}
          geometry={shared.debrisGeo}
          material={shared.debrisMat}
        />
      ))}

      {/* Procedural PBR iron kettlebell */}
      <group ref={kettlebellRef} visible={false}>
        <mesh geometry={shared.kbBodyGeo} material={shared.kbMat} />
        <mesh
          geometry={shared.kbBaseGeo}
          material={shared.kbMat}
          position={[0, -0.37, 0]}
        />
        <mesh
          geometry={shared.kbHandleGeo}
          material={shared.kbMat}
          position={[0, 0.34, 0]}
          rotation={[0, 0, -Math.PI * 0.14]}
        />
      </group>

      {/* Lime neon rectangular tubes framing the assembled logo lockup (HOLDS 0.80 -> 0.96) */}
      <group ref={neonGroupRef} position={[0, 2.32, 0.28]} visible={false}>
        <mesh position={[0, frameHalfH - 0.08, 0]}>
          <boxGeometry args={[frameHalfW * 2 - 0.18, 0.055, 0.055]} />
          <meshBasicMaterial ref={neonMatRef} color={accent} transparent opacity={0} />
        </mesh>
        <mesh position={[0, -(frameHalfH - 0.08), 0]}>
          <boxGeometry args={[frameHalfW * 2 - 0.18, 0.055, 0.055]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        <mesh position={[-(frameHalfW - 0.08), 0, 0]}>
          <boxGeometry args={[0.055, frameHalfH * 2 - 0.18, 0.055]} />
          <meshBasicMaterial color={accent} />
        </mesh>
        <mesh position={[frameHalfW - 0.08, 0, 0]}>
          <boxGeometry args={[0.055, frameHalfH * 2 - 0.18, 0.055]} />
          <meshBasicMaterial color={accent} />
        </mesh>
      </group>

      <pointLight
        ref={neonLightRef}
        position={[0, 2.32, 2.6]}
        intensity={0}
        distance={14}
        decay={2}
        color={accent}
      />
    </group>
  );
}
