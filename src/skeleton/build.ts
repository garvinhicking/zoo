import {
  SLOT_IDS,
  catalog as defaultCatalog,
  type Catalog,
  type DetailDef,
  type Selection,
  type ShapeDef,
  type SlotId,
  type SurfaceId,
  type Vec3,
} from '../catalog';
import { bodyBones, bodyShapes, sockets } from './body';

export interface Bone {
  name: string;
  /** Index of the parent, always smaller than the own index; -1 for the root. */
  parent: number;
  /** Rest position in world space. All rest rotations are identity. */
  rest: Vec3;
}

export type PlacedShape = {
  bone: number;
  surface: SurfaceId;
  slot: SlotId | null;
} & (
  | { kind: 'capsule'; from: Vec3; to: Vec3; radii: readonly [number, number] }
  | { kind: 'ellipsoid' | 'disc'; center: Vec3; radii: Vec3; yaw: number }
);

export interface Leg {
  upper: number;
  lower: number;
  foot: number;
  /** Point on the sole that touches the ground. */
  contact: Vec3;
}

export type LegSlot = 'legFrontLeft' | 'legFrontRight' | 'legHindLeft' | 'legHindRight';
export const LEG_SLOTS: readonly LegSlot[] = ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'];

/** Detail of a part together with the transform of its socket. */
export interface PlacedDetail {
  detail: DetailDef;
  slot: SlotId;
  origin: Vec3;
  scale: number;
  side: number;
  /** Turn around the X axis for everything that hangs on the opened jaw. */
  turn: JawTurn | null;
}

export interface JawTurn {
  y: number;
  z: number;
  angle: number;
}

/** Opening between the lips in the rest pose. */
export interface JawJoint extends JawTurn {
  bone: number;
  fine: boolean;
}

export function turnPoint([x, y, z]: Vec3, turn: JawTurn | null): Vec3 {
  if (!turn) return [x, y, z];
  const c = Math.cos(turn.angle);
  const s = Math.sin(turn.angle);
  const dy = y - turn.y;
  const dz = z - turn.z;
  return [x, turn.y + dy * c - dz * s, turn.z + dy * s + dz * c];
}

/** World position of a point in part coordinates; not for noses, whose place depends on the mouth. */
export function placeOnSocket(slot: SlotId, p: Vec3): Vec3 {
  const { at, scale, mirror } = sockets[slot];
  return [at[0] + p[0] * scale * (mirror ? -1 : 1), at[1] + p[1] * scale, at[2] + p[2] * scale];
}

export function placeOnPart({ origin, scale, side, turn }: PlacedDetail, p: Vec3): Vec3 {
  return turnPoint([origin[0] + p[0] * scale * side, origin[1] + p[1] * scale, origin[2] + p[2] * scale], turn);
}

export interface Skeleton {
  bones: Bone[];
  shapes: PlacedShape[];
  details: PlacedDetail[];
  legs: Record<LegSlot, Leg>;
  jaw: JawJoint | null;
  /** World position at which each part is attached. */
  anchors: Record<SlotId, Vec3>;
}

