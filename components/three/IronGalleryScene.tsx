"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, type ThreeEvent } from "@react-three/fiber";
import * as THREE from "three";
import { gymConfig } from "@/config/gym";
import { JOURNEY_TIMELINE } from "@/config/journey";
import { galleryItems } from "@/data/sample";
import { clamp01, rangeProgress } from "@/lib/bakedPhysics";
import { createBrushedSteelTextures, createConcreteTextures } from "@/lib/pbrTextures";

export const GALLERY_ENTRY_Z = -58.5;
export const GALLERY_EXIT_WALL_Z = -93.0;
export const GALLERY_FRAME_Z = [-63.5, -69.5, -75.5, -81.5, -87.5] as const;

export function getGalleryFrameX(index: number, isMobile: boolean): number {
  if (index === galleryItems.length - 1) return 0; // final hero frame centered for dive
  const mag = isMobile ? 0.34 : 1.35;
  return index % 2 === 0 ? -mag : mag;
}

export function getGalleryFrameTrigger(index: number): number {
  const count = galleryItems.length;
  const start = 0.22;
  const end = 0.83;
  if (count <= 1) return start;
  return start + (index / (count - 1)) * (end - start);
}

/** Smooth non-black dark placeholder texture shown before / while SVG rasterizes */
function createFallbackFrameTexture(label: string) {
  const canvas = document.createElement("canvas");
  canvas.width = 512;
  canvas.height = 384;
  const ctx = canvas.getContext("2d")!;
  ctx.fillStyle = "#161916";
  ctx.fillRect(0, 0, 512, 384);
  ctx.strokeStyle = "rgba(255,255,255,0.16)";
  ctx.setLineDash([8, 8]);
  ctx.lineWidth = 3;
  ctx.strokeRect(18, 18, 476, 348);
  ctx.setLineDash([]);
  ctx.fillStyle = "#d4d8d3";
  ctx.font = "700 22px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(label.toUpperCase(), 256, 186);
  ctx.fillStyle = "#8a9189";
  ctx.font = "600 13px system-ui, sans-serif";
  ctx.fillText("PLACEHOLDER • LOADING", 256, 218);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/** Loads and rasterizes an SVG placeholder capped at maxSize (<= 1024px desktop, <= 512px phone) */
function loadCappedSvgTexture(url: string, maxSize: number): Promise<THREE.CanvasTexture> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => {
      const natW = img.naturalWidth || 800;
      const natH = img.naturalHeight || 600;
      const scale = Math.min(1, maxSize / Math.max(natW, natH));
      const w = Math.max(128, Math.round(natW * scale));
      const h = Math.max(128, Math.round(natH * scale));
      const canvas = document.createElement("canvas");
      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext("2d")!;
      ctx.fillStyle = "#2d362e";
      ctx.fillRect(0, 0, w, h);
      // Gentle brightness lift without contrast crushing dark tones
      ctx.filter = "brightness(1.22)";
      ctx.drawImage(img, 0, 0, w, h);
      ctx.filter = "none";
      const tex = new THREE.CanvasTexture(canvas);
      tex.colorSpace = THREE.SRGBColorSpace;
      tex.minFilter = THREE.LinearFilter;
      tex.magFilter = THREE.LinearFilter;
      tex.generateMipmaps = false;
      resolve(tex);
    };
    img.onerror = reject;
    img.src = url;
  });
}

type IronGallerySceneProps = {
  progressRef: React.MutableRefObject<number>;
  isMobile: boolean;
  onSelectFrame: (index: number) => void;
};

/**
 * Scene 5 — Iron Gallery (5 heavy steel frames hanging on chains).
 * Features:
 * - Just-in-time <=1024px texture loading with automatic reload on scroll-back (zero black frames)
 * - Swipe-safe tap detection (never opens lightbox when dragging/scrolling)
 * - Shared geometries/materials, zero shadows, single moving pointLight
 * - Lit concrete wall at the exit dive so the screen never sits blank dark
 */
