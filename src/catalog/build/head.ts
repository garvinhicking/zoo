import { surfaceOf } from '../surfaces';
import { dentition } from '../teeth';
import type { DetailDef, EyeDef, HeadDef, PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

export interface SkullOptions {
  surface: SurfaceId;
  /** Radii of the cranium. */
  size: Vec3;
  /** From the start of the neck to the head. */
  at: Vec3;
  neck: readonly [number, number, number];
  /** Ways off the straight line, see `HeadDef.neckCurve`. */
  curve?: HeadDef['neckCurve'];
  /** Further shapes, such as a mane or a crest. */
  extra?: readonly ShapeDef[];
  details?: readonly DetailDef[];
  anchors?: Partial<HeadDef>;
  form: string;
  coat: string;
  motion?: string;
}

export function skull({ surface, size: [x, y, z], at, neck, curve, extra = [], details, anchors, form, coat, motion = 'Nickt ruhig' }: SkullOptions): PartDef {
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency: 0.24, amplitude: 1 },
    bones: [],
    shapes: [
      { kind: 'ellipsoid', bone: 'head', center: [0, y * 0.3, z * 0.25], radii: [x, y, z] },
      { kind: 'ellipsoid', bone: 'head', center: [0, -y * 0.2, z * 0.5], radii: [x * 0.84, y * 0.78, z * 0.8] },
      ...extra,
    ],
    details,
    head: {
      at,
      neckRadii: neck,
      neckCurve: curve,
      eyesSide: [x * 0.42, y * 0.35, z * 0.55],
      eyesFront: [x * 0.4, y * 0.42, z * 0.75],
      ear: [x * 0.4, y * 0.75, z * 0.05],
      mouth: [0, -y * 0.24, z * 0.85],
      nose: [0, y * 0.05, z * 1.1],
      brow: [0, y * 0.6, z * 0.5],
      ...anchors,
    },
  };
}

export interface HorseHeadOptions {
  surface: SurfaceId;
  /** Size compared to a horse. */
  size?: number;
  at: Vec3;
  neck: readonly [number, number, number];
  curve?: HeadDef['neckCurve'];
  /** Degrees by which the nose points down. */
  tilt?: number;
  /** Surface of the face, if it differs from the neck, which keeps `surface`. */
  skin?: SurfaceId;
  /** Depth of the jowl compared to a horse; a zebra has a heavier one. */
  jowl?: number;
  /** Length of the face compared to a horse. */
  face?: number;
  form: string;
  coat: string;
}

/**
 * Head of a horse: a small cranium, a deep round jowl behind a straight line of the nose, and a long face that narrows
 * towards the mouth. The face belongs to the head, so that only its soft end opens, see `softMouth`.
 */
export function horseHead({ surface, skin, size: k = 1, at, neck, curve, tilt = 38, jowl = 1, face = 1, form, coat }: HorseHeadOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k * (z > 0.2 ? face : 1)];
  const long = 0.6 * face;
  return {
    traits: { form, surface: coat, motion: 'Nickt ruhig' },
    surface,
    motion: { frequency: 0.24, amplitude: 1 },
    bones: [],
    shapes: [
      { kind: 'ellipsoid', bone: 'head', center: p(0, 0.02, 0.08), radii: [0.2 * k, 0.205 * k, 0.25 * k], surface: skin },
      // Jowl: the deep, round plate of the lower jaw below the eye.
      { kind: 'ellipsoid', bone: 'head', center: p(0, -0.15 * jowl, 0.1), radii: [0.15 * k, 0.2 * k * jowl, 0.2 * k], surface: skin },
      // Bones of the nose and the bars of the lower jaw; between them the face narrows.
      { kind: 'capsule', bone: 'head', from: p(0, 0.045, 0.14), to: p(0, 0.01, 0.6), radii: [0.15 * k, 0.1 * k], surface: skin },
      { kind: 'capsule', bone: 'head', from: p(0, -0.2 * jowl, 0.16), to: p(0, -0.075, 0.56), radii: [0.11 * k, 0.08 * k], surface: skin },
    ],
    head: {
      at, neckRadii: neck, neckCurve: curve, tilt,
      eyesSide: p(0.1, 0.1, 0.19), eyesFront: p(0.1, 0.1, 0.22),
      // At the sides of the poll and not on top of it: two ears that start side by side fuse into one block on the coarse grid.
      ear: p(0.11, 0.125, -0.04),
      mouth: [0, -0.03 * k, long * k],
      nose: [0, 0.02 * k, (long + 0.2) * k],
      brow: p(0, 0.12, 0.2),
    },
  };
}

export interface SoftMouthOptions {
  surface: SurfaceId;
  /** Size compared to a horse. */
  size?: number;
  /** Colour of the bare skin around lips and nostrils. */
  lips?: SurfaceId;
  /** See `JawDef.lip`. */
  lip?: number;
  open?: number;
  amplitude?: number;
  frequency?: number;
  form: string;
  coat: string;
  motion: string;
}

/** Soft end of a long face: wide, a little thicker than the face behind it, with a short gap between the lips. */
export function softMouth({ surface, lips = surface, lip, size: k = 1, open = 0, amplitude = 1.5, frequency = 0.3, form, coat, motion }: SoftMouthOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency, amplitude, open },
    jaw: { bone: 'jaw', hinge: p(0, -0.035, 0.03), restAngle: 34, lip },
    bones: [
      { name: 'snout', at: p(0, 0.04, 0) },
      { name: 'jaw', at: p(0, -0.035, 0.03) },
    ],
    blend: 0.12,
    shapes: [
      { kind: 'capsule', bone: 'snout', from: p(0, 0.035, -0.05), to: p(0, 0.02, 0.16), radii: [0.105 * k, 0.1 * k], surface: lips },
      // Wings of the nostrils make the end wider than high.
      { kind: 'ellipsoid', bone: 'snout', center: p(0.062, 0.035, 0.15), radii: [0.07 * k, 0.075 * k, 0.085 * k], surface: lips },
      { kind: 'ellipsoid', bone: 'snout', center: p(-0.062, 0.035, 0.15), radii: [0.07 * k, 0.075 * k, 0.085 * k], surface: lips },
      { kind: 'capsule', bone: 'jaw', from: p(0, -0.08, -0.04), to: p(0, -0.07, 0.125), radii: [0.09 * k, 0.08 * k], surface: lips },
    ],
    details: [
      ...dentition({ bone: 'snout', y: -0.03 * k, up: -1, length: 0.022, notches: 7, back: [0.06 * k, 0.07 * k], corner: [0.055 * k, 0.15 * k], front: { radius: 0.05 * k, z: 0.19 * k } }),
      ...dentition({ bone: 'jaw', y: -0.04 * k, up: 1, length: 0.02, notches: 7, back: [0.052 * k, 0.07 * k], corner: [0.048 * k, 0.13 * k], front: { radius: 0.042 * k, z: 0.165 * k } }),
    ],
    bed: { points: [p(0, -0.05, 0.02), p(0, -0.045, 0.07), p(0, -0.042, 0.11), p(0, -0.042, 0.15), p(0, -0.045, 0.175)], widths: [0.05, 0.052, 0.05, 0.044, 0.034].map((v) => v * k), thickness: 0.022 * k },
    noseAnchor: { bone: 'snout', at: p(0, 0.05, 0.14) },
  };
}

