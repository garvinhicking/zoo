import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';
import { surfaceOf } from '../surfaces';

/* Parts of bees and beetles: clear wings, wing cases that open, a third pair of legs, a sting and a short trunk. */

const RAD = Math.PI / 180;
const turnY = ([x, y, z]: Vec3, degrees: number): Vec3 => [x * Math.cos(degrees * RAD) + z * Math.sin(degrees * RAD), y, -x * Math.sin(degrees * RAD) + z * Math.cos(degrees * RAD)];
const turnZ = ([x, y, z]: Vec3, degrees: number): Vec3 => [x * Math.cos(degrees * RAD) - y * Math.sin(degrees * RAD), x * Math.sin(degrees * RAD) + y * Math.cos(degrees * RAD), z];

/** One clear wing as a sheet with a dark front edge and veins. `back` is the angle by which it sweeps back, `bones` name the bone of each station. */
function membrane(root: Vec3, long: number, wide: number, back: number, color: number, tint: number, vein: number, bones: (t: number) => string, thick: number): DetailDef[] {
  const stations = [0.02, 0.18, 0.34, 0.5, 0.67, 0.84, 0.95, 1];
  const [dx, dz] = [Math.cos(back * RAD), -Math.sin(back * RAD)];
  // Narrow where it leaves the body, widest beyond the middle, with a round end.
  const half = (t: number) => wide * Math.sin(Math.PI * t ** 0.8) ** 0.62 + 0.012 * long;
  const at = (t: number, u: number): Vec3 => [root[0] + dx * long * t - dz * half(t) * u * (u > 0 ? 0.7 : 1.3), root[1] + 0.035 * long * Math.sin(Math.PI * t), root[2] + dz * long * t + dx * half(t) * u * (u > 0 ? 0.7 : 1.3)];
  const details: DetailDef[] = [{ kind: 'sheet', bone: 'arm', color, tipColor: tint, bones: stations.map(bones), rows: stations.map((t) => [1, 0.3, -0.4, -1].map((u) => at(t, u))) }];
  // Veins bend with the wing, so each piece hangs on the bone of its station.
  for (const [u, r, last] of [[1, thick, 7], [0.1, thick * 0.6, 6], [-0.5, thick * 0.6, 5]] as const) {
    for (let i = 0; i < last; i++) {
      const lift = (p: Vec3): Vec3 => [p[0], p[1] + 0.004, p[2]];
      details.push({ kind: 'tube', bone: bones(stations[i]), color: vein, points: [lift(at(stations[i], u)), lift(at(stations[i + 1], u))], radii: [r * (1 - 0.08 * i), r * (1 - 0.08 * (i + 1))] });
    }
  }
  return details;
}

export interface ClearWingsOptions {
  /** Colour of the skin of the wings and of its sheen towards the tips; both are pale, which reads as clear. */
  color: number;
  tint: number;
  vein: number;
  size: number;
  form: string;
  coat: string;
}

/**
 * Wings of a bee: a long fore wing and a smaller hind wing on each side, spread out flat like all wings (x along the
 * span, z forwards). Folded they lie back over the hind body, one upon the other.
 */
export function clearWings({ color, tint, vein, size: s, form, coat }: ClearWingsOptions): PartDef {
  const long = 1.25 * s;
  return {
    traits: { form, surface: coat, motion: 'Schwirren beim Fliegen, liegen im Stand nach hinten über dem Hinterleib' },
    surface: 'mouthInside',
    // The wings are stiff: all of each hangs on the first bone, or the beat would roll them up.
    motion: { frequency: 2.6, amplitude: 20 },
    bones: [{ name: 'arm', at: [0, 0, 0] }, { name: 'hand', parent: 'arm', at: [long / 3, 0.02, -0.05 * s] }, { name: 'tip', parent: 'hand', at: [(2 * long) / 3, 0.02, -0.1 * s] }],
    shapes: [],
    details: [
      ...membrane([-0.06, -0.012 * s, -0.12 * s], 0.86 * s, 0.17 * s, 34, color, tint, vein, () => 'arm', 0.008 * s),
      ...membrane([-0.06, 0.004 * s, 0.02 * s], long, 0.2 * s, 9, color, tint, vein, () => 'arm', 0.011 * s),
    ],
    // Turned around their length first, so that they lie like a roof and show from the side; then back over the body with the tips lifted.
    fold: { arm: [['x', 38], ['y', 66], ['x', 13]], hand: [], tip: [], fit: 0 },
  };
}

