"use client";

import { memo, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { JOURNEY_SCROLL_CONFIG, JOURNEY_TIMELINE } from "@/config/journey";
import {
  rangeProgress,
  type BakedWeightsData,
  type ModelManifest,
} from "@/lib/bakedPhysics";
import { BasementEnvironment } from "./BasementEnvironment";
import { BakedWeights } from "./BakedWeights";
import {
  CHALK_WALL_Z,
  ChalkWallFinaleScene,
} from "./ChalkWallFinaleScene";
import {
  GALLERY_EXIT_WALL_Z,
  GALLERY_FRAME_Z,
  getGalleryFrameX,
  IronGalleryScene,
} from "./IronGalleryScene";
import { LoadTheBarScene } from "./LoadTheBarScene";
import {
  CORRIDOR_END_Z,
  getRollingPlateState,
  SpotlightCorridorScene,
} from "./SpotlightCorridorScene";
import { SteelShutter } from "./SteelShutter";

const PIVOT_Y = 2.55; // Corridor centerline: ceiling y=5.1 flips cleanly to floor y=0.0

type SceneRigProps = {
  progressRef: React.MutableRefObject<number>;
  bakedData: BakedWeightsData | null;
  manifest: ModelManifest;
  isMobile: boolean;
  onSelectGalleryFrame: (index: number) => void;
};

/**
 * Coordinates the single shared camera (always strictly upright: up = (0, 1, 0))
 * and rotates the Scene 1+2 pivot group 180° during the short Gravity Flip so
 * Scene 3 sits in completely normal upright coordinates with zero jump.
 */
function SceneRig({
  progressRef,
  bakedData,
  manifest,
  isMobile,
  onSelectGalleryFrame,
}: SceneRigProps) {
  const { camera } = useThree();
  const flipGroupRef = useRef<THREE.Group | null>(null);
  const shutterVisibleRef = useRef<THREE.Group | null>(null);
  const scene3GroupRef = useRef<THREE.Group | null>(null);
  const scene4GroupRef = useRef<THREE.Group | null>(null);

  // Per-scene camera waypoints driven from JOURNEY_TIMELINE (zero hardcoded global %)
  const posScratchRef = useRef(new THREE.Vector3());
  const lookScratchRef = useRef(new THREE.Vector3());
  // Single frame-rate independent elastic spring shared by camera & all 3D objects.
  // HTML text, buttons, and forms read raw progressRef directly (zero bounce!).
  const springPosRef = useRef(0);
  const springVelRef = useRef(0);
  const springProgressRef = useRef(0);
  const prevProgressRef = useRef(0);
  const shakeEnergyRef = useRef(0);
  const prefersReducedMotionRef = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    prefersReducedMotionRef.current = mq.matches;
    const onChange = (e: MediaQueryListEvent) => {
      prefersReducedMotionRef.current = e.matches;
    };
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);

  const s1Curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.0, isMobile ? 2.05 : 1.85, isMobile ? 7.6 : 6.7),
        new THREE.Vector3(-0.22, isMobile ? 1.98 : 1.82, 3.6),
        new THREE.Vector3(0.18, isMobile ? 1.90 : 1.78, -0.4),
        new THREE.Vector3(0.08, isMobile ? 1.92 : 1.78, -1.6),
      ]),
    [isMobile]
  );

  const s2Curve = useMemo(
    () =>
      new THREE.CatmullRomCurve3([
        new THREE.Vector3(0.08, isMobile ? 1.92 : 1.78, -1.6),
        new THREE.Vector3(-0.18, isMobile ? 2.06 : 1.88, isMobile ? -3.1 : -3.4),
        new THREE.Vector3(0.10, isMobile ? 2.10 : 1.86, isMobile ? -3.9 : -4.4),
        new THREE.Vector3(0.0, isMobile ? 2.08 : 1.82, isMobile ? -4.25 : -4.95),
      ]),
    [isMobile]
  );

  const s3StartZ = isMobile ? -13.0 : -16.8;
  const s3EndZ = isMobile ? -13.8 : -17.5;
  const s3StartLookY = isMobile ? 1.15 : 1.56;

  // Single continuous arc-length parameterized spline for Scene 5 (Iron Gallery):
  // exact handoff from Scene 4 end -> weave smoothly past all 5 frames -> exact Scene 6 start.
  // No per-frame start/stop easing; Lenis smooths scroll progress once, centrally.
  const { s5PosCurve, s5LookCurve } = useMemo(() => {
    const s4EndPlate = getRollingPlateState(1.0);
    const s4EndBehind = isMobile ? 5.6 : 4.55;
    const s4EndX = s4EndPlate.x * 0.3;
    const s4EndY = isMobile ? 1.18 : 0.92;
    const s4EndZ = s4EndPlate.z + s4EndBehind;
    const s4EndLookY = isMobile ? 0.55 : 0.96;
    const s4EndLookZ = s4EndPlate.z - 5.2;

    // Stay < 6.0m frame spacing so the previous frame is always behind the lens,
    // and shift camera slightly higher so each frame centers between heading & caption.
    const distBack = isMobile ? 5.5 : 5.2;
    const camY = isMobile ? 2.48 : 2.52;
    const lookY = isMobile ? 2.44 : 2.48;
    const weaveFactor = isMobile ? 0.4 : 0.5;

    const posPoints = [
      new THREE.Vector3(s4EndX, s4EndY, s4EndZ),
      ...GALLERY_FRAME_Z.map(
        (fz, i) =>
          new THREE.Vector3(
            getGalleryFrameX(i, isMobile) * weaveFactor,
            camY,
            fz + distBack
          )
      ),
      new THREE.Vector3(0.0, camY, GALLERY_EXIT_WALL_Z + 4.0),
    ];

    const lookPoints = [
      new THREE.Vector3(0.0, s4EndLookY, s4EndLookZ),
      ...GALLERY_FRAME_Z.map(
        (fz, i) =>
          new THREE.Vector3(
            getGalleryFrameX(i, isMobile) * (isMobile ? 0.85 : 0.72),
            lookY,
            fz
          )
      ),
      new THREE.Vector3(0.0, lookY, GALLERY_EXIT_WALL_Z),
    ];

    return {
      s5PosCurve: new THREE.CatmullRomCurve3(posPoints, false, "centripetal"),
      s5LookCurve: new THREE.CatmullRomCurve3(lookPoints, false, "centripetal"),
    };
  }, [isMobile]);

  // Smooth C1 Hermite/sine ease (gentler peak speed than easeInOutCubic)
  const smoothSine = (t: number) => 0.5 - 0.5 * Math.cos(Math.PI * THREE.MathUtils.clamp(t, 0, 1));

  useFrame((_, delta) => {
    const { spring } = JOURNEY_SCROLL_CONFIG;
    const dt = Math.min(delta, spring.maxFrameDt);
    const targetP = Math.max(0, Math.min(1, progressRef.current));

    // Step ONE single sub-stepped elastic spring for camera + moving 3D objects
    // (bypassed completely when prefers-reduced-motion is enabled).
    if (prefersReducedMotionRef.current) {
      springPosRef.current = targetP;
      springVelRef.current = 0;
    } else {
      const steps = Math.max(1, Math.ceil(dt / spring.maxSubstep));
      const h = dt / steps;
      let sp = springPosRef.current;
      let sv = springVelRef.current;
      for (let s = 0; s < steps; s++) {
        const accel = (targetP - sp) * spring.stiffness - sv * spring.damping;
        sv += accel * h;
        sp += sv * h;
      }
      // Cap overshoot gently so the settle feels soft and elastic without runaway lag
      const lo = targetP - spring.maxOffset;
      const hi = targetP + spring.maxOffset;
      if (sp < lo) {
        sp = lo;
        if (sv < 0) sv *= 0.25;
      } else if (sp > hi) {
        sp = hi;
        if (sv > 0) sv *= 0.25;
      }
      springPosRef.current = sp;
      springVelRef.current = sv;
    }

    const p = Math.max(0, Math.min(1, springPosRef.current));
    springProgressRef.current = p;

    const prevP = prevProgressRef.current;
    const scrollDelta = p - prevP;
    prevProgressRef.current = p;

    const {
      shutter,
      drop,
      gravityFlip,
      loadBar,
      spotlightCorridor,
      ironGallery,
      chalkWallFinale,
    } = JOURNEY_TIMELINE.scenes;
    const pos = posScratchRef.current;
    const look = lookScratchRef.current;

    // Trigger subtle forward-only camera micro-shake on Scene 2 impacts
    if (bakedData && scrollDelta > 0.0002) {
      const prevLocal = rangeProgress(prevP, drop.start, drop.end);
      const currLocal = rangeProgress(p, drop.start, drop.end);
      if (currLocal > 0 && currLocal <= 1) {
        for (const impact of bakedData.impacts) {
          if (prevLocal < impact.t && currLocal >= impact.t) {
            shakeEnergyRef.current = Math.min(
              1,
              shakeEnergyRef.current + 0.55 * impact.strength
            );
          }
        }
      }
    } else if (scrollDelta < -0.0002) {
      shakeEnergyRef.current *= 0.65;
    }
    shakeEnergyRef.current = Math.max(0, shakeEnergyRef.current - dt * 4.5);

    // Compute smooth world flip rotation (0 -> PI). Camera stays strictly upright!
    // Complete most of the flip (0 -> 180°) while weights are RIGHT IN FRONT of the camera,
    // before gliding forward into Scene 3.
    const flipRaw = rangeProgress(p, gravityFlip.start, gravityFlip.end);
    const flipRollProgress = smoothSine(rangeProgress(flipRaw, 0.0, 0.72));
    if (flipGroupRef.current) {
      flipGroupRef.current.rotation.z = flipRollProgress * Math.PI;
      // Hide Scene 1+2 cleanly the moment Scene 3 starts so zero extra lights/meshes run in Scene 3
      flipGroupRef.current.visible = p < loadBar.start;
    }
    if (shutterVisibleRef.current) {
      shutterVisibleRef.current.visible = p < gravityFlip.start;
    }

    const s1EndLookY = 1.65;
    const s1EndLookZ = -7.2;
    const s2EndPosY = isMobile ? 2.08 : 1.82;
    const s2EndPosZ = isMobile ? -4.25 : -4.95;
    const s2EndLookY = 1.05;
    const s2EndLookZ = -9.2;
    const s3StartPosY = isMobile ? 2.18 : 1.98;

    if (p <= shutter.end) {
      const u = rangeProgress(p, shutter.start, shutter.end);
      s1Curve.getPointAt(u, pos);
      const eu = smoothSine(u);
      look.set(
        0.0,
        THREE.MathUtils.lerp(1.92, s1EndLookY, eu),
        THREE.MathUtils.lerp(0.0, s1EndLookZ, eu)
      );
    } else if (p <= drop.end) {
      const u = rangeProgress(p, drop.start, drop.end);
      s2Curve.getPointAt(u, pos);
      const eu = smoothSine(u);
      // Exact match at u=0 with shutter.end (zero lookAt/rotation snap!)
      look.set(
        0.0,
        THREE.MathUtils.lerp(s1EndLookY, s2EndLookY, eu),
        THREE.MathUtils.lerp(s1EndLookZ, s2EndLookZ, eu)
      );
    } else if (p <= gravityFlip.end) {
      // Two-beat seamless transition:
      // 1) Beat 1 (0 -> 0.55): pull subtly back & center on floating weights as room flips 180°
      // 2) Beat 2 (0.45 -> 1.0): smoothly glide forward from the flipped room straight into Scene 3
      const glideU = smoothSine(rangeProgress(flipRaw, 0.42, 1.0));
      const holdDip = Math.sin(rangeProgress(flipRaw, 0.0, 0.55) * Math.PI) * 0.45;
      const midY = THREE.MathUtils.lerp(s2EndPosY, s3StartPosY, smoothSine(flipRaw));

      pos.set(
        0.0,
        midY + Math.sin(flipRaw * Math.PI) * 0.22,
        THREE.MathUtils.lerp(s2EndPosZ, s3StartZ, glideU) + holdDip * (1 - glideU)
      );

      // Look target smoothly shifts from floating weights to the Scene 3 barbell with zero cut
      const lookU = smoothSine(rangeProgress(flipRaw, 0.28, 1.0));
      const floatFocusY = THREE.MathUtils.lerp(s2EndLookY, 2.05, smoothSine(rangeProgress(flipRaw, 0.0, 0.45)));
      look.set(
        0.0,
        THREE.MathUtils.lerp(floatFocusY, s3StartLookY, lookU),
        THREE.MathUtils.lerp(s2EndLookZ, -23.0, lookU)
      );
    } else if (p <= loadBar.end) {
      // Scene 3: exact match at u=0 with gravityFlip.end on BOTH desktop and mobile!
      const u = rangeProgress(p, loadBar.start, loadBar.end);
      pos.set(
        Math.sin(u * Math.PI) * 0.38,
        THREE.MathUtils.lerp(s3StartPosY, isMobile ? 2.02 : 1.88, u),
        THREE.MathUtils.lerp(s3StartZ, s3EndZ, u)
      );
      look.set(0.0, s3StartLookY, -23.0);
    } else if (p <= spotlightCorridor.end) {
      // Scene 4: seamless low-height chase behind the rolling 12M plate
      const localP = rangeProgress(p, spotlightCorridor.start, spotlightCorridor.end);
      const plateState = getRollingPlateState(localP);
      const entryBlend = smoothSine(rangeProgress(localP, 0.0, 0.14));

      const s3EndX = 0.0;
      const s3EndY = isMobile ? 2.02 : 1.88;
      const chaseBehind = isMobile ? 5.6 : 4.55;
      const chaseY = isMobile ? 1.18 : 0.92;
      const chaseZ = plateState.z + chaseBehind;
      const chaseX = plateState.x * 0.3 + Math.sin(localP * Math.PI * 2) * 0.18;

      pos.set(
        THREE.MathUtils.lerp(s3EndX, chaseX, entryBlend),
        THREE.MathUtils.lerp(s3EndY, chaseY, entryBlend),
        THREE.MathUtils.lerp(s3EndZ, chaseZ, entryBlend)
      );

      // Keep rolling plate & lamps cleanly ABOVE bottom card on 360px phones
      const chaseLookY = isMobile ? 0.55 : 0.96;
      const chaseLookZ = plateState.z - 5.2;
      look.set(
        0.0,
        THREE.MathUtils.lerp(s3StartLookY, chaseLookY, entryBlend),
        THREE.MathUtils.lerp(-23.0, chaseLookZ, entryBlend)
      );
    } else if (p <= ironGallery.end) {
      // Scene 5: ONE continuous arc-length spline at constant speed (zero double-easing!)
      const localP = rangeProgress(p, ironGallery.start, ironGallery.end);
      s5PosCurve.getPointAt(localP, pos);
      s5LookCurve.getPointAt(localP, look);
    } else {
      // Scene 6: Chalk Wall Finale — exact continuous handoff from Scene 5 end
      const localP = rangeProgress(p, chalkWallFinale.start, chalkWallFinale.end);
      const s5EndY = isMobile ? 2.48 : 2.52;
      const s5EndZ = GALLERY_EXIT_WALL_Z + 4.0;
      const s5EndLookY = isMobile ? 2.44 : 2.48;

      // Subtle pull-back during kettlebell smash & logo hold so full neon logo frames crisply
      const pullBack = smoothSine(rangeProgress(localP, 0.45, 0.80));
      pos.set(
        0.0,
        THREE.MathUtils.lerp(s5EndY, 2.32, pullBack),
        THREE.MathUtils.lerp(s5EndZ, CHALK_WALL_Z + (isMobile ? 6.6 : 5.6), pullBack)
      );
      look.set(0.0, THREE.MathUtils.lerp(s5EndLookY, 2.32, pullBack), CHALK_WALL_Z);
    }

    if (shakeEnergyRef.current > 0.001) {
      const amp = shakeEnergyRef.current * shakeEnergyRef.current * 0.042;
      const t = performance.now() * 0.055;
      pos.x += Math.sin(t * 1.9) * amp;
      pos.y += Math.cos(t * 2.3) * amp * 0.85;
    }

    camera.up.set(0, 1, 0);
    camera.position.copy(pos);
    camera.lookAt(look);

    // Dynamic camera-view culling (both forward and reverse scroll directions)
    if (scene3GroupRef.current) {
      scene3GroupRef.current.visible = camera.position.z > -28.8;
    }
    if (scene4GroupRef.current) {
      scene4GroupRef.current.visible = camera.position.z > CORRIDOR_END_Z - 0.5;
    }
  });

  return (
    <>
      <color attach="background" args={["#141210"]} />
      <fogExp2 attach="fog" args={["#141210", isMobile ? 0.048 : 0.038]} />

      {/* Brighter warm ambient + hemisphere fill kept outside flipGroupRef so every scene reads clearly */}
      <ambientLight intensity={0.68} color="#f2e6d6" />
      <hemisphereLight args={["#f4e4ce", "#2d2620", 0.78]} />

      {/* Scenes 1 & 2 wrapped in the Gravity Flip pivot (ceiling y=5.1 flips to y=0.0!) */}
      <group position={[0, PIVOT_Y, 0]} ref={flipGroupRef}>
        <group position={[0, -PIVOT_Y, 0]}>
          <BasementEnvironment isMobile={isMobile} />
          <group ref={shutterVisibleRef}>
            <SteelShutter
              progressRef={springProgressRef}
              modelUrl={manifest.shutter}
              isMobile={isMobile}
            />
          </group>
          {bakedData ? (
            <BakedWeights
              data={bakedData}
              progressRef={springProgressRef}
              dumbbellUrl={manifest.dumbbell}
              weightPlateUrl={manifest.weightPlate}
              isMobile={isMobile}
            />
          ) : null}
        </group>
      </group>

      {/* Scene 3 sits in completely normal upright coordinates (+Y up, floor y=0) */}
      <group ref={scene3GroupRef}>
        <LoadTheBarScene
          progressRef={springProgressRef}
          barbellUrl={manifest.barbell}
          weightPlateUrl={manifest.weightPlate}
          isMobile={isMobile}
        />
      </group>

      {/* Scene 4 — Spotlight Corridor (extends behind Scene 3 in normal upright space) */}
      <group ref={scene4GroupRef}>
        <SpotlightCorridorScene progressRef={springProgressRef} isMobile={isMobile} />
      </group>

      {/* Scene 5 — Iron Gallery (5 hanging steel frames + lit exit wall) */}
      <IronGalleryScene
        progressRef={springProgressRef}
        isMobile={isMobile}
        onSelectFrame={onSelectGalleryFrame}
      />

      {/* Scene 6 — Reviews & Simple Well-Lit Logo Reveal */}
      <ChalkWallFinaleScene progressRef={springProgressRef} isMobile={isMobile} />
    </>
  );
}