export function buildSkeleton(selection: Selection, catalog: Catalog = defaultCatalog): Skeleton {
  const bones: Bone[] = [];
  const shapes: PlacedShape[] = [];
  const details: PlacedDetail[] = [];
  const index = new Map<string, number>();
  const legs = {} as Record<LegSlot, Leg>;
  const anchors = {} as Record<SlotId, Vec3>;
  let jaw: JawJoint | null = null;

  const boneIndex = (name: string): number => {
    const found = index.get(name);
    if (found === undefined) throw new Error(`Unknown bone: ${name}`);
    return found;
  };
  const addBone = (name: string, parent: number, rest: Vec3) => {
    index.set(name, bones.length);
    bones.push({ name, parent, rest });
  };

  for (const bone of bodyBones) addBone(bone.name, bone.parent ? boneIndex(bone.parent) : -1, bone.at);
  for (const shape of bodyShapes) {
    shapes.push(placeShape(shape, boneIndex(shape.bone), 'elephantSkin', null, (p) => p, 1, 1));
  }

  // The mouth goes first because it carries the nose.
  const order: SlotId[] = ['mouth', ...SLOT_IDS.filter((slot) => slot !== 'mouth')];
  for (const slot of order) {
    const part = catalog[selection[slot]].parts[slot];
    const socket = sockets[slot];
    let origin = socket.at;
    let carrier = boneIndex(socket.bone);
    if (slot === 'nose') {
      const anchor = catalog[selection.mouth].parts.mouth.noseAnchor;
      if (!anchor) throw new Error(`Mouth of ${selection.mouth} has no nose anchor`);
      const mouth = sockets.mouth;
      origin = [
        mouth.at[0] + anchor.at[0] * mouth.scale,
        mouth.at[1] + anchor.at[1] * mouth.scale,
        mouth.at[2] + anchor.at[2] * mouth.scale,
      ];
      if (anchor.bone) carrier = boneIndex(`mouth.${anchor.bone}`);
    }

    const side = socket.mirror ? -1 : 1;
    const place = (p: Vec3): Vec3 => [
      origin[0] + p[0] * socket.scale * side,
      origin[1] + p[1] * socket.scale,
      origin[2] + p[2] * socket.scale,
    ];
    anchors[slot] = origin;
    let turn: JawTurn | null = null;
    const onJaw = new Set<string>();
    if (part.jaw) {
      const hinge = place(part.jaw.hinge);
      turn = { y: hinge[1], z: hinge[2], angle: (part.jaw.restAngle * Math.PI) / 180 };
      onJaw.add(part.jaw.bone);
      for (const bone of part.bones) if (bone.parent && onJaw.has(bone.parent)) onJaw.add(bone.name);
    }
    const turnOf = (bone: string) => (onJaw.has(bone) ? turn : null);

    for (const bone of part.bones) {
      const parent = bone.parent ? boneIndex(`${slot}.${bone.parent}`) : carrier;
      addBone(`${slot}.${bone.name}`, parent, turnPoint(place(bone.at), turnOf(bone.name)));
    }
    for (const shape of part.shapes) {
      const bone = boneIndex(`${slot}.${shape.bone}`);
      const placeTurned = (p: Vec3) => turnPoint(place(p), turnOf(shape.bone));
      shapes.push(placeShape(shape, bone, shape.surface ?? part.surface, slot, placeTurned, socket.scale, side));
    }
    for (const detail of part.details ?? []) {
      details.push({ detail, slot, origin, scale: socket.scale, side, turn: turnOf(detail.bone) });
    }
    if (part.jaw && turn) jaw = { ...turn, fine: part.jaw.fine === true, bone: boneIndex(`${slot}.${part.jaw.bone}`) };
    if (isLeg(slot)) {
      const foot = boneIndex(`${slot}.foot`);
      const rest = bones[foot].rest;
      legs[slot] = {
        upper: boneIndex(`${slot}.upper`),
        lower: boneIndex(`${slot}.lower`),
        foot,
        contact: [rest[0], origin[1] - socket.scale, rest[2]],
      };
    }
  }
  return { bones, shapes, details, legs, jaw, anchors };
}

function isLeg(slot: SlotId): slot is LegSlot {
  return (LEG_SLOTS as readonly SlotId[]).includes(slot);
}

function placeShape(
  shape: ShapeDef,
  bone: number,
  surface: SurfaceId,
  slot: SlotId | null,
  place: (p: Vec3) => Vec3,
  scale: number,
  side: number,
): PlacedShape {
  const base = { bone, surface, slot };
  if (shape.kind === 'capsule') {
    return {
      ...base,
      kind: 'capsule',
      from: place(shape.from),
      to: place(shape.to),
      radii: [shape.radii[0] * scale, shape.radii[1] * scale],
    };
  }
  return {
    ...base,
    kind: shape.kind,
    center: place(shape.center),
    radii: [shape.radii[0] * scale, shape.radii[1] * scale, shape.radii[2] * scale],
    yaw: (((shape.yaw ?? 0) * Math.PI) / 180) * side,
  };
}