export function IronGalleryScene({
  progressRef,
  isMobile,
  onSelectFrame,
}: IronGallerySceneProps) {
  const accent = gymConfig.colors.accent;
  const hallLen = Math.abs(GALLERY_EXIT_WALL_Z - GALLERY_ENTRY_Z);
  const hallMidZ = (GALLERY_ENTRY_Z + GALLERY_EXIT_WALL_Z) / 2;

  const concrete = useMemo(() => createConcreteTextures(5, 8), []);
  const steel = useMemo(() => createBrushedSteelTextures(), []);

  const rootRef = useRef<THREE.Group | null>(null);
  const framePivotRefs = useRef<(THREE.Group | null)[]>([]);
  const frameMatsRef = useRef<{ outer: THREE.MeshStandardMaterial; chain: THREE.MeshStandardMaterial }[]>([]);
  const rimMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const imageMatRefs = useRef<(THREE.MeshBasicMaterial | null)[]>([]);
  const activeLightRef = useRef<THREE.PointLight | null>(null);
  const lastLocalPRef = useRef(-1);

  // Track pointer down per-tap so scrolling swipes NEVER trigger lightbox
  const pointerDownRef = useRef<{ x: number; y: number; t: number; idx: number } | null>(null);

  // Just-in-time texture cache state (auto reloads after unload!)
  const loadedTexturesRef = useRef<(THREE.CanvasTexture | null)[]>(
    galleryItems.map(() => null)
  );
  const texturesStateRef = useRef<"unloaded" | "loading" | "loaded">("unloaded");
  const isMountedRef = useRef(true);

  const fallbackTextures = useMemo(
    () => galleryItems.map((item) => createFallbackFrameTexture(item.zone)),
    []
  );

  // Shared geometries/materials reused across all 5 hanging frames
  const frameW = isMobile ? 2.0 : 2.5;
  const frameH = isMobile ? 1.42 : 1.65;
  const frameScale = isMobile ? 0.82 : 0.85;

  const shared = useMemo(() => {
    const outerGeo = new THREE.BoxGeometry(frameW + 0.24, frameH + 0.24, 0.14);
    const rimGeo = new THREE.BoxGeometry(frameW + 0.3, frameH + 0.3, 0.06);
    const imgGeo = new THREE.PlaneGeometry(frameW, frameH);
    const chainGeo = new THREE.CylinderGeometry(0.028, 0.028, 2.0, 8);

    const frameMats = galleryItems.map(() => ({
      outer: new THREE.MeshStandardMaterial({
        map: steel.map,
        roughnessMap: steel.roughnessMap,
        color: "#2a2f2a",
        roughness: 0.45,
        metalness: 0.82,
        transparent: true,
        opacity: 1,
      }),
      chain: new THREE.MeshStandardMaterial({
        color: "#5c645b",
        roughness: 0.42,
        metalness: 0.88,
        transparent: true,
        opacity: 1,
      }),
    }));

    return { outerGeo, rimGeo, imgGeo, chainGeo, frameMats };
  }, [frameW, frameH, steel]);

  const disposeLoadedTextures = () => {
    for (let i = 0; i < loadedTexturesRef.current.length; i++) {
      const tex = loadedTexturesRef.current[i];
      if (tex) {
        tex.dispose();
        loadedTexturesRef.current[i] = null;
      }
      const mat = imageMatRefs.current[i];
      if (mat) {
        mat.map = fallbackTextures[i];
        mat.needsUpdate = true;
      }
    }
    texturesStateRef.current = "unloaded";
  };

  const ensureTexturesLoaded = () => {
    if (texturesStateRef.current !== "unloaded") return;
    texturesStateRef.current = "loading";
    const maxSize = isMobile ? 512 : 1024;

    Promise.all(
      galleryItems.map(async (item, i) => {
        try {
          const tex = await loadCappedSvgTexture(item.image, maxSize);
          if (!isMountedRef.current || texturesStateRef.current === "unloaded") {
            tex.dispose();
            return;
          }
          loadedTexturesRef.current[i] = tex;
          const mat = imageMatRefs.current[i];
          if (mat) {
            mat.map = tex;
            mat.needsUpdate = true;
          }
        } catch {
          // Keep non-black fallback texture safely bound
        }
      })
    ).then(() => {
      if (texturesStateRef.current === "loading") {
        texturesStateRef.current = "loaded";
      }
    });
  };

  useEffect(() => {
    isMountedRef.current = true;
    frameMatsRef.current = shared.frameMats;
    const loadedTexArr = loadedTexturesRef.current;
    return () => {
      isMountedRef.current = false;
      concrete.map.dispose();
      concrete.bumpMap.dispose();
      steel.map.dispose();
      steel.roughnessMap.dispose();
      fallbackTextures.forEach((t) => t.dispose());
      loadedTexArr.forEach((t) => t?.dispose());
      shared.outerGeo.dispose();
      shared.rimGeo.dispose();
      shared.imgGeo.dispose();
      shared.chainGeo.dispose();
      shared.frameMats.forEach((m) => {
        m.outer.dispose();
        m.chain.dispose();
      });
    };
  }, [concrete, steel, fallbackTextures, shared]);

  useFrame(({ camera }) => {
    const { spotlightCorridor, ironGallery } = JOURNEY_TIMELINE.scenes;
    const p = progressRef.current;

    // Show gallery hall behind the punching bag before Scene 5 starts
    const nearGallery = p >= spotlightCorridor.start + spotlightCorridor.length * 0.65;
    if (rootRef.current) {
      rootRef.current.visible = nearGallery;
    }

    // Just-in-time load when approaching; unload only far away (Scenes 1–3)
    // and automatically re-load on scroll-back with fallback textures always bound!
    if (p >= spotlightCorridor.start + spotlightCorridor.length * 0.45) {
      ensureTexturesLoaded();
    } else if (p < spotlightCorridor.start - 0.05 && texturesStateRef.current === "loaded") {
      disposeLoadedTextures();
    }

    const localP = rangeProgress(p, ironGallery.start, ironGallery.end);
    if (Math.abs(localP - lastLocalPRef.current) < 0.0001 && !nearGallery) return;
    lastLocalPRef.current = localP;

    let closestIdx = 0;
    let closestDist = 999;

    for (let i = 0; i < galleryItems.length; i++) {
      const trigger = getGalleryFrameTrigger(i);
      const dist = localP - trigger;
      const absDist = Math.abs(dist);
      if (absDist < closestDist) {
        closestDist = absDist;
        closestIdx = i;
      }

      // Smoothly dissolve passed frames before they approach the lens (zero screen-blocking pop!)
      // Fully solid at viewing distance (>= 3.9m), smoothly gone by 2.6m in BOTH directions.
      const distAhead = camera.position.z - GALLERY_FRAME_Z[i];
      const passFade = clamp01((distAhead - 2.6) / 1.3);
      const pivot = framePivotRefs.current[i];
      if (pivot) {
        pivot.visible = distAhead > 2.6;
        const swingEnvelope = Math.max(0, 1 - absDist / 0.24);
        const swingX = Math.sin(dist * 18) * 0.1 * swingEnvelope;
        const swingZ = Math.cos(dist * 14) * 0.04 * swingEnvelope;
        pivot.rotation.set(swingX, 0, swingZ);
      }

      const mats = frameMatsRef.current[i];
      if (mats) {
        mats.outer.opacity = passFade;
        mats.outer.depthWrite = passFade > 0.95;
        mats.chain.opacity = passFade;
        mats.chain.depthWrite = passFade > 0.95;
      }
      const imgMat = imageMatRefs.current[i];
      if (imgMat) {
        imgMat.opacity = passFade;
        imgMat.depthWrite = passFade > 0.95;
      }

      // Lime rim glow ramps up smoothly as camera passes each frame
      const rim = rimMatRefs.current[i];
      if (rim) {
        const glow = clamp01(1 - absDist / 0.16);
        const intensity = Math.round(25 + glow * 210);
        rim.color.set(glow > 0.18 ? accent : `rgb(${intensity},${intensity},${intensity})`);
        rim.opacity = (0.25 + glow * 0.75) * passFade;
      }
    }

    if (activeLightRef.current) {
      activeLightRef.current.position.set(
        getGalleryFrameX(closestIdx, isMobile) * 0.6,
        3.4,
        GALLERY_FRAME_Z[closestIdx] + 2.6
      );
      activeLightRef.current.intensity = nearGallery ? (isMobile ? 22 : 34) : 0;
    }
  });

  const handlePointerDown = (e: ThreeEvent<PointerEvent>, idx: number) => {
    e.stopPropagation();
    pointerDownRef.current = {
      x: e.clientX,
      y: e.clientY,
      t: performance.now(),
      idx,
    };
  };

  const handlePointerUp = (e: ThreeEvent<PointerEvent>, idx: number) => {
    const start = pointerDownRef.current;
    pointerDownRef.current = null;
    if (!start || start.idx !== idx) return;

    const moveDist = Math.hypot(e.clientX - start.x, e.clientY - start.y);
    const elapsedMs = performance.now() - start.t;
    // Strict tap guard: ignore scroll swipes / drags
    if (moveDist <= 8 && elapsedMs <= 400) {
      e.stopPropagation();
      onSelectFrame(idx);
    }
  };

  return (
    <group ref={rootRef} visible={false}>
      {/* Dark concrete Iron Gallery hall */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, hallMidZ]}>
        <planeGeometry args={[12.4, hallLen + 1]} />
        <meshStandardMaterial
          map={concrete.map}
          bumpMap={concrete.bumpMap}
          bumpScale={0.04}
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>
      <mesh position={[-5.6, 2.55, hallMidZ]} rotation={[0, Math.PI / 2, 0]}>
        <planeGeometry args={[hallLen + 1, 5.2]} />
        <meshStandardMaterial map={concrete.map} roughness={0.92} metalness={0.05} />
      </mesh>
      <mesh position={[5.6, 2.55, hallMidZ]} rotation={[0, -Math.PI / 2, 0]}>
        <planeGeometry args={[hallLen + 1, 5.2]} />
        <meshStandardMaterial map={concrete.map} roughness={0.92} metalness={0.05} />
      </mesh>
      <mesh position={[0, 5.1, hallMidZ]} rotation={[Math.PI / 2, 0, 0]}>
        <planeGeometry args={[12.4, hallLen + 1]} />
        <meshStandardMaterial color="#0d0f0d" roughness={0.95} metalness={0.1} />
      </mesh>

      {/* Lit textured concrete exit wall behind frame 5 (ready for Scene 6: Chalk Wall!) */}
      <group position={[0, 0, GALLERY_EXIT_WALL_Z]}>
        <mesh position={[0, 2.55, 0]}>
          <planeGeometry args={[12.4, 5.2]} />
          <meshStandardMaterial
            map={concrete.map}
            bumpMap={concrete.bumpMap}
            bumpScale={0.05}
            color="#2a2f2a"
            roughness={0.88}
            metalness={0.08}
          />
        </mesh>
        <mesh position={[0, 4.78, 0.2]}>
          <boxGeometry args={[4.4, 0.045, 0.06]} />
          <meshBasicMaterial color={accent} />
        </mesh>
      </group>

      {/* Dedicated soft lime wash keeping the exit wall visibly lit (never plain black) */}
      <pointLight
        position={[0, 3.2, GALLERY_EXIT_WALL_Z + 3.4]}
        intensity={isMobile ? 20 : 28}
        distance={12}
        decay={2}
        color={accent}
      />

      {/* Single moving corridor highlight light */}
      <pointLight
        ref={activeLightRef}
        position={[0, 3.4, GALLERY_FRAME_Z[0] + 2.6]}
        intensity={0}
        distance={13}
        decay={2}
        color="#e4ebe2"
      />

      {/* 5 heavy steel photo frames suspended on twin chains */}
      {galleryItems.map((item, idx) => {
        const x = getGalleryFrameX(idx, isMobile);
        const z = GALLERY_FRAME_Z[idx];
        const chainOffsetX = (frameW * frameScale) * 0.36;

        return (
          <group
            key={item.id}
            position={[x, 5.0, z]}
            ref={(el) => {
              framePivotRefs.current[idx] = el;
            }}
          >
            {/* Twin hanging steel chains (sharing per-frame material so both fade smoothly) */}
            <mesh
              geometry={shared.chainGeo}
              material={shared.frameMats[idx].chain}
              position={[-chainOffsetX, -1.0, 0]}
            />
            <mesh
              geometry={shared.chainGeo}
              material={shared.frameMats[idx].chain}
              position={[chainOffsetX, -1.0, 0]}
            />

            {/* Suspended steel bezel frame + lime rim + tap-safe image plane */}
            <group position={[0, -2.65, 0]} scale={frameScale}>
              <mesh geometry={shared.outerGeo} material={shared.frameMats[idx].outer} />
              <mesh geometry={shared.rimGeo} position={[0, 0, -0.05]}>
                <meshBasicMaterial
                  ref={(m) => {
                    rimMatRefs.current[idx] = m;
                  }}
                  color={accent}
                  transparent
                  opacity={0.35}
                />
              </mesh>
              <mesh
                geometry={shared.imgGeo}
                position={[0, 0, 0.08]}
                onPointerDown={(e) => handlePointerDown(e, idx)}
                onPointerUp={(e) => handlePointerUp(e, idx)}
              >
                <meshBasicMaterial
                  ref={(m) => {
                    imageMatRefs.current[idx] = m;
                  }}
                  map={fallbackTextures[idx]}
                  color="#ffffff"
                  toneMapped={false}
                  transparent
                  opacity={1}
                />
              </mesh>
            </group>
          </group>
        );
      })}
    </group>
  );
}
