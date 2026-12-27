import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';
import { chainTail, type ChainOptions } from './chains';

/* Parts of an axolotl: three feathery gills at each side of the head and the soft fin along back and tail. */

const unit = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];

/**
 * Gills of an axolotl at the place of an ear: three stalks that leave the back of the head upwards, sideways and
 * downwards and sweep back, each with a fringe of fine threads. Stalk and fringe are details: as skin the coarse grid
 * would thicken the three stalks until they melt into one lump. The fringe is one sheet with a jagged rim.
 */
export function gills(surface: SurfaceId, size: number, color: number, fringe: number, form: string, coat: string): PartDef {
  const s = size;
  const details: DetailDef[] = [];
  const stalks: readonly (readonly [Vec3, number])[] = [[[0.46, 0.74, -0.5], 0.4], [[0.78, 0.2, -0.6], 0.46], [[0.6, -0.34, -0.72], 0.38]];
  for (const [way, long] of stalks) {
    const d = unit(way);
    // The fringe faces outwards and to the front, so that it shows from the side as well as from the front.
    const flat = unit(cross(d, cross(unit([0.75, 0, 0.66]), d)));
    const wide = unit(cross(d, flat));
    const l = long * s;
    const bend = (t: number): Vec3 => add(add([0, 0, 0], d, l * t), [0, 0.12, -0.06], l * t * t);
    const stations = [0, 0.12, 0.24, 0.36, 0.48, 0.6, 0.72, 0.84, 0.94, 1];
    details.push(
      {
        kind: 'sheet', bone: 'tip', color: fringe, tipColor: fringe,
        rows: stations.map((t, i) => [-1, 0, 1].map((e): Vec3 => add(bend(t), wide, e * l * (i % 2 ? 0.3 : 0.15) * Math.sin(Math.PI * (0.12 + 0.82 * t)) ** 0.7))),
      },
      { kind: 'limb', bone: 'tip', color, gloss: 0.3, points: [add([0, 0, 0], d, -0.08 * s), bend(0.2), bend(0.5), bend(0.8), bend(1)], radii: [0.04, 0.036, 0.028, 0.02, 0.008].map((r) => r * s) },
    );
  }
  return {
    traits: { form, surface: coat, motion: 'Fächeln im Wasser' },
    surface,
    motion: { frequency: 0.9, amplitude: 9, ears: 'twitch' },
    bones: [{ name: 'base', at: [0, 0, 0] }, { name: 'tip', parent: 'base', at: [0.03 * s, 0, -0.02 * s] }],
    shapes: [],
    details,
  };
}

/** Low, soft fin along the middle of a back, from `from` to `to`; `heights` are those at both ends. */
export function backSeam(bone: string, from: Vec3, to: Vec3, heights: readonly [number, number], color: number, rim: number): DetailDef {
  return {
    kind: 'sheet', bone, color, tipColor: rim,
    rows: [0, 0.5, 1].map((h) => Array.from({ length: 7 }, (_, i): Vec3 => {
      const u = i / 6;
      const rise = (heights[0] + (heights[1] - heights[0]) * u) * Math.sin(Math.PI * Math.min(0.5, 0.1 + u * 2));
      return [0, from[1] + (to[1] - from[1]) * u - 0.08 + (rise + 0.08) * h, from[2] + (to[2] - from[2]) * u];
    })),
  };
}

export interface FinTailOptions extends ChainOptions {
  /** Height of the fin above the tail at its highest place, in metres. */
  fin: number;
  /** Colour of the fin and of its rim. */
  color: number;
  rim: number;
  /** How far the fin runs on over the rump in front of the root of the tail, in metres. */
  ahead?: number;
}

/**
 * Tail of an axolotl: a long, tapering tail with a soft fin along its upper and its lower edge that ends in a round
 * tip. Each fin is one sheet that follows the bones of the tail.
 */
export function finTail({ fin, color, rim, ahead = 0, ...chain }: FinTailOptions): PartDef {
  const tail = chainTail(chain);
  const s = chain.size ?? 1;
  const at = chain.points.map(([x, y, z]): Vec3 => [x * s, y * s, z * s]);
  const pieces = at.length - 1;
  const steps = 3;
  const [upper, lower]: Vec3[][][] = [[], []];
  const bones: string[] = [];
  const station = (k: number, t: number, extra = 0): void => {
    const u = (k + t) / pieces;
    const p = add(at[k], [at[k + 1][0] - at[k][0], at[k + 1][1] - at[k][1], at[k + 1][2] - at[k][2]], t);
    const r = (chain.radii[k] + (chain.radii[k + 1] - chain.radii[k]) * t) * s;
    // Low over the rump, highest behind the middle, round at the end.
    const high = fin * s * (0.35 + 0.65 * Math.sin(Math.PI * Math.min(1, 0.12 + u * 0.8))) * Math.sqrt(Math.max(0.02, 1 - u ** 6));
    const z = p[2] + extra;
    upper.push([[0, p[1] + r * 0.4, z], [0, p[1] + r + high * 0.5, z - 0.02], [0, p[1] + r + high, z - 0.05 * u]]);
    lower.push([[0, p[1] - r * 0.4, z], [0, p[1] - r - high * 0.3, z - 0.02], [0, p[1] - r - high * 0.6, z - 0.05 * u]]);
    bones.push(`seg${k}`);
  };
  if (ahead > 0) station(0, 0, ahead);
  for (let k = 0; k < pieces; k++) for (let i = 0; i < steps; i++) station(k, i / steps);
  station(pieces - 1, 1);
  station(pieces - 1, 1, -0.12 * fin * s);
  const sheet = (rows: Vec3[][]): DetailDef => ({ kind: 'sheet', bone: 'seg0', bones, color, tipColor: rim, rows: [0, 1, 2].map((h) => rows.map((row) => row[h])) });
  return { ...tail, details: [...(tail.details ?? []), sheet(upper), sheet(lower)] };
}
