/**
 * Declarative per-scene scroll lengths for the Iron Underground 3D journey.
 * Each scene declares its own scrollVh and normalized ranges compute automatically.
 */
export type JourneySceneId =
  | "shutter"
  | "drop"
  | "gravityFlip"
  | "loadBar"
  | "spotlightCorridor"
  | "ironGallery"
  | "chalkWallFinale";

export type JourneySceneDef = {
  id: JourneySceneId;
  label: string;
  /** Scroll track height contributed by this scene in viewport-height units (vh) */
  scrollVh: number;
};

/**
 * Central tuning config for scroll feel, Lenis smoothing, and the 3D-only elastic spring.
 * Edit values here to tune scroll speed or overshoot without touching scene code.
 */
export const JOURNEY_SCROLL_CONFIG = {
  /** Lenis smoothing lerp (lower = softer/slower glide, higher = snappier) */
  lenisLerp: 0.1,
  /** Mouse wheel / trackpad speed multiplier (< 1 = calmer, slower scroll) */
  wheelMultiplier: 0.8,
  /** Smooth programmatic scroll duration (seconds) for menu links & plan tabs */
  jumpDuration: 0.8,
  planTabDuration: 0.55,
  /** Frame-rate independent elastic spring applied ONCE to 3D camera + objects only */
  spring: {
    stiffness: 160,
    damping: 16,
    /** Max substep (seconds) for identical feel across 30 / 60 / 120 / 144 Hz screens */
    maxSubstep: 0.008,
    /** Max clamped frame delta (seconds) so tab switching never snaps */
    maxFrameDt: 0.05,
    /** Soft ceiling on overshoot offset in normalized progress units [0..1] */
    maxOffset: 0.014,
  },
} as const;

export const JOURNEY_SCENES: readonly JourneySceneDef[] = [
  { id: "shutter", label: "Steel Shutter", scrollVh: 115 },
  { id: "drop", label: "The Drop", scrollVh: 155 },
  { id: "gravityFlip", label: "Gravity Flip", scrollVh: 70 },
  { id: "loadBar", label: "Load the Bar", scrollVh: 195 },
  { id: "spotlightCorridor", label: "Spotlight Corridor", scrollVh: 165 },
  { id: "ironGallery", label: "Iron Gallery", scrollVh: 165 },
  // Final 3D scene: reviews & simple well-lit neon logo hold
  { id: "chalkWallFinale", label: "Chalk Wall Finale", scrollVh: 185 },
] as const;

export type SceneRange = {
  id: JourneySceneId;
  label: string;
  scrollVh: number;
  start: number;
  end: number;
  length: number;
};

export type JourneyTimeline = {
  totalVh: number;
  scenes: Record<JourneySceneId, SceneRange>;
  list: SceneRange[];
};

export function computeJourneyTimeline(
  defs: readonly JourneySceneDef[] = JOURNEY_SCENES
): JourneyTimeline {
  const totalVh = defs.reduce((sum, s) => sum + s.scrollVh, 0);
  let cursor = 0;
  const list: SceneRange[] = [];
  const scenes = {} as Record<JourneySceneId, SceneRange>;

  for (const def of defs) {
    const start = cursor / totalVh;
    cursor += def.scrollVh;
    const end = cursor / totalVh;
    const range: SceneRange = {
      id: def.id,
      label: def.label,
      scrollVh: def.scrollVh,
      start,
      end,
      length: end - start,
    };
    list.push(range);
    scenes[def.id] = range;
  }

  return { totalVh, scenes, list };
}

export const JOURNEY_TIMELINE = computeJourneyTimeline();

/** Normalized progress target for each Scene 3 barbell plan step (0 = 1M, 1 = 3M, 2 = 12M) */
export function getPlanStepProgress(stepIndex: 0 | 1 | 2): number {
  const { start, length } = JOURNEY_TIMELINE.scenes.loadBar;
  const offsets = [0.24, 0.56, 0.86];
  return start + length * offsets[stepIndex];
}

/** Normalized progress target for Scene 4 (first trainer spotlight) */
export function getTrainersSceneProgress(): number {
  const { start, length } = JOURNEY_TIMELINE.scenes.spotlightCorridor;
  return start + length * 0.22;
}

/** Normalized progress target for Scene 5 (first hanging gallery frame) */
export function getGallerySceneProgress(): number {
  const { start, length } = JOURNEY_TIMELINE.scenes.ironGallery;
  return start + length * 0.14;
}

/** Normalized progress target for Scene 6 (first chalk review on the wall) */
export function getReviewsSceneProgress(): number {
  const { start, length } = JOURNEY_TIMELINE.scenes.chalkWallFinale;
  return start + length * 0.12;
}
