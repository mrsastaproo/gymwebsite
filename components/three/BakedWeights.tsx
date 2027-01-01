"use client";

import { Suspense, useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { JOURNEY_TIMELINE } from "@/config/journey";
import {
  easeInOutCubic,
  rangeProgress,
  type BakedBody,
  type BakedImpact,
  type BakedWeightsData,
} from "@/lib/bakedPhysics";
import { createBrushedSteelTextures, createDustSpriteTexture } from "@/lib/pbrTextures";

type BakedWeightsProps = {
  data: BakedWeightsData;
  progressRef: React.MutableRefObject<number>;
  dumbbellUrl: string | null;
  weightPlateUrl: string | null;
  isMobile: boolean;
};

function PlatePlaceholder({
  radius,
  thickness,
  accentTrim,
  castShadow,
  accent,
  steelMap,
}: {
  radius: number;
  thickness: number;
  accentTrim: boolean;
  castShadow: boolean;
  accent: string;
  steelMap: ReturnType<typeof createBrushedSteelTextures>;
}) {
  return (
    <group>
      <mesh castShadow={castShadow} receiveShadow={castShadow}>
        <cylinderGeometry args={[radius, radius, thickness, 32]} />
        <meshStandardMaterial color="#151815" roughness={0.78} metalness={0.14} />
      </mesh>
      <mesh position={[0, thickness * 0.44, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[radius * 0.92, thickness * 0.14, 10, 32]} />
        <meshStandardMaterial
          color={accentTrim ? accent : "#242824"}
          emissive={accentTrim ? accent : "#000000"}
          emissiveIntensity={accentTrim ? 0.85 : 0}
          roughness={accentTrim ? 0.35 : 0.65}
          metalness={accentTrim ? 0.3 : 0.45}
        />
      </mesh>
      <mesh castShadow={castShadow}>
        <cylinderGeometry args={[radius * 0.24, radius * 0.24, thickness + 0.014, 20]} />
        <meshStandardMaterial
          map={steelMap.map}
          roughnessMap={steelMap.roughnessMap}
          color="#6d746d"
          roughness={0.34}
          metalness={0.92}
        />
      </mesh>
      <mesh>
        <cylinderGeometry args={[radius * 0.11, radius * 0.11, thickness + 0.02, 16]} />
        <meshStandardMaterial color="#1c1815" roughness={0.9} metalness={0.2} />
      </mesh>
    </group>
  );
}

function DumbbellPlaceholder({
  scale,
  accentTrim,
  castShadow,
  accent,
  steelMap,
}: {
  scale: number;
  accentTrim: boolean;
  castShadow: boolean;
  accent: string;
  steelMap: ReturnType<typeof createBrushedSteelTextures>;
}) {
  return (
    <group scale={scale}>
      <mesh rotation={[0, 0, Math.PI / 2]} castShadow={castShadow}>
        <cylinderGeometry args={[0.044, 0.044, 0.68, 16]} />
        <meshStandardMaterial
          map={steelMap.map}
          roughnessMap={steelMap.roughnessMap}
          color="#a8b0a7"
          roughness={0.28}
          metalness={0.95}
        />
      </mesh>
      {[-0.32, 0.32].map((x) => (
        <group key={x} position={[x, 0, 0]}>
          <mesh rotation={[0, 0, Math.PI / 2]} castShadow={castShadow} receiveShadow={castShadow}>
            <cylinderGeometry args={[0.175, 0.175, 0.24, 6]} />
            <meshStandardMaterial color="#161916" roughness={0.76} metalness={0.18} />
          </mesh>
          <mesh position={[x > 0 ? 0.125 : -0.125, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.12, 0.12, 0.015, 6]} />
            <meshStandardMaterial
              color={accentTrim ? accent : "#353b35"}
              emissive={accentTrim ? accent : "#000000"}
              emissiveIntensity={accentTrim ? 0.7 : 0}
              roughness={0.38}
              metalness={accentTrim ? 0.35 : 0.75}
            />
          </mesh>
        </group>
      ))}
    </group>
  );
}

function GlbBodyMesh({ url }: { url: string }) {
  const { scene } = useGLTF(url);
  const cloned = useMemo(() => scene.clone(true), [scene]);
  return <primitive object={cloned} />;
}

function ImpactDustBurst({
  impact,
  progressRef,
  accent,
  sprite,
  isMobile,
}: {
  impact: BakedImpact;
  progressRef: React.MutableRefObject<number>;
  accent: string;
  sprite: THREE.CanvasTexture;
  isMobile: boolean;
}) {
  const pointsRef = useRef<THREE.Points | null>(null);
  const ringRef = useRef<THREE.Mesh | null>(null);

  const count = isMobile ? 14 : 28;
  const { baseGeo, dirs } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const dirArr: [number, number, number][] = [];
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2 + (i % 3) * 0.25;
      const spd = 0.55 + ((i * 37) % 100) / 100;
      const vy = 0.25 + ((i * 53) % 100) / 170;
      dirArr.push([Math.cos(angle) * spd, vy, Math.sin(angle) * spd]);
      pos[i * 3] = 0;
      pos[i * 3 + 1] = 0;
      pos[i * 3 + 2] = 0;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    return { baseGeo: geo, dirs: dirArr };
  }, [count]);

  useEffect(() => {
    return () => baseGeo.dispose();
  }, [baseGeo]);

  useFrame(() => {
    const { start, end } = JOURNEY_TIMELINE.scenes.drop;
    const localP = rangeProgress(progressRef.current, start, end);
    const elapsed = localP - impact.t;
    const windowLen = 0.14;

    const visible = elapsed >= 0 && elapsed <= windowLen;
    if (pointsRef.current) {
      pointsRef.current.visible = visible;
      if (visible) {
        const u = elapsed / windowLen;
        const easeOut = 1 - Math.pow(1 - u, 3);
        const attr = baseGeo.getAttribute("position") as THREE.BufferAttribute;
        for (let i = 0; i < count; i++) {
          const [dx, dy, dz] = dirs[i];
          attr.setXYZ(
            i,
            dx * easeOut * (0.9 + impact.strength * 0.65),
            dy * easeOut * (0.75 + impact.strength * 0.45) - u * u * 0.18,
            dz * easeOut * (0.9 + impact.strength * 0.65)
          );
        }
        attr.needsUpdate = true;
        const mat = pointsRef.current.material as THREE.PointsMaterial;
        mat.opacity = (1 - u) * 0.72 * impact.strength;
      }
    }

    if (ringRef.current) {
      ringRef.current.visible = visible;
      if (visible) {
        const u = elapsed / windowLen;
        const scale = 0.4 + u * (1.85 + impact.strength * 0.6);
        ringRef.current.scale.set(scale, scale, 1);
        const mat = ringRef.current.material as THREE.MeshBasicMaterial;
        mat.opacity = (1 - u) * 0.48 * impact.strength;
      }
    }
  });

  return (
    <group position={[impact.x, impact.y, impact.z]}>
      <points ref={pointsRef} geometry={baseGeo} visible={false}>
        <pointsMaterial
          map={sprite}
          size={isMobile ? 0.22 : 0.2}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#edf2eb"
          sizeAttenuation
        />
      </points>
      <mesh ref={ringRef} rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]} visible={false}>
        <ringGeometry args={[0.38, 0.48, 28]} />
        <meshBasicMaterial
          color={accent}
          transparent
          opacity={0}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
        />
      </mesh>
    </group>
  );
}

