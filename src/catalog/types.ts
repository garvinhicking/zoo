export type Vec3 = readonly [number, number, number];

export const SLOT_IDS = [
  'legFrontLeft',
  'legFrontRight',
  'legHindLeft',
  'legHindRight',
  'tail',
  'nose',
  'mouth',
  'eyes',
  'earLeft',
  'earRight',
] as const;
export type SlotId = (typeof SLOT_IDS)[number];

export const SPECIES_IDS = ['elephant', 'dog'] as const;
export type SpeciesId = (typeof SPECIES_IDS)[number];

/** Order defines the layout of the per-vertex surface weights. */
export const SURFACE_IDS = ['elephantSkin', 'elephantTrunk', 'dogFur', 'dogLip', 'dogNose'] as const;
export type SurfaceId = (typeof SURFACE_IDS)[number];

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
  ears?: 'fan' | 'twitch';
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
  | (DetailBase & { kind: 'tube'; points: readonly Vec3[]; radii: readonly number[] });

/**
 * Parts are authored for the left side (+X), with +Y up and +Z forward.
 * Legs use a socket height of 1, so their soles are at y = -1.
 */
export interface PartDef {
  /** German wording of the `merkmalskatalog` spec, which is authoritative. */
  traits: { form: string; surface: string; motion: string };
  surface: SurfaceId;
  motion: MotionDef;
  bones: readonly BoneDef[];
  shapes: readonly ShapeDef[];
  details?: readonly DetailDef[];
  /** Mouths carry the nose: its position and the bone it hangs on. */
  noseAnchor?: { bone?: string; at: Vec3 };
}

export interface SpeciesDef {
  label: string;
  parts: Record<SlotId, PartDef>;
}

export type Catalog = Record<SpeciesId, SpeciesDef>;
export type Selection = Record<SlotId, SpeciesId>;
