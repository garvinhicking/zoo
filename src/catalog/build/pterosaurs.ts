import type { DetailDef, PartDef, Vec3, WingFold } from '../types';

/* Parts of a pterosaur: wings of skin that hang on one very long finger, and a long crest at the back of the head. */

const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);

export interface PteroWingsOptions {
  /** Colour of the skin and of its rear rim. */
  color: number;
  rim: number;
  /** Colour of arm and finger. */
  bone: number;
  size: number;
  form: string;
  coat: string;
}

/** Where the wrist lies along the span: there the arm ends and the one long finger begins. */
const WRIST = 1 / 3;
/** Depth of the leading edge at the wrist and at the tip, compared to the span. */
const [LEAD_WRIST, LEAD_TIP] = [0.09, -0.2];
/** How far back the skin reaches at the body. */
const ROOT = -0.4;
const ARCH = 0.05;

/**
 * Wings of a pterosaur, spread out flat like all wings: x along the span, z forwards. The arm reaches the wrist at a
 * third of the span, from there a single finger runs to the tip. The skin behind them is one long, narrow sail whose
 * rear rim runs in a hollow bow from the tip back to the hip. Each third hangs on one bone, so the wing folds.
 */
export function pteroWings({ color, rim, bone, size: s, form, coat }: PteroWingsOptions): PartDef {
  const span = 1.9 * s;
  const lead = (u: number): number => {
    if (u <= WRIST) return LEAD_WRIST * Math.sin((Math.PI / 2) * (u / WRIST));
    const v = (u - WRIST) / (1 - WRIST);
    return LEAD_WRIST + (LEAD_TIP - LEAD_WRIST) * v ** 1.5;
  };
  // Hollow rim: deep at the body, then quickly narrow, and pointed at the tip.
  const trail = (u: number): number => lead(u) + (ROOT - 0.02) * (1 - u) ** 1.7 - 0.06 * (1 - u);
  const arch = (u: number): number => (ARCH * Math.sin(Math.PI * ((u * 3) % 1))) / 3;
  const at = (u: number, back: number, lift = 0): Vec3 => [u * span, (arch(u) + 0.012) * span + lift, (lead(u) + back * (trail(u) - lead(u))) * span];
  const boneOf = (u: number) => (u < 1 / 3 - 1e-6 ? 'arm' : u < 2 / 3 - 1e-6 ? 'hand' : 'tip');
  const details: DetailDef[] = [];
  for (let k = 0; k < 3; k++) {
    const [from, to] = [k / 3, (k + 1) / 3];
    details.push({
      kind: 'sheet', bone: boneOf(from), color, tipColor: rim,
      rows: [0, 0.5, 1].map((back) => [0, 0.25, 0.5, 0.75, 1].map((t): Vec3 => at(from + (to - from) * t, back))),
    });
  }
  const dark = shade(bone, 0.85);
  const rod = (name: string, points: Vec3[], radii: number[]): void => void details.push({ kind: 'tube', bone: name, color: dark, points, radii: radii.map((r) => r * s) });
  const wrist = at(WRIST, 0, 0.006 * s);
  // Upper arm and forearm with the elbow a little behind the leading edge, then the finger along the edge to the tip.
  rod('arm', [[-0.04 * s, 0.01 * s, 0], [0.15 * span, (arch(0.15) + 0.02) * span, (lead(0.15) - 0.035) * span], wrist], [0.05, 0.042, 0.036]);
  rod('hand', [wrist, at(0.5, 0.02, 0.004 * s), at(2 / 3, 0.02, 0.004 * s)], [0.034, 0.028, 0.022]);
  rod('tip', [at(2 / 3, 0.02, 0.004 * s), at(0.84, 0.03, 0.004 * s), at(1, 0, 0.004 * s)], [0.022, 0.015, 0.005]);
  // Three small fingers with claws at the wrist.
  for (const [side, long] of [[-0.03, 0.1], [0, 0.12], [0.03, 0.1]] as const) {
    details.push({ kind: 'tube', bone: 'hand', color: 0xe8dcc0, points: [wrist, [wrist[0] + side * s, wrist[1] + 0.02 * s, wrist[2] + long * 0.6 * s], [wrist[0] + side * 1.6 * s, wrist[1] - 0.01 * s, wrist[2] + long * s]], radii: [0.02 * s, 0.014 * s, 0.003] });
  }
  // Folded like a walking pterosaur: the arm points down to the wrist, the long finger folds back from there in the
  // plane of the wing and lies along the flank, with its tip above the back.
  const fold: WingFold = { arm: [['z', -64], ['x', 12]], hand: [['y', 128]], tip: [['y', 10]], fit: 0, tall: true };
  return {
    traits: { form, surface: coat, motion: 'Schlagen langsam und weit beim Fliegen, im Stand zusammengelegt mit dem langen Finger nach oben' },
    surface: 'mouthInside',
    motion: { frequency: 0.45, amplitude: 13 },
    bones: [{ name: 'arm', at: [0, 0, 0] }, { name: 'hand', parent: 'arm', at: at(1 / 3, 0.02) }, { name: 'tip', parent: 'hand', at: at(2 / 3, 0.02) }],
    shapes: [],
    details,
    fold,
  };
}

/**
 * Crest of a pteranodon: a long blade that leaves the back of the head and points backwards and up. A closed blade and
 * not part of the skin, so that it stays thin and pointed on the coarsest grid. It sits where horns sit.
 */
export function headCrest(color: number, tip: number, size: number, form: string, coat: string): PartDef {
  const way: readonly (readonly [number, number])[] = [[-0.1, 0.06], [0.03, -0.1], [0.15, -0.32], [0.26, -0.56], [0.35, -0.8], [0.41, -1.0], [0.44, -1.12]];
  return {
    traits: { form, surface: coat, motion: 'Unbewegt' },
    surface: 'mouthInside',
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [{ name: 'base', at: [0, 0, 0] }],
    shapes: [],
    details: [{
      kind: 'limb', bone: 'base', color, tipColor: tip, gloss: 0.2,
      points: way.map(([y, z]): Vec3 => [0, y * size, z * size]),
      radii: [0.05, 0.05, 0.042, 0.034, 0.026, 0.016, 0.006].map((r) => r * size),
      widths: [0.1, 0.15, 0.155, 0.13, 0.095, 0.055, 0.012].map((w) => w * size),
      across: [[0, 0.92, 0.39], [1, 0, 0]],
    }],
    hornPlace: 'brow',
  };
}