/**
 * Plays baked Rapier keyframes for Scene 2 (`drop`), then layers a purely
 * deterministic zero-G lift-off + spin during `gravityFlip` so every piece
 * rewinds cleanly back onto the platform when scrolling backward.
 */
export function BakedWeights({
  data,
  progressRef,
  dumbbellUrl,
  weightPlateUrl,
  isMobile,
}: BakedWeightsProps) {
  const accent = gymConfig.colors.accent;
  const bodyRefs = useRef<(THREE.Group | null)[]>([]);
  const steelMap = useMemo(() => createBrushedSteelTextures(), []);
  const sprite = useMemo(() => createDustSpriteTexture(), []);

  const q0Ref = useRef(new THREE.Quaternion());
  const q1Ref = useRef(new THREE.Quaternion());
  const qLiftRef = useRef(new THREE.Quaternion());
  const liftEulerRef = useRef(new THREE.Euler());

  useEffect(() => {
    return () => {
      steelMap.map.dispose();
      steelMap.roughnessMap.dispose();
      sprite.dispose();
    };
  }, [steelMap, sprite]);

  useFrame(() => {
    const dropRange = JOURNEY_TIMELINE.scenes.drop;
    const flipRange = JOURNEY_TIMELINE.scenes.gravityFlip;

    const localP = rangeProgress(progressRef.current, dropRange.start, dropRange.end);
    const flipP = easeInOutCubic(
      rangeProgress(progressRef.current, flipRange.start, flipRange.end)
    );

    const maxIdx = data.sampleCount - 1;
    const f = localP * maxIdx;
    const i0 = Math.floor(f);
    const i1 = Math.min(maxIdx, i0 + 1);
    const alpha = f - i0;

    const q0 = q0Ref.current;
    const q1 = q1Ref.current;
    const qLift = qLiftRef.current;
    const liftEuler = liftEulerRef.current;

    for (let bIdx = 0; bIdx < data.bodies.length; bIdx++) {
      const grp = bodyRefs.current[bIdx];
      if (!grp) continue;
      const k = data.bodies[bIdx].k;
      const o0 = i0 * 7;
      const o1 = i1 * 7;

      const x = k[o0] + (k[o1] - k[o0]) * alpha;
      const y = k[o0 + 1] + (k[o1 + 1] - k[o0 + 1]) * alpha;
      const z = k[o0 + 2] + (k[o1 + 2] - k[o0 + 2]) * alpha;

      // Reversible zero-G lift-off kept compact around the corridor centerline
      // so the weights remain visibly framed throughout the 180° Gravity Flip.
      const liftHeight = flipP * (1.05 + (bIdx % 3) * 0.32);
      const driftX = flipP * ((bIdx % 2 === 0 ? -1 : 1) * 0.09);

      grp.position.set(x + driftX, y + liftHeight, z);

      q0.set(k[o0 + 3], k[o0 + 4], k[o0 + 5], k[o0 + 6]);
      q1.set(k[o1 + 3], k[o1 + 4], k[o1 + 5], k[o1 + 6]);
      grp.quaternion.copy(q0).slerp(q1, alpha);

      if (flipP > 0.001) {
        const sign = bIdx % 2 === 0 ? 1 : -1;
        liftEuler.set(
          flipP * 0.48 * sign,
          flipP * 0.36 * sign,
          flipP * 0.62 * sign
        );
        qLift.setFromEuler(liftEuler);
        grp.quaternion.multiply(qLift);
      }
    }
  });

  const castShadow = !isMobile;

  return (
    <group>
      {data.bodies.map((body: BakedBody, idx: number) => (
        <group
          key={body.id}
          ref={(el) => {
            bodyRefs.current[idx] = el;
          }}
        >
          {body.kind === "plate" ? (
            weightPlateUrl ? (
              <Suspense
                fallback={
                  <PlatePlaceholder
                    radius={body.radius ?? 0.65}
                    thickness={body.thickness ?? 0.14}
                    accentTrim={body.accentTrim}
                    castShadow={castShadow}
                    accent={accent}
                    steelMap={steelMap}
                  />
                }
              >
                <GlbBodyMesh url={weightPlateUrl} />
              </Suspense>
            ) : (
              <PlatePlaceholder
                radius={body.radius ?? 0.65}
                thickness={body.thickness ?? 0.14}
                accentTrim={body.accentTrim}
                castShadow={castShadow}
                accent={accent}
                steelMap={steelMap}
              />
            )
          ) : dumbbellUrl ? (
            <Suspense
              fallback={
                <DumbbellPlaceholder
                  scale={body.scale ?? 1}
                  accentTrim={body.accentTrim}
                  castShadow={castShadow}
                  accent={accent}
                  steelMap={steelMap}
                />
              }
            >
              <GlbBodyMesh url={dumbbellUrl} />
            </Suspense>
          ) : (
            <DumbbellPlaceholder
              scale={body.scale ?? 1}
              accentTrim={body.accentTrim}
              castShadow={castShadow}
              accent={accent}
              steelMap={steelMap}
            />
          )}
        </group>
      ))}

      {data.impacts.map((impact) => (
        <ImpactDustBurst
          key={impact.bodyId}
          impact={impact}
          progressRef={progressRef}
          accent={accent}
          sprite={sprite}
          isMobile={isMobile}
        />
      ))}
    </group>
  );
}