export function eyes(placement: EyeDef['placement'], radius: number, color: number, lidColor: number, form: string, options: { yaw?: number; frequency?: number; look?: string; bulge?: number; stalk?: EyeDef['stalk']; plain?: true; sunk?: number; glint?: true } = {}): PartDef {
  const { yaw = placement === 'front' ? 26 : 74, frequency = 0.25, look = 'Runde Pupille', bulge = 1.15, stalk, plain, sunk, glint } = options;
  return {
    traits: { form, surface: look, motion: frequency > 0.2 ? 'Blinzeln häufiger' : 'Blinzeln selten' },
    surface: 'mouthInside',
    motion: { frequency, amplitude: 90 },
    bones: [],
    shapes: [],
    eye: { placement, yaw, radius, color, lidColor, bulge: [radius * bulge, radius * bulge, radius * bulge], stalk, plain, sunk, glint },
  };
}

export interface MuzzleOptions {
  surface: SurfaceId;
  lips?: SurfaceId;
  /** Width and height, and length, compared to a dog. */
  width: number;
  length: number;
  /** Length of the canines in metres, 0 for none. */
  canine?: number;
  open: number;
  amplitude?: number;
  frequency?: number;
  form: string;
  coat: string;
  motion: string;
  details?: readonly DetailDef[];
  /** Radius of the snout at its front compared to a dog; more than 1.6 makes it wider in front than behind. */
  flare?: number;
  /** Radius of two lobes at the corners of the front, compared to the width: the box of a hippo. */
  lobes?: number;
  /** Round whisker pads instead of long lips, and a small chin: the face of a cat. */
  pads?: boolean;
  /** Length of the lower canines in metres, if they differ from the upper ones. */
  tusks?: number;
  /** How widely the snout fuses with the head, if not as usual. */
  blend?: number;
  /** Height of the lower jaw compared to the usual one; less keeps a wide jaw from hanging like a pouch. */
  chin?: number;
  /** Lower jaw as wide and as long as the snout above it, with a flat underside: the jaw of a hippo. A round one hangs below a wide snout like a pouch. */
  heavy?: boolean;
}

/** Snout with a lower jaw, teeth and room for a tongue. */
export function muzzle(o: MuzzleOptions): PartDef {
  const { width: w, length: l, surface, lips = surface, canine = 0, flare = 1, lobes = 0, pads = false, tusks = canine * 0.92, chin = 1, heavy = false } = o;
  const p = (x: number, y: number, z: number): Vec3 => [x * w, y * w, z * l];
  const tip = 0.55 * l;
  const roomy = l >= 0.6;
  const front = Math.min(0.32, 0.17 * flare) * w;
  const corner = (x: number, y: number, z: number, bone: string, r: number): ShapeDef => ({ kind: 'ellipsoid', bone, center: p(x, y, z), radii: [r * w, r * w, Math.max(r * w, r * l * 0.9)] });
  const cheeks: ShapeDef[] = pads
    ? [corner(0.1, -0.01, 0.5, 'snout', 0.125), corner(-0.1, -0.01, 0.5, 'snout', 0.125)]
    : [
        { kind: 'capsule', bone: 'snout', from: p(0.13, -0.03, 0.12), to: p(0.085, -0.03, 0.57), radii: [0.1 * w, 0.078 * w], surface: lips },
        { kind: 'capsule', bone: 'snout', from: p(-0.13, -0.03, 0.12), to: p(-0.085, -0.03, 0.57), radii: [0.1 * w, 0.078 * w], surface: lips },
      ];
  const box: ShapeDef[] = lobes > 0 && !heavy
    ? [corner(0.26 - lobes * 0.5, 0.07, 0.46, 'snout', lobes), corner(-0.26 + lobes * 0.5, 0.07, 0.46, 'snout', lobes), corner(0.24 - lobes * 0.5, -0.12 * chin, 0.42, 'jaw', lobes * 0.6 * chin), corner(-0.24 + lobes * 0.5, -0.12 * chin, 0.42, 'jaw', lobes * 0.6 * chin)]
    : [];
  const slab = (bone: string, x: number, y: number, z: number, rx: number, ry: number, rz: number): ShapeDef => ({ kind: 'ellipsoid', bone, center: p(x, y, z), radii: [rx * w, ry * w, rz * l] });
  // The box of a hippo: a flat slab above and one below the lips, both wider than high and widest at their front corners.
  // Balls of one size stacked on each other give a round lump instead, which hides the eyes from the front.
  const block: ShapeDef[] = heavy ? [
    { kind: 'capsule', bone: 'snout', from: p(0, 0.1, 0), to: p(0, 0.085, 0.45), radii: [0.27 * w, 0.25 * w] },
    slab('snout', 0, 0.085, 0.5, 0.385, 0.165, 0.4),
    slab('snout', 0.22, 0.08, 0.66, 0.165, 0.16, 0.27), slab('snout', -0.22, 0.08, 0.66, 0.165, 0.16, 0.27),
    slab('jaw', 0, -0.115, 0.42, 0.35, 0.16 * chin, 0.46),
    slab('jaw', 0.2, -0.115, 0.62, 0.15, 0.145 * chin, 0.25), slab('jaw', -0.2, -0.115, 0.62, 0.15, 0.145 * chin, 0.25),
    // Two flat mounds on top of the end carry the nostrils.
    slab('snout', 0.15, 0.225, 0.7, 0.085, 0.045, 0.14), slab('snout', -0.15, 0.225, 0.7, 0.085, 0.045, 0.14),
  ] : [];
  return {
    traits: { form: o.form, surface: o.coat, motion: o.motion },
    surface,
    motion: { frequency: o.frequency ?? 0.3, amplitude: o.amplitude ?? 2, open: o.open },
    jaw: { bone: 'jaw', hinge: p(0, -0.06, 0.04), restAngle: 34, fine: roomy },
    bones: [
      { name: 'snout', at: p(0, 0.1, 0) },
      { name: 'jaw', at: p(0, -0.06, 0.04) },
    ],
    blend: o.blend,
    shapes: heavy ? [block[0], ...cheeks, ...block.slice(1)] : [
      { kind: 'capsule', bone: 'snout', from: p(0, 0.1, 0), to: p(0, 0.06, 0.6), radii: [0.27 * w, front] },
      ...cheeks,
      { kind: 'capsule', bone: 'jaw', from: p(0, -0.13, 0.02), to: p(0, -0.12, pads ? 0.5 : 0.55), radii: [0.21 * w * (0.5 + 0.5 * chin), (pads ? 0.11 : 0.14) * Math.max(1, flare * 0.8) * w * chin] },
      ...box,
    ],
    details: [
      ...dentition({
        bone: 'snout', y: -0.06 * w, up: -1, length: 0.03, notches: 13, back: [0.115 * w, 0.17 * l], corner: [0.072 * w, tip * 0.9],
        front: { radius: 0.055 * w, z: tip * 0.97 }, canine: canine > 0 ? { x: 0.06 * w, z: tip * 0.96, length: canine, width: canine * 0.27 } : undefined,
      }),
      ...dentition({
        bone: 'jaw', y: -0.06 * w, up: 1, length: 0.025, notches: 13, back: [0.09 * w, 0.16 * l], corner: [0.054 * w, tip * 0.88],
        front: { radius: 0.04 * w, z: tip * 0.95 }, canine: tusks > 0 ? { x: (lobes > 0 ? 0.11 : 0.045) * w, z: tip * 0.98, length: tusks, width: Math.max(canine, tusks * 0.8) * 0.24 } : undefined,
      }),
      ...(o.details ?? []),
    ],
    bed: {
      points: [p(0, -0.07, 0.1), p(0, -0.05, 0.2), p(0, -0.042, 0.3), p(0, -0.038, 0.38), p(0, -0.036, 0.46), p(0, -0.038, 0.52), p(0, -0.044, 0.55)],
      widths: [0.05, 0.058, 0.053, 0.046, 0.042, 0.039, 0.034].map((v) => v * w), thickness: 0.03 * w,
    },
    noseAnchor: { bone: 'snout', at: heavy ? p(0, 0.27, 0.66) : p(0, 0.13, 0.72) },
  };
}

