import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* Parts of a beaver: the flat, scaly paddle of its tail and the two large orange front teeth. */

export interface PaddleTailOptions {
  surface: SurfaceId;
  size?: number;
  /** Colour of the paddle and of the lines between its scales. */
  color: number;
  line: number;
  form: string;
  coat: string;
  motion?: string;
  /** Thickness of the paddle compared to that of a beaver. */
  thick?: number;
  /** False for a paddle in fur, without the lines between scales. */
  scales?: boolean;
}

/**
 * Tail of a beaver: a short, furred root and a wide, flat paddle that lies on the ground behind the animal. The
 * paddle is a closed blade; crossing lines on its upper side stand for the scales.
 */
export function paddleTail({ surface, size: s = 1, color, line, form, coat, motion = 'Klatscht aufs Wasser, steuert beim Schwimmen', thick = 1, scales = true }: PaddleTailOptions): PartDef {
  const at: Vec3[] = [[0, 0, 0.12 * s], [0, -0.06 * s, -0.14 * s], [0, -0.16 * s, -0.36 * s]];
  const radii = [0.2 * s, 0.15 * s, 0.1 * s];
  // Stations of the paddle: way along it, half width and half thickness.
  const P = [[0, 0.1, 0.05], [0.12, 0.21, 0.05], [0.3, 0.29, 0.048], [0.5, 0.31, 0.045], [0.7, 0.29, 0.04], [0.86, 0.22, 0.034], [0.96, 0.13, 0.026], [1, 0.05, 0.016]] as const;
  const long = 1.0 * s;
  const start: Vec3 = [0, -0.1 * s, -0.24 * s];
  const along = (t: number, x = 0, lift = 0): Vec3 => [x, start[1] - 0.2 * s * t + 0.07 * s * t * t + lift, start[2] - long * t];
  const halfAt = (t: number): number => {
    const k = Math.max(1, P.findIndex(([u]) => u >= t));
    return (P[k - 1][1] + ((P[k][1] - P[k - 1][1]) * (t - P[k - 1][0])) / (P[k][0] - P[k - 1][0])) * s;
  };
  // Lines from rim to rim that cross each other, a hair above the upper side.
  const lines: DetailDef[] = [];
  for (const way of scales ? [1, -1] : []) {
    for (let i = 0; i < 6; i++) {
      const [a, b] = [0.06 + i * 0.15, 0.24 + i * 0.15];
      const points = [0, 0.5, 1].map((u): Vec3 => {
        const t = Math.min(0.97, a + (b - a) * u);
        return along(t, way * (2 * u - 1) * halfAt(t) * 0.86, 0.036 * s);
      });
      lines.push({ kind: 'tube', bone: 'seg1', color: line, points, radii: [0.006, 0.011, 0.006].map((r) => r * s) });
    }
  }
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.4, amplitude: 7 },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i], radii[i + 1]] })),
    details: [
      { kind: 'limb', bone: 'seg1', color, gloss: scales ? 0.18 : 0.04, points: P.map(([t]) => along(t)), radii: P.map(([, , r]) => r * s * thick), widths: P.map(([, w]) => w * s), across: [[1, 0, 0], [0, 1, 0]] },
      ...lines,
    ],
  };
}

/** The two front teeth of a beaver for a mouth made by `catMouth`: long, flat and orange, they show below the upper lip even when the mouth is closed. */
export function incisors(w: number, l: number, color: number, size = 1): DetailDef[] {
  return [1, -1].map((side): DetailDef => ({ kind: 'ball', bone: 'snout', color, center: [0.021 * size * side, -0.075 * w - 0.03 * size, 0.5 * l + 0.1 * w], radii: [0.02 * size, 0.045 * size, 0.012 * size] }));
}
