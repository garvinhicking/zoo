import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/*
 * Parts of a clownfish: round fins with a dark rim and bands with dark edges. A rim that is mixed along a sheet is a
 * gradient, so rim and fin are two sheets; an edge in the colours of the skin blurs over one mesh of the coarse grid,
 * so the edges of a band are rows of flat marks that find the skin by themselves.
 */

const add = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const unit = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];

export interface LobeOptions {
  bone: string;
  color: number;
  rim: number;
  /** Line of the root, inside of the body. */
  from: Vec3;
  to: Vec3;
  /** One ray per column, from the root line outwards. */
  rays: readonly Vec3[];
  /** Share of every ray at which the rim begins. */
  edge?: number;
  /** How far the fin is arched to one side, in metres. */
  cup?: number;
  bones?: readonly [string, string];
}

/** Soft, round fin: rays fan out from a root line, and the outer part of each is the dark rim. */
export function lobe({ bone, color, rim, from, to, rays, edge = 0.78, cup = 0, bones }: LobeOptions): DetailDef[] {
  const last = rays.length - 1;
  const line: Vec3 = [to[0] - from[0], to[1] - from[1], to[2] - from[2]];
  const point = (j: number, t: number): Vec3 => {
    const u = j / last;
    const normal = unit(cross(rays[j], line));
    return add(add(add(from, line, u), rays[j], t), normal, cup * Math.sin(Math.PI * t) * Math.sin(Math.PI * u));
  };
  const sheet = (own: number, stations: readonly number[]): DetailDef => ({
    kind: 'sheet', bone, color: own, rows: stations.map((t) => rays.map((_, j) => point(j, t))), bones: bones && stations.map((t) => bones[t > 0.4 ? 1 : 0]),
  });
  return [sheet(color, [0, 0.4, edge]), sheet(rim, [edge, (1 + edge) / 2, 1])];
}

/** Rays of a round fin in a plane: `out` is the middle ray, `along` the direction of the root line; the outline is a half disc. */
export function roundRays(out: Vec3, along: Vec3, length: number, count = 7, open = 1.25): Vec3[] {
  const [d, a] = [unit(out), unit(along)];
  return Array.from({ length: count }, (_, j) => {
    const angle = ((j / (count - 1)) * 2 - 1) * open;
    const reach = length * (0.8 + 0.2 * Math.cos(angle));
    return add(add([0, 0, 0], d, Math.cos(angle) * reach), a, Math.sin(angle) * reach);
  });
}

/** Round fin at the side of the body instead of a leg: one bone, so the body floats like every fish. */
export function roundFin(end: 'front' | 'hind', color: number, rim: number, size: number, form: string): PartDef {
  const s = size * (end === 'front' ? 1 : 0.7);
  // The breast fin stands off the flank and points back; the belly fin hangs down below the body.
  const [out, along]: [Vec3, Vec3] = end === 'front' ? [[0.5, -0.25, -0.83], [0.1, 1, 0.1]] : [[0.22, -0.9, -0.38], [0, -0.2, 1]];
  const root = 0.11 * s;
  const a = unit(along);
  return {
    traits: { form, surface: 'Dünne Flossenhaut mit schwarzem Saum', motion: 'Rudert sanft' },
    surface: 'mouthInside',
    motion: { frequency: 0.9, amplitude: 22 },
    bones: [{ name: 'upper', at: [0, 0, 0] }],
    shapes: [],
    details: lobe({ bone: 'upper', color, rim, from: add([-0.08, 0, 0.02], a, -root), to: add([-0.08, 0, 0.02], a, root), rays: roundRays(out, along, 0.42 * s), cup: 0.04 * s, edge: 0.87 }),
    standing: false,
  };
}

export interface RoundTailOptions {
  surface: SurfaceId;
  size?: number;
  /** Radius where the tail leaves the body and in front of the fin. */
  stem: readonly [number, number];
  length: number;
  color: number;
  rim: number;
  /** Colours of the band around the stem and of its two edges. */
  band: number;
  edge: number;
  form: string;
  coat: string;
  motion: string;
}

/** Tail of a clownfish: a short, deep stem with a pale band around it and a round fin with a dark rim. */
export function roundTail({ surface, size: s = 1, stem: [r0, r1], length, color, rim, band, edge, form, coat, motion }: RoundTailOptions): PartDef {
  const z = [0.5, -0.15, -0.6, -1].map((t) => t * length * s);
  const radii = [r0, r0 * 0.78 + r1 * 0.22, r0 * 0.3 + r1 * 0.7, r1].map((r) => r * s);
  const at = z.map((depth): Vec3 => [0, 0, depth]);
  // Sleeves around the stem: white between two black ones.
  const sleeve = (from: number, to: number, own: number, lift: number): DetailDef => {
    const stations = [from - 0.02, from, to, to + 0.02].map((t) => t * length * s);
    const r = (depth: number): number => {
      const k = Math.min(2, Math.max(0, z.findIndex((v, i) => i < 3 && depth <= v && depth >= z[i + 1])));
      return radii[k] + ((radii[k + 1] - radii[k]) * (depth - z[k])) / (z[k + 1] - z[k]);
    };
    return { kind: 'limb', bone: 'seg1', color: own, gloss: 0.1, points: stations.map((depth): Vec3 => [0, 0, depth]), radii: stations.map((depth, i) => (i === 0 || i === 3 ? r(depth) - 0.012 : r(depth) + lift)) };
  };
  const fan = lobe({ bone: 'seg2', color, rim, from: [0, -r1 * s * 1.1, z[3] + 0.14 * s], to: [0, r1 * s * 1.1, z[3] + 0.14 * s], rays: roundRays([0, 0, -1], [0, 1, 0], 0.62 * s, 9, 1.1), edge: 0.8, bones: ['seg1', 'seg2'] });
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.7, amplitude: 18 },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i], radii[i + 1]] })),
    details: [sleeve(-0.6, -0.3, band, 0.04), sleeve(-0.68, -0.6, edge, 0.046), sleeve(-0.3, -0.22, edge, 0.046), ...fan],
  };
}

/**
 * A band that lies closed around a deep body: two sleeves, each the rim of a flat lens through the body that stands a
 * little out of the skin. The white one is thin and reaches furthest, the dark one is thicker and ends just below it, so
 * that it shows as an edge on both sides. `radii` are half the width and half the height of the white rim. Smooth on
 * every grid, unlike studs, which turn only about the vertical axis and stand off where the skin faces up or down.
 */
export function bandLens(bone: string, center: Vec3, radii: readonly [number, number], color: number, edge: number, thick = 0.2, steps = 24): DetailDef[] {
  const sleeve = (tint: number, less: number, deep: number): DetailDef => ({
    kind: 'sheet', bone, color: tint,
    rows: [-0.96, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 0.96].map((t) => Array.from({ length: steps + 1 }, (_, i): Vec3 => {
      const a = ((i % steps) / steps) * Math.PI * 2;
      const r = Math.sqrt(1 - t * t);
      return [center[0] + (radii[0] - less) * r * Math.sin(a), center[1] + (radii[1] - less) * r * Math.cos(a), center[2] + t * deep];
    })),
  });
  return [sleeve(color, 0, thick), sleeve(edge, 0.02, thick * 1.45)];
}