export interface LipMouthOptions {
  surface: SurfaceId;
  lips?: SurfaceId;
  /** Size compared to a human. */
  size?: number;
  /** How far the chin stands out compared to a human. */
  chin?: number;
  open?: number;
  amplitude?: number;
  frequency?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Mouth of a human: two lips in a flat face and a chin below them. The hinge lies just behind the lips, so that the gap between
 * them is as wide as a mouth; a jaw that reaches back cuts the whole face in two. Only the lower lip moves, the chin stays.
 * Like a muzzle it begins inside of the head and reaches about 0.2 m forwards.
 */
export function lipMouth({ surface, lips = surface, size: k = 1, chin = 1, open = 0, amplitude = 2, frequency = 0.3, form, coat, motion }: LipMouthOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency, amplitude, open },
    // The anchor of the mouth lies just below the skin of the face, and so does the hinge: the gap is only as deep as the lips.
    jaw: { bone: 'jaw', hinge: p(0, -0.012, 0), restAngle: 34, lip: -0.5 },
    bones: [
      { name: 'snout', at: p(0, 0.03, -0.06) },
      { name: 'jaw', at: p(0, -0.012, 0) },
    ],
    blend: 0.05,
    shapes: [
      // Capsules, because whiskers and beards of other species grow along the first capsule of snout and jaw. They stay in the
      // face: whatever stands out here becomes a snout in profile.
      { kind: 'capsule', bone: 'snout', from: p(0, 0.035, -0.09), to: p(0, 0.035, -0.03), radii: [0.05 * k, 0.04 * k] },
      // The chin fills the face below the lips up to the line of the forehead.
      { kind: 'capsule', bone: 'jaw', from: p(0, -0.13, -0.1), to: p(0, -0.125, -0.07 + 0.03 * chin), radii: [0.075 * k, 0.062 * k] },
      { kind: 'ellipsoid', bone: 'jaw', center: p(0, -0.04, -0.045), radii: p(0.055, 0.028, 0.045) },
    ],
    // A smile: the line of the mouth as a row of flat marks in the red of the lips, which find the skin by themselves and overlap
    // to one curve. Lips as shapes smear into a dark patch on a coarse grid, and the gap alone is hardly seen there.
    details: Array.from({ length: 19 }, (_, i): DetailDef => {
      const u = i / 9 - 1;
      return { kind: 'stud', bone: 'snout', color: surfaceOf(lips).color, from: p(0.1 * u, -0.012 + 0.042 * u * u, -0.03), yaw: 24 * u, radii: [0.014 * k, (0.0125 - 0.0055 * u * u) * k, 0.006] };
    }),
    bed: { points: [p(0, -0.035, -0.07), p(0, -0.03, -0.03), p(0, -0.03, 0)], widths: [0.045, 0.045, 0.035].map((v) => v * k), thickness: 0.02 * k },
    noseAnchor: { bone: 'snout', at: p(0, 0.125, -0.02) },
  };
}

