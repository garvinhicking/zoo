import type { DetailDef, PartDef, SheetDef, SurfaceId, Vec3 } from '../types';
import { surfaceOf } from '../surfaces';

/** Outline of one lobe of a wing: points from the front around the rim to the rear, as [span, depth]. */
type Rim = readonly (readonly [number, number])[];

// The fore wing is a tall triangle, the hind wing a round lobe; where they meet the outline has a notch.
const FORE: Rim = [[0.9, 0.52], [1.0, 0.36], [0.92, 0.12], [0.74, -0.04], [0.46, -0.1]];
const HIND: Rim = [[0.52, -0.26], [0.7, -0.5], [0.62, -0.78], [0.38, -0.92], [0.1, -0.8]];

export interface ButterflyOptions {
  color: number;
  /** Colour near the body and near the rim. */
  inner: number;
  rim: number;
  dots: number;
  size: number;
  form: string;
  coat: string;
}

/**
 * Wings of a butterfly, spread out flat like all others: x along the span, z
 * forwards. Coloured cells lie between dark veins in one plane, so that
 * nothing flickers. At rest both wings stand closed above the back.
 */
export function butterflyWings({ color, inner, rim, dots, size: s, form, coat }: ButterflyOptions): PartDef {
  const span = 1.5 * s;
  const bones = ['arm', 'arm', 'hand', 'tip'] as const;
  const details: DetailDef[] = [];
  const lobe = (points: Rim, root: readonly [number, number], height: number) => {
    const at = ([x, z]: readonly [number, number], t: number, lift = 0): Vec3 => {
      const [rx, rz] = [root[0] + (x - root[0]) * t, root[1] + (z - root[1]) * t];
      // Slightly arched, so that light runs over the surface.
      return [rx * span, height + 0.05 * span * Math.sin(Math.PI * Math.min(1, rx)) + lift, rz * span];
    };
    const mid = (a: readonly [number, number], b: readonly [number, number], u: number): readonly [number, number] => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u];
    const [last, vein] = [points.length - 1, 0.09];
    const sheet = (own: number, tip: number, stations: readonly number[], columns: readonly (readonly [number, number])[], wavy = false): SheetDef => ({
      kind: 'sheet', bone: 'arm', color: own, tipColor: tip, bones: stations.map((t) => bones[Math.min(3, Math.floor(t * 3.4))]),
      rows: stations.map((t) => columns.map((p, j) => at(p, wavy && t === 1 && j % 2 ? 0.955 : t))),
    });
    const stations = [0.03, 0.34, 0.62, 0.83];
    for (let i = 0; i < last; i++) {
      const [a, b] = [points[i], points[i + 1]];
      details.push(sheet(inner, color, stations, [mid(a, b, vein), mid(a, b, 1 - vein)]));
      // The dark line between this cell and the next one.
      if (i < last - 1) details.push(sheet(rim, rim, stations, [mid(a, b, 1 - vein), mid(b, points[i + 2], vein)]));
      for (const u of [0.28, 0.72]) {
        const [center, r] = [mid(a, b, u), 0.021 * span];
        for (const lift of [0.006 * s, -0.006 * s]) {
          const [x, y, z] = at(center, 0.915, lift);
          details.push({ kind: 'sheet', bone: 'tip', color: dots, rows: [[-r, 0.5 * r], [0, r], [r, 0.5 * r]].map(([d, w]) => [[x + d, y, z - w], [x + d, y, z + w]] as Vec3[]) });
        }
      }
    }
    // Dark front and rear edge, and the wide border with a wavy rim.
    details.push(sheet(rim, rim, stations, [[points[0][0] + 0.02, points[0][1] + 0.035], mid(points[0], points[1], vein)]));
    details.push(sheet(rim, rim, stations, [mid(points[last - 1], points[last], 1 - vein), [points[last][0] - 0.03, points[last][1]]]));
    const border = points.flatMap((p, i) => (i < last ? [p, mid(p, points[i + 1], 0.5)] : [p]));
    border[0] = [points[0][0] + 0.02, points[0][1] + 0.035];
    border[border.length - 1] = [points[last][0] - 0.03, points[last][1]];
    details.push(sheet(rim, rim, [0.83, 0.93, 1], border, true));
  };
  lobe(HIND, [0, -0.04], -0.012 * s);
  lobe(FORE, [0, 0.03], 0.004 * s);
  details.push({ kind: 'tube', bone: 'arm', color: rim, points: [[-0.02, 0, 0.03 * span], [0.33 * span, 0.045 * span, 0.2 * span]], radii: [0.016 * s, 0.008 * s] });
  return {
    traits: { form, surface: coat, motion: 'Stehen im Stand geschlossen über dem Rücken, schlagen beim Fliegen weit auf' },
    surface: 'mouthInside',
    motion: { frequency: 0.8, amplitude: 20 },
    bones: [
      { name: 'arm', at: [0, 0, 0] },
      { name: 'hand', parent: 'arm', at: [span / 3, 0.02, 0] },
      { name: 'tip', parent: 'hand', at: [(2 * span) / 3, 0.02, 0] },
    ],
    shapes: [],
    details,
    // Half open, so that the wings show from the front and from above as well.
    fold: { arm: [['z', 60], ['x', -12]], hand: [], tip: [], fit: 0, tall: true },
  };
}

