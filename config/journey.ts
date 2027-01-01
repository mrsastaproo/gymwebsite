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

export const JOURNEY_SCENES: readonly JourneySceneDef[] = [
  { id: "shutter", label: "Steel Shutter", scrollVh: 150 },
  { id: "drop", label: "The Drop", scrollVh: 210 },
  { id: "gravityFlip", label: "Gravity Flip", scrollVh: 95 },
  { id: "loadBar", label: "Load the Bar", scrollVh: 255 },
  { id: "spotlightCorridor", label: "Spotlight Corridor", scrollVh: 220 },
  { id: "ironGallery", label: "Iron Gallery", scrollVh: 220 },
  // Final 3D scene replacing old scenes 6–8: reviews, smash, neon logo hold
  { id: "chalkWallFinale", label: "Chalk Wall Finale", scrollVh: 250 },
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