export interface CatMouthOptions {
  surface: SurfaceId;
  /** Surface of the bridge of the nose, if it is that of the head and not that of the pads. */
  bridge?: SurfaceId;
  /** Width and length compared to a dog; a cat is short and wide here. */
  width: number;
  length: number;
  /** Height of the bridge of the nose compared to a house cat: a lion has a high, straight one. */
  high?: number;
  /** Size of the chin compared to a house cat. */
  chin?: number;
  canine?: number;
  /** Where the lips part, as a share of the length. Flat faces need it far in front, or the gap runs across the whole face. */
  hinge?: number;
  open?: number;
  amplitude?: number;
  frequency?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Face of a cat: two round whisker pads side by side, a wide bridge of the nose that runs up into the forehead,
 * and a small chin that stays behind the pads. A chin as far out as the pads reads as the mouth of a puppet.
 */
export function catMouth({ surface, bridge = surface, width: w, length: l, high = 1, chin = 1, canine = 0, hinge = 0.2, open = 0, amplitude = 2, frequency = 0.3, form, coat, motion }: CatMouthOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * w, y * w, z * l];
  const pad = Math.max(0.125 * w, 0.2 * l);
  const tip = 0.5 * l;
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: { frequency, amplitude, open },
    // The hinge lies well in front of the cheeks: the gap between the lips is short and does not cut the face in two.
    jaw: { bone: 'jaw', hinge: p(0, -0.07, hinge), restAngle: 34 },
    bones: [
      { name: 'snout', at: p(0, 0.1, 0) },
      { name: 'jaw', at: p(0, -0.07, hinge) },
    ],
    shapes: [
      // Whiskers grow from the first shape of the snout, so it lies between the pads.
      { kind: 'capsule', bone: 'snout', from: p(0, 0.0, 0), to: p(0, 0.0, 0.5), radii: [0.12 * w, 0.1 * w] },
      { kind: 'capsule', bone: 'snout', from: p(0, 0.13 * high + 0.05, -0.2), to: p(0, 0.07 * high + 0.03, 0.5), radii: [0.19 * w, 0.115 * w], surface: bridge },
      { kind: 'ellipsoid', bone: 'snout', center: p(0.1, -0.005, 0.5), radii: [0.135 * w, 0.115 * w, pad] },
      { kind: 'ellipsoid', bone: 'snout', center: p(-0.1, -0.005, 0.5), radii: [0.135 * w, 0.115 * w, pad] },
      // Only the chin: a jaw that reaches back below the cheeks draws a crease across the whole face.
      { kind: 'capsule', bone: 'jaw', from: p(0, -0.12, Math.max(0, hinge - 0.12)), to: p(0, -0.12, 0.3 + 0.1 * chin), radii: [0.12 * w, 0.085 * w * chin] },
    ],
    details: [
      ...dentition({
        bone: 'snout', y: -0.07 * w, up: -1, length: 0.022, notches: 9, back: [0.1 * w, 0.14 * l], corner: [0.07 * w, tip * 0.8],
        front: { radius: 0.05 * w, z: tip * 0.86 }, canine: canine > 0 ? { x: 0.055 * w, z: tip * 0.88, length: canine, width: canine * 0.27 } : undefined,
      }),
      ...dentition({
        bone: 'jaw', y: -0.07 * w, up: 1, length: 0.018, notches: 9, back: [0.085 * w, 0.14 * l], corner: [0.055 * w, tip * 0.7],
        front: { radius: 0.04 * w, z: tip * 0.76 }, canine: canine > 0 ? { x: 0.042 * w, z: tip * 0.8, length: canine * 0.8, width: canine * 0.22 } : undefined,
      }),
    ],
    bed: {
      points: [p(0, -0.085, 0.08), p(0, -0.07, 0.18), p(0, -0.062, 0.28), p(0, -0.058, 0.36), p(0, -0.056, 0.42), p(0, -0.058, 0.47), p(0, -0.064, 0.5)],
      widths: [0.05, 0.058, 0.053, 0.046, 0.042, 0.039, 0.034].map((v) => v * w), thickness: 0.028 * w,
    },
    noseAnchor: { bone: 'snout', at: p(0, 0.06 * high + 0.04, 0.6) },
  };
}

export interface BeakOptions {
  surface: SurfaceId;
  length: number;
  width: number;
  /** How far the tip bends down. From 0.12 on the tip is a hook of its own that reaches over the lower beak. */
  hook: number;
  /** Height of the upper beak at its root compared to its width; a bird of prey has a high one. */
  deep?: number;
  /** Colour of the hook, if not that of the beak. */
  tip?: number;
  form: string;
  coat?: string;
  open?: number;
  /** Moves the hinge forwards: the cleft then stays in the beak instead of crossing a flat face. */
  hinge?: number;
  /** Surface of the lower beak, if it should vanish in the face. */
  chin?: SurfaceId;
  /** See `JawDef.lip`. */
  lip?: number;
}

export function beak({ surface, chin, length, width, hook, deep = 1, tip, form, coat = 'Glattes Horn', open = 5, hinge = 0, lip }: BeakOptions): PartDef {
  // The first part of the beak is hidden inside of the head.
  const [l, w] = [length * 1.3 + 0.06, width * 1.1];
  const hooked = hook >= 0.12;
  const high = w * deep;
  // The lips meet at the height of the hinge and everything below is cut away there, so a hook has to be a piece of its own.
  const claw: DetailDef[] = hooked
    ? [{
        kind: 'limb', bone: 'snout', color: surfaceOf(surface).color, tipColor: tip, gloss: 0.45, flat: 0.8,
        // The hook grows thick out of the beak and ends bluntly: a thin, long tip hangs there like a loose tooth.
        points: [[0, high * 0.5, l * 0.5], [0, high * 0.42, l * 0.82], [0, high * 0.14, l * 1.0], [0, -hook * 0.28, l * 1.01], [0, -hook * 0.6, l * 0.95]],
        radii: [high * 0.6, high * 0.56, w * 0.6, w * 0.48, w * 0.2],
      }]
    : [];
  return {
    traits: { form, surface: coat, motion: 'Klappert gelegentlich' },
    blend: 0.05,
    surface,
    motion: { frequency: 0.5, amplitude: open * 0.8, open },
    jaw: { bone: 'jaw', hinge: [0, -0.02, hinge], restAngle: 34, lip },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, -0.02, hinge] },
    ],
    shapes: hooked
      ? [
          { kind: 'capsule', bone: 'snout', from: [0, high * 0.55 - 0.02, -0.06], to: [0, high * 0.5 - 0.02, l * 0.5], radii: [high, high * 0.82] },
          { kind: 'capsule', bone: 'snout', from: [0, high * 0.5 - 0.02, l * 0.5], to: [0, high * 0.2, l * 0.9], radii: [high * 0.82, high * 0.42] },
          { kind: 'capsule', bone: 'jaw', from: [0, -0.07, hinge - 0.05], to: [0, -0.05, l * 0.74], radii: [w * 0.7, w * 0.24], surface: chin },
        ]
      : [
          { kind: 'capsule', bone: 'snout', from: [0, 0.03 + (deep - 1) * w * 0.5, -0.06], to: [0, 0.03 - hook * 0.3, l * 0.7], radii: [high, w * 0.55] },
          { kind: 'capsule', bone: 'snout', from: [0, 0.03 - hook * 0.3, l * 0.7], to: [0, -hook, l], radii: [w * 0.55, w * 0.16] },
          { kind: 'capsule', bone: 'jaw', from: [0, -0.06, hinge - 0.05], to: [0, -0.05, l * 0.72], radii: [w * 0.8, w * 0.28] },
        ],
    details: claw,
    bed: { points: [[0, -0.045, hinge + 0.02], [0, -0.035, Math.max(hinge + 0.03, l * 0.3)], [0, -0.034, Math.max(hinge + 0.05, l * 0.62)]], widths: [w * 0.5, w * 0.36, w * 0.16], thickness: w * 0.14 },
    noseAnchor: { bone: 'snout', at: [0, 0.03 + high * 0.7, l * 0.25] },
  };
}