type IronUndergroundCanvasProps = {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  isVisible: boolean;
  onReady: () => void;
  onContextLost: () => void;
  onSelectGalleryFrame: (index: number) => void;
};

export const IronUndergroundCanvas = memo(function IronUndergroundCanvas({
  progressRef,
  isMobile,
  isVisible,
  onReady,
  onContextLost,
  onSelectGalleryFrame,
}: IronUndergroundCanvasProps) {
  const [bakedData, setBakedData] = useState<BakedWeightsData | null>(null);
  const [manifest, setManifest] = useState<ModelManifest>({
    shutter: null,
    dumbbell: null,
    weightPlate: null,
    barbell: null,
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
      .catch(() => {});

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
      dpr={isMobile ? [1, 1] : [1, 1.35]}
      shadows={false}
      frameloop={isVisible ? "always" : "never"}
      camera={{
        fov: isMobile ? 56 : 45,
        near: 0.1,
        far: 62,
        position: [0, isMobile ? 2.05 : 1.85, isMobile ? 7.6 : 6.7],
      }}
      gl={{
        antialias: !isMobile,
        alpha: false,
        powerPreference: isMobile ? "low-power" : "high-performance",
        toneMapping: THREE.ACESFilmicToneMapping,
        toneMappingExposure: 1.08,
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
      <SceneRig
        progressRef={progressRef}
        bakedData={bakedData}
        manifest={manifest}
        isMobile={isMobile}
        onSelectGalleryFrame={onSelectGalleryFrame}
      />
    </Canvas>
  );
});
