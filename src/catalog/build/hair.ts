import { surface } from '../surfaces';
import type { HairDef, HairSlot, PartDef, SurfaceId, TongueDef } from '../types';
import { nothing } from './body';

/** Surface of hair in one colour, which also dyes the skin below it. */
const hairOf = (color: number): SurfaceId => surface(`hair-${color.toString(16)}`, { kind: 'fur', color, fade: 0.1 });

/** `HairDef` with a colour instead of a surface. */
export type Growth = Omit<HairDef, 'surface' | 'tip'> & { color?: number };

/** All hair at one place of the body. */
export function hair(form: string, coat: string, color: number, tip: number | undefined, growths: readonly Growth[], motion = 'Schwingt weich mit'): PartDef {
  return {
    traits: { form, surface: coat, motion },
    surface: 'mouthInside',
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes: [],
    hair: growths.map(({ color: own = color, ...growth }) => ({ ...growth, surface: hairOf(own), tip: own === color ? tip : undefined })),
  };
}

/** Hair combed along its place instead of in a fixed direction. */
const ALONG = [0, 0, 0] as const;

export const growths = {
  /** Long mane that falls to the left side of the neck, with a forelock. */
  mane: (length: number, wave: readonly [number, number] = [0.015, 1]): Growth[] => [
    { place: 'neck', along: [-0.08, 0.92], rows: 18, around: [2, 34], columns: 2, mirror: false, length: [length * 0.85, length * 1.1], comb: [1, -0.1, -0.2], lift: 0.3, droop: 1, soft: 0.75, full: 2.1, wave },
    { place: 'neck', along: [-0.05, 0.9], rows: 16, around: [-16, 0], columns: 1, mirror: false, length: length * 0.42, comb: [-1, 0, -0.2], lift: 0.35, droop: 0.9, soft: 0.5, full: 2.1 },
    // Between the ears; on a round head this is the back of it.
    { place: 'crown', along: [12, 84], rows: 3, around: [115, 180], columns: 3, length: length * 0.7, comb: [0.7, -0.3, -0.7], lift: 0.2, droop: 0.8, soft: 0.5, full: 2, wave },
    { place: 'crown', along: [58, 86], rows: 2, around: [-40, 40], columns: 5, mirror: false, length: length * 0.72, comb: [0.1, -0.2, 1], lift: 0.3, droop: 0.8, soft: 0.6, full: 1.8, wave },
  ],
  /** Short mane that stands upright. */
  upright: (length: number, rows: number): Growth[] => [
    { place: 'neck', along: [-0.14, 0.97], rows, around: [-4, 4], columns: 1, mirror: false, length, comb: [0, 0, -1], lift: 0.93, droop: 0, soft: 0.12, full: 2.6 },
  ],
  /** Thick collar all around the head and down to the chest. */
  collar: (length: number): Growth[] => [
    { place: 'neck', along: [-0.16, 0.8], rows: 6, around: [0, 180], columns: 11, length: [length * 0.75, length * 1.15], comb: [0.3, -0.5, -0.8], lift: 0.55, droop: 0.45, soft: 0.42, full: 2 },
  ],
  /** Mane that stands around the face like a wreath and falls over neck and chest; it roughens a ruff that the head brings as a shape. */
  ruff: (length: number): Growth[] => [
    { place: 'crown', along: [-50, 80], rows: 5, around: [72, 180], columns: 7, length: [length * 0.8, length * 1.1], comb: [0.3, -0.2, -0.9], lift: 0.5, droop: 0.4, soft: 0.5, full: 2.2 },
    { place: 'neck', along: [0.1, 0.9], rows: 4, around: [0, 180], columns: 9, length: [length * 0.9, length * 1.3], comb: [0.3, -0.6, -0.7], lift: 0.4, droop: 0.6, soft: 0.5, full: 2.2 },
  ],
  /** Hair on top of the head. */
  tuft: (length: number, wave: readonly [number, number] = [0, 0]): Growth[] => [
    { place: 'crown', along: [42, 88], rows: 4, around: [0, 180], columns: 6, length, comb: [0.2, 0, -1], lift: 0.3, droop: 0.5, soft: 0.25, full: 1.9, wave },
  ],
  /** Curls between the horns that fall over the forehead. */
  forelock: (length: number): Growth[] => [
    { place: 'crown', along: [48, 84], rows: 2, around: [-55, 55], columns: 6, mirror: false, length, comb: [0, -0.3, 1], lift: 0.45, droop: 0.6, soft: 0.35, full: 2.2, stout: 0.26, wave: [0.02, 1.5] },
  ],
  /**
   * Wool: round tufts that are as wide as their distance, so that few of them close up to one fleece.
   * Many small curls fall apart into dots as soon as a coarse mode thins them out.
   */
  wool: (length: number): Growth[] => [
    { place: 'crown', along: [30, 88], rows: 3, around: [0, 180], columns: 4, length, comb: [0.3, 0.2, -0.8], lift: 0.35, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 },
  ],
  woolCollar: (length: number): Growth[] => [
    { place: 'neck', along: [0.2, 1.05], rows: 3, around: [0, 180], columns: 5, length, comb: [0.4, 0.2, -0.7], lift: 0.35, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 },
  ],
  /** Tufts of wool all over back, flanks and belly. */
  fleece: (length: number): Growth[] => [
    { place: 'torso', along: [-0.36, 1.16], rows: 7, around: [0, 180], columns: 6, length, comb: [0.4, 0.15, -0.7], lift: 0.32, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 },
  ],
  fleeceRump: (length: number): Growth[] => [
    { place: 'rump', along: [-40, 72], rows: 4, around: [95, 180], columns: 4, length, comb: [0.3, 0.1, -0.8], lift: 0.4, droop: 0.3, soft: 0.04, full: 2.3, stout: 0.75, puff: 0.6 },
  ],
  /** Human haircut with a hairline, combed to the side. */
  haircut: (length: number): Growth[] => [
    { place: 'crown', along: [46, 90], rows: 4, around: [0, 180], columns: 8, length: length * 1.15, comb: [0.75, 0, -0.45], lift: 0.22, droop: 0.35, soft: 0.2, full: 2.1 },
    { place: 'crown', along: [2, 46], rows: 4, around: [76, 180], columns: 7, length, comb: [0, -0.8, -0.5], lift: 0.12, droop: 0.6, soft: 0.2, full: 2.1 },
    { place: 'crown', along: [-24, 2], rows: 2, around: [122, 180], columns: 4, length: length * 0.8, comb: [0, -1, -0.2], lift: 0.08, droop: 0.6, soft: 0.2, full: 2.1 },
  ],
  bristles: (length: number, rows: number): Growth[] => [
    { place: 'neck', along: [-0.2, 1.1], rows, around: [-16, 16], columns: 2, mirror: false, length, comb: [0, 0, -1], lift: 0.6, droop: 0, soft: 0.1, full: 1.3 },
  ],
  /** Stiff spines that stand off the skin and point backwards: over the whole back or on the head. */
  spines: (length: number, where: 'back' | 'head'): Growth[] => where === 'head'
    ? [{ place: 'crown', along: [26, 88], rows: 5, around: [48, 180], columns: 8, length, comb: [0.1, 0.1, -1], lift: 0.55, droop: 0, soft: 0.02, full: 1, stout: 0.09 }]
    : [
        { place: 'neck', along: [-0.2, 0.9], rows: 5, around: [0, 100], columns: 5, length: length * 0.9, comb: [0.1, 0, -1], lift: 0.6, droop: 0, soft: 0.02, full: 1, stout: 0.085 },
        { place: 'torso', along: [-0.36, 1.12], rows: 13, around: [0, 104], columns: 10, length, comb: [0.1, -0.05, -1], lift: 0.62, droop: 0, soft: 0.02, full: 1, stout: 0.085 },
        { place: 'rump', along: [-14, 62], rows: 4, around: [110, 180], columns: 5, length, comb: [0.2, 0.1, -1], lift: 0.75, droop: 0, soft: 0.02, full: 1, stout: 0.085 },
      ],
  /** Longer fur on the throat and below the neck. */
  throat: (length: number, from = 0.15): Growth[] => [
    { place: 'neck', along: [from, 0.95], rows: 9, around: [128, 180], columns: 3, length, comb: [0.1, -1, -0.2], lift: 0.12, droop: 0.9, soft: 0.6, full: 2 },
  ],
  /** Tapering beard below the chin. */
  beard: (length: number): Growth[] => [
    { place: 'chin', along: [0.42, 0.98], rows: 3, around: [-38, 38], columns: 5, mirror: false, length: [length * 0.65, length], comb: [0, -1, 0.05], lift: 0.12, droop: 1, soft: 0.7, full: 1.7 },
  ],
  /** Beard around the mouth with a moustache. */
  fullBeard: (length: number): Growth[] => [
    { place: 'chin', along: [0.2, 1.5], rows: 4, around: [0, 60], columns: 5, length, comb: [0.1, -1, 0.15], lift: 0.25, droop: 0.4, soft: 0.2, full: 1.9 },
    { place: 'crown', along: [-64, -30], rows: 5, around: [48, 94], columns: 5, length: length * 0.8, comb: [0, -1, 0.35], lift: 0.12, droop: 0.4, soft: 0.12, full: 1.9 },
    { place: 'crown', along: [-30, 6], rows: 4, around: [78, 94], columns: 3, length: length * 0.7, comb: [0, -1, 0.1], lift: 0.1, droop: 0.4, soft: 0.1, full: 1.9 },
    { place: 'lip', along: [-7, 1], rows: 2, around: [0, 34], columns: 4, length: length * 0.8, comb: [1, -0.4, 0], lift: 0.15, droop: 0.5, soft: 0.15, full: 2 },
  ],
  /** Longer fur on the cheeks. */
  cheeks: (length: number): Growth[] => [
    { place: 'crown', along: [-48, 2], rows: 4, around: [84, 118], columns: 4, length, comb: [0.35, -0.7, -0.6], lift: 0.35, droop: 0.4, soft: 0.3, full: 2 },
  ],
  whiskers: (length: number, color = 0xf3efe6, fine = 0.0065): Growth[] => [
    { place: 'snout', along: [0.7, 0.92], rows: 1, around: [76, 116], columns: 4, length, comb: [0.8, 0.08, -0.7], lift: 0.55, droop: 0.05, soft: 0.05, fine, color },
  ],
  /** Two long threads like those of a carp or an eastern dragon. */
  threads: (length: number): Growth[] => [
    { place: 'snout', along: [0.82, 0.86], rows: 1, around: [82, 82], columns: 1, length, comb: [0.9, 0.1, -0.7], lift: 0.55, droop: 0.22, soft: 0.6, fine: 0.022, wave: [0.05, 1.4] },
  ],
  brows: (length: number, full = 1.25): Growth[] => [
    { place: 'brow', along: [0, 0.95], rows: 5, around: [6, 6], columns: 1, length, comb: [1, 0.15, 0.1], lift: 0.25, droop: 0, soft: 0.03, full },
  ],
  lashes: (length: number): Growth[] => [
    { place: 'brow', along: [0.1, 1], rows: 6, around: [-42, -42], columns: 1, length, comb: [0.35, 0.35, 1], lift: 0.75, droop: 0, soft: 0.03, fine: 0.007, color: 0x1a1412 },
  ],
  /** Shaggy hair on a leg or arm. */
  shag: (length: number, [from, to]: readonly [number, number] = [0.15, 0.9]): Growth[] => [
    { place: 'limb', along: [from, to], rows: 6, around: [-120, 180], columns: 8, length, comb: ALONG, lift: 0.22, droop: 0.4, soft: 0.45, full: 2 },
  ],
  /** Long hair above the hooves. */
  fetlock: (length: number): Growth[] => [
    { place: 'limb', along: [0.8, 0.93], rows: 2, around: [-150, 150], columns: 10, length, comb: [0, -1, -0.25], lift: 0.35, droop: 0.7, soft: 0.4, full: 2 },
  ],
  elbow: (length: number): Growth[] => [
    { place: 'limb', along: [0.3, 0.62], rows: 3, around: [-45, 45], columns: 4, length, comb: [0, -0.8, -0.6], lift: 0.25, droop: 0.6, soft: 0.5, full: 1.9 },
  ],
  /** Fringe below the belly. */
  fringe: (length: number, rows = 6, from = 138): Growth[] => [
    { place: 'torso', along: [0.02, 0.86], rows, around: [from, 180], columns: from < 120 ? 5 : 3, length, comb: [0.12, -1, -0.25], lift: 0.1, droop: 1, soft: 0.65, full: 2 },
  ],
  breeches: (length: number): Growth[] => [
    { place: 'rump', along: [-48, 34], rows: 5, around: [128, 176], columns: 5, length, comb: [0.15, -1, -0.3], lift: 0.18, droop: 0.8, soft: 0.45, full: 2 },
  ],
  tassel: (length: number): Growth[] => [
    { place: 'tail', along: [0.84, 1.01], rows: 3, around: [0, 180], columns: 4, length, comb: ALONG, lift: 0.18, droop: 0.9, soft: 0.6, full: 2.6 },
  ],
  /** Long tail of a horse. */
  switch: (length: number): Growth[] => [
    { place: 'tail', along: [0.25, 1.05], rows: 5, around: [0, 180], columns: 5, length: [length * 0.9, length], comb: [0, -0.9, -0.45], lift: 0.18, droop: 0.7, soft: 0.65, full: 2.1, wave: [0.025, 1] },
  ],
  brush: (length: number, from: number, to: number, rows: number): Growth[] => [
    { place: 'tail', along: [from, to], rows, around: [0, 180], columns: 6, length, comb: ALONG, lift: 0.14, droop: 0.08, soft: 0.3, full: 2.1 },
  ],
} as const;

export function tongue(form: string, def: Partial<TongueDef> = {}, motion = 'Leckt sich gelegentlich das Maul', coat = 'Rosa, feucht'): PartDef {
  return {
    traits: { form, surface: coat, motion },
    surface: 'mouthInside',
    motion: { frequency: 0.5, amplitude: 0 },
    bones: [],
    shapes: [],
    tongue: { color: 0xe56b76, length: 1, width: 1, tip: 'round', habit: 'lick', reach: 0.12, every: 9, ...def },
  };
}

/** Hair and tongue of a species; whatever is left out does not exist. */
export function extras(given: Partial<Record<HairSlot | 'tongue', PartDef>>): Record<HairSlot | 'tongue', PartDef> {
  const none = nothing('Keine');
  return {
    hairHead: none, hairFace: none, hairBrows: none, hairArms: none, hairLegs: none, hairBelly: none, hairRump: none, hairTail: none, tongue: none,
    ...given,
  };
}
