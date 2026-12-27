import { surfaceOf } from '../surfaces';
import type { DetailDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';
import { veil } from './fins';

/*
 * Parts of a seahorse. A body without legs lies level, whatever its species says; so this one is built upright between
 * its chest and its rump: the chest above the line of the back, the belly on it and the rump below.
 */

const shade = (hex: number, factor: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((hex >> shift) & 255) * factor)) << shift), 0);

/** Distance between chest and rump compared to an elephant: as short as it gets, so that the three parts stand above each other. */
const SPAN = 0.1;

export interface UprightBodyOptions {
  surface: SurfaceId;
  coat: string;
  /** Colour of the bony rings. */
  rings: number;
  /** Colour and paler rim of the small fin on the back. */
  fin: number;
  finTip: number;
  forms: readonly [string, string, string];
}

/** Middle [height, depth] and radii [half width, half height, half depth] of the three parts, each seen from its own bone. */
const CHEST = { at: [0.42, -0.2], radii: [0.3, 0.44, 0.3] } as const;
const BELLY = { at: [-0.02, 0.22], radii: [0.39, 0.5, 0.45] } as const;
const RUMP = { at: [-0.64, 0.4], radii: [0.27, 0.42, 0.27] } as const;
/** Height at which the body ends and the tail begins, seen from the bone of the rump. */
const STEM = -1.22;

/** A ring of bone around one part at the given share of its height, from -1 at its lower end to 1 at its upper one. */
function ring(bone: string, { at, radii }: { at: readonly [number, number]; radii: readonly [number, number, number] }, share: number, color: number): DetailDef {
  const wide = Math.sqrt(Math.max(0.05, 1 - share * share));
  const [rx, rz] = [radii[0] * wide - 0.006, radii[2] * wide - 0.006];
  return {
    kind: 'tube', bone, color,
    points: Array.from({ length: 15 }, (_, j): Vec3 => [Math.sin((j / 14) * 2 * Math.PI) * rx, at[0] + share * radii[1], at[1] + Math.cos((j / 14) * 2 * Math.PI) * rz]),
    radii: Array.from({ length: 15 }, () => 0.026),
  };
}

export function uprightBody({ surface, coat, rings, fin, finTip, forms }: UprightBodyOptions): { chest: PartDef; belly: PartDef; rump: PartDef } {
  const base = { surface, motion: { frequency: 0.3, amplitude: 1 }, bones: [] };
  const ball = (bone: string, { at, radii }: typeof CHEST | typeof BELLY | typeof RUMP): ShapeDef => ({ kind: 'ellipsoid', bone, center: [0, at[0], at[1]], radii });
  return {
    chest: {
      ...base,
      traits: { form: forms[0], surface: coat, motion: 'Hebt und senkt sich ruhig' },
      shapes: [ball('chest', CHEST)],
      details: [0.15, 0.6].map((share) => ring('chest', CHEST, share, rings)),
      chest: { legX: 0.2, neck: [0, CHEST.at[0] + 0.3, CHEST.at[1] + 0.04] },
    },
    belly: {
      ...base,
      traits: { form: forms[1], surface: coat, motion: 'Schwingt kaum nach' },
      shapes: [ball('spine', BELLY)],
      details: [
        ...[-0.5, -0.1, 0.3, 0.68].map((share) => ring('spine', BELLY, share, rings)),
        // The small fin on the back: a fan of thin skin whose rays point backwards.
        veil('spine', fin, finTip, [0, BELLY.at[0] + 0.34, BELLY.at[1] - 0.36], [0, BELLY.at[0] - 0.3, BELLY.at[1] - 0.4], [-0.5, -0.25, 0, 0.25, 0.5].map((a): Vec3 => [0, 0.32 * Math.sin(a) + 0.04, -0.34 * Math.cos(a)]), { wave: 0.03, rows: 4 }),
      ],
      span: SPAN,
    },
    rump: {
      ...base,
      traits: { form: forms[2], surface: coat, motion: 'Wiegt sich beim Schwimmen' },
      // Below the ball the body runs on downwards and gets thinner. This is body and not tail: whatever falls or lies down
      // comes to rest on its body, so the tail may only be the short curl at the end.
      shapes: [ball('pelvis', RUMP), { kind: 'capsule', bone: 'pelvis', from: [0, RUMP.at[0] - 0.2, RUMP.at[1]], to: [0, STEM, RUMP.at[1] + 0.02], radii: [0.2, 0.14] }],
      details: [
        ...[-0.45, 0.0, 0.42].map((share) => ring('pelvis', RUMP, share, rings)),
        ...[0.35, 0.7].map((t) => ring('pelvis', { at: [RUMP.at[0] - 0.2 + (STEM - RUMP.at[0] + 0.2) * t, RUMP.at[1] + 0.02 * t], radii: [0.2 - 0.06 * t, 1, 0.2 - 0.06 * t] }, 0, rings)),
      ],
      rump: { legX: 0.18, tail: [0, STEM + 0.02, RUMP.at[1] + 0.02] },
    },
  };
}

