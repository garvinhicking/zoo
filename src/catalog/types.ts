import type { Pose, Weights } from './pose';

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
  'hairHead',
  'hairFace',
  'hairBrows',
  'hairArms',
  'hairLegs',
  'hairBelly',
  'hairRump',
  'hairTail',
  'tongue',
] as const;
export type SlotId = (typeof SLOT_IDS)[number];

/**
 * Species of the later groups (`arrivals1.ts` and following), in the order in which they were ordered. Append only: each
 * group adds its names here, describes them in a file of its own and needs no change to the files of the older species.
 */
export const ARRIVAL_IDS = [
  'meerkat', 'wombat', 'wolf', 'koala', 'duck', 'octopus', 'snake', 'polarBear',
  'gorilla', 'parrot', 'cheetah', 'squirrel', 'donkey', 'raccoon', 'whale', 'orca',
  'seal', 'sloth', 'otter', 'redPanda', 'bee', 'ladybug', 'guineaPig', 'hamster',
  'llama', 'leopard', 'blackPanther', 'bat', 'seahorse', 'swan', 'snail', 'spider',
  'crab', 'clownfish', 'velociraptor', 'pterosaur', 'chimpanzee', 'wildBoar', 'moose', 'beaver',
  'turkey', 'toucan', 'platypus', 'axolotl', 'walrus', 'anteater', 'armadillo', 'skunk',
] as const;
export type ArrivalId = (typeof ARRIVAL_IDS)[number];

