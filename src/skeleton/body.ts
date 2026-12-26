import { isBodySlot, type Selection, type Shaping, type SlotId } from '../catalog/types';

export interface SocketDef {
  mirror?: boolean;
  /** Body bones whose shapes may fuse with the part. */
  fuseWith: readonly string[];
  /** Width of the fused transition in world units. */
  blend: number;
}

export const BODY_BLEND = 0.3;

/** Height of hips and shoulders of an animal with natural legs, in metres. */
export const LEG_LENGTH = 1.75;

const front = { fuseWith: ['chest', 'spine'], blend: 0.35 };
const hind = { fuseWith: ['pelvis', 'spine'], blend: 0.35 };
const face = ['head'];
/** Feet fuse with their leg as one unit. */
const foot: SocketDef = { fuseWith: [], blend: 0.35 };
/** Torso and head fuse with each other, not through a socket. Hair and tongue never fuse. */
const body: SocketDef = { fuseWith: [], blend: BODY_BLEND };

export const sockets: Record<SlotId, SocketDef> = {
  legFrontLeft: front,
  legFrontRight: { ...front, mirror: true },
  legHindLeft: hind,
  legHindRight: { ...hind, mirror: true },
  footFrontLeft: foot,
  footFrontRight: { ...foot, mirror: true },
  footHindLeft: foot,
  footHindRight: { ...foot, mirror: true },
  tail: { fuseWith: ['pelvis'], blend: 0.15 },
  nose: { fuseWith: face, blend: 0.18 },
  mouth: { fuseWith: face, blend: 0.2 },
  eyes: { fuseWith: face, blend: 0.08 },
  earLeft: { fuseWith: face, blend: 0.12 },
  earRight: { fuseWith: face, blend: 0.12, mirror: true },
  chest: body,
  belly: body,
  rump: body,
  head: body,
  horns: { fuseWith: face, blend: 0.1 },
  wings: { fuseWith: ['chest'], blend: 0.1 },
  hairHead: body,
  hairFace: body,
  hairBrows: body,
  hairArms: body,
  hairLegs: body,
  hairBelly: body,
  hairRump: body,
  hairTail: body,
  tongue: body,
};

export const isRemoved = ({ removed }: Shaping, slot: SlotId): boolean => !isBodySlot(slot) && removed.includes(slot);

/** Everything that defines the shape of an animal. */
export interface Creature {
  selection: Selection;
  shaping: Shaping;
}