export interface BentBeakOptions {
  surface: SurfaceId;
  /** Colour of the outer half. */
  tip: number;
  length: number;
  width: number;
  /** How far the tip lies below the root. */
  bend: number;
  form: string;
  coat: string;
}

/** Beak that is bent down in its middle, like that of a flamingo. What lies below the lips is a detail, as with a hook. */
export function bentBeak({ surface, tip, length: l, width: w, bend, form, coat }: BentBeakOptions): PartDef {
  const { color } = surfaceOf(surface);
  const limb = (bone: string, own: number, points: Vec3[], radii: number[], flat = 0.9): DetailDef => ({ kind: 'limb', bone, color: own, gloss: 0.45, flat, points, radii });
  const middle = (a: Vec3, b: Vec3): Vec3 => [0, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
  // Ways of upper and lower beak; the lower one is authored closed against the upper one.
  const upper: Vec3[] = [[0, 0.03, -0.02], [0, 0.045, l * 0.36], [0, 0.0, l * 0.66], [0, -bend * 0.42, l * 0.84], [0, -bend * 0.8, l * 0.92], [0, -bend, l * 0.9]];
  const lower: Vec3[] = [[0, -0.05, -0.04], [0, -0.05, l * 0.34], [0, -bend * 0.4, l * 0.6], [0, -bend * 0.74, l * 0.77], [0, -bend * 0.94, l * 0.84]];
  return {
    traits: { form, surface: coat, motion: 'Seiht und schnattert leise' },
    blend: 0.05,
    surface,
    motion: { frequency: 0.7, amplitude: 1.5, open: 0 },
    jaw: { bone: 'jaw', hinge: [0, -0.02, 0], restAngle: 34 },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, -0.02, 0] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: [0, 0.02, -0.1], to: [0, 0.03, l * 0.12], radii: [w * 0.95, w * 0.8] },
      { kind: 'capsule', bone: 'jaw', from: [0, -0.06, -0.1], to: [0, -0.06, l * 0.05], radii: [w * 0.8, w * 0.6] },
    ],
    details: [
      // The dark tip is a cap over the end of the pale part.
      limb('snout', color, upper.slice(0, 4), [w * 0.86, w * 0.9, w * 0.84, w * 0.6]),
      limb('snout', tip, [middle(upper[2], upper[3]), ...upper.slice(3)], [w * 0.8, w * 0.76, w * 0.52, w * 0.12]),
      // The lower beak of a flamingo is the deep one and takes up the upper one like a lid; a thin one leaves a gap.
      limb('jaw', color, lower.slice(0, 4), [w * 0.6, w * 0.68, w * 0.74, w * 0.56]),
      limb('jaw', tip, [middle(lower[2], lower[3]), ...lower.slice(3)], [w * 0.7, w * 0.6, w * 0.26]),
    ],
    bed: { points: [[0, -0.02, 0.0], [0, -0.008, l * 0.2], [0, -0.014, l * 0.46]], widths: [w * 0.5, w * 0.5, w * 0.3], thickness: w * 0.2 },
    noseAnchor: { bone: 'snout', at: [0, 0.03 + w * 0.7, l * 0.3] },
  };
}

/** Thin, pointed beak made of details, for birds whose beak is finer than the grid. `surface` is the skin around its root. */
export function slimBeak({ surface, color, length: l, width: w, hook, form, coat = 'Glattes Horn', open = 5, lip }: Omit<BeakOptions, 'deep' | 'tip' | 'chin'> & { color: number }): PartDef {
  const limb = (bone: string, points: Vec3[], radii: number[]): DetailDef => ({ kind: 'limb', bone, color, gloss: 0.45, flat: 0.85, points, radii });
  return {
    traits: { form, surface: coat, motion: 'Klappert gelegentlich' },
    blend: 0.05,
    surface,
    motion: { frequency: 0.5, amplitude: open * 0.8, open },
    jaw: { bone: 'jaw', hinge: [0, -0.02, 0], restAngle: 34, lip },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, -0.02, 0] },
    ],
    shapes: [
      { kind: 'capsule', bone: 'snout', from: [0, 0.02, -0.12], to: [0, 0.02, -0.02], radii: [w, w * 0.8] },
      { kind: 'capsule', bone: 'jaw', from: [0, -0.06, -0.12], to: [0, -0.06, -0.02], radii: [w * 0.8, w * 0.6] },
    ],
    details: [
      limb('snout', [[0, 0.02, -0.04], [0, 0.03, l * 0.25], [0, 0.02 - hook * 0.2, l * 0.65], [0, -hook, l]], [w, w * 0.92, w * 0.55, w * 0.12]),
      // The lower beak runs up to the upper one; in parallel a gap would open between two thin cones.
      limb('jaw', [[0, -0.05, -0.04], [0, -0.042, l * 0.3], [0, -0.022 - hook * 0.45, l * 0.6], [0, -0.012 - hook * 0.62, l * 0.82]], [w * 0.7, w * 0.62, w * 0.42, w * 0.1]),
    ],
    // The tongue lies on top of the lower beak, which rises towards the tip.
    bed: { points: [[0, -0.04, 0], [0, -0.04 + w * 0.63, l * 0.25], [0, -0.025 - hook * 0.3 + w * 0.5, l * 0.5]], widths: [w * 0.5, w * 0.36, w * 0.16], thickness: w * 0.14 },
    noseAnchor: { bone: 'snout', at: [0, 0.02 + w * 0.6, l * 0.12] },
  };
}