export interface ShellWingsOptions {
  /** Colour of the wing cases and of their spots. */
  color: number;
  spots: number;
  /** Clear wings below them. */
  clear: number;
  vein: number;
  /** Half width, height and length of the closed dome in metres. */
  size: Vec3;
  /** Distance from the shoulder to the middle of the back. */
  middle: number;
  /** How far the dome begins ahead of the shoulder, and how far its rim hangs below it. */
  ahead: number;
  drop: number;
  form: string;
  coat: string;
}

/** Angles by which a wing case swings out and lifts when it opens. */
const [SWING, LIFT] = [42, 58];

/**
 * Wings of a ladybird. The two wing cases close to a dome over the back, with a seam in the middle; each one is a closed
 * body of its own with round spots on it. In flight they swing up and out, and the clear wings that lay folded below them
 * spread. The cases hang on the arm, the clear wing on hand and tip, which fold it in half.
 */
export function shellWings({ color, spots, clear, vein, size: [wide, high, long], middle, ahead, drop, form, coat }: ShellWingsOptions): PartDef {
  // Everything is thought closed and then turned into the open pose, in which wings are authored.
  const open = (p: Vec3): Vec3 => turnZ(turnY(p, -SWING), LIFT);
  const span = Math.hypot(wide, high);
  const chord: Vec3 = [wide / span, -high / span, 0];
  const normal: Vec3 = [high / span, wide / span, 0];
  const [front, rim] = [ahead, -drop];
  const full = (t: number) => Math.max(0.1, Math.sqrt(Math.max(0, 1 - (2 * t - 1) ** 2)) ** 0.8);
  const middleOf = (t: number): Vec3 => [-middle + 0.012 + (wide * full(t)) / 2, rim + (high * full(t)) / 2, front - long * t];
  const bulge = 0.3 * Math.min(wide, high);
  /** Point on the outer face: `t` along the case, `u` from the seam (-1) to the rim (1). */
  const onFace = (t: number, u: number, off = 0): Vec3 => {
    const [c, f] = [middleOf(t), full(t)];
    const out = bulge * f * Math.sqrt(1 - u * u) + off;
    return [c[0] + chord[0] * u * 0.5 * span * f + normal[0] * out, c[1] + chord[1] * u * 0.5 * span * f + normal[1] * out, c[2]];
  };
  // The case is a thin shell with a grid of its own: a limb has six sides on a coarse grid, which would make the dome a roof.
  const stations = [0, 0.03, 0.09, 0.18, 0.29, 0.4, 0.5, 0.6, 0.71, 0.82, 0.91, 0.97, 1];
  const sweep = Array.from({ length: 9 }, (_, j) => -Math.cos((Math.PI * j) / 8));
  /** A round spot: a disc that lies on the shell and follows its curve, so that its rim is a clean circle from every side. */
  const dot = (t: number, u: number, r: number): DetailDef => {
    const ring = Array.from({ length: 13 }, (_, k): Vec3 => {
      const angle = (Math.PI * 2 * k) / 12;
      const [along, across] = [t + (r * Math.cos(angle)) / long, u + (r * Math.sin(angle)) / (0.5 * span * full(t) * Math.sqrt(Math.max(0.2, 1 - u * u)))];
      return open(onFace(Math.min(1, Math.max(0, along)), Math.min(1, Math.max(-1, across)), 0.012));
    });
    return { kind: 'sheet', bone: 'arm', color: spots, rows: [ring.map(() => open(onFace(t, u, 0.014))), ring] };
  };
  const wing = 1.05 * long;
  return {
    traits: { form, surface: coat, motion: 'Klappen zum Fliegen auf, darunter entfalten sich durchsichtige Flügel' },
    surface: 'mouthInside',
    // Each bone adds its share to the beat: little for the cases, more for the clear wings that hang on them.
    motion: { frequency: 2.2, amplitude: 6 },
    bones: [{ name: 'arm', at: [0, 0, 0] }, { name: 'hand', parent: 'arm', at: [-0.1, -0.08, -0.04] }, { name: 'tip', parent: 'hand', at: [-0.1 + 0.5 * wing * Math.cos(12 * RAD), -0.05, -0.04 - 0.5 * wing * Math.sin(12 * RAD)] }],
    shapes: [],
    details: [
      { kind: 'sheet', bone: 'arm', color, rows: stations.map((t) => sweep.map((u) => open(onFace(t, u)))) },
      // Three spots on each case and half of the one that sits on the seam behind the neck.
      dot(0.07, -0.9, 0.11 * wide), dot(0.26, 0.42, 0.13 * wide), dot(0.47, -0.2, 0.16 * wide), dot(0.72, 0.3, 0.14 * wide),
      ...membrane([-0.1, -0.08, -0.04], wing, 0.12 * long, 12, clear, clear, vein, (t) => (t < 0.5 - 1e-6 ? 'hand' : 'tip'), 0.008 * long),
    ],
    // The case comes down first and then swings in. The clear wing turns back below it and folds in half.
    fold: { arm: [['z', -LIFT], ['y', SWING]], hand: [['y', 104 - SWING], ['z', LIFT]], tip: [['y', 172]], fit: 0, low: true },
  };
}

