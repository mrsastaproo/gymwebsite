"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { JOURNEY_TIMELINE } from "@/config/journey";
import { trainers } from "@/data/sample";
import { clamp01, easeOutCubic, rangeProgress } from "@/lib/bakedPhysics";
import {
  createBrushedSteelTextures,
  createConcreteTextures,
  createDustSpriteTexture,
} from "@/lib/pbrTextures";

/** Shared exact Scene 3 -> Scene 4 outer 12M plate handoff constants */
export const CORRIDOR_START_Z = -23.0;
export const CORRIDOR_END_Z = -58.5;
export const BAG_Z = -55.8;
export const PLATE_RADIUS = 0.74;
export const PLATE_THICKNESS = 0.18;

// Matches LoadTheBarScene at localP = 1.0 (totalBend = 0.295, targetX = 1.94, exitP = 1.0)
export const HANDOFF_PLATE_X = 1.94 + 0.34;
export const HANDOFF_PLATE_Y =
  1.62 - 0.295 * Math.pow((1.94 - 1.18) / (2.65 - 1.18), 1.55) - 0.12;
export const HANDOFF_PLATE_ROT_Z = -0.12;

export function getLampPositions(): number[] {
  const count = trainers.length;
  const firstZ = -31.0;
  const lastZ = -49.5;
  if (count <= 1) return [firstZ];
  const step = (lastZ - firstZ) / (count - 1);
  return trainers.map((_, i) => firstZ + i * step);
}

export const LAMP_Z_POSITIONS = getLampPositions();

/** Deterministic plate world Z inside Scene 4 (pure function of localP [0..1]) */
export function getRollingPlateState(localP: number) {
  const p = clamp01(localP);
  // 0.00 -> 0.11: drop off barbell sleeve onto floor + slide toward center lane
  const dropU = rangeProgress(p, 0.0, 0.11);
  const dropEase = dropU * dropU;
  const bounce =
    p >= 0.11 && p < 0.16
      ? Math.sin(rangeProgress(p, 0.11, 0.16) * Math.PI) * 0.14
      : 0;

  const y =
    p < 0.11
      ? THREE.MathUtils.lerp(HANDOFF_PLATE_Y, PLATE_RADIUS, dropEase)
      : PLATE_RADIUS + bounce;

  const x = THREE.MathUtils.lerp(HANDOFF_PLATE_X, 0.0, easeOutCubic(rangeProgress(p, 0.0, 0.15)));
  const rotZ = THREE.MathUtils.lerp(
    HANDOFF_PLATE_ROT_Z,
    0.0,
    easeOutCubic(rangeProgress(p, 0.0, 0.12))
  );

  // 0.06 -> 0.87: roll forward seamlessly down the dark corridor to the punching bag
  const rollU = rangeProgress(p, 0.06, 0.87);
  const z = THREE.MathUtils.lerp(CORRIDOR_START_Z, BAG_Z + 0.52, rollU);
  const dist = Math.abs(z - CORRIDOR_START_Z);
  // True no-slip rolling angle around X axis (plate rotated upright along Y-Z plane)
  const spinX = -dist / PLATE_RADIUS;

  // Small recoil bounce after hitting the heavy bag at 0.87
  const hitRecoil =
    p > 0.87
      ? easeOutCubic(rangeProgress(p, 0.87, 0.94)) * 0.85
      : 0;

  return {
    x,
    y,
    z: z + hitRecoil,
    rotZ,
    spinX,
    rollU,
  };
}

/** Deterministic lamp trigger windows matching trainers dynamically */
export function getLampTriggerProgress(index: number): number {
  const lampZ = LAMP_Z_POSITIONS[index];
  const rollU = clamp01((lampZ - CORRIDOR_START_Z) / (BAG_Z + 0.52 - CORRIDOR_START_Z));
  return 0.06 + rollU * (0.87 - 0.06);
}

/** Brief deterministic flicker when a lamp bangs on (reversible on scroll-back) */
function computeLampIntensity(localP: number, triggerP: number): number {
  const dt = localP - triggerP;
  if (dt < -0.01) return 0.05; // dim standby
  if (dt < 0.0) return 0.25;
  if (dt < 0.015) return 1.0;
  if (dt < 0.025) return 0.22; // crisp electrical flicker off
  if (dt < 0.04) return 0.92;
  if (dt < 0.048) return 0.48; // micro-flicker
  return 1.0; // steady crisp overhead spotlight
}