export interface WideMouthOptions {
  surface: SurfaceId;
  /** Half width, height of the lip above the hinge and length from the hinge to the front, in metres. */
  size: Vec3;
  open: number;
  amplitude?: number;
  frequency?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Mouth that splits the whole head, like that of a frog. Its hinge lies far
 * back in the head, which the gap between the lips then cuts in two.
 */
export function wideMouth({ surface, size: [x, y, z], open, amplitude = 3, frequency = 0.5, form, coat, motion }: WideMouthOptions): PartDef {
  return {
    traits: { form, surface: coat, motion },
    surface,
    blend: 0.12,
    motion: { frequency, amplitude, open },
    jaw: { bone: 'jaw', hinge: [0, 0, 0], restAngle: 34 },
    bones: [
      { name: 'snout', at: [0, 0.04, 0] },
      { name: 'jaw', at: [0, 0, 0] },
    ],
    shapes: [
      // The upper lip is a rim around the head, the lower jaw a flat bowl with a soft throat.
      { kind: 'ellipsoid', bone: 'snout', center: [0, y * 0.9, z * 0.42], radii: [x, y * 1.5, z * 0.62] },
      { kind: 'ellipsoid', bone: 'jaw', center: [0, -y * 1.1, z * 0.4], radii: [x * 0.97, y * 1.5, z * 0.62] },
      { kind: 'ellipsoid', bone: 'jaw', center: [0, -y * 2.2, z * 0.12], radii: [x * 0.72, y * 1.8, z * 0.5] },
    ],
    bed: {
      points: [[0, -y * 0.5, z * 0.1], [0, -y * 0.42, z * 0.3], [0, -y * 0.38, z * 0.5], [0, -y * 0.36, z * 0.7], [0, -y * 0.36, z * 0.85]],
      widths: [x * 0.45, x * 0.5, x * 0.46, x * 0.36, x * 0.22], thickness: y * 0.3,
    },
    noseAnchor: { bone: 'snout', at: [0, y * 1.6, z * 0.8] },
  };
}

export interface UnderMouthOptions {
  surface: SurfaceId;
  /** Half width and length of the jaw in metres. */
  width: number;
  length: number;
  /** Length of the teeth in metres. */
  teeth: number;
  open: number;
  amplitude?: number;
  frequency?: number;
  form: string;
  coat: string;
  motion: string;
}

/**
 * Mouth on the underside of a head, like that of a shark. The hinge lies at
 * the bottom of the head, so that the snout above stays whole.
 */
export function underMouth({ surface, width: w, length: l, teeth, open, amplitude = 4, frequency = 0.3, form, coat, motion }: UnderMouthOptions): PartDef {
  return {
    traits: { form, surface: coat, motion },
    surface,
    blend: 0.1,
    motion: { frequency, amplitude, open },
    jaw: { bone: 'jaw', hinge: [0, 0, 0], restAngle: 34 },
    bones: [
      { name: 'snout', at: [0, 0.05, 0] },
      { name: 'jaw', at: [0, 0, 0] },
    ],
    shapes: [
      { kind: 'ellipsoid', bone: 'snout', center: [0, 0.1, l * 0.5], radii: [w, 0.13, l * 0.56] },
      { kind: 'ellipsoid', bone: 'jaw', center: [0, -0.1, l * 0.42], radii: [w * 0.94, 0.13, l * 0.6] },
    ],
    details: [
      ...dentition({ bone: 'snout', y: 0.0, up: -1, length: teeth, notches: 11, back: [w * 0.8, l * 0.18], corner: [w * 0.62, l * 0.7], front: { radius: w * 0.6, z: l * 0.72 } }),
      ...dentition({ bone: 'jaw', y: -0.01, up: 1, length: teeth * 0.8, notches: 11, back: [w * 0.74, l * 0.18], corner: [w * 0.56, l * 0.68], front: { radius: w * 0.54, z: l * 0.7 } }),
    ],
    bed: { points: [[0, -0.05, l * 0.15], [0, -0.04, l * 0.4], [0, -0.035, l * 0.62], [0, -0.035, l * 0.8]], widths: [w * 0.4, w * 0.42, w * 0.36, w * 0.24], thickness: 0.03 },
    noseAnchor: { bone: 'snout', at: [0, 0.12, l * 1.2] },
  };
}

/** Colour of a surface, darkened. */
const shade = (surface: SurfaceId, by: number): number => [16, 8, 0].reduce((sum, shift) => sum + (Math.min(255, Math.round(((surfaceOf(surface).color >> shift) & 255) * by)) << shift), 0);
const drumColor = (surface: SurfaceId): number => shade(surface, 0.62);

export type NoseStyle = 'leather' | 'disc' | 'nostrils' | 'human' | 'button' | 'broad' | 'flared';

export function nose(style: NoseStyle, surface: SurfaceId, size: number, form: string, coat: string): PartDef {
  const hole = (x: number, y: number, z: number, r = 0.022): DetailDef[] =>
    [1, -1].map((side) => ({ kind: 'stud', bone: 'tip', color: 0x0c0808, from: [x * side * size, y * size, z * size], yaw: 24 * side, radii: [r * size, r * 0.85 * size, 0.012] }));
  const styles: Record<NoseStyle, { shapes: ShapeDef[]; details: DetailDef[] }> = {
    leather: { shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, 0.02, 0.02], radii: [0.13 * size, 0.1 * size, 0.12 * size] }], details: hole(0.05, 0.02, 0.05) },
    // Flat plate at the end of the snout; its darker face is a detail, because the skin would round it off.
    disc: {
      shapes: [{ kind: 'capsule', bone: 'tip', from: [0, -0.07, -0.14], to: [0, -0.07, 0.01], radii: [0.15 * size, 0.215 * size] }],
      // The holes lie on the plate, which is a detail itself; on the skin behind it nobody would see them.
      details: [{ kind: 'ball', bone: 'tip', color: shade(surface, 0.86), center: [0, -0.07, 0.19 * size], radii: [0.19 * size, 0.17 * size, 0.035] }, ...[1, -1].map((side): DetailDef => ({ kind: 'ball', bone: 'tip', color: 0x3a1c1c, center: [0.068 * side * size, -0.065, 0.19 * size + 0.026], radii: [0.034 * size, 0.05 * size, 0.014] }))],
    },
    // Small triangle that lies flat in the face, like that of a cat.
    button: { shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, 0.0, -0.035 * size], radii: [0.105 * size, 0.07 * size, 0.07 * size] }], details: hole(0.04, -0.015, 0.0, 0.016) },
    // Wide, flat and bare across the whole front of a blunt snout, like that of a cow.
    broad: { shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, -0.1 * size, -0.06 * size], radii: [0.2 * size, 0.125 * size, 0.09 * size] }], details: hole(0.095, -0.07, 0.0, 0.032) },
    // Large nostrils at the sides of a soft mouth, which brings its own bulges for them: only the holes and a low bridge between them.
    flared: {
      shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, -0.02 * size, -0.1 * size], radii: [0.09 * size, 0.07 * size, 0.09 * size] }],
      details: [1, -1].map((side): DetailDef => ({ kind: 'stud', bone: 'tip', color: shade(surface, 0.3), from: [0.07 * side * size, 0.005 * size, -0.1 * size], yaw: 50 * side, radii: [0.022 * size, 0.036 * size, 0.012] })),
    },
    nostrils: { shapes: [{ kind: 'ellipsoid', bone: 'tip', center: [0, -0.07, 0], radii: [0.14 * size, 0.1 * size, 0.1 * size] }], details: hole(0.075, -0.05, 0.02, 0.03) },
    // Small and round, like that of a child: a short bridge that runs up into the face and a ball that stands out less than it is wide.
    human: {
      shapes: [
        { kind: 'capsule', bone: 'tip', from: [0, 0.1 * size, -0.045 * size], to: [0, 0.01 * size, 0], radii: [0.028 * size, 0.042 * size] },
        { kind: 'ellipsoid', bone: 'tip', center: [0, 0, 0.004 * size], radii: [0.052 * size, 0.042 * size, 0.05 * size] },
      ],
      details: [],
    },
  };
  return {
    traits: { form, surface: coat, motion: 'Schnuppert leicht' },
    surface,
    motion: { frequency: 1.5, amplitude: 4 },
    bones: [{ name: 'tip', at: [0, 0, 0] }],
    blend: style === 'human' || style === 'disc' || style === 'button' || style === 'broad' || style === 'flared' ? 0.05 : undefined,
    ...styles[style],
  };
}