/**
 * A pair of legs that only hangs on the belly: an animal stands on four legs at most, an insect has six. Each one rises
 * to a knee beside the body and goes down to just above the ground. `hips` are [place along the body, reach to the
 * side, how far the foot stands ahead of its hip].
 */
export const spareLegs = (color: number, hips: readonly (readonly [number, number, number?])[], drop: number, thick: number): DetailDef[] => hips.flatMap(([z, out, fan = 0]) => [1, -1].map((side): DetailDef => ({
  kind: 'limb', bone: 'spine', color, gloss: 0.3,
  points: [[0.1 * side, -0.14, z], [0.45 * out * side, 0.02, z + 0.06], [0.74 * out * side, 0.05, z + 0.1], [0.92 * out * side, -0.5 * drop, z + 0.02 + 0.6 * fan], [out * side, -drop, z - 0.1 + fan]],
  radii: [thick, thick * 0.95, thick * 0.85, thick * 0.6, thick * 0.35],
})));

/** Small sting at the end of a tail whose last bone is `bone`: short and blunt, so that it does not frighten. */
export const sting = (bone: string, at: Vec3, long: number, color: number): DetailDef => ({
  kind: 'limb', bone, color, gloss: 0.4, points: [[at[0], at[1] + 0.02, at[2] + 0.06], [at[0], at[1], at[2] - 0.3 * long], [at[0], at[1] - 0.02 * long, at[2] - long]], radii: [0.05, 0.034, 0.008],
});

/** Short trunk of a bee below its face, with which it drinks. */
export function sipNose(surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const { color } = surfaceOf(surface);
  return {
    traits: { form, surface: coat, motion: 'Tupft und saugt' },
    surface,
    motion: { frequency: 0.6, amplitude: 6 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: 0.06,
    shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, -0.02, -0.03], radii: [0.05 * size, 0.05 * size, 0.05 * size] }],
    details: [{ kind: 'limb', bone: 'tip', color, gloss: 0.3, points: [[0, -0.01, -0.04], [0, -0.07 * size, 0.03 * size], [0, -0.16 * size, 0.045 * size], [0, -0.24 * size, 0.03 * size]], radii: [0.034 * size, 0.03 * size, 0.022 * size, 0.01 * size] }],
  };
}

export interface AbdomenOptions {
  surface: SurfaceId;
  /** Colour of the dark bands. */
  dark: number;
  /** Way and radii as for a chain tail; each piece has a bone. */
  points: readonly Vec3[];
  radii: readonly number[];
  /** Dark bands as shares of the length. */
  bands: readonly (readonly [number, number])[];
  details?: readonly DetailDef[];
  form: string;
  coat: string;
  motion: string;
}

