export type Vec3 = readonly [number, number, number];

export const SLOT_IDS = [
  'legFrontLeft',
  'legFrontRight',
  'legHindLeft',
  'legHindRight',
  'footFrontLeft',
  'footFrontRight',
  'footHindLeft',
  'footHindRight',
  'tail',
  'nose',
  'mouth',
  'eyes',
  'earLeft',
  'earRight',
  'chest',
  'belly',
  'rump',
  'head',
  'horns',
  'wings',
] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const SPECIES_IDS = [
  'elephant', 'dog', 'cat', 'fox', 'lion', 'tiger', 'bear', 'panda', 'mouse', 'rabbit',
  'horse', 'zebra', 'cow', 'pig', 'sheep', 'goat', 'deer', 'giraffe', 'camel', 'rhino', 'hippo',
  'monkey', 'human',
  'chicken', 'eagle', 'penguin', 'ostrich',
  'crocodile', 'turtle', 'frog',
  'goldfish', 'shark', 'dolphin',
  'trex', 'triceratops', 'brachiosaurus', 'stegosaurus',
  'dragon', 'unicorn', 'pegasus', 'griffin',
] as const;
export type SpeciesId = (typeof SPECIES_IDS)[number];

/** Key of a surface in the registry of `surfaces.ts`. */
export type SurfaceId = string;

export interface BoneDef {
  name: string;
  /** Bone of the same part; omitted for bones that attach to the socket. */
  parent?: string;
  /** Rest position relative to the socket. */
  at: Vec3;
}

interface ShapeBase {
  bone: string;
  /** Overrides the surface of the part. */
  surface?: SurfaceId;
}
export interface CapsuleDef extends ShapeBase {
  kind: 'capsule';
  from: Vec3;
  to: Vec3;
  radii: readonly [number, number];
}
export interface EllipsoidDef extends ShapeBase {
  /** A disc is a flat ellipse with a rounded rim; its first radius is half its thickness. */
  kind: 'ellipsoid' | 'disc';
  center: Vec3;
  radii: Vec3;
  /** Rotation around the vertical axis in degrees. */
  yaw?: number;
}
export type ShapeDef = CapsuleDef | EllipsoidDef;

export interface MotionDef {
  /** Cycles per second; for eyes the number of blinks per second. */
  frequency: number;
  /** Peak swing in degrees; for legs the peak flexion. */
  amplitude: number;
  /** How ears move: fanning around the vertical axis or twitching sideways. */
  ears?: 'fan' | 'twitch' | 'still';
  /** Mean opening of a mouth in degrees; the amplitude comes on top. */
  open?: number;
}

interface DetailBase {
  bone: string;
  /** sRGB colour. */
  color: number;
}
/** Small rigid extras. Eyes and studs are pushed along `yaw` until they sit on the skin. */
export type DetailDef =
  | (DetailBase & { kind: 'eye'; lidBone: string; from: Vec3; yaw: number; radius: number; lidColor: number })
  | (DetailBase & { kind: 'stud'; from: Vec3; yaw: number; radii: Vec3 })
  | (DetailBase & { kind: 'tube'; points: readonly Vec3[]; radii: readonly number[]; gum?: boolean })
  /** Finger, palm or hoof: `flat` compares height to width, `level` keeps all rings horizontal and ends in a flat sole. */
  | (DetailBase & { kind: 'limb'; points: readonly Vec3[]; radii: readonly number[]; flat?: number; level?: boolean })
  | (DetailBase & { kind: 'ball'; center: Vec3; radii: Vec3 })
  | SheetDef
  | TeethDef
  | TongueDef;

/** Thin surface seen from both sides, such as a wing or a fin. Rows run from the root to the tip. */
export interface SheetDef extends DetailBase {
  kind: 'sheet';
  /** Same number of points in every row. */
  rows: readonly (readonly Vec3[])[];
  /** Bone per row; without it all rows follow `bone`. */
  bones?: readonly string[];
  /** Colour of the last row; the rows in between are mixed. */
  tipColor?: number;
}