/** Where the inner side of an upright ear lies, and its radii: a flat disc that just looks out of the front of the ear. */
const LINED: Partial<Record<EarStyle, readonly [Vec3, Vec3]>> = {
  round: [[0.08, 0.17, 0.042], [0.105, 0.125, 0.028]],
  cat: [[0.03, 0.13, 0.1], [0.07, 0.11, 0.035]],
  pointed: [[0.055, 0.2, 0.085], [0.06, 0.14, 0.03]],
};

/** The disc of a mouse ear as stations up its middle: height, half width and thickness. It is turned 36° to the side. */
const SAUCER: readonly (readonly [number, number, number])[] = [[-0.02, 0.07, 0.03], [0.04, 0.13, 0.028], [0.11, 0.18, 0.024], [0.19, 0.195, 0.022], [0.27, 0.17, 0.02], [0.33, 0.115, 0.018], [0.365, 0.04, 0.012]];
const SAUCER_TURN: readonly [number, number] = [Math.cos(36 * Math.PI / 180), Math.sin(36 * Math.PI / 180)];

export type EarStyle = 'round' | 'saucer' | 'pointed' | 'cat' | 'triangle' | 'long' | 'hanging' | 'sideways' | 'human' | 'drum' | 'leaf' | 'tuft' | 'flop' | 'spoon' | 'none';

/** Colour of the inner side and of a spot on the back of an ear; both are flat details on it. */
export interface EarLining { front?: number; back?: number }