export const SPECIES_IDS = [
  'elephant', 'dog', 'cat', 'fox', 'lion', 'tiger', 'bear', 'panda', 'mouse', 'rabbit',
  'horse', 'zebra', 'cow', 'pig', 'sheep', 'goat', 'deer', 'giraffe', 'camel', 'rhino', 'hippo',
  'monkey', 'human',
  'chicken', 'eagle', 'penguin', 'ostrich',
  'crocodile', 'turtle', 'frog',
  'goldfish', 'shark', 'dolphin',
  'trex', 'triceratops', 'brachiosaurus', 'stegosaurus',
  'dragon', 'unicorn', 'pegasus', 'griffin',
  'mammoth',
  'kangaroo', 'hedgehog', 'owl', 'flamingo', 'peacock', 'chameleon', 'butterfly', 'lobster',
  ...ARRIVAL_IDS,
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
  /** Degrees by which the shape tips over backwards around the X axis, on top of the lean of its part. */
  pitch?: number;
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
  | (DetailBase & { kind: 'eye'; lidBone: string; from: Vec3; yaw: number; radius: number; lidColor: number; plain?: true; sunk?: number; glint?: true })
  | (DetailBase & { kind: 'stud'; from: Vec3; yaw: number; radii: Vec3 })
  | (DetailBase & { kind: 'tube'; points: readonly Vec3[]; radii: readonly number[]; gum?: boolean })
  /** Finger, palm or hoof: `flat` compares height to width, `level` keeps all rings horizontal and ends in a flat sole. */
  | (DetailBase & { kind: 'limb'; points: readonly Vec3[]; radii: readonly number[]; flat?: number; level?: boolean } & BladeDef)
  | (DetailBase & { kind: 'ball'; center: Vec3; radii: Vec3 })
  | SheetDef
  | TeethDef
  | TongueShape;

/**
 * Turns a limb into a blade such as a stiff fin or a flipper: `radii` are half
 * of its thickness, `widths` half of its chord at every ring.
 */
export interface BladeDef {
  widths?: readonly number[];
  /** Direction of the chord and of the thickness, the same for all rings, so that the outline is exactly what the points say. */
  across?: readonly [Vec3, Vec3];
  /** Colour of the last ring; the rings in between are mixed. */
  tipColor?: number;
  /** 0 matte like skin, up to 1 for wet skin. */
  gloss?: number;
  /** Round in the world, however its part is stretched: for a piece of a leg. */
  round?: boolean;
}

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

/** Flat tongue whose rings are spread over a chain of bones. Made by the skeleton, because it has to fit its mouth. */
export interface TongueShape extends DetailBase {
  kind: 'tongue';
  bones: readonly string[];
  points: readonly Vec3[];
  /** Half width per point. */
  widths: readonly number[];
  thickness: number;
  /** Index of the ring at which the tip splits in two. */
  forkAt?: number;
}

/** Place for a tongue on the lower jaw, from the throat to the front teeth. */
export interface TongueBed {
  points: readonly Vec3[];
  /** Half of the room between the teeth per point. */
  widths: readonly number[];
  thickness: number;
}

export type TongueHabit = 'pant' | 'lick' | 'flick' | 'shoot' | 'curl';

export interface TongueDef {
  color: number;
  /** Compared to the room in the mouth. */
  length: number;
  width: number;
  tip: 'round' | 'pointed' | 'forked';
  habit: TongueHabit;
  /** How far it comes out, in metres, and the seconds between two times. */
  reach: number;
  every: number;
}

/** Part of the body from which hair grows. Paths have a position along and an angle around them, balls a height and a direction. */
export type HairPlace = 'crown' | 'neck' | 'snout' | 'lip' | 'chin' | 'brow' | 'limb' | 'torso' | 'rump' | 'tail';

/**
 * Field of locks. Each one starts on the skin, whatever body that is, and then
 * falls along it. Directions are those of a standing animal, X is outwards.
 */
export interface HairDef {
  place: HairPlace;
  surface: SurfaceId;
  /** Colour of the tips, if not that of the surface. */
  tip?: number;
  /**
   * Range along the path from 0 to 1 (neck: head to chest, limb: shoulder to
   * ground, torso: chest to rump, tail: root to end, snout and chin: back to
   * front, brow: inner to outer corner), for crown, lip and rump degrees of height.
   */
  along: readonly [number, number];
  rows: number;
  /** Degrees around the path, 0 on top (limb: behind, chin: below), for crown, lip and rump from the front to the back. */
  around: readonly [number, number];
  columns: number;
  /** False for hair that only grows as given instead of on both sides. */
  mirror?: false;
  /** Metres in the first and in the last row. */
  length: number | readonly [number, number];
  /** Direction in which the hair is combed; without one it lies along its place. */
  comb: Vec3;
  /** How far it stands off the skin, from 0 to 1. */
  lift: number;
  /** How quickly it falls down, 0 keeps its direction. */
  droop: number;
  /** How far it follows movements, from 0 (stiff) to 1 (hangs freely). */
  soft: number;
  /** Sideways waves: height in metres and their number. */
  wave?: readonly [number, number];
  /** Width of the locks compared to their distance. */
  full?: number;
  /** Largest half width of a lock compared to its length, more than usual for thick curls. */
  stout?: number;
  /** Height of a round tuft compared to its half width: a dome instead of a flat strip, for wool. */
  puff?: number;
  /** Half width in metres for single hairs, which leave the skin as it is. */
  fine?: number;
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
  /**
   * Width of the lips that shows the colour of the inside of the mouth, compared to the usual one. A closed mouth draws a thin
   * line with it. On dark beaks and muzzles that line is a red rim, wide on a coarse grid: less than 1 narrows it, a negative
   * value keeps the colour inside of the open mouth.
   */
  lip?: number;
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
  /** Lifts the eyes off the head: way from its skin to the eyeball, radii at the root and below the eye. */
  stalk?: { to: Vec3; radii: readonly [number, number]; surface?: SurfaceId };
  /** One dark lens without pupil and white, like the eyes of insects. */
  plain?: true;
  /** A small white spot on the eye, like a reflection of the sky. It makes a dark eye friendly and shows in both modes, unlike the shine of the light. */
  glint?: true;
  /** Share of the radius by which the eyeball lies deeper in the head than usual, for eyes that should not stand out as balls. */
  sunk?: number;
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
  /** Leaves the straight line from chest to head: ways [up, ahead] in metres at one, two and three quarters of the neck. */
  neckCurve?: readonly (readonly [number, number])[];
  eyesSide: Vec3;
  eyesFront: Vec3;
  ear: Vec3;
  mouth: Vec3;
  /** Where a nose sits when there is no mouth. */
  nose: Vec3;
  /** Forehead, from which horns grow upwards. */
  brow: Vec3;
  /** Degrees by which the head and its mouth point down, like the head of a horse. */
  tilt?: number;
}

/** Where a leg ends, whatever foot it carries. */
export interface LegEnd {
  /** Radius at the ankle. */
  radius: number;
  /** Depth at which the foot sits on the ground. */
  depth: number;
  /** Surface between ankle and foot, if not that of the leg. */
  surface?: SurfaceId;
  /** Drawn as details below the hip and therefore thinner than the grid can show. Whatever foot it carries becomes a detail as well. */
  slim?: true;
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

/** Turn around one axis of a part, in degrees. */
export type Turn = readonly ['x' | 'y' | 'z', number];

/**
 * How a wing lies against the body while it is not needed: turns of its three
 * bones, one after the other. The first turn of the arm lets it hang down and
 * shrinks by up to `fit` degrees on bodies that are in its way.
 */
export interface WingFold {
  arm: readonly Turn[];
  hand: readonly Turn[];
  tip: readonly Turn[];
  fit: number;
  /** Folded it stands higher than it was built, so camera and portraits have to look at the folded wing. */
  tall?: true;
  /** The shoulder sits in the middle of the flank instead of on the back, like that of a penguin. */
  low?: true;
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
  /** Only for wings. */
  fold?: WingFold;
  /** Only for mouths. */
  jaw?: JawDef;
  /** Only for mouths: room for a tongue on the jaw. */
  bed?: TongueBed;
  tongue?: TongueDef;
  hair?: readonly HairDef[];
  /** Mouths carry the nose: its position and the bone it hangs on. */
  noseAnchor?: { bone?: string; at: Vec3 };
}

export type SpeciesGroup = 'Raubtiere' | 'Kleine Säugetiere' | 'Andere Säugetiere' | 'Huftiere' | 'Menschen und Affen' | 'Vögel' | 'Reptilien und Frösche' | 'Wassertiere' | 'Dinosaurier' | 'Fabelwesen' | 'Insekten und Krebse';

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

/** Hair, brows and tongue: small parts that not every species has. */
export const HAIR_SLOTS = ['hairHead', 'hairFace', 'hairBrows', 'hairArms', 'hairLegs', 'hairBelly', 'hairRump', 'hairTail'] as const;
export type HairSlot = (typeof HAIR_SLOTS)[number];
export const isHairSlot = (slot: SlotId): slot is HairSlot => (HAIR_SLOTS as readonly SlotId[]).includes(slot);
/** Slots that are only offered for species that have something there. */
export const isExtraSlot = (slot: SlotId): boolean => isHairSlot(slot) || slot === 'tongue';

/** The part on which another one sits. It follows the species of that part until it gets one of its own. */
export const CARRIER: Partial<Record<SlotId, SlotId>> = {
  footFrontLeft: 'legFrontLeft', footFrontRight: 'legFrontRight', footHindLeft: 'legHindLeft', footHindRight: 'legHindRight',
  hairHead: 'head', hairBrows: 'head', hairFace: 'mouth', tongue: 'mouth',
  hairArms: 'legFrontLeft', hairLegs: 'legHindLeft', hairBelly: 'belly', hairRump: 'rump', hairTail: 'tail',
};
export const followersOf = (slot: SlotId): SlotId[] => SLOT_IDS.filter((other) => CARRIER[other] === slot);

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
  /** Joints that somebody has moved. */
  pose?: Pose;
  /** Parts that are heavier or lighter than natural. */
  weights?: Weights;
}
export const NATURAL: Shaping = { removed: [], sizes: {} };