/** A coarse row of teeth along a curve or a single canine. */
export interface TeethDef extends DetailBase {
  kind: 'teeth';
  shape: 'row' | 'canine';
  points: readonly Vec3[];
  /** How often the row dips to hint at single teeth. */
  notches: number;
  /** Signed: negative values point down. */
  length: number;
  /** Half width. */
  width: number;
}

/** Flat tongue whose rings are spread over a chain of bones. */
export interface TongueDef extends DetailBase {
  kind: 'tongue';
  bones: readonly string[];
  points: readonly Vec3[];
  /** Half width per point. */
  widths: readonly number[];
  thickness: number;
}

/** Spindle-shaped muscle on the outer side of a leg; only height and depth of its ends matter. */
export interface MuscleDef {
  /** Flexors fold the knee, extensors stretch it, carriers hold the weight. */
  role: 'flexor' | 'extensor' | 'carrier';
  from: Vec3;
  to: Vec3;
  /** How far the skin bulges when the muscle is tense. */
  height: number;
  /** Distance to the sides at which the bulge ends. */
  reach: number;
}

/**
 * Hinge of the lower jaw. Everything on `bone` and its children is authored
 * with a closed mouth, but meshed opened by `restAngle` degrees; otherwise the
 * lips would grow together. The lips meet in the horizontal plane of the hinge.
 */
export interface JawDef {
  bone: string;
  hinge: Vec3;
  restAngle: number;
  /** Long muzzles with many teeth need a finer mesh than small mouths. */
  fine?: boolean;
}

/**
 * Parts are authored for the left side (+X), with +Y up and +Z forward.
 * Legs use a socket height of 1, so their soles are at y = -1.
 */
export interface EyeDef {
  /** Eyes look to the side or forwards; the head decides where that is. */
  placement: 'side' | 'front';
  /** Viewing direction in degrees, 0 is straight ahead. */
  yaw: number;
  radius: number;
  color: number;
  lidColor: number;
  /** Radii of the bulge around the eyeball. */
  bulge: Vec3;
}

/** Points inside of torso and head from which other parts start, in part coordinates. */
export interface ChestDef {
  /** Distance of the front legs from the middle. */
  legX: number;
  /** Where the neck begins. */
  neck: Vec3;
}
export interface RumpDef {
  legX: number;
  tail: Vec3;
}
export interface HeadDef {
  /** From the start of the neck to the head. */
  at: Vec3;
  neckRadii: readonly [number, number, number];
  eyesSide: Vec3;
  eyesFront: Vec3;
  ear: Vec3;
  mouth: Vec3;
  /** Where a nose sits when there is no mouth. */
  nose: Vec3;
  /** Forehead, from which horns grow upwards. */
  brow: Vec3;
}

/** Where a leg ends, whatever foot it carries. */
export interface LegEnd {
  /** Radius at the ankle. */
  radius: number;
  /** Depth at which the foot sits on the ground. */
  depth: number;
  /** Surface between ankle and foot, if not that of the leg. */
  surface?: SurfaceId;
}

export interface FootDef {
  /** Height and depth of the place where the leg arrives, and its radius there. */
  neck: readonly [number, number];
  radius: number;
  /** Radius of the ankle for which the foot is made. Other legs make it larger or smaller. */
  wrist: number;
  /** Hangs down from an arm with the thumb in front. */
  hand?: boolean;
}