/**
 * Small fan of a fin that flutters beside the body instead of a leg. It has one bone, so its owner floats like a fish.
 * `lift` is how far above the lower flank it sits.
 */
export function gillFin(color: number, tip: number, size: number, lift: number, form: string): PartDef {
  const s = size;
  const rays = [-0.6, -0.3, 0, 0.3, 0.6].map((a): Vec3 => [0.24 * s, 0.3 * s * Math.sin(a), -0.34 * s * Math.cos(a)]);
  return {
    traits: { form, surface: 'Dünne Flossenhaut', motion: 'Flirrt schnell' },
    surface: 'mouthInside',
    motion: { frequency: 2.4, amplitude: 16 },
    bones: [{ name: 'upper', at: [0, lift, -0.06] }],
    shapes: [],
    details: [veil('upper', color, tip, [-0.08, lift + 0.1 * s, -0.04], [-0.08, lift - 0.1 * s, -0.06], rays, { wave: 0.02 * s })],
    standing: false,
  };
}

/** Ear that is a small fin: it stands off the head behind the eye and flutters. */
export function finEar(surface: SurfaceId, size: number, color: number, tip: number, form: string, coat: string): PartDef {
  const s = size;
  const rays = [-0.7, -0.35, 0, 0.35, 0.7].map((a): Vec3 => [0.2 * s * Math.cos(a) + 0.03 * s, 0.22 * s * Math.sin(a) + 0.05 * s, -0.16 * s * Math.cos(a)]);
  return {
    traits: { form, surface: coat, motion: 'Flirren' },
    surface,
    motion: { frequency: 1.6, amplitude: 12, ears: 'twitch' },
    bones: [{ name: 'base', at: [0, 0, 0] }, { name: 'tip', parent: 'base', at: [0.04 * s, 0.02 * s, -0.02 * s] }],
    shapes: [],
    details: [veil('tip', color, tip, [-0.03, 0.07 * s, 0], [-0.03, -0.07 * s, -0.02 * s], rays, { wave: 0.015 * s })],
  };
}

export interface TubeSnoutOptions {
  surface: SurfaceId;
  /** Length and radius of the tube in metres. */
  length: number;
  radius: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Mouth of a seahorse: a long tube with a small, round opening at its end. It has no jaw and no room for a tongue. The
 * tube is thinner than the grid and therefore a detail; only its root is skin.
 */
export function tubeSnout({ surface, length: l, radius: r, form, coat, motion }: TubeSnoutOptions): PartDef {
  const { color } = surfaceOf(surface);
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.7, amplitude: 2 },
    bones: [{ name: 'snout', at: [0, 0, 0] }],
    blend: 0.08,
    shapes: [{ kind: 'capsule', bone: 'snout', from: [0, 0.01, -0.08], to: [0, 0, 0.06], radii: [r * 1.5, r * 1.2] }],
    details: [
      // Slightly waisted, with a lip that flares at the end.
      { kind: 'limb', bone: 'snout', color, gloss: 0.2, points: [[0, 0, 0], [0, 0, l * 0.3], [0, 0, l * 0.62], [0, 0, l * 0.86], [0, 0, l * 0.96], [0, 0, l]], radii: [r * 1.15, r, r * 0.9, r * 0.9, r * 1.06, r * 0.98] },
      { kind: 'ball', bone: 'snout', color: shade(color, 0.42), center: [0, 0, l], radii: [r * 0.6, r * 0.6, 0.012] },
    ],
    noseAnchor: { bone: 'snout', at: [0, r * 0.8, l * 0.2] },
  };
}

/** Little crown of a seahorse: short prongs in a ring on top of the head, each with a round knob. */
export function coronet(color: number, tip: number, size: number, form: string, coat: string): PartDef {
  const s = size;
  const prong = (angle: number, lean: number, long: number): DetailDef => {
    const [dx, dz] = [Math.sin(angle) * lean, Math.cos(angle) * lean];
    return {
      kind: 'limb', bone: 'base', color, tipColor: tip, gloss: 0.3,
      points: [[dx * 0.2 * s, -0.06 * s, dz * 0.2 * s], [dx * 0.5 * s, long * 0.4 * s, dz * 0.5 * s], [dx * 0.85 * s, long * 0.82 * s, dz * 0.85 * s], [dx * s, long * s, dz * s], [dx * 1.04 * s, long * 1.12 * s, dz * 1.04 * s]],
      radii: [0.04, 0.034, 0.03, 0.044, 0.02].map((radius) => radius * s),
    };
  };
  return {
    traits: { form, surface: coat, motion: 'Unbewegt' },
    surface: 'mouthInside',
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [{ name: 'base', at: [0, 0, 0] }],
    shapes: [],
    details: [
      { kind: 'limb', bone: 'base', color, gloss: 0.3, points: [[0, -0.08 * s, 0], [0, 0.0, 0], [0, 0.07 * s, 0]], radii: [0.1 * s, 0.1 * s, 0.07 * s] },
      prong(0, 0.0, 0.3), ...[0.25, 0.75, 1.25, 1.75].map((turn) => prong(turn * Math.PI, 0.17, 0.22)),
    ],
    hornPlace: 'brow',
  };
}
