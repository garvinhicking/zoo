import type { Vec3 } from '../catalog';
import { ARM_SPREAD, LEG_SLOTS, type Skeleton } from './build';
import { HANGING } from './frame';

/** Regions whose hair swings together. */
export const HAIR_ANCHOR = { head: 0, neck: 1, jaw: 2, torso: 3, rump: 4, tail: 5, limb: 6 } as const;
/** The last four are the legs in the order of LEG_SLOTS. */
export const HAIR_ANCHORS = 10;

export interface HairAnchor {
  bone: number;
  /** Direction in the built shape that points to the ground while the animal stands: jaws are built open and arms spread. */
  down: Vec3;
}

const DOWN: Vec3 = [0, -1, 0];

/** Turns a direction of the standing animal into the built shape of an arm. */
export function onArm([x, y, z]: Vec3, side: number): Vec3 {
  const angle = side * (ARM_SPREAD - HANGING);
  return [x * Math.cos(angle) - y * Math.sin(angle), y * Math.cos(angle) + x * Math.sin(angle), z];
}

/** Turns a direction of a closed mouth into the opened one that is built. */
export function onJaw([x, y, z]: Vec3, { jaw }: Pick<Skeleton, 'jaw'>): Vec3 {
  const angle = jaw?.angle ?? 0;
  return [x, y * Math.cos(angle) - z * Math.sin(angle), z * Math.cos(angle) + y * Math.sin(angle)];
}

export function hairAnchors(skeleton: Skeleton): (HairAnchor | null)[] {
  const { bones, legs, legSlots, jaw } = skeleton;
  const at = (name: string) => bones.findIndex((b) => b.name === name);
  const tail = bones.reduce((last, b, i) => (b.name.startsWith('tail.') ? i : last), -1);
  return [
    { bone: at('head'), down: DOWN },
    { bone: at('nape'), down: DOWN },
    jaw && { bone: jaw.bone, down: onJaw(DOWN, skeleton) },
    { bone: at('spine'), down: DOWN },
    { bone: at('pelvis'), down: DOWN },
    { bone: tail < 0 ? at('pelvis') : tail, down: DOWN },
    ...LEG_SLOTS.map((slot) => (legs[slot] ? { bone: legs[slot].lower, down: legSlots.includes(slot) ? DOWN : onArm(DOWN, slot.endsWith('Left') ? 1 : -1) } : null)),
  ];
}