/** Feelers on the forehead: thin tubes on both sides that sway a little. */
export function antennae(tubes: readonly { points: readonly Vec3[]; radii: readonly number[]; color: number }[], form: string, coat: string): PartDef {
  return {
    traits: { form, surface: coat, motion: 'Tasten leicht vor und zurück' },
    surface: 'mouthInside',
    motion: { frequency: 0.55, amplitude: 5 },
    bones: [{ name: 'base', at: [0, 0, 0] }],
    shapes: [],
    details: tubes.flatMap(({ points, radii, color }): DetailDef[] => [1, -1].map((side) => ({ kind: 'tube', bone: 'base', color, radii, points: points.map(([x, y, z]): Vec3 => [x * side, y, z]) }))),
    hornPlace: 'brow',
  };
}

/**
 * Mouth without lips and jaw: a small bud with short limbs around it that feel
 * and chew. `limbs` lists the ways of those on the left side.
 */
export function palps(surface: SurfaceId, limbs: readonly { points: readonly Vec3[]; radii: readonly number[]; color?: number }[], size: number, form: string, coat: string, motion: string): PartDef {
  const { color } = surfaceOf(surface);
  const p = ([x, y, z]: Vec3, side = 1): Vec3 => [x * side * size, y * size, z * size];
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 1.2, amplitude: 4 },
    bones: [{ name: 'snout', at: [0, 0, 0] }],
    blend: 0.08,
    shapes: [{ kind: 'capsule', bone: 'snout', from: [0, 0, -0.06 * size], to: [0, -0.02 * size, 0.05 * size], radii: [0.1 * size, 0.07 * size] }],
    details: limbs.flatMap(({ points, radii, color: own = color }): DetailDef[] => [1, -1].map((side) => ({ kind: 'limb', bone: 'snout', color: own, gloss: 0.3, points: points.map((v) => p(v, side)), radii: radii.map((r) => r * size) }))),
    noseAnchor: { bone: 'snout', at: [0, 0.07 * size, 0.06 * size] },
  };
}

/** Trunk of a butterfly, rolled up like a clock spring in front of the face. */
export function coiledNose(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const turns = 1.6;
  const points = Array.from({ length: 19 }, (_, i): Vec3 => {
    const t = i / 18;
    const angle = t * turns * 2 * Math.PI;
    const r = 0.17 * (1 - 0.78 * t) * size;
    // Leaves the face forwards and then rolls in from below.
    return [0, -0.17 * size + Math.cos(angle) * r - 0.02, 0.06 * size + Math.sin(angle) * r];
  });
  return {
    traits: { form, surface: coat, motion: 'Rollt sich leicht auf und ab' },
    surface,
    motion: { frequency: 0.6, amplitude: 9 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.06,
    shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, -0.02, -0.03], radii: [0.05 * size, 0.05 * size, 0.05 * size] }],
    details: [{ kind: 'limb', bone: 'tip', color: surfaceOf(surface).color, gloss: 0.35, points: [[0, 0, -0.04], ...points], radii: [0.03 * size, ...points.map((_, i) => (0.032 - 0.0009 * i) * size)] }],
  };
}