/**
 * Hind body of a bee with bands whose rims are crisp in every mode. Only the waist is skin. The rest is a tube of thin
 * sheets, one per band: sleeves around a skin this thick sink into it in places, bands of the skin itself run into each
 * other on a coarse grid, and a limb has six sides there.
 */
export function abdomen({ surface, dark, points, radii, bands, details, form, coat, motion }: AbdomenOptions): PartDef {
  const { color } = surfaceOf(surface);
  const pieces = points.length - 1;
  const ways = points.slice(1).map((p, i) => Math.hypot(p[0] - points[i][0], p[1] - points[i][1], p[2] - points[i][2]));
  const whole = ways.reduce((sum, way) => sum + way, 0);
  const starts = ways.map((_, i) => ways.slice(0, i).reduce((sum, way) => sum + way, 0) / whole);
  const pieceOf = (t: number): number => starts.reduce((found, from, i) => (t >= from - 1e-9 ? i : found), 0);
  /** Smooth curve through the given values, one per point. */
  const through = (values: readonly number[], t: number): number => {
    const i = Math.min(pieces - 1, pieceOf(t));
    const k = Math.min(1, Math.max(0, (t - starts[i]) / (ways[i] / whole)));
    const [a, b, c, d] = [values[Math.max(0, i - 1)], values[i], values[i + 1], values[Math.min(pieces, i + 2)]];
    return 0.5 * (2 * b + (c - a) * k + (2 * a - 5 * b + 4 * c - d) * k * k + (3 * b - a - 3 * c + d) * k * k * k);
  };
  const middle = (t: number): Vec3 => [0, through(points.map((p) => p[1]), t), through(points.map((p) => p[2]), t)];
  const AROUND = 14;
  const ring = (t: number, shrink = 1, back = 0): Vec3[] => {
    const [m, ahead] = [middle(t), middle(Math.min(1, t + 0.02))];
    const before = middle(Math.max(0, t - 0.02));
    const length = Math.hypot(ahead[1] - before[1], ahead[2] - before[2]) || 1;
    const [ty, tz] = [(ahead[1] - before[1]) / length, (ahead[2] - before[2]) / length];
    const r = Math.max(0.004, through(radii, t) * shrink);
    return Array.from({ length: AROUND + 1 }, (_, j): Vec3 => {
      const angle = (Math.PI * 2 * j) / AROUND;
      return [r * Math.cos(angle), m[1] + ty * back - tz * r * Math.sin(angle), m[2] + tz * back + ty * r * Math.sin(angle)];
    });
  };
  // The tube begins inside of the waist and changes its colour at every rim of a band.
  const begin = 0.5 * (ways[0] / whole);
  const cuts = [...new Set([begin, 1, ...bands.flat().filter((t) => t > begin)])].sort((a, b) => a - b);
  const sheets: DetailDef[] = cuts.slice(0, -1).map((from, c): DetailDef => {
    const to = cuts[c + 1];
    const steps = Math.max(2, Math.ceil((to - from) / 0.05));
    const shares = Array.from({ length: steps + 1 }, (_, k) => from + ((to - from) * k) / steps);
    const rows = shares.map((t) => ring(t));
    const bones = shares.map((t) => `seg${Math.min(pieces - 1, pieceOf(t))}`);
    if (to >= 1) {
      // A round end instead of a cut.
      const r = through(radii, 1);
      for (const angle of [30, 55, 75, 89]) {
        rows.push(ring(1, Math.cos(angle * RAD), r * Math.sin(angle * RAD)));
        bones.push(`seg${pieces - 1}`);
      }
    }
    const inBand = bands.some(([lo, hi]) => (from + to) / 2 > lo && (from + to) / 2 < hi);
    return { kind: 'sheet', bone: 'seg0', color: inBand ? dark : color, bones, rows };
  });
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.8, amplitude: 4 },
    bones: points.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: [{ kind: 'capsule', bone: 'seg0', from: points[0], to: middle(begin * 1.3), radii: [radii[0], through(radii, begin * 1.3) * 0.94] }],
    details: [...sheets, ...(details ?? [])],
  };
}
