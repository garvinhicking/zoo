export interface FrameStats {
  averageFps: number;
  /** 95 % of all frames were at least this fast, in milliseconds. */
  p95: number;
}

export function frameStats(frameTimes: readonly number[]): FrameStats {
  if (frameTimes.length === 0) return { averageFps: 0, p95: 0 };
  const total = frameTimes.reduce((a, b) => a + b, 0);
  const sorted = [...frameTimes].sort((a, b) => a - b);
  return {
    averageFps: (frameTimes.length * 1000) / total,
    p95: sorted[Math.ceil(sorted.length * 0.95) - 1],
  };
}

export const TARGET_FPS = 30;
export const ANIMAL_COUNTS = [1, 2, 4, 8, 16] as const;

/** Displays capped at 30 Hz report slightly less than 30, so allow some jitter. */
export const reachesTarget = (stats: FrameStats): boolean => stats.averageFps >= TARGET_FPS - 0.5;
