export type BakedImpact = {
  bodyId: string;
  t: number; // normalized [0, 1] inside Scene 2 physics window
  x: number;
  y: number;
  z: number;
  strength: number;
};

export type BakedBody = {
  id: string;
  kind: "plate" | "dumbbell";
  label: string;
  radius: number | null;
  thickness: number | null;
  scale: number | null;
  accentTrim: boolean;
  /** Packed flat array: [x, y, z, qx, qy, qz, qw, ...] per sample frame */
  k: number[];
};

export type BakedWeightsData = {
  version: number;
  stageZ: number;
  platformY: number;
  durationSec: number;
  sampleCount: number;
  impacts: BakedImpact[];
  bodies: BakedBody[];
};

export type ModelManifest = {
  shutter: string | null;
  dumbbell: string | null;
  weightPlate: string | null;
};

/** Scene scroll ranges across the single [0, 1] journey progress */
export const JOURNEY_RANGES = {
  shutterStart: 0.02,
  shutterEnd: 0.42,
  physicsStart: 0.44,
  physicsEnd: 0.94,
} as const;

export function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function rangeProgress(p: number, start: number, end: number) {
  return clamp01((p - start) / (end - start));
}
