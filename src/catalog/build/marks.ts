import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/*
 * Markings that have to stay crisp on the coarsest grid: rings around a tail, spots on a round head, lines in a face.
 * Colours of the skin itself blend over one mesh of the grid, so these are closed details that lie just above it.
 */

const mix = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const length = (a: Vec3, b: Vec3): number => Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);

/** A ring around a tail: from and to as shares of its length, and its colour. A ring that reaches 1 closes the end. */
export type Ring = readonly [number, number, number];

/**
 * Rings around a tail that is described by its way, as short sleeves on its bones `seg0`, `seg1` and so on. Each one
 * starts and ends inside of the skin, so that no open edge shows. `lift` is how far they stand above the skin.
 */
export function ringsAlong(points: readonly Vec3[], radii: readonly number[], rings: readonly Ring[], lift = 0.022, gloss = 0.06): DetailDef[] {
  const pieces = points.length - 1;
  const ways = Array.from({ length: pieces }, (_, i) => length(points[i], points[i + 1]));
  const whole = ways.reduce((sum, way) => sum + way, 0);
  const details: DetailDef[] = [];
  let begin = 0;
  for (let i = 0; i < pieces; i++) {
    const [from, to] = [begin / whole, (begin + ways[i]) / whole];
    begin += ways[i];
    for (const [a, b, color] of rings) {
      const [start, end] = [Math.max(a, from), Math.min(b, to)];
      if (end - start < 1e-4) continue;
      const share = (t: number) => (t - from) / (to - from);
      const at = (t: number): Vec3 => mix(points[i], points[i + 1], share(t));
      const r = (t: number): number => radii[i] + (radii[i + 1] - radii[i]) * share(t);
      const edge = Math.min(0.025 / whole, (end - start) * 0.3);
      // A ring that goes on in the next piece ends inside of it; one that ends here dips back into the skin.
      const open = (t: number, cut: boolean) => (cut ? r(t) + lift : Math.max(0.01, r(t) - 0.012));
      const last = i === pieces - 1 && b >= 1;
      details.push({
        kind: 'limb', bone: `seg${i}`, color, gloss,
        points: [at(start), at(start + edge), at(end - edge), last ? mix(points[i], points[i + 1], 1) : at(end)],
        radii: [open(start, start > a + 1e-6 && i > 0), r(start + edge) + lift, r(end - edge) + lift, last ? r(end) + lift * 0.8 : open(end, end < b - 1e-6)],
      });
    }
  }
  return details;
}

/** A line on the skin of a face as a row of flat marks that overlap, each of which finds the skin by itself. */
export function faceLine(bone: string, color: number, way: readonly Vec3[], yaws: readonly [number, number], marks: number, radii: Vec3): DetailDef[] {
  return Array.from({ length: marks }, (_, i): DetailDef => {
    const t = (i / (marks - 1)) * (way.length - 1);
    const k = Math.min(way.length - 2, Math.floor(t));
    return { kind: 'stud', bone, color, from: mix(way[k], way[k + 1], t - k), yaw: yaws[0] + (yaws[1] - yaws[0]) * (i / (marks - 1)), radii };
  });
}

/**
 * Oval spot on the skin as flat marks along its long axis, in one or more rows above each other. Each mark finds the
 * skin by itself, so the spot follows a round head and keeps a sharp rim on the coarsest grid. The marks are thin and
 * overlap widely: thick ones with gaps read as a string of beads. `high` is half of the height in the middle; a spot
 * that is high compared to the bend of the head needs more rows, or its rim sinks into the skin.
 */
export function spot(bone: string, color: number, from: Vec3, to: Vec3, yaws: readonly [number, number], high: number, marks = 12, thick = 0.006, rows = 1): DetailDef[] {
  const long = length(from, to);
  return Array.from({ length: marks * rows }, (_, n): DetailDef => {
    const [i, row] = [n % marks, Math.floor(n / marks)];
    const t = (i + 0.5) / marks;
    const half = high * Math.sqrt(1 - 0.9 * (2 * t - 1) ** 2);
    const [x, y, z] = mix(from, to, t);
    return { kind: 'stud', bone, color, from: [x, y + half * ((2 * row + 1) / rows - 1), z], yaw: yaws[0] + (yaws[1] - yaws[0]) * t, radii: [(long / marks) * 1.9, (half / rows) * (rows > 1 ? 1.35 : 1), thick] };
  });
}

/**
 * Upright, pointed ear with a brush of long hair on its tip, like that of a squirrel. The ear is skin, the brush a
 * bundle of thin blades that the coarse grid cannot round off.
 */
export function brushEar(surface: SurfaceId, size: number, brush: number, inner: number, form: string, coat: string): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  const { color } = surfaceOf(surface);
  const hairs: readonly (readonly [number, number, number])[] = [[0, 0.17, 0], [-0.04, 0.14, -0.02], [0.045, 0.145, -0.03], [0.01, 0.15, 0.03], [-0.015, 0.12, -0.04]];
  return {
    traits: { form, surface: coat, motion: 'Zucken, schwingen nach' },
    surface,
    motion: { frequency: 0.8, amplitude: 10, ears: 'twitch' },
    bones: [{ name: 'base', at: [0, 0, 0] }, { name: 'tip', parent: 'base', at: v(0.03, 0.14, 0) }],
    shapes: [
      { kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.05, 0.04, 0), radii: [0.07 * size, 0.06 * size] },
      { kind: 'capsule', bone: 'base', from: v(0, 0.02, 0), to: v(0.03, 0.15, 0), radii: [0.12 * size, 0.1 * size] },
      { kind: 'capsule', bone: 'tip', from: v(0.03, 0.15, 0), to: v(0.05, 0.3, 0), radii: [0.1 * size, 0.045 * size] },
    ],
    details: [
      { kind: 'ball', bone: 'tip', color: inner, center: v(0.035, 0.15, 0.075), radii: v(0.055, 0.1, 0.03) },
      ...hairs.map(([x, y, z], i): DetailDef => ({
        kind: 'limb', bone: 'tip', color, tipColor: brush, gloss: 0.04,
        points: [v(0.045, 0.22, 0), v(0.05 + x * 0.3, 0.3 + y * 0.2, z * 0.3), v(0.055 + x * 0.7, 0.3 + y * 0.6, z * 0.7), v(0.06 + x, 0.3 + y, z)],
        radii: [0.03, 0.026, 0.017, 0.004].map((r) => r * size), widths: [0.045, 0.04, 0.026, 0.005].map((w) => w * size * (i ? 0.8 : 1)),
        across: [[1, 0, 0], [0, 0, 1]],
      })),
    ],
  };
}
