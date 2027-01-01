"use client";

import { memo, useEffect, useMemo, useRef } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { createBrushedSteelTextures, createConcreteTextures } from "@/lib/pbrTextures";

type CameraStation = {
  pos: [number, number, number];
  look: [number, number, number];
};

// Camera rests still inside each band and glides with one short smoothstep between sections.
const STATIONS: CameraStation[] = [
  // 0: Hero (open shutter framing warm lit concrete gym interior on the right side)
  { pos: [-1.1, 2.05, 6.8], look: [0.85, 1.85, -2.5] },
  // 1: Equipment (subtle step inside)
  { pos: [-0.8, 1.95, 2.8], look: [0.6, 1.55, -5.0] },
  // 2: Plans & Coaches (calm view past resting barbell accent)
  { pos: [1.5, 1.75, -1.6], look: [1.8, 1.15, -7.8] },
  // 3: Gallery & Reviews (calm view facing subtle wall photo frames)
  { pos: [-0.6, 2.15, -5.8], look: [1.6, 2.0, -13.0] },
];

function smoothstep01(t: number): number {
  const c = Math.max(0, Math.min(1, t));
  return c * c * (3 - 2 * c);
}

/** Computes a resting-or-transitioning camera pose from page scroll progress [0..1]. */
function sampleCameraPose(p: number) {
  // Short transition bands between calm resting plateaus:
  const bands: Array<[number, number]> = [
    [0.14, 0.24],
    [0.38, 0.48],
    [0.64, 0.74],
  ];

  let idx = 0;
  let blend = 0;

  if (p < bands[0][0]) {
    idx = 0;
  } else if (p <= bands[0][1]) {
    idx = 0;
    blend = smoothstep01((p - bands[0][0]) / (bands[0][1] - bands[0][0]));
  } else if (p < bands[1][0]) {
    idx = 1;
  } else if (p <= bands[1][1]) {
    idx = 1;
    blend = smoothstep01((p - bands[1][0]) / (bands[1][1] - bands[1][0]));
  } else if (p < bands[2][0]) {
    idx = 2;
  } else if (p <= bands[2][1]) {
    idx = 2;
    blend = smoothstep01((p - bands[2][0]) / (bands[2][1] - bands[2][0]));
  } else {
    idx = 3;
  }

  const a = STATIONS[idx];
  const b = STATIONS[Math.min(STATIONS.length - 1, idx + 1)];

  return {
    px: THREE.MathUtils.lerp(a.pos[0], b.pos[0], blend),
    py: THREE.MathUtils.lerp(a.pos[1], b.pos[1], blend),
    pz: THREE.MathUtils.lerp(a.pos[2], b.pos[2], blend),
    lx: THREE.MathUtils.lerp(a.look[0], b.look[0], blend),
    ly: THREE.MathUtils.lerp(a.look[1], b.look[1], blend),
    lz: THREE.MathUtils.lerp(a.look[2], b.look[2], blend),
  };
}

