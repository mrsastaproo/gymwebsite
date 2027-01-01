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
  barbell: string | null;
};

export function clamp01(value: number) {
  return Math.max(0, Math.min(1, value));
}

export function rangeProgress(p: number, start: number, end: number) {
  if (end <= start) return p >= end ? 1 : 0;
  return clamp01((p - start) / (end - start));
}

export function easeInOutCubic(t: number) {
  const x = clamp01(t);
  return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
}

export function easeOutCubic(t: number) {
  const x = clamp01(t);
  return 1 - Math.pow(1 - x, 3);
}
