import type { DetailDef, PartDef, SurfaceId, Vec3 } from '../types';

/* Parts of a turkey cock: the upright fan of its tail and the bare, red skin that hangs from its head. */

const unit = ([x, y, z]: Vec3): Vec3 => {
  const length = Math.hypot(x, y, z) || 1;
  return [x / length, y / length, z / length];
};
const cross = (a: Vec3, b: Vec3): Vec3 => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const add = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + b[0] * t, a[1] + b[1] * t, a[2] + b[2] * t];
const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);

export interface FanTailOptions {
  surface: SurfaceId;
  size?: number;
  /** Colour of the feathers, of the dark band near their end and of the pale rim. */
  color: number;
  band: number;
  rim: number;
  form: string;
  coat: string;
  motion?: string;
}

/**
 * Tail of a turkey cock: broad feathers that stand up behind the back as half a wheel. The wheel is a shallow funnel
 * that opens to the rear, with the feathers at the sides swept back: flat, it would be a line from the side. Every
 * feather is three sheets, because the dark band and the pale rim have to end sharply.
 */
export function fanTail({ surface, size: s = 1, color, band, rim, form, coat, motion = 'Schlägt das Rad und zittert' }: FanTailOptions): PartDef {
  const at: Vec3[] = [[0, 0, 0.12 * s], [0, 0.0, -0.1 * s], [0, 0.0, -0.26 * s]];
  const radii = [0.2, 0.15, 0.09].map((r) => r * s);
  const details: DetailDef[] = [];
  const count = 15;
  for (let i = 0; i < count; i++) {
    const u = (i / (count - 1)) * 2 - 1;
    const a = u * 1.85;
    const dir = unit([Math.sin(a), Math.cos(a) + 0.12, -0.3 - 0.42 * Math.sin(a) ** 2]);
    // The side of the feather that faces the front of the animal.
    const face = unit(add([0, 0, 1], dir, -dir[2]));
    const across = unit(cross(dir, face));
    const root: Vec3 = [Math.sin(a) * 0.1 * s, (0.03 + 0.07 * Math.cos(a)) * s, -0.04 * s];
    const long = 1.12 * s * (1 - 0.06 * u * u);
    const wide = 0.2 * s;
    const dark = i % 2 ? 0.86 : 1;
    // Neighbours overlap like shingles: one edge of every feather is lifted towards the front.
    const point = (t: number, w: number, e: number, lift: number): Vec3 => add(add(add(root, dir, long * t), across, wide * w * e), face, wide * 0.14 * w * e + lift);
    const strip = (stations: readonly (readonly [number, number])[], own: number, tip: number, lift: number): DetailDef => ({ kind: 'sheet', bone: 'seg1', color: own, tipColor: tip, rows: stations.map(([t, w]) => [-1, 1].map((e) => point(t, w, e, lift))) });
    details.push(
      strip([[0, 0.3], [0.4, 0.8], [0.74, 1]], shade(color, dark), shade(color, dark * 0.8), 0),
      strip([[0.72, 1], [0.8, 1.02], [0.88, 1]], band, band, 0.004 * s),
      strip([[0.87, 1], [0.95, 0.92], [1, 0.6]], rim, rim, 0.008 * s),
    );
  }
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.5, amplitude: 6 },
    bones: at.slice(0, -1).map((p, i) => ({ name: `seg${i}`, parent: i > 0 ? `seg${i - 1}` : undefined, at: p })),
    shapes: at.slice(0, -1).map((p, i) => ({ kind: 'capsule', bone: `seg${i}`, from: p, to: at[i + 1], radii: [radii[i], radii[i + 1]] })),
    details,
  };
}

/**
 * Bare skin on the head of a turkey cock for a head made by `skull` whose cranium has the radii `x`, `y` and `z`: the
 * snood that hangs from the forehead over the beak, the wattle below the chin and a row of warts down the throat.
 * All of it is closed detail in one colour; as skin it would dye the small head.
 */
export function wattles([, y, z]: Vec3, color: number, dark: number): DetailDef[] {
  const blade = (points: Vec3[], radii: number[], widths: number[], tip = color): DetailDef => ({ kind: 'limb', bone: 'head', color, tipColor: tip, gloss: 0.25, points, radii, widths, across: [[1, 0, 0], [0, 0, 1]] });
  return [
    // The snood starts between the eyes and hangs down beside the beak.
    { kind: 'limb', bone: 'head', color, tipColor: dark, gloss: 0.25, points: [[0, y * 0.5, z * 0.9], [0.01, y * 0.42, z * 1.34], [0.04, y * 0.05, z * 1.62], [0.07, -y * 0.55, z * 1.66], [0.075, -y * 1.0, z * 1.6]], radii: [0.03, 0.034, 0.03, 0.026, 0.016] },
    // The wattle: a flat lobe that hangs from chin and throat.
    blade([[0, -y * 0.45, z * 0.95], [0, -y * 1.0, z * 0.98], [0, -y * 1.7, z * 0.9], [0, -y * 2.25, z * 0.74], [0, -y * 2.55, z * 0.58]], [0.05, 0.085, 0.1, 0.08, 0.03], [0.028, 0.034, 0.036, 0.03, 0.014], dark),
    // Warts down the throat, each a round bead that sits half in the skin.
    ...[[0.07, -1.5, 0.5, 0.05], [-0.07, -1.75, 0.42, 0.05], [0.06, -2.1, 0.36, 0.046], [-0.06, -2.4, 0.3, 0.042]].map(([px, py, pz, r]): DetailDef => ({ kind: 'ball', bone: 'head', color: dark, center: [px, y * py, z * pz], radii: [r, r, r] })),
  ];
}
