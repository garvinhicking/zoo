import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* Parts of animals that live at the water and on land: flippers of a seal and the webbed paw of an otter. */

const RAD = Math.PI / 180;
const unit = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];

export interface FlipperOptions {
  color: number;
  tip?: number;
  /** Length in metres. */
  length: number;
  /** Largest half width compared to the length. */
  wide: number;
  /** Direction in which the flipper grows, seen on the left side. */
  out: Vec3;
  form: string;
  coat?: string;
}

/**
 * Short front flipper of a seal: a round arm that leaves the flank and a flat hand with a round end. It carries nothing,
 * like every fin, but it has two bones. A body whose fins have one bone floats like a fish; with this one it lies on its
 * belly and crawls, and it still rows when the animal swims.
 */
export function flipper(end: 'front' | 'hind', { color, tip, length, wide, out, form, coat = 'Kurzes, glattes Fell' }: FlipperOptions): PartDef {
  const s = length * (end === 'front' ? 1 : 0.7);
  const d = unit(out);
  const chord = unit(cross(cross(d, [0, 0, 1]), d));
  const normal = unit(cross(chord, d));
  const wrist = add([0, 0, 0], d, 0.34 * s);
  const stations = [0, 0.12, 0.3, 0.5, 0.7, 0.86, 0.96, 1];
  // Narrow at the wrist, widest behind the middle, with a round end: a hand in a mitten.
  const half = (t: number) => wide * s * (0.42 + 0.58 * Math.sin(Math.PI * Math.min(0.5, t * 0.8))) * Math.sqrt(Math.max(0.03, 1 - t ** 4));
  return {
    traits: { form, surface: coat, motion: 'Stützt und rudert' },
    surface: 'mouthInside',
    motion: { frequency: 0.4, amplitude: 9 },
    bones: [{ name: 'upper', at: [0, 0, 0] }, { name: 'hand', parent: 'upper', at: wrist }],
    shapes: [],
    details: [
      // The arm starts inside of the flank.
      { kind: 'limb', bone: 'upper', color, gloss: 0.2, points: [add([-0.16, 0.04, 0.04], d, 0), add([0, 0, 0], d, 0.1 * s), add([0, 0, 0], d, 0.24 * s), add([0, 0, 0], d, 0.4 * s)], radii: [0.13 * s, 0.125 * s, 0.1 * s, 0.07 * s] },
      {
        kind: 'limb', bone: 'hand', color, tipColor: tip, gloss: 0.2,
        points: stations.map((t) => add(add(wrist, d, 0.66 * s * t - 0.04 * s), chord, -0.1 * s * t ** 1.6)),
        radii: stations.map((t) => Math.max(0.012, 0.062 * s * (1 - 0.7 * t))),
        widths: stations.map(half),
        across: [chord, normal],
      },
    ],
    standing: false,
  };
}

export interface FlipperTailOptions {
  surface: SurfaceId;
  size?: number;
  /** Radius where the tail leaves the body and at the ankles. */
  stem: readonly [number, number];
  /** Length of the stem and of the flippers in metres. */
  length: number;
  fins: number;
  color: number;
  tip?: number;
  form: string;
  coat: string;
  motion?: string;
  frequency?: number;
  amplitude?: number;
}

/**
 * Hind end of a seal: the body runs out into a short stem, and the two hind flippers point straight back from it with
 * their soles towards each other. They stand upright like a fan, so that the side view shows their whole outline.
 */
export function flipperTail({ surface, size: s = 1, stem: [r0, r1], length, fins, color, tip, form, coat, motion = 'Schlägt beim Schwimmen seitlich', frequency = 0.5, amplitude = 11 }: FlipperTailOptions): PartDef {
  const at = [0.4, -0.15, -0.6, -1].map((t, i): Vec3 => [0, 0.05 * i * i * length * s, t * length * s]);
  const radii = [r0, r0 * 0.72 + r1 * 0.28, r0 * 0.3 + r1 * 0.7, r1].map((r) => r * s);
  const end = at[3];
  const stations = [0, 0.14, 0.32, 0.52, 0.72, 0.88, 0.97, 1];
  const long = fins * s;
  const blades = [1, -1].map((side): DetailDef => {
    const d = unit([0.26 * side, 0.2, -1]);
    // The fan stands nearly upright and leans outwards a little.
    const chord = unit(cross(cross(d, [0.42 * side, 1, 0]), d));
    const normal = unit(cross(chord, d));
    return {
      kind: 'limb', bone: 'seg2', color, tipColor: tip, gloss: 0.2,
      points: stations.map((t) => add(add([0.05 * side * s, end[1], end[2] + 0.16 * s], d, long * t), chord, 0.05 * long * t)),
      radii: stations.map((t) => Math.max(0.012, 0.07 * long * (1 - 0.72 * t))),
      // Narrow ankle, then a fan that grows wider up to its blunt end.
      widths: stations.map((t) => long * (0.1 + 0.27 * t ** 1.15) * Math.sqrt(Math.max(0.05, 1 - t ** 9))),
      across: [chord, normal],
    };
  });
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency, amplitude },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i], radii[i + 1]] })),
    details: blades,
  };
}

export interface WebPawOptions {
  surface: SurfaceId;
  size?: number;
  /** Colour of the skin between the toes. */
  web: number;
  /** Length of the toes compared to a front paw: the hind paw of an otter is longer. */
  long?: number;
  form: string;
  coat: string;
  /** Radius of the ankle for which the paw is made. */
  wrist: number;
}

/** Paw of an otter: five short, round toes that spread out, with skin between them up to their tips. No claws show. */
export function webPaw({ surface, size: s = 1, web, long = 1, form, coat, wrist }: WebPawOptions): PartDef {
  const { color } = surfaceOf(surface);
  const toes = [[-0.05, -30, 0.07], [-0.026, -14, 0.092], [0, 0, 0.1], [0.026, 14, 0.092], [0.05, 30, 0.07]].map(([x, angle, length]) => ({ x, angle, length: length * long }));
  const at = (x: number, angle: number, d: number, h: number): Vec3 => [(x + Math.sin(angle * RAD) * d) * s, h * s, (0.035 + Math.cos(angle * RAD) * d) * s];
  return {
    traits: { form, surface: coat, motion: 'Folgt dem Bein' },
    surface,
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes: [{ kind: 'capsule', bone: 'foot', from: [0, 0.048 * s, 0], to: [0, 0.036 * s, 0.03 * s], radii: [0.056 * s, 0.05 * s] }],
    details: [
      ...toes.map(({ x, angle, length }): DetailDef => ({ kind: 'limb', bone: 'foot', color, flat: 1, points: [at(x, angle, 0, 0.044), at(x, angle, length * 0.5, 0.046), at(x, angle, length, 0.03)], radii: [0.03 * s, 0.028 * s, 0.026 * s] })),
      // The web: rows from the palm to the tips, columns from toe to toe.
      {
        kind: 'sheet', bone: 'foot', color: web,
        rows: [0.15, 0.5, 0.82, 1].map((t) => toes.flatMap(({ x, angle, length }, i): Vec3[] => {
          const next = toes[i + 1];
          const own = at(x, angle, length * 0.96 * t, 0.014 + 0.016 * (1 - t));
          if (!next) return [own];
          return [own, at((x + next.x) / 2, (angle + next.angle) / 2, ((length + next.length) / 2) * 0.96 * t * (1 - 0.12 * t), 0.014 + 0.016 * (1 - t))];
        })),
      },
    ],
    foot: { neck: [0.05 * s, 0], radius: 0.056 * s, wrist },
  };
}