/** Long spike between the eyes, such as the rostrum of a lobster. */
export function spikeNose(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const { color } = surfaceOf(surface);
  const spike = (x: number, y: number, z: number): DetailDef => ({ kind: 'tube', bone: 'tip', color, points: [[x, y, z], [x * 1.5, y + 0.03 * size, z + 0.03 * size], [x * 1.9, y + 0.06 * size, z + 0.085 * size]], radii: [0.022 * size, 0.016 * size, 0.002] });
  return {
    traits: { form, surface: coat, motion: 'Unbewegt' },
    surface,
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.06,
    shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, 0.02, -0.04], radii: [0.07 * size, 0.06 * size, 0.08 * size] }],
    details: [
      { kind: 'limb', bone: 'tip', color, gloss: 0.6, points: [[0, 0.03, -0.1], [0, 0.04, 0.03], [0, 0.07, 0.2 * size], [0, 0.13, 0.4 * size]], radii: [0.075 * size, 0.06 * size, 0.034 * size, 0.004] },
      ...[1, -1].flatMap((side) => [spike(0.04 * side * size, 0.04, 0.04 * size), spike(0.022 * side * size, 0.07, 0.16 * size)]),
    ],
  };
}

/** Tail of a lobster: overlapping rings, bent down to a fan of five plates. */
export function plateTail(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const { color } = surfaceOf(surface);
  const s = size;
  const at: Vec3[] = [[0, 0, 0.1], [0, 0.02, -0.2], [0, -0.01, -0.48], [0, -0.09, -0.74], [0, -0.2, -0.95]];
  const radii = [0.27, 0.26, 0.235, 0.2, 0.15];
  const points = at.map(([x, y, z]): Vec3 => [x, y * s, z * s]);
  const dark = [16, 8, 0].reduce((sum, shift) => sum + (Math.round(((color >> shift) & 255) * 0.6) << shift), 0);
  const [, ey, ez] = points[4];
  const paddle = (angle: number, long: number, wide: number, drop: number): DetailDef => {
    const [dx, dz] = [Math.sin(angle), -Math.cos(angle)];
    const stations = [0, 0.3, 0.65, 0.9, 1];
    return {
      kind: 'limb', bone: 'seg3', color, tipColor: dark, gloss: 0.6,
      // The outer leaves rise a little, so that the fan shows from the side as well.
      points: stations.map((t): Vec3 => [dx * long * t * s, ey - drop * s - 0.05 * t * s + 0.3 * Math.abs(dx) * long * t * s, ez + 0.06 * s + dz * long * t * s]),
      radii: [0.045, 0.036, 0.028, 0.02, 0.012].map((r) => r * s),
      widths: [0.35, 0.8, 1, 0.86, 0.5].map((w) => w * wide * s),
      across: [[-dz, 0, dx], [0, 1, 0]],
    };
  };
  return {
    traits: { form, surface: coat, motion: 'Klappt beim Rudern ein' },
    surface,
    motion: { frequency: 0.4, amplitude: 9 },
    bones: points.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: points.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: points[i + 1], radii: [radii[i] * s, radii[i + 1] * s] })),
    details: [
      // Rear edge of every ring as an arch that stands off the back.
      ...[0, 1, 2].flatMap((i): DetailDef[] => [0.12, 0.62].map((t) => {
        const [a, b] = [points[i], points[i + 1]];
        const c: Vec3 = [0, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
        const r = (radii[i] + (radii[i + 1] - radii[i]) * t) * s;
        return {
          kind: 'tube', bone: `seg${i}`, color: dark,
          points: Array.from({ length: 9 }, (_v, k): Vec3 => { const w = -1.9 + (3.8 * k) / 8; return [Math.sin(w) * r, c[1] + Math.cos(w) * r, c[2] - 0.03 * s * Math.cos(w)]; }),
          radii: Array.from({ length: 9 }, (_v, k) => 0.026 * s * Math.min(1, 0.3 + 0.35 * Math.min(k, 8 - k))),
        };
      })),
      paddle(-1.05, 0.44, 0.15, 0.03), paddle(1.05, 0.44, 0.15, 0.03), paddle(-0.52, 0.5, 0.15, 0.015), paddle(0.52, 0.5, 0.15, 0.015), paddle(0, 0.5, 0.16, 0),
    ],
  };
}
