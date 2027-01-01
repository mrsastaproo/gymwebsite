"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { JOURNEY_TIMELINE } from "@/config/journey";
import { easeOutCubic, rangeProgress } from "@/lib/bakedPhysics";
import {
  createBrushedSteelTextures,
  createConcreteTextures,
  createRubberMatTextures,
} from "@/lib/pbrTextures";

type LoadTheBarSceneProps = {
  progressRef: React.MutableRefObject<number>;
  barbellUrl: string | null;
  weightPlateUrl: string | null;
  isMobile: boolean;
};

const SCENE3_Z = -23.0;
const BAR_Y = 1.62;
const BAR_HALF_LEN = 2.65;
const RACK_X = 1.18;

const PLATE_PAIRS = [
  {
    id: "1m",
    start: 0.06,
    end: 0.28,
    radius: 0.44,
    thickness: 0.13,
    targetX: 1.56,
    startX: 3.85,
    accentRim: false,
    color: "#1b1f1b",
  },
  {
    id: "3m",
    start: 0.36,
    end: 0.60,
    radius: 0.59,
    thickness: 0.16,
    targetX: 1.74,
    startX: 4.15,
    accentRim: true,
    color: "#171a17",
  },
  {
    id: "12m",
    start: 0.68,
    end: 0.89,
    radius: 0.74,
    thickness: 0.18,
    targetX: 1.94,
    startX: 4.45,
    accentRim: true,
    color: "#141714",
  },
] as const;

