"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import {
  createConcreteTextures,
  createDustSpriteTexture,
  createRubberMatTextures,
} from "@/lib/pbrTextures";

type BasementEnvironmentProps = {
  isMobile: boolean;
};

function makeSeeded(seed: number) {
  let s = seed;
  return () => {
    s = (s * 16807) % 2147483647;
    return (s - 1) / 2147483646;
  };
}

function createBeamMaterial(colorHex: string, opacity: number) {
  return new THREE.ShaderMaterial({
    transparent: true,
    depthWrite: false,
    blending: THREE.AdditiveBlending,
    side: THREE.DoubleSide,
    uniforms: {
      uColor: { value: new THREE.Color(colorHex) },
      uOpacity: { value: opacity },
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
        float verticalFade = smoothstep(0.0, 0.25, vUv.y) * smoothstep(1.0, 0.22, vUv.y);
        float edgeFade = pow(abs(dot(vNormal, vViewDir)), 1.5);
        float alpha = verticalFade * edgeFade * uOpacity;
        gl_FragColor = vec4(uColor, alpha);
      }
    `,
  });
}

/**
 * Scenes 1 & 2 basement bay (z = 0 to -15.2).
 * Rear bulkhead at z = -15.2 is open so the Gravity Flip seamlessly leads into
 * the upright Scene 3 bay ahead at z = -23.0 with zero wall pop.
 */
export function BasementEnvironment({ isMobile }: BasementEnvironmentProps) {
  const accent = gymConfig.colors.accent;
  const dustRef = useRef<THREE.Points | null>(null);

  const concreteFloor = useMemo(() => createConcreteTextures(6, 8), []);
  const concreteWall = useMemo(() => createConcreteTextures(5, 2), []);
  const rubberMat = useMemo(() => createRubberMatTextures(4, 3), []);
  const dustSprite = useMemo(() => createDustSpriteTexture(), []);

  const beamLime = useMemo(
    () => createBeamMaterial(accent, isMobile ? 0.08 : 0.12),
    [accent, isMobile]
  );
  const beamCool = useMemo(
    () => createBeamMaterial("#d8e2d8", isMobile ? 0.045 : 0.065),
    [isMobile]
  );

  const dustGeometry = useMemo(() => {
    const count = isMobile ? 200 : 560;
    const positions = new Float32Array(count * 3);
    const rng = makeSeeded(2026);
    for (let i = 0; i < count; i++) {
      positions[i * 3] = (rng() - 0.5) * 11;
      positions[i * 3 + 1] = 0.2 + rng() * 4.8;
      positions[i * 3 + 2] = 6.5 - rng() * 22;
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return geo;
  }, [isMobile]);

  useEffect(() => {
    return () => {
      concreteFloor.map.dispose();
      concreteFloor.bumpMap.dispose();
      concreteWall.map.dispose();
      concreteWall.bumpMap.dispose();
      rubberMat.map.dispose();
      rubberMat.bumpMap.dispose();
      dustSprite.dispose();
      beamLime.dispose();
      beamCool.dispose();
      dustGeometry.dispose();
    };
  }, [
    concreteFloor,
    concreteWall,
    rubberMat,
    dustSprite,
    beamLime,
    beamCool,
    dustGeometry,
  ]);

  useFrame((_, delta) => {
    if (!dustRef.current) return;
    const dt = Math.min(delta, 0.05);
    dustRef.current.position.y = Math.sin(performance.now() * 0.00025) * 0.12;
    dustRef.current.rotation.y += dt * 0.008;
  });

  const pillarZ = [-2.2, -5.8, -9.4, -13.0];

  return (
    <group>
      <directionalLight position={[3.5, 6.5, 8.5]} intensity={1.35} color="#d7dfd5" />

      <spotLight
        position={[0, 5.6, -8.2]}
        angle={0.58}
        penumbra={0.8}
        intensity={isMobile ? 28 : 42}
        distance={18}
        decay={2}
        color={accent}
      />

      <pointLight
        position={[0, 2.2, -13.2]}
        intensity={isMobile ? 10 : 18}
        distance={12}
        decay={2}
        color={accent}
      />

      <pointLight
        position={[0, 3.8, -3.5]}
        intensity={isMobile ? 5 : 9}
        distance={11}
        decay={2}
        color="#dce2da"
      />

      {/* Main concrete floor (y = 0) */}
      <mesh
        rotation={[-Math.PI / 2, 0, 0]}
        position={[0, 0, -3.5]}
        receiveShadow={!isMobile}
      >
        <planeGeometry args={[20, 24]} />
        <meshStandardMaterial
          map={concreteFloor.map}
          bumpMap={concreteFloor.bumpMap}
          bumpScale={0.04}
          roughness={0.88}
          metalness={0.08}
        />
      </mesh>

      {/* Left & right concrete walls */}
      <mesh position={[-5.4, 2.55, -7.6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[16.2, 5.2]} />
        <meshStandardMaterial
          map={concreteWall.map}
          bumpMap={concreteWall.bumpMap}
          bumpScale={0.05}
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>
      <mesh position={[5.4, 2.55, -7.6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[16.2, 5.2]} />
        <meshStandardMaterial
          map={concreteWall.map}
          bumpMap={concreteWall.bumpMap}
          bumpScale={0.05}
          roughness={0.92}
          metalness={0.05}
        />
      </mesh>

      {/* Open transition bulkhead framing the Gravity Flip tunnel at z = -15.2 */}
      <group position={[0, 0, -15.2]}>
        <mesh position={[-4.3, 2.55, 0]}>
          <boxGeometry args={[2.3, 5.2, 0.5]} />
          <meshStandardMaterial color="#141714" roughness={0.92} metalness={0.12} />
        </mesh>
        <mesh position={[4.3, 2.55, 0]}>
          <boxGeometry args={[2.3, 5.2, 0.5]} />
          <meshStandardMaterial color="#141714" roughness={0.92} metalness={0.12} />
        </mesh>
        <mesh position={[0, 4.92, 0]}>
          <boxGeometry args={[6.5, 0.4, 0.5]} />
          <meshStandardMaterial color="#141714" roughness={0.9} metalness={0.15} />
        </mesh>
        {/* Subtle lime archway guide */}
        <mesh position={[0, 4.7, 0.26]}>
          <boxGeometry args={[5.8, 0.04, 0.04]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={1.6}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Ceiling slab (becomes the new floor at y = 0 after 180° flip!) */}
      <mesh position={[0, 5.1, -7.6]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12, 16.2]} />
        <meshStandardMaterial
          map={concreteFloor.map}
          color="#161916"
          roughness={0.9}
          metalness={0.1}
        />
      </mesh>

      {/* Ceiling lime guide rails that visually become floor lanes when flipped */}
      <mesh position={[-2.1, 5.06, -9.2]}>
        <boxGeometry args={[0.06, 0.03, 9.2]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.1}
          roughness={0.25}
        />
      </mesh>
      <mesh position={[2.1, 5.06, -9.2]}>
        <boxGeometry args={[0.06, 0.03, 9.2]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={1.1}
          roughness={0.25}
        />
      </mesh>

      {pillarZ.map((z) => (
        <group key={z} position={[0, 0, z]}>
          <mesh position={[-4.9, 2.55, 0]}>
            <boxGeometry args={[0.7, 5.1, 0.7]} />
            <meshStandardMaterial color="#181b18" roughness={0.9} metalness={0.12} />
          </mesh>
          <mesh position={[4.9, 2.55, 0]}>
            <boxGeometry args={[0.7, 5.1, 0.7]} />
            <meshStandardMaterial color="#181b18" roughness={0.9} metalness={0.12} />
          </mesh>
          <mesh position={[0, 4.78, 0]}>
            <boxGeometry args={[10.4, 0.36, 0.55]} />
            <meshStandardMaterial color="#151815" roughness={0.88} metalness={0.22} />
          </mesh>
          {z === -5.8 || z === -9.4 ? (
            <mesh position={[0, 4.58, 0]}>
              <boxGeometry args={[4.4, 0.04, 0.06]} />
              <meshStandardMaterial
                color={accent}
                emissive={accent}
                emissiveIntensity={2.2}
                roughness={0.2}
              />
            </mesh>
          ) : null}
        </group>
      ))}

      {/* Rubber deadlift platform (top surface y = 0.08 matches baked physics) */}
      <group position={[0, 0.04, -9.2]}>
        <mesh receiveShadow={!isMobile}>
          <boxGeometry args={[8.4, 0.08, 5.6]} />
          <meshStandardMaterial
            map={rubberMat.map}
            bumpMap={rubberMat.bumpMap}
            bumpScale={0.03}
            roughness={0.82}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, 0.042, 2.79]}>
          <boxGeometry args={[8.4, 0.015, 0.05]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={1.6}
            roughness={0.25}
          />
        </mesh>
        <mesh position={[0, 0.042, -2.79]}>
          <boxGeometry args={[8.4, 0.015, 0.05]} />
          <meshStandardMaterial
            color={accent}
            emissive={accent}
            emissiveIntensity={1.2}
            roughness={0.25}
          />
        </mesh>
      </group>

      {/* Low lime glow strip right behind shutter doorway */}
      <mesh position={[0, 0.03, -0.55]}>
        <boxGeometry args={[5.0, 0.03, 0.08]} />
        <meshStandardMaterial
          color={accent}
          emissive={accent}
          emissiveIntensity={2.8}
          roughness={0.2}
        />
      </mesh>

      <mesh position={[0, 2.7, -9.2]} material={beamLime}>
        <cylinderGeometry args={[0.9, 3.8, 5.4, isMobile ? 16 : 24, 1, true]} />
      </mesh>
      {!isMobile ? (
        <mesh position={[0, 2.6, -5.8]} material={beamCool}>
          <cylinderGeometry args={[0.7, 2.9, 5.2, 20, 1, true]} />
        </mesh>
      ) : null}

      <points ref={dustRef} geometry={dustGeometry}>
        <pointsMaterial
          map={dustSprite}
          size={isMobile ? 0.095 : 0.075}
          transparent
          opacity={isMobile ? 0.34 : 0.42}
          depthWrite={false}
          blending={THREE.AdditiveBlending}
          color="#e8efe5"
          sizeAttenuation
        />
      </points>
    </group>
  );
}
