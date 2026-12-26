import type { PartDef, ShapeDef, SurfaceId, Vec3 } from '../types';

/* Heads that `skull` cannot describe: built anew in the seventh round of quality. */

const still = { frequency: 0.24, amplitude: 1 };
const ball = (center: Vec3, radii: Vec3, surface?: SurfaceId, pitch?: number): ShapeDef => ({ kind: 'ellipsoid', bone: 'head', center, radii, surface, pitch });

export interface RoundHeadOptions {
  surface: SurfaceId;
  /** Size compared to the head of the human. */
  size?: number;
  at: Vec3;
  neck: readonly [number, number, number];
  form: string;
  coat: string;
}

/**
 * Head of a child: a large round cranium with a back of the head, and below it a face whose front stands in one vertical
 * line with the forehead. Soft cheeks make it wider than deep at the height of the mouth. The cranium comes first, because
 * the hair of the head grows around the first ball.
 */
export function roundHead({ surface, size: k = 1, at, neck, form, coat }: RoundHeadOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  return {
    traits: { form, surface: coat, motion: 'Nickt ruhig' },
    surface,
    motion: still,
    bones: [],
    shapes: [
      ball(p(0, 0.13, -0.02), p(0.37, 0.38, 0.41)),
      ball(p(0, -0.1, 0.09), p(0.31, 0.3, 0.3)),
      ball(p(0.15, -0.13, 0.14), p(0.15, 0.15, 0.17)),
      ball(p(-0.15, -0.13, 0.14), p(0.15, 0.15, 0.17)),
    ],
    head: {
      at, neckRadii: neck,
      // Eyes in the middle of the height, ears at the same height.
      eyesSide: p(0.14, 0.0, 0.26), eyesFront: p(0.14, 0.0, 0.26),
      ear: p(0.2, -0.04, 0.02),
      mouth: p(0, -0.205, 0.36),
      nose: p(0, -0.08, 0.36),
      brow: p(0, 0.3, 0.3),
    },
  };
}

export interface MantleHeadOptions {
  surface: SurfaceId;
  size?: number;
  at: Vec3;
  neck: readonly [number, number, number];
  form: string;
  coat: string;
  motion: string;
}

/**
 * Head of an octopus: one large, soft sack that lies over the body and rises to the back, and in front of it a low head
 * that carries the eyes high at its sides. The sack is a single egg, tipped over backwards; a ball on a neck reads as a
 * pear on a stem.
 */
export function mantleHead({ surface, size: k = 1, at, neck, form, coat, motion }: MantleHeadOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  return {
    traits: { form, surface: coat, motion },
    surface,
    motion: still,
    bones: [],
    shapes: [
      ball(p(0, 0.34, -0.98), p(0.74, 1.22, 0.72), undefined, 68),
      ball(p(0, 0.06, 0.0), p(0.54, 0.42, 0.46)),
    ],
    head: {
      at, neckRadii: neck,
      eyesSide: p(0.3, 0.26, 0.14), eyesFront: p(0.3, 0.26, 0.14),
      ear: p(0.3, 0.2, -0.2),
      mouth: p(0, -0.26, 0.26),
      nose: p(0, -0.1, 0.4),
      brow: p(0, 0.3, 0.1),
    },
  };
}

export interface LongHeadOptions {
  surface: SurfaceId;
  size?: number;
  at: Vec3;
  neck: readonly [number, number, number];
  /** Degrees by which the nose points down. */
  tilt: number;
  form: string;
  coat: string;
}

/**
 * Head of a rhinoceros: long, deep and heavy from the poll to the lips. The face belongs to the head, as with a horse, so
 * that only its blunt end opens (`softMouth`). The line from the ears to the nose is hollow; the deep cheek below it
 * carries the weight.
 */
export function rhinoHead({ surface, size: k = 1, at, neck, tilt, form, coat }: LongHeadOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  return {
    traits: { form, surface: coat, motion: 'Nickt schwer' },
    surface,
    motion: still,
    bones: [],
    shapes: [
      // Poll, high behind the eyes.
      ball(p(0, 0.1, 0.02), p(0.37, 0.38, 0.42)),
      // Deep cheek and lower jaw.
      ball(p(0, -0.2, 0.36), p(0.33, 0.34, 0.5)),
      // The long bridge of the nose, which stays thick up to the lips.
      { kind: 'capsule', bone: 'head', from: p(0, 0, 0.2), to: p(0, -0.06, 0.98), radii: [0.36 * k, 0.3 * k] },
      { kind: 'capsule', bone: 'head', from: p(0, -0.26, 0.4), to: p(0, -0.2, 0.94), radii: [0.27 * k, 0.24 * k] },
    ],
    head: {
      at, neckRadii: neck, tilt,
      eyesSide: p(0.24, 0.0, 0.46), eyesFront: p(0.24, 0.0, 0.5),
      ear: p(0.2, 0.3, -0.12),
      mouth: p(0, -0.1, 1.0),
      nose: p(0, 0.02, 1.3),
      brow: p(0, 0.2, 0.3),
    },
  };
}

export interface MelonHeadOptions {
  surface: SurfaceId;
  size?: number;
  at: Vec3;
  neck: readonly [number, number, number];
  tilt?: number;
  form: string;
  coat: string;
}

/**
 * Head of a dolphin: it continues the body without a neck and ends in a soft, round forehead, the melon, below which the
 * short beak starts. The beak itself is the mouth.
 */
export function melonHead({ surface, size: k = 1, at, neck, tilt, form, coat }: MelonHeadOptions): PartDef {
  const p = (x: number, y: number, z: number): Vec3 => [x * k, y * k, z * k];
  return {
    traits: { form, surface: coat, motion: 'Nickt ruhig' },
    surface,
    motion: still,
    bones: [],
    shapes: [
      ball(p(0, 0, 0.05), p(0.42, 0.44, 0.56)),
      // The melon: a round forehead that falls steeply to the beak.
      ball(p(0, 0.1, 0.36), p(0.31, 0.31, 0.3)),
      // Throat and lower jaw up to the root of the beak.
      ball(p(0, -0.16, 0.3), p(0.27, 0.22, 0.32)),
    ],
    head: {
      at, neckRadii: neck, tilt,
      eyesSide: p(0.2, -0.1, 0.4), eyesFront: p(0.2, -0.1, 0.44),
      ear: p(0.3, -0.02, 0.1),
      mouth: p(0, -0.14, 0.48),
      nose: p(0, 0.3, 0.2),
      brow: p(0, 0.3, 0.3),
    },
  };
}