type SpotlightCorridorSceneProps = {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
};

/**
 * Scene 4 — Spotlight Corridor (Trainers).
 * Performance tuned:
 * - Only 2 real moving pointLights total (1 active overhead lamp + 1 subtle plate follower)
 * - Shared corridor concrete, lamp fixture, cone, dust, and plate geometries/materials
 * - Zero shadow passes, dirty-checked useFrame
 */
export function SpotlightCorridorScene({
  progressRef,
  isMobile,
}: SpotlightCorridorSceneProps) {
  const accent = gymConfig.colors.accent;
  const corridorLen = Math.abs(CORRIDOR_END_Z - (CORRIDOR_START_Z - 5.6));
  const corridorMidZ = (CORRIDOR_START_Z - 5.6 + CORRIDOR_END_Z) / 2;

  const concrete = useMemo(() => createConcreteTextures(4, 10), []);
  const steel = useMemo(() => createBrushedSteelTextures(), []);
  const dustSprite = useMemo(() => createDustSpriteTexture(), []);

  const rootRef = useRef<THREE.Group | null>(null);
  const plateRef = useRef<THREE.Group | null>(null);
  const bagPivotRef = useRef<THREE.Group | null>(null);
  const movingLampLightRef = useRef<THREE.PointLight | null>(null);
  const plateFollowLightRef = useRef<THREE.PointLight | null>(null);
  const bulbMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const coneMatRefs = useRef<(THREE.ShaderMaterial | null)[]>([]);
  const dustRefs = useRef<(THREE.Object3D | null)[]>([]);
  const lastLocalPRef = useRef(-1);

  // Shared geometries & materials reused across ALL lamps and dust puffs
  const shared = useMemo(() => {
    const segs = isMobile ? 20 : 30;
    const plateBodyGeo = new THREE.CylinderGeometry(
      PLATE_RADIUS,
      PLATE_RADIUS,
      PLATE_THICKNESS,
      segs
    );
    const plateRimGeo = new THREE.TorusGeometry(
      PLATE_RADIUS * 0.9,
      PLATE_THICKNESS * 0.11,
      8,
      segs
    );
    const plateSleeveGeo = new THREE.CylinderGeometry(
      PLATE_RADIUS * 0.2,
      PLATE_RADIUS * 0.2,
      PLATE_THICKNESS + 0.02,
      14
    );
    const plateBodyMat = new THREE.MeshStandardMaterial({
      color: "#141714",
      roughness: 0.72,
      metalness: 0.22,
    });
    const plateRimMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 1.0,
      roughness: 0.3,
      metalness: 0.35,
    });
    const plateSleeveMat = new THREE.MeshStandardMaterial({
      map: steel.map,
      color: "#8a9289",
      roughness: 0.28,
      metalness: 0.92,
    });

    const lampHousingGeo = new THREE.CylinderGeometry(0.24, 0.42, 0.22, 12);
    const lampHousingMat = new THREE.MeshStandardMaterial({
      color: "#1c201c",
      roughness: 0.55,
      metalness: 0.78,
    });
    const bulbGeo = new THREE.CircleGeometry(0.28, 12);
    const coneGeo = new THREE.CylinderGeometry(0.28, 2.35, 4.75, 16, 1, true);

    const dustCount = isMobile ? 12 : 22;
    const dustPos = new Float32Array(dustCount * 3);
    const dustDirs: [number, number, number][] = [];
    for (let i = 0; i < dustCount; i++) {
      const a = (i / dustCount) * Math.PI * 2;
      const r = 0.3 + ((i * 29) % 100) / 90;
      dustDirs.push([Math.cos(a) * r, -0.35 - ((i * 43) % 100) / 220, Math.sin(a) * r]);
    }
    const dustGeo = new THREE.BufferGeometry();
    dustGeo.setAttribute("position", new THREE.BufferAttribute(dustPos, 3));

    const bagGeo = new THREE.CylinderGeometry(0.46, 0.44, 2.35, isMobile ? 16 : 24);
    const bagMat = new THREE.MeshStandardMaterial({
      color: "#191c19",
      roughness: 0.62,
      metalness: 0.14,
    });
    const bagBandGeo = new THREE.CylinderGeometry(0.47, 0.47, 0.12, isMobile ? 16 : 24);
    const bagBandMat = new THREE.MeshBasicMaterial({ color: accent });
    const chainGeo = new THREE.CylinderGeometry(0.035, 0.035, 2.1, 8);
    const chainMat = new THREE.MeshStandardMaterial({
      color: "#555c55",
      roughness: 0.45,
      metalness: 0.85,
    });

    return {
      plateBodyGeo,
      plateRimGeo,
      plateSleeveGeo,
      plateBodyMat,
      plateRimMat,
      plateSleeveMat,
      lampHousingGeo,
      lampHousingMat,
      bulbGeo,
      coneGeo,
      dustGeo,
      dustDirs,
      dustCount,
      bagGeo,
      bagMat,
      bagBandGeo,
      bagBandMat,
      chainGeo,
      chainMat,
    };
  }, [accent, isMobile, steel]);

  const coneMaterials = useMemo(() => {
    const color = new THREE.Color(accent);
    return trainers.map(
      () =>
        new THREE.ShaderMaterial({
          transparent: true,
          depthWrite: false,
          blending: THREE.AdditiveBlending,
          side: THREE.DoubleSide,
          uniforms: {
            uColor: { value: color.clone() },
            uOpacity: { value: 0.0 },
          },
          vertexShader: `
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vViewDir;
            void main() {
              vUv = uv;
              vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
              vNormal = normalize(normalMatrix * normal);
              vViewDir = normalize(-mvPos.xyz);
              gl_Position = projectionMatrix * mvPos;
            }
          `,
          fragmentShader: `
            uniform vec3 uColor;
            uniform float uOpacity;
            varying vec2 vUv;
            varying vec3 vNormal;
            varying vec3 vViewDir;
            void main() {
              float vFade = smoothstep(0.0, 0.35, vUv.y) * smoothstep(1.0, 0.15, vUv.y);
              float eFade = pow(abs(dot(vNormal, vViewDir)), 1.4);
              gl_FragColor = vec4(uColor, vFade * eFade * uOpacity);
            }
          `,
        })
    );
  }, [accent]);

  useEffect(() => {
    return () => {
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      steel.map.dispose();
      steel.roughnessMap.dispose();
      dustSprite.dispose();
      shared.plateBodyGeo.dispose();
      shared.plateRimGeo.dispose();
      shared.plateSleeveGeo.dispose();
      shared.plateBodyMat.dispose();
      shared.plateRimMat.dispose();
      shared.plateSleeveMat.dispose();
      shared.lampHousingGeo.dispose();
      shared.lampHousingMat.dispose();
      shared.bulbGeo.dispose();
      shared.coneGeo.dispose();
      shared.dustGeo.dispose();
      shared.bagGeo.dispose();
      shared.bagMat.dispose();
      shared.bagBandGeo.dispose();
      shared.bagBandMat.dispose();
      shared.chainGeo.dispose();
      shared.chainMat.dispose();
      coneMaterials.forEach((m) => m.dispose());
    };
  }, [concrete, steel, dustSprite, shared, coneMaterials]);

  useFrame(() => {
    const { start, end } = JOURNEY_TIMELINE.scenes.spotlightCorridor;
    const p = progressRef.current;
    const inCorridorOrNear = p >= start - 0.002;
    if (rootRef.current) {
      rootRef.current.visible = inCorridorOrNear;
    }

    const localP = rangeProgress(p, start, end);
    if (Math.abs(localP - lastLocalPRef.current) < 0.0001) return;
    lastLocalPRef.current = localP;

    const plateState = getRollingPlateState(localP);
    if (plateRef.current) {
      // Only show handoff plate once Scene 4 starts (exact match with LoadTheBarScene end)
      plateRef.current.visible = p >= start;
      plateRef.current.position.set(plateState.x, plateState.y, plateState.z);
      // Roll edge-on down the corridor (face normals along X axis)
      plateRef.current.rotation.set(plateState.spinX, 0, plateState.rotZ);
    }

    // Track plate subtly with 1 low moving fill light
    if (plateFollowLightRef.current) {
      plateFollowLightRef.current.position.set(
        plateState.x,
        plateState.y + 0.45,
        plateState.z + 1.25
      );
      plateFollowLightRef.current.intensity = p >= start ? (isMobile ? 9 : 13) : 0;
    }

    // Update each overhead lamp (emissive + fake volumetric cone + dust puff)
    let activeLampIdx = 0;
    let activeLampIntensity = 0;
    for (let i = 0; i < LAMP_Z_POSITIONS.length; i++) {
      const triggerP = getLampTriggerProgress(i);
      const level = computeLampIntensity(localP, triggerP);

      const bulb = bulbMatRefs.current[i];
      if (bulb) {
        const grey = Math.round(28 + level * 155);
        bulb.color.set(level > 0.25 ? accent : `rgb(${grey},${grey},${grey})`);
      }

      const cone = coneMatRefs.current[i];
      if (cone) {
        cone.uniforms.uOpacity.value = level * (isMobile ? 0.14 : 0.19);
      }

      if (localP >= triggerP - 0.01) {
        activeLampIdx = i;
        activeLampIntensity = level;
      }

      // Brief deterministic ceiling dust puff when lamp bangs on
      const dust = dustRefs.current[i];
      if (dust) {
        const dt = localP - triggerP;
        const show = dt >= 0 && dt <= 0.12;
        dust.visible = show;
        if (show) {
          const u = dt / 0.12;
          const attr = shared.dustGeo.getAttribute("position") as THREE.BufferAttribute;
          // Reuse single position array scaled via object transform for ultra-low CPU cost
          if (i === activeLampIdx) {
            for (let j = 0; j < shared.dustCount; j++) {
              const [dx, dy, dz] = shared.dustDirs[j];
              attr.setXYZ(j, dx * (0.4 + u * 1.6), dy * (0.2 + u * 1.8), dz * (0.4 + u * 1.6));
            }
            attr.needsUpdate = true;
          }
          const mat = (dust as THREE.Points).material as THREE.PointsMaterial;
          mat.opacity = (1 - u) * 0.55;
        }
      }
    }

    // Move the SINGLE overhead real pointLight to the active lamp
    if (movingLampLightRef.current) {
      movingLampLightRef.current.position.set(0, 4.3, LAMP_Z_POSITIONS[activeLampIdx]);
      movingLampLightRef.current.intensity =
        p >= start ? activeLampIntensity * (isMobile ? 22 : 34) : 0;
    }

    // Punching bag pendulum swing on impact (0.87 -> 1.00):
    // Kicks away briefly, swings straight back into lens for a VERY SHORT blackout peak (0.94..0.99)
    if (bagPivotRef.current) {
      let swingX = 0;
      if (localP > 0.87) {
        const hitU = rangeProgress(localP, 0.87, 1.0);
        // Negative X rotates bottom toward -Z (away); positive X swings bottom toward +Z (into lens!)
        swingX =
          hitU < 0.25
            ? -Math.sin((hitU / 0.25) * Math.PI) * 0.28
            : Math.sin(rangeProgress(hitU, 0.22, 0.96) * Math.PI * 0.62) * 1.32;
      }
      bagPivotRef.current.rotation.x = swingX;
      bagPivotRef.current.position.z =
        localP > 0.92
          ? BAG_Z + easeOutCubic(rangeProgress(localP, 0.92, 0.985)) * 3.1
          : BAG_Z;
    }
  });

  return (
    <group ref={rootRef} visible={false}>
      {/* Dark concrete Spotlight Corridor tunnel seamlessly extending behind Scene 3 */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, corridorMidZ]}
      >
        <planeGeometry args={[10.8, corridorLen]} />
        <meshStandardMaterial
          map={concrete.map}
          bumpMap={concrete.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>
      <mesh
        position={[-5.2, 2.55, corridorMidZ]}
        rotation={[0, Math.PI / 2, 0]}
      >
        <planeGeometry args={[corridorLen, 5.2]} />
        <meshStandardMaterial map={concrete.map} roughness={0.92} metalness={0.05} />
      </mesh>
      <mesh
        position={[5.2, 2.55, corridorMidZ]}
        rotation={[0, -Math.PI / 2, 0]}
      >
        <planeGeometry args={[corridorLen, 5.2]} />
        <meshStandardMaterial map={concrete.map} roughness={0.92} metalness={0.05} />
      </mesh>
      <mesh position={[0, 5.1, corridorMidZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[10.8, corridorLen]} />
        <meshStandardMaterial color="#0b0d0b" roughness={0.95} metalness={0.1} />
      </mesh>
      {/* Open dark archway framing the Scene 5 Iron Gallery hall behind the punching bag */}
      <group position={[0, 0, CORRIDOR_END_Z]}>
        <mesh position={[-4.5, 2.55, 0]}>
          <boxGeometry args={[2.2, 5.2, 0.45]} />
          <meshStandardMaterial color="#0d0f0d" roughness={0.95} metalness={0.08} />
        </mesh>
        <mesh position={[4.5, 2.55, 0]}>
          <boxGeometry args={[2.2, 5.2, 0.45]} />
          <meshStandardMaterial color="#0d0f0d" roughness={0.95} metalness={0.08} />
        </mesh>
        <mesh position={[0, 4.92, 0]}>
          <boxGeometry args={[7.2, 0.4, 0.45]} />
          <meshStandardMaterial color="#0d0f0d" roughness={0.95} metalness={0.1} />
        </mesh>
      </group>

      {/* ONLY 2 real moving lights for the entire corridor */}
      <pointLight
        ref={movingLampLightRef}
        position={[0, 4.3, LAMP_Z_POSITIONS[0]]}
        intensity={0}
        distance={14}
        decay={2}
        color={accent}
      />
      <pointLight
        ref={plateFollowLightRef}
        position={[0, 1.2, CORRIDOR_START_Z]}
        intensity={0}
        distance={9}
        decay={2}
        color="#d7dfd5"
      />

      {/* Overhead lamps + fake volumetric cones + dust puffs (reusing shared geometries) */}
      {LAMP_Z_POSITIONS.map((z, i) => (
        <group key={trainers[i].id} position={[0, 0, z]}>
          <mesh
            geometry={shared.lampHousingGeo}
            material={shared.lampHousingMat}
            position={[0, 4.86, 0]}
          />
          <mesh
            geometry={shared.bulbGeo}
            position={[0, 4.74, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          >
            <meshBasicMaterial
              ref={(m) => {
                bulbMatRefs.current[i] = m;
              }}
              color="#2b302b"
            />
          </mesh>
          <mesh
            geometry={shared.coneGeo}
            material={coneMaterials[i]}
            position={[0, 2.38, 0]}
            ref={(mesh) => {
              coneMatRefs.current[i] = mesh
                ? (mesh.material as THREE.ShaderMaterial)
                : null;
            }}
          />
          <points
            geometry={shared.dustGeo}
            position={[0, 4.55, 0]}
            visible={false}
            ref={(pt) => {
              dustRefs.current[i] = pt;
            }}
          >
            <pointsMaterial
              map={dustSprite}
              size={isMobile ? 0.18 : 0.16}
              transparent
              opacity={0}
              depthWrite={false}
              blending={THREE.AdditiveBlending}
              color="#e9f0e7"
              sizeAttenuation
            />
          </points>
        </group>
      ))}

      {/* Rolling 12M bumper plate (seamless handoff from Scene 3 right sleeve) */}
      <group ref={plateRef} visible={false}>
        <group rotation={[0, 0, Math.PI / 2]}>
          <mesh geometry={shared.plateBodyGeo} material={shared.plateBodyMat} />
          <mesh
            geometry={shared.plateRimGeo}
            material={shared.plateRimMat}
            position={[0, PLATE_THICKNESS * 0.44, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <mesh
            geometry={shared.plateRimGeo}
            material={shared.plateRimMat}
            position={[0, -PLATE_THICKNESS * 0.44, 0]}
            rotation={[Math.PI / 2, 0, 0]}
          />
          <mesh geometry={shared.plateSleeveGeo} material={shared.plateSleeveMat} />
        </group>
      </group>

      {/* Hanging heavy punching bag pivoted from ceiling (exit transition into Scene 5) */}
      <group ref={bagPivotRef} position={[0, 4.95, BAG_Z]}>
        <mesh
          geometry={shared.chainGeo}
          material={shared.chainMat}
          position={[0, -1.05, 0]}
        />
        <group position={[0, -2.95, 0]}>
          <mesh geometry={shared.bagGeo} material={shared.bagMat} />
          <mesh
            geometry={shared.bagBandGeo}
            material={shared.bagBandMat}
            position={[0, 0.72, 0]}
          />
          <mesh
            geometry={shared.bagBandGeo}
            material={shared.bagBandMat}
            position={[0, -0.72, 0]}
          />
        </group>
      </group>
    </group>
  );
}