function GlbOptionalMesh({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={cloned} />;
}

/**
 * Scene 3 — Load the Bar (upright normal space: floor y = 0, +Y up).
 * Performance tuned:
 * - GPU vertex-shader barbell bending (single float uniform uBend — zero CPU vertex uploads)
 * - Dirty-checked useFrame (zero work when scroll hasn't moved)
 * - Lean lighting (1 spotLight + 1 rim pointLight) and zero shadow passes
 * - Shared geometries/materials across left & right plate sleeves
 */
export function LoadTheBarScene({
  progressRef,
  barbellUrl,
  weightPlateUrl,
  isMobile,
}: LoadTheBarSceneProps) {
  const accent = gymConfig.colors.accent;
  const concrete = useMemo(() => createConcreteTextures(5, 4), []);
  const rubber = useMemo(() => createRubberMatTextures(4, 2), []);
  const steel = useMemo(() => createBrushedSteelTextures(), []);

  const leftPlateRefs = useRef<(THREE.Group | null)[]>([]);
  const rightPlateRefs = useRef<(THREE.Group | null)[]>([]);
  const leftCollarRef = useRef<THREE.Mesh | null>(null);
  const rightCollarRef = useRef<THREE.Mesh | null>(null);
  const spotLightRef = useRef<THREE.SpotLight | null>(null);
  const lastLocalPRef = useRef(-1);
  const bendUniformRef = useRef<{ value: number }>({ value: 0 });

  // Barbell shaft geometry built ONCE, deformed purely on the GPU via onBeforeCompile
  const radialSegs = isMobile ? 8 : 12;
  const lengthSegs = isMobile ? 16 : 24;

  const shaftGeo = useMemo(() => {
    const geo = new THREE.CylinderGeometry(
      0.036,
      0.036,
      BAR_HALF_LEN * 2,
      radialSegs,
      lengthSegs
    );
    geo.rotateZ(Math.PI / 2);
    return geo;
  }, [radialSegs, lengthSegs]);

  const shaftMat = useMemo(() => {
    const mat = new THREE.MeshStandardMaterial({
      map: steel.map,
      roughnessMap: steel.roughnessMap,
      color: "#c3cbc2",
      roughness: 0.24,
      metalness: 0.94,
    });
    mat.onBeforeCompile = (shader) => {
      shader.uniforms.uBend = bendUniformRef.current;
      shader.uniforms.uRackX = { value: RACK_X };
      shader.uniforms.uHalfLen = { value: BAR_HALF_LEN };
      shader.vertexShader = shader.vertexShader
        .replace(
          "#include <common>",
          `#include <common>
          uniform float uBend;
          uniform float uRackX;
          uniform float uHalfLen;`
        )
        .replace(
          "#include <begin_vertex>",
          `#include <begin_vertex>
          float _ax = abs(transformed.x);
          if (_ax <= uRackX) {
            float _u = _ax / uRackX;
            transformed.y += uBend * 0.14 * (1.0 - _u * _u);
          } else {
            float _u = (_ax - uRackX) / (uHalfLen - uRackX);
            transformed.y -= uBend * pow(_u, 1.55);
          }`
        );
    };
    return mat;
  }, [steel]);

  // Shared plate geometries & materials (reused by both left & right sleeves)
  const plateAssets = useMemo(() => {
    const segs = isMobile ? 20 : 28;
    const sleeveMat = new THREE.MeshStandardMaterial({
      map: steel.map,
      color: "#7c847b",
      roughness: 0.3,
      metalness: 0.92,
    });
    const darkRimMat = new THREE.MeshStandardMaterial({
      color: "#2c312c",
      roughness: 0.6,
      metalness: 0.5,
    });
    const accentRimMat = new THREE.MeshStandardMaterial({
      color: accent,
      emissive: accent,
      emissiveIntensity: 0.95,
      roughness: 0.3,
      metalness: 0.35,
    });

    const items = PLATE_PAIRS.map((spec) => ({
      bodyGeo: new THREE.CylinderGeometry(spec.radius, spec.radius, spec.thickness, segs),
      rimGeo: new THREE.TorusGeometry(spec.radius * 0.9, spec.thickness * 0.11, 8, segs),
      sleeveGeo: new THREE.CylinderGeometry(
        spec.radius * 0.2,
        spec.radius * 0.2,
        spec.thickness + 0.02,
        14
      ),
      bodyMat: new THREE.MeshStandardMaterial({
        color: spec.color,
        roughness: 0.76,
        metalness: 0.18,
      }),
      rimMat: spec.accentRim ? accentRimMat : darkRimMat,
    }));

    return { items, sleeveMat, darkRimMat, accentRimMat };
  }, [accent, isMobile, steel]);

  useEffect(() => {
    return () => {
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      rubber.map.dispose();
      rubber.bumpMap.dispose();
      steel.map.dispose();
      steel.roughnessMap.dispose();
      shaftGeo.dispose();
      shaftMat.dispose();
      plateAssets.sleeveMat.dispose();
      plateAssets.darkRimMat.dispose();
      plateAssets.accentRimMat.dispose();
      for (const item of plateAssets.items) {
        item.bodyGeo.dispose();
        item.rimGeo.dispose();
        item.sleeveGeo.dispose();
        item.bodyMat.dispose();
      }
    };
  }, [concrete, rubber, steel, shaftGeo, shaftMat, plateAssets]);

  const bendAtX = (x: number, bend: number) => {
    const ax = Math.abs(x);
    if (ax <= RACK_X) {
      const u = ax / RACK_X;
      return bend * 0.14 * (1 - u * u);
    }
    const u = (ax - RACK_X) / (BAR_HALF_LEN - RACK_X);
    return -bend * Math.pow(u, 1.55);
  };

  useFrame(() => {
    const { start, end } = JOURNEY_TIMELINE.scenes.loadBar;
    const rawP = progressRef.current;
    const localP = rangeProgress(rawP, start, end);
    const handedOff = rawP >= end;

    // Always keep exact handoff toggle current even when localP clamps to 1
    const outerRight = rightPlateRefs.current[2];
    if (outerRight) {
      outerRight.visible = !handedOff && localP > PLATE_PAIRS[2].start + 0.005;
    }

    // Zero CPU/GPU work when scroll position hasn't changed inside Scene 3
    if (Math.abs(localP - lastLocalPRef.current) < 0.0001) return;
    lastLocalPRef.current = localP;

    const p1 = easeOutCubic(rangeProgress(localP, PLATE_PAIRS[0].start, PLATE_PAIRS[0].end));
    const p2 = easeOutCubic(rangeProgress(localP, PLATE_PAIRS[1].start, PLATE_PAIRS[1].end));
    const p3 = easeOutCubic(rangeProgress(localP, PLATE_PAIRS[2].start, PLATE_PAIRS[2].end));
    const exitP = easeOutCubic(rangeProgress(localP, 0.92, 1.0));

    const totalBend = p1 * 0.045 + p2 * 0.085 + p3 * 0.165;
    // Update single GPU shader uniform (zero vertex loop, zero buffer upload!)
    bendUniformRef.current.value = totalBend;

    const progresses = [p1, p2, p3];
    for (let i = 0; i < PLATE_PAIRS.length; i++) {
      const spec = PLATE_PAIRS[i];
      const slide = progresses[i];
      const xMag = spec.startX + (spec.targetX - spec.startX) * slide;

      const left = leftPlateRefs.current[i];
      const right = rightPlateRefs.current[i];
      const yOffset = bendAtX(spec.targetX, totalBend);

      if (left) {
        left.visible = slide > 0.005;
        left.position.set(-xMag, BAR_Y + yOffset, 0);
        left.rotation.x = (1 - slide) * 1.4;
      }
      if (right) {
        const teaserShift = i === 2 ? exitP * 0.34 : 0;
        const teaserDrop = i === 2 ? exitP * 0.12 : 0;
        right.visible = !(i === 2 && handedOff) && slide > 0.005;
        right.position.set(xMag + teaserShift, BAR_Y + yOffset - teaserDrop, 0);
        right.rotation.x = (1 - slide) * -1.4;
        right.rotation.z = i === 2 ? -exitP * 0.12 : 0;
      }
    }

    const collarX =
      p3 > 0.25 ? 2.13 + exitP * 0.38 : p2 > 0.25 ? 1.92 : p1 > 0.25 ? 1.72 : 2.35;
    const collarY = BAR_Y + bendAtX(Math.min(collarX, BAR_HALF_LEN), totalBend);
    if (leftCollarRef.current) {
      leftCollarRef.current.position.set(-Math.min(collarX, 2.38), collarY, 0);
    }
    if (rightCollarRef.current) {
      rightCollarRef.current.position.set(Math.min(collarX, 2.48), collarY, 0);
    }

    if (spotLightRef.current) {
      spotLightRef.current.intensity =
        (isMobile ? 28 : 42) + (p1 + p2 + p3) * (isMobile ? 8 : 12);
    }
  });

  return (
    <group position={[0, 0, SCENE3_Z]}>
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 0]}>
        <planeGeometry args={[18, 17]} />
        <meshStandardMaterial
          map={concrete.map}
          bumpMap={concrete.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>

      <mesh position={[-5.4, 2.55, 0]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[17, 5.2]} />
        <meshStandardMaterial
          map={concrete.map}
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>
      <mesh position={[5.4, 2.55, 0]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[17, 5.2]} />
        <meshStandardMaterial
          map={concrete.map}
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>

      {/* Open dark archway framing the Scene 4 Spotlight Corridor tunnel ahead */}
      <group position={[0, 0, -5.6]}>
        <mesh position={[-4.5, 2.55, 0]}>
          <boxGeometry args={[2.2, 5.2, 0.45]} />
          <meshStandardMaterial color="#111311" roughness={0.94} metalness={0.08} />
        </mesh>
        <mesh position={[4.5, 2.55, 0]}>
          <boxGeometry args={[2.2, 5.2, 0.45]} />
          <meshStandardMaterial color="#111311" roughness={0.94} metalness={0.08} />
        </mesh>
        <mesh position={[0, 4.92, 0]}>
          <boxGeometry args={[7.0, 0.4, 0.45]} />
          <meshStandardMaterial color="#111311" roughness={0.94} metalness={0.1} />
        </mesh>
      </group>

      <mesh position={[0, 5.1, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 17]} />
        <meshStandardMaterial color="#0d0f0d" roughness={0.95} metalness={0.1} />
      </mesh>

      <mesh position={[0, 4.92, -0.2]}>
        <boxGeometry args={[5.4, 0.045, 0.08]} />
        <meshBasicMaterial color={accent} />
      </mesh>

      {/* Lean lighting: 1 hero spotLight + 1 rear lime rim pointLight for silhouette glow */}
      <spotLight
        ref={spotLightRef}
        position={[0, 4.85, 1.1]}
        angle={0.68}
        penumbra={0.85}
        intensity={46}
        distance={18}
        decay={2}
        color={accent}
      />
      <pointLight
        position={[0, 2.2, -3.6]}
        intensity={isMobile ? 16 : 24}
        distance={14}
        decay={2}
        color={accent}
      />
      <pointLight
        position={[0, 2.4, 3.6]}
        intensity={isMobile ? 8 : 12}
        distance={12}
        decay={2}
        color="#d7dfd5"
      />

      <group position={[0, 0.04, 0]}>
        <mesh>
          <boxGeometry args={[7.2, 0.08, 4.2]} />
          <meshStandardMaterial
            map={rubber.map}
            bumpMap={rubber.bumpMap}
            bumpScale={0.03}
            roughness={0.82}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, 0.044, 2.08]}>
          <boxGeometry args={[7.2, 0.016, 0.05]} />
          <meshBasicMaterial color={accent} />
        </mesh>
      </group>

      {[-RACK_X, RACK_X].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh position={[0, 1.48, 0]}>
            <boxGeometry args={[0.14, 2.96, 0.14]} />
            <meshStandardMaterial color="#1f231f" roughness={0.5} metalness={0.78} />
          </mesh>
          <mesh position={[0, 0.11, 0]}>
            <boxGeometry args={[0.28, 0.08, 1.1]} />
            <meshStandardMaterial color="#181b18" roughness={0.55} metalness={0.75} />
          </mesh>
          <mesh position={[0, BAR_Y - 0.07, 0.02]}>
            <boxGeometry args={[0.18, 0.08, 0.22]} />
            <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.45} roughness={0.35} metalness={0.65} />
          </mesh>
        </group>
      ))}

      {barbellUrl ? (
        <group position={[0, BAR_Y, 0]}>
          <Suspense fallback={null}>
            <GlbOptionalMesh url={barbellUrl} />
          </Suspense>
        </group>
      ) : (
        <mesh geometry={shaftGeo} material={shaftMat} position={[0, BAR_Y, 0]} />
      )}

      <mesh ref={leftCollarRef} rotation={[0, 0, Math.PI / 2]} position={[-2.3, BAR_Y, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.09, 14]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.7} metalness={0.6} roughness={0.3} />
      </mesh>
      <mesh ref={rightCollarRef} rotation={[0, 0, Math.PI / 2]} position={[2.3, BAR_Y, 0]}>
        <cylinderGeometry args={[0.1, 0.1, 0.09, 14]} />
        <meshStandardMaterial color={accent} emissive={accent} emissiveIntensity={0.7} metalness={0.6} roughness={0.3} />
      </mesh>

      {PLATE_PAIRS.map((spec, idx) => {
        const assets = plateAssets.items[idx];
        const renderPlate = () =>
          weightPlateUrl ? (
            <Suspense fallback={null}>
              <GlbOptionalMesh url={weightPlateUrl} />
            </Suspense>
          ) : (
            <group rotation={[0, 0, Math.PI / 2]}>
              <mesh geometry={assets.bodyGeo} material={assets.bodyMat} />
              <mesh
                geometry={assets.rimGeo}
                material={assets.rimMat}
                position={[0, spec.thickness * 0.44, 0]}
                rotation={[Math.PI / 2, 0, 0]}
              />
              <mesh geometry={assets.sleeveGeo} material={plateAssets.sleeveMat} />
            </group>
          );

        return (
          <group key={spec.id}>
            <group
              ref={(el) => {
                leftPlateRefs.current[idx] = el;
              }}
              rotation={[0, Math.PI, 0]}
              visible={false}
            >
              {renderPlate()}
            </group>
            <group
              ref={(el) => {
                rightPlateRefs.current[idx] = el;
              }}
              visible={false}
            >
              {renderPlate()}
            </group>
          </group>
        );
      })}
    </group>
  );
}