export interface PartDef {
  /** German wording of the `merkmalskatalog` spec, which is authoritative. */
  traits: { form: string; surface: string; motion: string };
  surface: SurfaceId;
  motion: MotionDef;
  bones: readonly BoneDef[];
  shapes: readonly ShapeDef[];
  details?: readonly DetailDef[];
  /** Only for legs. */
  muscles?: readonly MuscleDef[];
  /** Tension that muscles keep at rest, which shows their shape while standing. */
  tone?: number;
  /** How much squeezed skin bulges, from 0 (taut) to 1 (loose). */
  softness?: number;
  /** How widely the part fuses with the body, if not as usual for its place. */
  blend?: number;
  eye?: EyeDef;
  /** Only for legs: natural length compared to an elephant, 1 if omitted. */
  reach?: number;
  /** Only for legs: height above which the leg stretches, the ankle if omitted. */
  stretchAbove?: number;
  /** Only for front legs: length as an arm compared to its length as a leg. */
  armLength?: number;
  /** Only for legs that carry a foot. */
  end?: LegEnd;
  /** Only for feet and hands. Their points are relative to the ground below the neck. */
  foot?: FootDef;
  /** Fins and missing legs do not carry the animal. */
  standing?: false;
  /** Only for bellies: natural distance between chest and rump. */
  span?: number;
  /** Only for horns: they grow from the forehead or from the nose. */
  hornPlace?: 'brow' | 'nose';
  chest?: ChestDef;
  rump?: RumpDef;
  head?: HeadDef;
  /** Only for mouths. */
  jaw?: JawDef;
  /** Mouths carry the nose: its position and the bone it hangs on. */
  noseAnchor?: { bone?: string; at: Vec3 };
}

export type SpeciesGroup = 'Säugetiere' | 'Huftiere' | 'Menschen und Affen' | 'Vögel' | 'Reptilien und Frösche' | 'Wassertiere' | 'Dinosaurier' | 'Fabelwesen';

export interface SpeciesDef {
  label: string;
  group: SpeciesGroup;
  /** Day on which the species came into the game, as YYYY-MM-DD in Europe/Berlin. */
  added: string;
  /** Number of feet on which the animal naturally stands. */
  stance: Stance;
  /** Lean of the torso on two feet, in degrees; 90 is upright. */
  upright: number;
  parts: Record<SlotId, PartDef>;
}

export type Catalog = Record<SpeciesId, SpeciesDef>;
export type Selection = Record<SlotId, SpeciesId>;

/** Torso and head carry everything else and cannot be removed. */
export const BODY_SLOTS = ['chest', 'belly', 'rump', 'head'] as const;
export type BodySlot = (typeof BODY_SLOTS)[number];
export const isBodySlot = (slot: SlotId): slot is BodySlot => (BODY_SLOTS as readonly SlotId[]).includes(slot);

export const LEG_SLOTS = ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'] as const;
export type LegSlot = (typeof LEG_SLOTS)[number];
export const FOOT_SLOTS = ['footFrontLeft', 'footFrontRight', 'footHindLeft', 'footHindRight'] as const;
export type FootSlot = (typeof FOOT_SLOTS)[number];
export const isFootSlot = (slot: SlotId): slot is FootSlot => (FOOT_SLOTS as readonly SlotId[]).includes(slot);
export const isLegSlot = (slot: SlotId): slot is LegSlot => (LEG_SLOTS as readonly SlotId[]).includes(slot);
export const footOf = (leg: LegSlot): FootSlot => FOOT_SLOTS[LEG_SLOTS.indexOf(leg)];
export const legOf = (foot: FootSlot): LegSlot => LEG_SLOTS[FOOT_SLOTS.indexOf(foot)];

export interface Size {
  length: number;
  width: number;
}
export const MIN_SIZE = 0.5;
export const MAX_SIZE = 1.7;

/** Feet on the ground. */
export type Stance = 2 | 4;

/** What the player has changed about the natural shape of the parts. */
export interface Shaping {
  removed: readonly SlotId[];
  sizes: Partial<Record<SlotId, Size>>;
  /** Overrides the natural stance of the torso. */
  stance?: Stance;
  /** Feet that take the form of the other end of their species: a human hand on a hind leg. */
  swapped?: readonly FootSlot[];
}
export const NATURAL: Shaping = { removed: [], sizes: {} };