function BackdropScene({
  progressRef,
}: {
  progressRef: React.MutableRefObject<number>;
}) {
  const { camera } = useThree();
  const shutterRef = useRef<THREE.Group | null>(null);
  const currentPos = useRef(new THREE.Vector3(...STATIONS[0].pos));
  const currentLook = useRef(new THREE.Vector3(...STATIONS[0].look));
  const targetPos = useRef(new THREE.Vector3());
  const targetLook = useRef(new THREE.Vector3());

  const accent = gymConfig.colors.accent;
  const concrete = useMemo(() => createConcreteTextures(6, 4), []);
  const steel = useMemo(() => createBrushedSteelTextures(), []);

  useEffect(() => {
    return () => {
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      steel.map.dispose();
      steel.roughnessMap.dispose();
    };
  }, [concrete, steel]);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    const p = Math.max(0, Math.min(1, progressRef.current));

    // Short shutter opening: starts mostly open (55%) so hero is brightly visible immediately,
    // then finishes rolling up smoothly by p = 0.14.
    if (shutterRef.current) {
      const openT = smoothstep01(p / 0.14);
      const lift = THREE.MathUtils.lerp(2.3, 4.15, openT);
      shutterRef.current.position.y = THREE.MathUtils.damp(
        shutterRef.current.position.y,
        lift,
        7,
        dt
      );
    }

    const pose = sampleCameraPose(p);
    targetPos.current.set(pose.px, pose.py, pose.pz);
    targetLook.current.set(pose.lx, pose.ly, pose.lz);

    currentPos.current.lerp(targetPos.current, 1 - Math.exp(-dt * 6.5));
    currentLook.current.lerp(targetLook.current, 1 - Math.exp(-dt * 6.5));

    camera.position.copy(currentPos.current);
    camera.lookAt(currentLook.current);
  });

  const slats = useMemo(() => Array.from({ length: 10 }, (_, i) => i), []);
  const plates = useMemo(
    () => [
      { x: 1.55, r: 0.56, t: 0.12 },
      { x: 1.72, r: 0.44, t: 0.1 },
      { x: -1.55, r: 0.56, t: 0.12 },
      { x: -1.72, r: 0.44, t: 0.1 },
    ],
    []
  );

  return (
    <>
      <color attach="background" args={["#1f1b18"]} />
      <fogExp2 attach="fog" args={["#1f1b18", 0.036]} />

      {/* Bright, warm gym lighting — no dark or empty screens */}
      <ambientLight intensity={1.0} color="#f6ece0" />
      <hemisphereLight args={["#fff5e6", "#463d34", 1.05]} />
      <directionalLight position={[4, 8, 7]} intensity={1.5} color="#fff2e2" />
      <pointLight
        position={[1.8, 3.6, 2.8]}
        intensity={30}
        distance={22}
        decay={1.4}
        color="#ffe8cf"
      />
      <pointLight
        position={[2.8, 3.8, 1.0]}
        intensity={32}
        distance={22}
        decay={1.5}
        color={accent}
      />
      <pointLight
        position={[-3.5, 4.2, -7.5]}
        intensity={22}
        distance={24}
        decay={1.5}
        color="#ffe8cf"
      />
      <pointLight
        position={[3.6, 3.2, -11.5]}
        intensity={24}
        distance={18}
        decay={1.6}
        color={accent}
      />

      {/* Warm concrete gym floor */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, -6]}>
        <planeGeometry args={[24, 34]} />
        <meshStandardMaterial
          map={concrete.map}
          bumpMap={concrete.bumpMap}
          bumpScale={0.03}
          roughness={0.82}
          metalness={0.08}
        />
      </mesh>

      {/* Back wall & side concrete walls */}
      <mesh position={[0, 3.0, -17.5]}>
        <planeGeometry args={[24, 7]} />
        <meshStandardMaterial
          map={concrete.map}
          color="#554d45"
          roughness={0.88}
          metalness={0.06}
        />
      </mesh>
      <mesh position={[7.2, 3.0, -6]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[34, 7]} />
        <meshStandardMaterial
          map={concrete.map}
          color="#4d463f"
          roughness={0.9}
          metalness={0.06}
        />
      </mesh>
      <mesh position={[-7.2, 3.0, -6]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[34, 7]} />
        <meshStandardMaterial
          map={concrete.map}
          color="#474039"
          roughness={0.9}
          metalness={0.06}
        />
      </mesh>

      {/* Overhead warm strip lights */}
      {[-1, -6, -11.5].map((z) => (
        <group key={z} position={[0, 5.2, z]}>
          <mesh>
            <boxGeometry args={[5.8, 0.08, 0.24]} />
            <meshBasicMaterial color="#fff3e3" />
          </mesh>
          <mesh position={[0, -0.05, 0]}>
            <boxGeometry args={[5.8, 0.03, 0.06]} />
            <meshBasicMaterial color={accent} />
          </mesh>
        </group>
      ))}

      {/* Short heavy steel shutter doorway framing the hero */}
      <group position={[0, 0, 1.4]}>
        {/* Side frame columns */}
        <mesh position={[-3.35, 2.5, 0]}>
          <boxGeometry args={[0.42, 5.0, 0.45]} />
          <meshStandardMaterial
            map={steel.map}
            roughnessMap={steel.roughnessMap}
            roughness={0.5}
            metalness={0.72}
          />
        </mesh>
        <mesh position={[3.35, 2.5, 0]}>
          <boxGeometry args={[0.42, 5.0, 0.45]} />
          <meshStandardMaterial
            map={steel.map}
            roughnessMap={steel.roughnessMap}
            roughness={0.5}
            metalness={0.72}
          />
        </mesh>
        {/* Header lintel + subtle burnt-orange trim */}
        <mesh position={[0, 4.95, 0]}>
          <boxGeometry args={[7.1, 0.36, 0.52]} />
          <meshStandardMaterial color="#3c352f" roughness={0.62} metalness={0.6} />
        </mesh>
        <mesh position={[0, 4.74, 0.27]}>
          <boxGeometry args={[6.4, 0.05, 0.04]} />
          <meshBasicMaterial color={accent} />
        </mesh>

        {/* Moving shutter slats (starts partially open at y=2.3, rolls up cleanly) */}
        <group ref={shutterRef} position={[0, 2.3, 0.02]}>
          {slats.map((i) => (
            <mesh key={i} position={[0, i * 0.28 + 0.14, 0]}>
              <boxGeometry args={[6.3, 0.24, 0.08]} />
              <meshStandardMaterial
                map={steel.map}
                roughnessMap={steel.roughnessMap}
                color={i % 2 === 0 ? "#5a524a" : "#4a433d"}
                roughness={0.48}
                metalness={0.78}
              />
            </mesh>
          ))}
          <mesh position={[0, 0.05, 0.06]}>
            <boxGeometry args={[6.3, 0.09, 0.08]} />
            <meshStandardMaterial color={accent} roughness={0.4} metalness={0.3} />
          </mesh>
        </group>
      </group>

      {/* Subtle resting barbell accent on a low stand (right side, Plans/Coaches backdrop) */}
      <group position={[2.25, 0, -7.8]} rotation={[0, -0.35, 0]}>
        {/* Two minimal steel stand uprights */}
        <mesh position={[-0.95, 0.52, 0]}>
          <boxGeometry args={[0.1, 1.04, 0.42]} />
          <meshStandardMaterial color="#3a332d" roughness={0.55} metalness={0.7} />
        </mesh>
        <mesh position={[0.95, 0.52, 0]}>
          <boxGeometry args={[0.1, 1.04, 0.42]} />
          <meshStandardMaterial color="#3a332d" roughness={0.55} metalness={0.7} />
        </mesh>
        {/* Brushed steel bar */}
        <mesh position={[0, 1.06, 0]} rotation={[0, 0, Math.PI / 2]}>
          <cylinderGeometry args={[0.04, 0.04, 4.1, 16]} />
          <meshStandardMaterial color="#c4bbb0" roughness={0.28} metalness={0.85} />
        </mesh>
        {/* Weight plates with burnt-orange accent ring */}
        {plates.map((pl, i) => (
          <group key={i} position={[pl.x, 1.06, 0]} rotation={[0, 0, Math.PI / 2]}>
            <mesh>
              <cylinderGeometry args={[pl.r, pl.r, pl.t, 28]} />
              <meshStandardMaterial color="#2a2521" roughness={0.62} metalness={0.4} />
            </mesh>
            <mesh>
              <cylinderGeometry args={[pl.r * 0.94, pl.r * 0.94, pl.t + 0.01, 28]} />
              <meshStandardMaterial
                color={i % 2 === 0 ? accent : "#6b6157"}
                roughness={0.48}
                metalness={0.35}
              />
            </mesh>
          </group>
        ))}
      </group>

      {/* Subtle resting steel photo-frame accents on the back-right concrete wall (Gallery/Reviews backdrop) */}
      <group position={[2.6, 2.25, -14.2]} rotation={[0, -0.22, 0]}>
        {[
          { x: -2.2, y: 0.15, w: 1.55, h: 1.15, rotZ: -0.025 },
          { x: 0, y: 0.35, w: 1.85, h: 1.32, rotZ: 0.015 },
          { x: 2.35, y: 0.05, w: 1.5, h: 1.12, rotZ: -0.018 },
        ].map((f, i) => (
          <group key={i} position={[f.x, f.y, 0]} rotation={[0, 0, f.rotZ]}>
            <mesh>
              <boxGeometry args={[f.w + 0.16, f.h + 0.16, 0.09]} />
              <meshStandardMaterial color="#463f38" roughness={0.48} metalness={0.75} />
            </mesh>
            <mesh position={[0, 0, 0.05]}>
              <planeGeometry args={[f.w, f.h]} />
              <meshStandardMaterial color="#2d2823" roughness={0.85} metalness={0.1} />
            </mesh>
            <mesh position={[0, f.h * 0.5 + 0.08, 0.05]}>
              <boxGeometry args={[f.w + 0.16, 0.035, 0.04]} />
              <meshBasicMaterial color={accent} />
            </mesh>
          </group>
        ))}
      </group>
    </>
  );
}

type GymBackdropCanvasProps = {
  progressRef: React.MutableRefObject<number>;
  isVisible: boolean;
  onReady: () => void;
  onContextLost: () => void;
};

export const GymBackdropCanvas = memo(function GymBackdropCanvas({
  progressRef,
  isVisible,
  onReady,
  onContextLost,
}: GymBackdropCanvasProps) {
  const readyRef = useRef(false);

  return (
    <Canvas
      dpr={[1, 1.25]}
      shadows={false}
      frameloop={isVisible ? "always" : "never"}
      camera={{ fov: 44, near: 0.1, far: 48, position: STATIONS[0].pos }}
      gl={{
        antialias: true,
        alpha: false,
        powerPreference: "default",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.12,
      }}
      onCreated={({ gl }) => {
        gl.domElement.addEventListener(
          "webglcontextlost",
          (e) => {
            e.preventDefault();
            onContextLost();
          },
          false
        );
        if (!readyRef.current) {
          readyRef.current = true;
          onReady();
        }
      }}
      className="h-full w-full"
    >
      <BackdropScene progressRef={progressRef} />
    </Canvas>
  );
});