export function ear(style: EarStyle, surface: SurfaceId, size: number, form: string, coat: string, lining: EarLining = {}): PartDef {
  const v = (x: number, y: number, z: number): Vec3 => [x * size, y * size, z * size];
  const root: ShapeDef = { kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.06, 0.04, 0), radii: [0.07 * size, 0.06 * size] };
  const styles: Record<EarStyle, { tip: Vec3; shapes: ShapeDef[] }> = {
    round: { tip: v(0.08, 0.16, 0), shapes: [root, { kind: 'ellipsoid', bone: 'tip', center: v(0.08, 0.17, 0), radii: v(0.17, 0.19, 0.06) }] },
    // The round ear of a mouse: a disc that is turned to the side, so that it is round from the side as well as from the front.
    // Only its root is skin, the disc is a detail: as skin its rim broke into steps on the coarse grid.
    saucer: { tip: v(0.08, 0.16, 0), shapes: [{ kind: 'capsule', bone: 'base', from: [-0.05, 0, 0], to: v(0.04, 0.04, -0.02), radii: [0.06 * size, 0.045 * size] }] },
    pointed: { tip: v(0.05, 0.16, 0), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0.02, 0.02, 0), to: v(0.05, 0.18, 0), radii: [0.13 * size, 0.1 * size] }, { kind: 'capsule', bone: 'tip', from: v(0.05, 0.18, 0), to: v(0.09, 0.4, 0.02), radii: [0.1 * size, 0.02 * size] }] },
    // Short, wide triangle that opens to the front.
    cat: { tip: v(0.03, 0.14, 0), shapes: [root, { kind: 'capsule', bone: 'base', from: v(-0.02, 0.02, 0), to: v(0.03, 0.15, 0), radii: [0.17 * size, 0.13 * size] }, { kind: 'capsule', bone: 'tip', from: v(0.03, 0.15, 0), to: v(0.05, 0.33, 0.01), radii: [0.13 * size, 0.022 * size] }] },
    // Thin, wide triangle that opens to the front, like that of a house cat. Only its root is skin, the blade is a detail.
    triangle: { tip: v(0.03, 0.1, 0), shapes: [root, { kind: 'capsule', bone: 'base', from: v(-0.03, 0.0, 0), to: v(0.04, 0.07, 0), radii: [0.12 * size, 0.1 * size] }] },
    long: { tip: v(0.03, 0.4, -0.05), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0.01, 0, 0), to: v(0.04, 0.42, -0.06), radii: [0.07 * size, 0.1 * size] }, { kind: 'capsule', bone: 'tip', from: v(0.04, 0.42, -0.06), to: v(0.07, 0.86, -0.14), radii: [0.1 * size, 0.045 * size] }] },
    hanging: { tip: v(0.22, -0.12, 0.03), shapes: [{ kind: 'ellipsoid', bone: 'base', center: v(0.11, 0, 0.02), radii: v(0.16, 0.2, 0.24) }, { kind: 'capsule', bone: 'tip', from: v(0.22, -0.08, 0.03), to: v(0.27, -0.55, 0.08), radii: [0.15 * size, 0.06 * size] }] },
    sideways: { tip: v(0.2, 0.03, -0.03), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0, 0, 0), to: v(0.2, 0.04, -0.03), radii: [0.06 * size, 0.1 * size] }, { kind: 'capsule', bone: 'tip', from: v(0.2, 0.04, -0.03), to: v(0.42, 0.03, -0.06), radii: [0.1 * size, 0.03 * size] }] },
    // Broad blade on a short stem, open to the front.
    leaf: { tip: v(0.05, 0.2, 0), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0.01, 0, 0), to: v(0.06, 0.2, -0.01), radii: [0.085 * size, 0.1 * size] }, { kind: 'ellipsoid', bone: 'tip', center: v(0.1, 0.38, -0.02), radii: v(0.13, 0.3, 0.06) }] },
    // Wide triangle that stands up and tips over to the front, like that of a pig. Only its root is skin: the flat blade is a detail,
    // because the skin would make a thick cone of it.
    flop: { tip: v(0.1, 0.22, 0.05), shapes: [root, { kind: 'capsule', bone: 'base', from: v(-0.02, 0, 0), to: v(0.05, 0.1, 0.01), radii: [0.1 * size, 0.075 * size] }] },
    // Long blade that is widest in its middle and stands upright, like that of a hare.
    spoon: { tip: v(0.03, 0.34, -0.04), shapes: [root, { kind: 'capsule', bone: 'base', from: v(0.0, 0, 0), to: v(0.03, 0.36, -0.04), radii: [0.075 * size, 0.125 * size] }, { kind: 'ellipsoid', bone: 'tip', center: v(0.04, 0.6, -0.09), radii: v(0.1, 0.36, 0.15) }] },
    // Feathers that only look like an ear.
    // Only the root is skin: the tuft is a flat, pointed detail, because the coarse grid would turn it into a peg.
    tuft: { tip: v(0.05, 0.1, -0.02), shapes: [root, { kind: 'capsule', bone: 'base', from: v(-0.03, -0.03, 0.03), to: v(0.05, 0.08, -0.01), radii: [0.12 * size, 0.09 * size] }] },
    // A shell that stands off the head far enough to show from the front; its hollow is a darker, flat detail.
    human: { tip: v(0.06, 0.02, -0.02), shapes: [{ kind: 'ellipsoid', bone: 'base', center: v(0.085, 0, -0.02), radii: v(0.05, 0.12, 0.085) }] },
    drum: { tip: v(0, 0.02, 0), shapes: [] },
    none: { tip: v(0, 0.02, 0), shapes: [] },
  };
  const chosen = styles[style];
  return {
    traits: { form, surface: coat, motion: style === 'none' || style === 'human' || style === 'drum' ? 'Unbewegt' : 'Zucken, schwingen nach' },
    surface,
    motion: { frequency: 0.8, amplitude: style === 'long' ? 14 : 10, ears: style === 'none' || style === 'human' || style === 'drum' ? 'still' : 'twitch' },
    bones: [
      { name: 'base', at: [0, 0, 0] },
      { name: 'tip', parent: 'base', at: chosen.tip },
    ],
    shapes: chosen.shapes,
    details: style === 'none'
      // Opening of an ear without a shell: a small, flat mark in a darker tone of the skin. A dark knob would look like a third eye.
      ? [{ kind: 'ball', bone: 'base', color: shade(surface, 0.78), center: [0.008, 0, 0], radii: [0.006, 0.018, 0.018] }]
      // Eardrum of a frog: a flat disc on the skin behind the eye.
      : style === 'drum' ? [{ kind: 'ball', bone: 'base', color: drumColor(surface), center: [0.03, 0, 0], radii: [0.014, 0.085 * size, 0.085 * size] }]
      // The hollow of the shell is a mark that finds the skin by itself, because a coarse grid makes the ear thicker.
      : style === 'human' ? [{ kind: 'stud', bone: 'base', color: shade(surface, 0.84), from: v(0.02, -0.006, -0.012), yaw: 90, radii: [0.045 * size, 0.07 * size, 0.008] }]
      : style === 'triangle' ? [
          {
            kind: 'limb', bone: 'tip', color: surfaceOf(surface).color, gloss: 0.05,
            points: [v(0.0, -0.02, -0.01), v(0.015, 0.08, -0.012), v(0.035, 0.2, -0.016), v(0.055, 0.3, -0.022), v(0.065, 0.36, -0.026)],
            radii: [0.03, 0.028, 0.022, 0.014, 0.006].map((r) => r * size), widths: [0.17, 0.165, 0.115, 0.055, 0.008].map((w) => w * size),
            across: [[0.92, 0, -0.39], [0.39, 0, 0.92]],
          },
          // The inner side: a smaller blade just in front of the first one.
          ...(lining.front !== undefined ? [{
            kind: 'limb' as const, bone: 'tip', color: lining.front, gloss: 0.05,
            points: [v(0.012, 0.0, 0.018), v(0.025, 0.08, 0.016), v(0.042, 0.18, 0.01), v(0.056, 0.27, 0.002)],
            radii: [0.012, 0.012, 0.01, 0.004].map((r) => r * size), widths: [0.11, 0.115, 0.075, 0.012].map((w) => w * size),
            across: [[0.92, 0, -0.39], [0.39, 0, 0.92]] as [Vec3, Vec3],
          }] : []),
        ]
      : style === 'tuft' ? [0, 1].map((k): DetailDef => ({
          // Two feathers that lean outwards and back, the second one shorter and behind the first.
          kind: 'limb', bone: 'tip', color: shade(surface, k ? 0.8 : 0.95), tipColor: shade(surface, 0.55), gloss: 0.05,
          points: [v(-0.02, -0.04, 0.0 - 0.06 * k), v(0.03, 0.1, -0.02 - 0.07 * k), v(0.09, 0.24 - 0.04 * k, -0.06 - 0.08 * k), v(0.15, 0.36 - 0.07 * k, -0.1 - 0.09 * k), v(0.19, 0.44 - 0.09 * k, -0.13 - 0.1 * k)],
          radii: [0.03, 0.03, 0.024, 0.014, 0.004].map((r) => r * size), widths: [0.11, 0.12, 0.1, 0.06, 0.008].map((w) => w * size),
          across: [[0.5, 0, 0.87], [0.87, 0, -0.5]],
        }))
      : style === 'saucer' ? [{
          kind: 'limb', bone: 'tip', color: surfaceOf(surface).color, gloss: 0.05,
          points: SAUCER.map(([y]) => v(0.04 + 0.2 * y, y, 0)),
          radii: SAUCER.map(([, , r]) => r * size), widths: SAUCER.map(([, w]) => w * size),
          across: [[SAUCER_TURN[0], 0, -SAUCER_TURN[1]], [SAUCER_TURN[1], 0, SAUCER_TURN[0]]],
        }]
      : style === 'flop' ? [{
          kind: 'limb', bone: 'base', color: shade(surface, 1.1), gloss: 0.1,
points: [v(0.0, 0.02, 0), v(0.05, 0.16, 0.03), v(0.09, 0.28, 0.1), v(0.12, 0.34, 0.2), v(0.13, 0.35, 0.3), v(0.13, 0.32, 0.37)],
          radii: [0.05, 0.04, 0.032, 0.026, 0.02, 0.012].map((r) => r * size), widths: [0.08, 0.14, 0.16, 0.14, 0.09, 0.03].map((w) => w * size),
          across: [[0.94, -0.34, 0], [0, 0.5, -0.86]],
        }]
      : [
          ...(lining.front !== undefined && LINED[style] ? [{ kind: 'ball' as const, bone: 'tip', color: lining.front, center: v(...LINED[style]![0]), radii: v(...LINED[style]![1]) }] : []),
          ...(lining.back !== undefined && LINED[style] ? [{ kind: 'ball' as const, bone: 'tip', color: lining.back, center: v(LINED[style]![0][0], LINED[style]![0][1] * 1.08, -LINED[style]![0][2]), radii: v(LINED[style]![1][0] * 0.62, LINED[style]![1][1] * 0.62, LINED[style]![1][2]) }] : []),
        ],
  };
}
