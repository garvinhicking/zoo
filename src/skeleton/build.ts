import {
  BODY_SLOTS,
  HAIR_SLOTS,
  LEG_SLOTS,
  MOUTH_INSIDE,
  NATURAL,
  canCarry,
  catalog as defaultCatalog,
  followsCarrier,
  footOf,
  isFootSlot,
  isBodySlot,
  legOf,
  partAt,
  surfaceOf,
  type BodySlot,
  type Catalog,
  type DetailDef,
  type FootSlot,
  type HairDef,
  type HairSlot,
  type LegSlot,
  type Selection,
  type ShapeDef,
  type Shaping,
  type SlotId,
  type SpeciesId,
  type Stance,
  type SurfaceId,
  type TongueBed,
  type TongueDef,
  type Vec3,
} from '../catalog';
import { shapeDistance } from '../mesh/shapeDistance';
import { BODY_BLEND, LEG_LENGTH, isRemoved, sockets, type Creature } from './body';
import { heightOnLeg, toRadii, toRadius, toWorld, type Frame, type FrameKind } from './frame';

/** Arms are built away from the body, or their skin would grow together with it. The pose lets them hang down. */
export const ARM_SPREAD = 0.65;
/** Height of chest and rump above shoulders and hips. */
const CHEST_RISE = 0.3;
const RUMP_RISE = 0.25;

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
  /** Group that fuses as a unit; null for torso and head. */
  slot: SlotId | null;
  /** Part to which the shape belongs. */
  part: SlotId;
} & (
  | { kind: 'capsule'; from: Vec3; to: Vec3; radii: readonly [number, number] }
  | { kind: 'ellipsoid' | 'disc'; center: Vec3; radii: Vec3; yaw: number; pitch: number }
);

export interface Leg {
  upper: number;
  lower: number;
  foot: number;
  /** Point on the sole that touches the ground. */
  contact: Vec3;
}

export { LEG_SLOTS, type LegSlot };

/** Name of the bone on which a part of a slot hangs. Feet use that of their leg. */
export const boneName = (slot: SlotId, bone: string): string => (isBodySlot(slot) ? bone : `${isFootSlot(slot) ? legOf(slot) : slot}.${bone}`);

/** Detail of a part together with the frame that places it. */
export interface PlacedDetail {
  detail: DetailDef;
  slot: SlotId;
  frame: Frame;
  /** Turn around the X axis for everything that hangs on the opened jaw. */
  turn: JawTurn | null;
}

/** Hair of one slot. Where exactly it grows depends on the finished skin, see mesh/hair.ts. */
export interface PlacedHair {
  slot: HairSlot;
  def: HairDef;
  length: number;
  width: number;
}

export interface JawTurn {
  y: number;
  z: number;
  angle: number;
}

/** Opening between the lips in the rest pose. */
export interface JawJoint extends JawTurn {
  bone: number;
  /** Lean of the mouth around the X axis in radians; a head that points down has a negative one. */
  tilt: number;
  fine: boolean;
  /** See `JawDef.lip`. */
  lip: number;
}

export function turnPoint([x, y, z]: Vec3, turn: JawTurn | null): Vec3 {
  if (!turn) return [x, y, z];
  const c = Math.cos(turn.angle);
  const s = Math.sin(turn.angle);
  const dy = y - turn.y;
  const dz = z - turn.z;
  return [x, turn.y + dy * c - dz * s, turn.z + dy * s + dz * c];
}

/** Lowest point of details in metres above the ground, as they are built. */
function lowestBuilt(placed: readonly PlacedDetail[]): number {
  let low = Infinity;
  for (const entry of placed) {
    const { detail, frame } = entry;
    const points: (readonly [Vec3, number])[] =
      detail.kind === 'limb' || detail.kind === 'tube' ? detail.points.map((p, i) => [p, detail.radii[i]] as const)
      : detail.kind === 'stud' ? [[detail.from, detail.radii[1]]]
      : detail.kind === 'ball' ? [[detail.center, detail.radii[1]]]
      : detail.kind === 'sheet' ? detail.rows.flat().map((p) => [p, 0] as const)
      : [];
    for (const [p, r] of points) low = Math.min(low, placeOnPart(entry, p)[1] - toRadius(frame, r));
  }
  return low;
}

export function placeOnPart({ frame, turn }: Pick<PlacedDetail, 'frame' | 'turn'>, p: Vec3): Vec3 {
  return turnPoint(toWorld(frame, p), turn);
}

export interface Skeleton extends Creature {
  bones: Bone[];
  shapes: PlacedShape[];
  details: PlacedDetail[];
  hair: PlacedHair[];
  /** Tongue in the mouth and how far it reaches out, in metres. */
  tongue: { def: TongueDef; reach: number } | null;
  /** Frames of all parts that are present. */
  frames: Partial<Record<SlotId, Frame>>;
  /** Holds all legs and arms that exist; check `legSlots` before using a leg. */
  legs: Record<LegSlot, Leg>;
  /** Legs that carry the animal. */
  legSlots: LegSlot[];
  jaw: JawJoint | null;
  /** Centre of belly and chest as height and depth, for swinging skin. */
  belly: readonly [number, number];
  chest: readonly [number, number];
  /** Has fins instead of legs and floats. */
  swims: boolean;
  /** Width over which torso, neck and head fuse. */
  bodyBlend: number;
  /** All surfaces in use; per-vertex weights follow this order. */
  surfaces: SurfaceId[];
  /** Feet on which the animal stands and lean of its torso in radians. */
  stance: Stance;
  pitch: number;
  /** Length of its steps compared to an elephant. */
  stride: number;
  /** Region around the muzzle that is meshed more finely. */
  face: { min: Vec3; max: Vec3 };
}

/**
 * The only place that makes capsules. If they come from several literals, V8
 * treats them as different types and the distance field gets 40 % slower.
 */
const capsule = (bone: number, surface: SurfaceId, slot: SlotId | null, part: SlotId, from: Vec3, to: Vec3, radii: readonly [number, number]): PlacedShape =>
  ({ bone, surface, slot, part, kind: 'capsule', from, to, radii });

/** Frame of points that are already in the world. */
const WORLD: Frame = { kind: 'whole', origin: [0, 0, 0], scale: 1, side: 1, length: 1, width: 1 };
/** Skin of a thin leg or its foot as a closed detail on the ankle bone. */
const asLimb = (slot: SlotId, points: readonly Vec3[], radii: readonly number[], surface: SurfaceId): PlacedDetail => {
  const [a, b] = points;
  const length = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) || 1;
  // Rounds the start, which is open otherwise.
  const start = [0.9, 0.5].map((t): Vec3 => between(a, b, (-t * radii[0]) / length));
  return {
    detail: { kind: 'limb', bone: 'foot', color: surfaceOf(surface).color, points: [...start, ...points], radii: [radii[0] * 0.3, radii[0] * 0.85, ...radii] },
    slot, frame: WORLD, turn: null,
  };
};

/** Round, upright foot with a flat sole. */
const asPost = (slot: SlotId, [x, y, z]: Vec3, radius: number, ground: number, surface: SurfaceId): PlacedDetail => ({
  detail: { kind: 'limb', bone: 'foot', color: surfaceOf(surface).color, gloss: 0, level: true, points: [[x, y + radius * 0.95, z], [x, y + radius * 0.6, z], [x, y, z], [x, ground, z]], radii: [radius * 0.3, radius * 0.8, radius, radius * 0.94] },
  slot, frame: WORLD, turn: null,
});

const between = (a: Vec3, b: Vec3, t: number): Vec3 => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

const BODY_BONES: Record<BodySlot, string> = { chest: 'chest', belly: 'spine', rump: 'pelvis', head: 'head' };

export function buildSkeleton(selection: Selection, shaping: Shaping = NATURAL, catalog: Catalog = defaultCatalog): Skeleton {
  const bones: Bone[] = [];
  const shapes: PlacedShape[] = [];
  const details: PlacedDetail[] = [];
  const frames: Partial<Record<SlotId, Frame>> = {};
  const legs = {} as Record<LegSlot, Leg>;
  const index = new Map<string, number>();
  let jaw: JawJoint | null = null;
  let tongue: Skeleton['tongue'] = null;

  const partOf = (slot: SlotId) => partAt(slot, selection, shaping, catalog);
  const sizeOf = (slot: SlotId) => shaping.sizes[slot] ?? { length: 1, width: 1 };
  const boneIndex = (name: string): number => {
    const found = index.get(name);
    if (found === undefined) throw new Error(`Unknown bone: ${name}`);
    return found;
  };
  const addBone = (name: string, parent: string | null, rest: Vec3) => {
    index.set(name, bones.length);
    bones.push({ name, parent: parent === null ? -1 : boneIndex(parent), rest });
  };
  const needed = <T>(value: T | undefined, slot: SlotId): T => {
    if (value === undefined) throw new Error(`${selection[slot]}/${slot} lacks its anchors`);
    return value;
  };

  // --- torso: its height follows the legs, its length the belly ---
  const present = (slot: SlotId) => !isRemoved(shaping, slot);
  const canStand = (slot: SlotId) => present(slot) && partOf(slot).standing !== false;
  const hindStands = canStand('legHindLeft') || canStand('legHindRight');
  const wanted = shaping.stance ?? catalog[selection.rump].stance;
  // Without hind legs nobody can stand upright.
  const stance: Stance = wanted === 2 && hindStands ? 2 : 4;
  const lean = catalog[selection.rump].stance === 2 ? catalog[selection.rump].upright : 72;
  const pitch = stance === 2 ? (lean * Math.PI) / 180 : 0;
  const legSlots = LEG_SLOTS.filter((slot) => canStand(slot) && (stance === 4 || slot.startsWith('legHind')));
  const legLength = (slot: LegSlot) => sizeOf(slot).length * (partOf(slot).reach ?? 1);

  const swims = !LEG_SLOTS.some(canStand) && LEG_SLOTS.some((slot) => partOf(slot).bones.length === 1);
  const height = (slots: readonly LegSlot[], body: 'chest' | 'rump', rise: number): number => {
    const standing = slots.filter((slot) => legSlots.includes(slot));
    if (standing.length > 0) return (standing.reduce((sum, slot) => sum + legLength(slot), 0) / standing.length) * LEG_LENGTH;
    // Swimmers float, everything else without legs lies on the ground.
    if (swims) return 1.35;
    const lowest = Math.min(...partOf(body).shapes.map((s) => (s.kind === 'capsule' ? Math.min(s.from[1], s.to[1]) - Math.max(...s.radii) : s.center[1] - s.radii[1])));
    return 0.02 - lowest * sizeOf(body).width - rise;
  };
  const hip = height(['legHindLeft', 'legHindRight'], 'rump', RUMP_RISE);
  const shoulder = stance === 2 ? hip : height(['legFrontLeft', 'legFrontRight'], 'chest', CHEST_RISE);
  const span = sizeOf('belly').length * (partOf('belly').span ?? 1);
  const stretch = 0.55 * (span - 1);
  const [growChest, growRump] = [0.4 * (sizeOf('chest').length - 1), 0.4 * (sizeOf('rump').length - 1)];
  const along = 1.65 + 2 * stretch + growChest + growRump;
  // On two feet the torso swings up around the hips; its middle stays above the feet.
  const rumpZ = stance === 2 ? -0.42 * along * Math.cos(pitch) : -0.95 - stretch - growRump;
  const rise = stance === 2 ? RUMP_RISE * Math.cos(pitch) + 0.2 * Math.sin(pitch) : RUMP_RISE;
  const rumpAt: Vec3 = [0, hip + rise, rumpZ];
  const chestAt: Vec3 =
    stance === 2 ? [0, rumpAt[1] + Math.sin(pitch) * along + 0.05, rumpAt[2] + Math.cos(pitch) * along] : [0, shoulder + CHEST_RISE, 0.7 + stretch + growChest];
  const bellyAt: Vec3 = [0, (chestAt[1] + rumpAt[1]) / 2 - 0.1 * Math.cos(pitch), (chestAt[2] + rumpAt[2]) / 2 + 0.025];
  const torso = (slot: BodySlot, origin: Vec3, kind: FrameKind = 'torso') =>
    (frames[slot] = { kind, origin, scale: 1, side: 1, ...sizeOf(slot), pitch: kind === 'torso' ? pitch : 0 });
  const chestFrame = torso('chest', chestAt);
  const rumpFrame = torso('rump', rumpAt);
  torso('belly', bellyAt);

  const chest = needed(partOf('chest').chest, 'chest');
  const rump = needed(partOf('rump').rump, 'rump');
  const head = needed(partOf('head').head, 'head');
  const neckAt = toWorld(chestFrame, chest.neck);
  // An upright torso carries its neck upright as well.
  const neckAngle = Math.atan2(head.at[1], head.at[2]);
  const neckLean = neckAngle + ((88 * Math.PI) / 180 - neckAngle) * Math.min(1, pitch / 1.4) * 0.9;
  const neckLength = Math.hypot(head.at[1], head.at[2]) * sizeOf('head').length;
  const headAt: Vec3 = [0, neckAt[1] + Math.sin(neckLean) * neckLength, neckAt[2] + Math.cos(neckLean) * neckLength];
  // Stations of a bent neck, which leans together with its straight line.
  const neckPath = [neckAt, ...(head.neckCurve ?? [[0, 0]]).map(([up, ahead], i, { length }): Vec3 => {
    const [t, turn, size] = [(i + 1) / (length + 1), neckLean - neckAngle, sizeOf('head').length];
    const [y, z] = [up * Math.cos(turn) + ahead * Math.sin(turn), ahead * Math.cos(turn) - up * Math.sin(turn)];
    return [0, neckAt[1] + (headAt[1] - neckAt[1]) * t + y * size, neckAt[2] + (headAt[2] - neckAt[2]) * t + z * size];
  }), headAt];
  const napeAt = neckPath[(neckPath.length - 1) / 2];
  const headFrame = torso('head', headAt, 'whole');
  // A head that is carried with its nose down takes mouth and nose along; ears, eyes and horns only follow its skin.
  const tilt = (-(head.tilt ?? 0) * Math.PI) / 180;
  headFrame.pitch = tilt;
  const chestWidth = Math.max(...partOf('chest').shapes.map((s) => (s.kind === 'capsule' ? Math.max(...s.radii) : s.radii[0]))) * chestFrame.width;
  const chestHeight = Math.max(...partOf('chest').shapes.map((s) => (s.kind === 'capsule' ? Math.max(...s.radii) : s.radii[1])));

  addBone('root', null, [0, (shoulder + hip) / 2 + 0.25, 0]);
  addBone('pelvis', 'root', rumpAt);
  addBone('spine', 'root', bellyAt);
  addBone('chest', 'spine', chestAt);
  addBone('neck', 'chest', neckAt);
  addBone('nape', 'neck', napeAt);
  addBone('head', 'nape', headAt);
  for (const slot of BODY_SLOTS) {
    const part = partOf(slot);
    for (const shape of part.shapes) {
      shapes.push(placeShape(shape, boneIndex(BODY_BONES[slot]), shape.surface ?? part.surface, null, slot, frames[slot]!, null));
    }
    for (const detail of part.details ?? []) details.push({ detail, slot, frame: frames[slot]!, turn: null });
  }
  const [r0, r1, r2] = head.neckRadii.map((r) => r * headFrame.width);
  const half = (neckPath.length - 1) / 2;
  const neckRadius = (i: number) => (i <= half ? r0 + ((r1 - r0) * i) / half : r1 + ((r2 - r1) * (i - half)) / half);
  for (let i = 0; i < half * 2; i++) shapes.push(capsule(boneIndex(i < half ? 'neck' : 'nape'), partOf('head').surface, null, 'head', neckPath[i], neckPath[i + 1], [neckRadius(i), neckRadius(i + 1)]));

  /** Walks from inside of the given shapes to their skin. */
  const skinOf = (inside: readonly PlacedShape[], from: Vec3, direction: Vec3): Vec3 => {
    const at = (t: number): Vec3 => [from[0] + direction[0] * t, from[1] + direction[1] * t, from[2] + direction[2] * t];
    let t = 0;
    for (let i = 0; i < 60; i++) {
      const d = Math.min(...inside.map((s) => shapeDistance(s, ...at(t))));
      if (d > -1e-3) break;
      t += Math.max(-d * 0.7, 0.003);
    }
    return at(t);
  };
  /** A point that floats far outside of all the given shapes comes down on the nearest skin; one inside or close by stays where it is. */
  const landOn = (inside: readonly PlacedShape[], from: Vec3): Vec3 => {
    const distance = (p: Vec3) => Math.min(...inside.map((s) => shapeDistance(s, ...p)));
    let p = from;
    // Noses that sit a little off their own face stay there.
    if (distance(p) < 0.12) return p;
    for (let i = 0; i < 40; i++) {
      const d = distance(p);
      if (d < 0.01) break;
      const slope = [0, 1, 2].map((k) => distance(p.map((v, e) => (e === k ? v + 0.01 : v)) as unknown as Vec3) - d);
      const steep = Math.hypot(...slope) || 1;
      p = p.map((v, k) => v - (slope[k] / steep) * d * 0.8) as unknown as Vec3;
    }
    return p;
  };
  const skull = shapes.filter((s) => s.part === 'head' && s.bone === boneIndex('head'));
  const skinOfHead = (from: Vec3, yaw: number): Vec3 => skinOf(skull, from, [Math.sin(yaw), 0, Math.cos(yaw)]);

  // --- everything that hangs on torso and head ---
  const attach = (slot: SlotId, carrier: string, frame: Frame) => {
    const part = partOf(slot);
    frames[slot] = frame;
    let turn: JawTurn | null = null;
    const onJaw = new Set<string>();
    if (part.jaw) {
      const hinge = toWorld(frame, part.jaw.hinge);
      turn = { y: hinge[1], z: hinge[2], angle: (part.jaw.restAngle * Math.PI) / 180 };
      onJaw.add(part.jaw.bone);
      for (const bone of part.bones) if (bone.parent && onJaw.has(bone.parent)) onJaw.add(bone.name);
    }
    const turnOf = (bone: string) => (onJaw.has(bone) ? turn : null);
    for (const bone of part.bones) {
      addBone(`${slot}.${bone.name}`, bone.parent ? `${slot}.${bone.parent}` : carrier, turnPoint(toWorld(frame, bone.at), turnOf(bone.name)));
    }
    for (const shape of part.shapes) {
      shapes.push(placeShape(shape, boneIndex(`${slot}.${shape.bone}`), shape.surface ?? part.surface, slot, slot, frame, turnOf(shape.bone)));
    }
    for (const detail of part.details ?? []) details.push({ detail, slot, frame, turn: turnOf(detail.bone) });
    if (part.jaw && turn) jaw = { ...turn, tilt: frame.pitch ?? 0, fine: part.jaw.fine === true, lip: part.jaw.lip ?? 1, bone: boneIndex(`${slot}.${part.jaw.bone}`) };
  };

  /** The foot that a leg carries, or null for a stump. */
  const footFor = (slot: LegSlot) => (present(footOf(slot)) && canCarry(footOf(slot), selection, shaping, catalog) ? partOf(footOf(slot)) : null);
  /** Half the width of a foot. Only those of others may push the legs apart. */
  const footRoom = (slot: LegSlot): number => {
    const part = footFor(slot);
    if (!part) return 0;
    const points = [...part.shapes, ...(followsCarrier(footOf(slot), selection, shaping) ? [] : part.details ?? [])].flatMap((d) =>
      d.kind === 'capsule' ? [d.from[0], d.to[0]].map((x, i) => Math.abs(x) + d.radii[i]) : d.kind === 'limb' ? d.points.map(([x], i) => Math.abs(x) + d.radii[i]) : []);
    return Math.max(0, ...points) * sizeOf(footOf(slot)).width;
  };
  /** Lets the leg run out into its foot or into a stump. Both belong to the ankle bone, so the skin fuses as one unit. */
  const attachFoot = (slot: LegSlot, frame: Frame) => {
    const leg = partOf(slot);
    const end = leg.end!;
    const footSlot = footOf(slot);
    const part = footFor(slot);
    const natural = followsCarrier(footSlot, selection, shaping);
    const bone = boneIndex(`${slot}.foot`);
    const ankle = bones[bone].rest;
    const ankleRadius = toRadius(frame, end.radius);
    const skin = end.surface ?? leg.surface;
    /** `other` covers the last `cuff` metres, so that a foot changes into the leg above its toes. */
    const shank = (points: (readonly [Vec3, number])[], other = skin, cuff = 0) => {
      if (thin) {
        details.push(asLimb(slot, points.map(([p]) => p), points.map(([, r]) => r), skin));
        return;
      }
      const [[from, r0], [to, r1]] = points.slice(-2);
      const length = Math.hypot(...to.map((v, a) => v - from[a]));
      const t = other === skin ? 1 : Math.max(0, 1 - cuff / length);
      if (t > 0 && t < 1) points.splice(-1, 0, [between(from, to, t), r0 + (r1 - r0) * t]);
      for (let i = 1; i < points.length; i++) {
        shapes.push(capsule(bone, i === points.length - 1 ? other : skin, slot, slot, points[i - 1][0], points[i][0], [points[i - 1][1], points[i][1]]));
      }
    };
    const thin = end.slim === true;
    const height = heightOnLeg(frame, leg.bones.find((b) => b.name === 'foot')!.at);
    // A foot stands below its ankle, which a folded leg carries beside the body.
    const ankleX = leg.bones.find((b) => b.name === 'foot')!.at[0];
    const footFrame = (width: number, length: number, rise: number): Frame => ({
      kind: 'foot', origin: toWorld(frame, [ankleX, -1, end.depth]), pivot: frame.origin, spread: frame.spread, scale: frame.scale, side: frame.side, width, length, rise,
    });
    if (!part?.foot) {
      const { width } = frame;
      const stump = (frames[footSlot] = footFrame(width, width, width));
      // A carrying stump reaches the ground, that of an arm ends below the wrist.
      const arm = frame.spread !== undefined;
      shank([[ankle, ankleRadius], [toWorld(stump, [0, arm ? height * 0.55 / width : end.radius * 0.95, 0]), ankleRadius * 1.12]]);
      return;
    }
    const { neck, radius, wrist } = part.foot;
    // Feet of others grow or shrink a bit towards the size of the leg.
    const fit = natural ? 1 : Math.min(1.5, Math.max(0.75, Math.sqrt(end.radius / wrist)));
    const size = sizeOf(footSlot);
    const wide = frame.width * size.width * fit;
    const rise = Math.min(wide, (0.85 * height) / neck[0]);
    // Toes cannot be flattened by the grid below a thin leg, so foreign feet become smaller as a whole.
    const width = thin && !natural ? Math.min(wide, rise * 1.1) : wide;
    const at = (frames[footSlot] = footFrame(width, (frame.width * size.length * fit * width) / wide, rise));
    if (part.foot.hand && frame.spread !== undefined) {
      at.wrist = neck[0];
      at.origin = toWorld(frame, [0, -0.95, end.depth * 0.5]);
    }
    const neckAt = toWorld(at, [0, ...neck]);
    const neckRadius = toRadius(at, radius);
    const way = Math.hypot(...neckAt.map((v, a) => v - ankle[a]));
    const flare = 1.6 * (neckRadius - ankleRadius) + 0.1;
    if (neckRadius > ankleRadius * 1.35 && way > flare * 1.3) {
      // A long slim leg stays slim and widens only just above a thick foot.
      const t = 1 - flare / way;
      shank([[ankle, ankleRadius], [between(ankle, neckAt, t), ankleRadius * 1.08], [neckAt, neckRadius]], part.surface, 0.3);
    } else {
      shank([[ankle, ankleRadius], [neckAt, neckRadius]], part.surface, 0.3);
    }
    if (thin) {
      // Heel and ball would lie apart from the skin of the body, so they become details, too.
      for (const shape of part.shapes) {
        const placed = placeShape(shape, bone, shape.surface ?? part.surface, slot, footSlot, at, null);
        if (placed.kind !== 'capsule') continue;
        const { from, to, radii: [r] } = placed;
        const long = Math.hypot(...to.map((v, a) => v - from[a]));
        // Toes and paws lie, the round foot of an elephant stands like a post.
        details.push(long > 0.6 * r ? asLimb(footSlot, [from, to], placed.radii, placed.surface) : asPost(footSlot, from, r, frame.spread === undefined ? 0 : from[1] - r, placed.surface));
      }
      const round = part.foot.radius;
      for (const detail of part.details ?? []) {
        // Nails look for the skin of the foot, which does not exist here.
        const side = detail.kind === 'stud' ? (detail.yaw * Math.PI) / 180 : 0;
        details.push({
          detail: detail.kind === 'stud'
            ? { kind: 'ball', bone: detail.bone, color: detail.color, center: [detail.from[0] + Math.sin(side) * round, detail.from[1], detail.from[2] + Math.cos(side) * round], radii: [detail.radii[1], detail.radii[1], detail.radii[1]] }
            : detail,
          slot: footSlot, frame: at, turn: null,
        });
      }
      return;
    }
    if (!natural && neckRadius < ankleRadius * 0.6) {
      // A thick leg tapers above a delicate foot instead of ending in a block.
      const lower = shapes.findIndex((s) => s.part === slot && s.bone === boneIndex(`${slot}.lower`));
      const upper = shapes.findIndex((s) => s.part === slot && s.bone === bone);
      for (const [i, end] of [[lower, 1], [upper, 0]] as const) {
        const shape = shapes[i];
        if (shape?.kind === 'capsule') shapes[i] = capsule(shape.bone, shape.surface, slot, slot, shape.from, shape.to, end ? [shape.radii[0], neckRadius / 0.6] : [neckRadius / 0.6, shape.radii[1]]);
      }
    }
    for (const shape of part.shapes) shapes.push(placeShape(shape, bone, shape.surface ?? part.surface, slot, footSlot, at, null));
    for (const detail of part.details ?? []) details.push({ detail, slot: footSlot, frame: at, turn: null });
  };

  for (const slot of LEG_SLOTS) {
    if (!present(slot) || partOf(slot).bones.length === 0) continue;
    const isFront = slot === 'legFrontLeft' || slot === 'legFrontRight';
    const side = sockets[slot].mirror ? -1 : 1;
    const size = sizeOf(slot);
    if (partOf(slot).standing === false) {
      // Fins grow from the lower flank.
      const [center, wide] = isFront ? [chestAt, chestWidth] : [rumpAt, chestWidth * 0.7];
      attach(slot, isFront ? 'chest' : 'pelvis', { kind: 'whole', origin: [wide * 0.86 * side, center[1] - (isFront ? 0.14 : 0.3), center[2]], scale: 1, side, length: size.length, width: Math.sqrt(size.length * size.width) });
      continue;
    }
    // Thick legs need more room than a narrow torso offers.
    // A lower leg that stands beside the body, like that of a crocodile, needs none of its room.
    const kneeX = Math.abs(partOf(slot).bones.find((b) => b.name === 'lower')?.at[0] ?? 0);
    const thickness = Math.max(...partOf(slot).shapes.map((s) => (s.kind === 'capsule' ? (s.bone === 'upper' ? Math.abs(s.from[0]) + (s.radii[0] + s.radii[1]) / 2 : Math.max(0, Math.abs(s.from[0]) - kneeX) + Math.max(...s.radii)) : 0)), footRoom(slot));
    const x = Math.max(isFront ? chest.legX * chestFrame.width : rump.legX * rumpFrame.width, thickness * size.width * LEG_LENGTH + 0.07);
    const foot = partOf(slot).bones.find((b) => b.name === 'foot')!.at;
    const ankle: [number, number] = [partOf(slot).stretchAbove ?? foot[1], partOf(slot).stretchAbove === undefined ? foot[2] : 0];
    const length = legLength(slot);
    if (!legSlots.includes(slot)) {
      // Arms hang down from the shoulders.
      const reach = 0.3 * Math.sin(pitch);
      const hangArm = (share: number) => {
        attach(slot, 'chest', {
          kind: 'leg', origin: [(chestWidth * 0.98 + 0.02) * side, chestAt[1] + reach, chestAt[2] + 0.3 * Math.cos(pitch)],
          scale: LEG_LENGTH, side, length: length * share, width: size.width * Math.min(1, share + 0.15), ankle, blend: 0.14, spread: ARM_SPREAD,
        });
        attachFoot(slot, frames[slot]!);
      };
      // A body on very short legs carries its shoulders low: an arm that would reach into the ground becomes shorter.
      // Measured as it is built, spread from the body: apes that lean on their hands keep their arms.
      let share = partOf(slot).armLength ?? 0.8;
      for (let attempt = 0; ; attempt++) {
        const before = [bones.length, shapes.length, details.length];
        hangArm(share);
        const low = lowestBuilt(details.slice(before[2]));
        if (low >= -0.008 || attempt === 3 || share <= 0.2) break;
        for (const bone of bones.splice(before[0])) index.delete(bone.name);
        shapes.length = before[1];
        details.length = before[2];
        share = Math.max(0.2, share - (0.03 - low) / (length * LEG_LENGTH));
      }
      legs[slot] = { upper: boneIndex(`${slot}.upper`), lower: boneIndex(`${slot}.lower`), foot: boneIndex(`${slot}.foot`), contact: [0, 0, 0] };
      continue;
    }
    // A longer leg starts higher on the body, so that every foot reaches the ground.
    attach(slot, isFront ? 'chest' : 'pelvis', {
      kind: 'leg', origin: [x * side, length * LEG_LENGTH, isFront ? chestAt[2] + 0.02 : rumpAt[2] + 0.12 * Math.sin(pitch)],
      scale: LEG_LENGTH, side, length, width: size.width, ankle, blend: partOf(slot).blend,
    });
    attachFoot(slot, frames[slot]!);
    // Next to a much longer leg a short one starts below the body; a stump closes the gap.
    const top = bones[boneIndex(`${slot}.upper`)].rest;
    const bodyAt = isFront ? chestAt : rumpAt;
    if (top[1] < bodyAt[1] - 0.45) {
      const upper = shapes.find((s) => s.part === slot && s.bone === boneIndex(`${slot}.upper`));
      const radius = upper ? upper.radii[0] : 0.2;
      shapes.push(capsule(boneIndex(`${slot}.upper`), partOf(slot).surface, slot, slot, top, [top[0] * 0.7, bodyAt[1] - 0.15, bodyAt[2]], [radius, radius]));
    }
    const footBone = boneIndex(`${slot}.foot`);
    legs[slot] = {
      upper: boneIndex(`${slot}.upper`),
      lower: boneIndex(`${slot}.lower`),
      foot: footBone,
      contact: [bones[footBone].rest[0], 0, bones[footBone].rest[2]],
    };
  }
  if (present('tail')) attach('tail', 'pelvis', { kind: 'chain', origin: toWorld(rumpFrame, rump.tail), scale: 1, side: 1, ...sizeOf('tail') });

  const mouthAt = toWorld(headFrame, head.mouth);
  const mouthFrame: Frame = { kind: 'mouth', origin: mouthAt, scale: 1, side: 1, ...sizeOf('mouth'), blend: partOf('mouth').blend, pitch: tilt };
  if (present('mouth')) attach('mouth', 'head', mouthFrame);
  const { bed } = partOf('mouth');
  const tongueDef = partOf('tongue').tongue;
  if (present('mouth') && present('tongue') && bed && tongueDef && jaw) {
    const turn: JawTurn = jaw;
    const size = sizeOf('tongue');
    // At rest it has to fit behind the teeth; whatever is longer only shows when it comes out.
    const { points, widths } = tongueShape(tongueDef, bed, Math.min(1, tongueDef.length * size.length), size.width);
    frames.tongue = mouthFrame;
    TONGUE_BONES.forEach(({ name, at }, i) => addBone(`tongue.${name}`, i ? `tongue.${TONGUE_BONES[i - 1].name}` : 'mouth.jaw', turnPoint(toWorld(mouthFrame, points[at]), turn)));
    details.push({
      detail: { kind: 'tongue', bone: 't0', bones: TONGUE_BONES.map(({ name }) => name), color: tongueDef.color, points, widths, thickness: bed.thickness, forkAt: tongueDef.tip === 'forked' ? FORK : undefined },
      slot: 'tongue', frame: mouthFrame, turn,
    });
    tongue = { def: tongueDef, reach: tongueDef.reach * size.length };
  }
  if (present('nose')) {
    const anchor = present('mouth') ? needed(partOf('mouth').noseAnchor, 'mouth') : null;
    // Short faces would swallow the nose, so it moves out to the skin.
    const start = anchor ? toWorld(mouthFrame, anchor.at) : toWorld(headFrame, head.nose);
    const face = shapes.filter((s) => s.part === 'mouth' || (s.part === 'head' && s.bone === boneIndex('head')));
    // The anchor of a mouth may lie above a head that is smaller than its own, such as the blowhole of a whale: the nose would float there.
    const origin = skinOf(face, landOn(face, start), [0, Math.sin(tilt), Math.cos(tilt)]);
    attach('nose', anchor?.bone ? `mouth.${anchor.bone}` : 'head', { kind: 'chain', origin, scale: 1, side: 1, ...sizeOf('nose'), blend: partOf('nose').blend, pitch: tilt });
  }
  for (const slot of ['earLeft', 'earRight'] as const) {
    if (!present(slot)) continue;
    const side = sockets[slot].mirror ? -1 : 1;
    const inside = toWorld(headFrame, head.ear);
    const skin = skinOfHead(inside, Math.PI / 2);
    attach(slot, 'head', { kind: 'ear', origin: [(skin[0] - 0.04) * side, skin[1], skin[2]], scale: 1, side, ...sizeOf(slot) });
  }
  if (present('eyes')) {
    const part = partOf('eyes');
    const eye = needed(part.eye, 'eyes');
    const yaw = (eye.yaw * Math.PI) / 180;
    const inside = toWorld(headFrame, eye.placement === 'side' ? head.eyesSide : head.eyesFront);
    const skin = skinOfHead(inside, yaw);
    const size = sizeOf('eyes');
    const deep = eye.radius * size.width * 0.5;
    const { stalk } = eye;
    const root: Vec3 = [skin[0] - Math.sin(yaw) * deep, skin[1], skin[2] - Math.cos(yaw) * deep];
    const at: Vec3 = stalk ? [root[0] + stalk.to[0] * size.width, root[1] + stalk.to[1] * size.width, root[2] + stalk.to[2] * size.width] : root;
    for (const [name, side] of [['left', 1], ['right', -1]] as const) {
      const center: Vec3 = [at[0] * side, at[1], at[2]];
      // The eyeball is pushed to the skin from here, on a stalk from its end.
      const frame: Frame = { kind: 'whole', origin: stalk ? center : [inside[0] * side, inside[1], inside[2]], scale: 1, side, ...size };
      if (side === 1) frames.eyes = frame;
      addBone(`eyes.${name}`, 'head', center);
      addBone(`eyes.${name}Lid`, `eyes.${name}`, center);
      shapes.push({ kind: 'ellipsoid', slot: 'eyes', part: 'eyes', surface: partOf('head').surface, bone: boneIndex(`eyes.${name}`), center, radii: toRadii(frame, eye.bulge), yaw: 0, pitch: 0 });
      if (stalk) shapes.push(capsule(boneIndex(`eyes.${name}`), stalk.surface ?? partOf('head').surface, 'eyes', 'eyes', [root[0] * side, root[1], root[2]], center, [toRadius(frame, stalk.radii[0]), toRadius(frame, stalk.radii[1])]));
      details.push({
        detail: { kind: 'eye', bone: name, lidBone: `${name}Lid`, from: [0, 0, 0], yaw: eye.yaw, radius: eye.radius, color: eye.color, lidColor: eye.lidColor, plain: eye.plain, sunk: eye.sunk, glint: eye.glint },
        slot: 'eyes', frame, turn: null,
      });
    }
  }

  if (present('horns') && partOf('horns').bones.length > 0) {
    const onNose = partOf('horns').hornPlace === 'nose' && present('mouth') && index.has('mouth.snout');
    const inside = onNose ? shapes.filter((s) => s.part === 'mouth' && s.bone === boneIndex('mouth.snout')) : skull;
    const start = onNose ? toWorld(mouthFrame, [0, 0.05, 0.5 * needed(partOf('mouth').noseAnchor, 'mouth').at[2] * 1.5]) : toWorld(headFrame, partOf('horns').hornPlace === 'nose' ? head.nose : head.brow);
    const size = sizeOf('horns');
    attach('horns', onNose ? 'mouth.snout' : 'head', { kind: 'chain', origin: skinOf(inside, start, [0, 1, 0]), scale: 1, side: 1, ...size });
  }
  if (present('wings') && partOf('wings').bones.length > 0) {
    const part = partOf('wings');
    const size = sizeOf('wings');
    const back = toWorld(chestFrame, [0, part.fold?.low ? 0 : chestHeight * 0.55, 0.1]);
    // The shoulder sits just below the skin of the flank, and the wing lies in the plane of the back, however upright that is.
    const flank = skinOf(shapes.filter((s) => s.part === 'chest'), back, [1, 0, 0])[0];
    const shoulder = Math.max(chestWidth * 0.3, flank - 0.04);
    for (const [suffix, side] of [['L', 1], ['R', -1]] as const) {
      const frame: Frame = { kind: 'chain', origin: [shoulder * side, back[1], back[2]], scale: 1, side, ...size, pitch };
      if (side === 1) frames.wings = frame;
      for (const bone of part.bones) addBone(`wings.${bone.name}${suffix}`, bone.parent ? `wings.${bone.parent}${suffix}` : 'chest', toWorld(frame, bone.at));
      for (const detail of part.details ?? []) {
        const renamed = { ...detail, bone: detail.bone + suffix, ...(detail.kind === 'sheet' && detail.bones ? { bones: detail.bones.map((b) => b + suffix) } : {}) };
        details.push({ detail: renamed as DetailDef, slot: 'wings', frame, turn: null });
      }
    }
  }

  const hair = HAIR_SLOTS.filter((slot) => present(slot) && canCarry(slot, selection, shaping, catalog)).flatMap((slot) => (partOf(slot).hair ?? []).map((def): PlacedHair => {
    const size = sizeOf(slot);
    // Hair of others grows or shrinks a bit towards the size of the head or torso.
    const widthOf = (species: SpeciesId, part: 'head' | 'chest') => {
      const [shape] = catalog[species].parts[part].shapes;
      return shape.radii[0];
    };
    const at = slot === 'hairHead' || slot === 'hairFace' || slot === 'hairBrows' ? 'head' : slot === 'hairBelly' || slot === 'hairRump' ? 'chest' : null;
    const fit = at ? Math.min(1.4, Math.max(0.6, Math.sqrt((widthOf(selection[at], at) * frames[at]!.width) / widthOf(selection[slot], at)))) : Math.min(1.3, frames[slot === 'hairTail' ? 'tail' : 'chest']?.width ?? 1);
    return { slot, def, length: size.length * fit, width: size.width };
  }));

  const steps = legSlots.map((slot) => legs[slot]).map((leg) => bones[leg.upper].rest[1] / LEG_LENGTH);
  return {
    selection, shaping, bones, shapes, details, hair, tongue, frames, legs, legSlots, jaw, stance, pitch,
    surfaces: [...new Set([MOUTH_INSIDE, ...shapes.map((s) => s.surface), ...hair.flatMap(({ def }) => (def.fine ? [] : [def.surface]))])],
    stride: steps.length > 0 ? Math.min(1.35, Math.min(...steps)) : 1,
    belly: [bellyAt[1], bellyAt[2]],
    chest: [chestAt[1], chestAt[2]],
    swims,
    // Slim necks would vanish in a wide transition.
    bodyBlend: Math.min(BODY_BLEND, head.neckRadii[2] * headFrame.width * 0.75),
    face: {
      min: [-0.2, mouthAt[1] - 0.3, mouthAt[2] + 0.1],
      max: [0.2, mouthAt[1] + 0.12, mouthAt[2] + 0.75 * mouthFrame.length],
    },
  };
}

/** Rings of a tongue at which its bones begin, and the one at which a forked tip splits. */
const TONGUE_BONES = [{ name: 't0', at: 0 }, { name: 't1', at: 2 }, { name: 't2', at: 4 }] as const;
const FORK = 4;
const TONGUE_RINGS = [0, 0.2, 0.4, 0.6, 0.78, 0.92, 1];
const TIPS: Record<TongueDef['tip'], readonly number[]> = {
  round: [1, 1, 1, 1, 0.98, 0.85, 0.35],
  pointed: [1, 1, 1, 0.86, 0.62, 0.36, 0.08],
  forked: [1, 1, 0.95, 0.86, 0.76, 0.45, 0.08],
};

/** Lays a tongue into the room that a mouth offers. */
function tongueShape({ width, tip }: TongueDef, bed: TongueBed, length: number, wide: number): { points: Vec3[]; widths: number[] } {
  const last = bed.points.length - 1;
  const rings = TONGUE_RINGS.map((t) => {
    const at = t * length * last;
    const i = Math.min(last - 1, Math.floor(at));
    return { point: between(bed.points[i], bed.points[i + 1], at - i), room: bed.widths[i] + (bed.widths[i + 1] - bed.widths[i]) * (at - i) };
  });
  return { points: rings.map(({ point }) => point), widths: rings.map(({ room }, i) => room * Math.min(1.25, width * wide) * TIPS[tip][i]) };
}

/** Middle of a foot or stump relative to its bone, where its marker sits. */
export function footMiddle({ frames, bones, legs }: Skeleton, slot: FootSlot): Vec3 {
  const frame = frames[slot];
  if (!frame) return [0, 0, 0];
  const at = toWorld(frame, [0, 0.05, 0.05]);
  const { rest } = bones[legs[legOf(slot)].foot];
  return [at[0] - rest[0], at[1] - rest[1], at[2] - rest[2]];
}

function placeShape(
  shape: ShapeDef, bone: number, surface: SurfaceId, slot: SlotId | null, part: SlotId, frame: Frame, turn: JawTurn | null,
): PlacedShape {
  const place = (p: Vec3) => turnPoint(toWorld(frame, p), turn);
  if (shape.kind === 'capsule') {
    return capsule(bone, surface, slot, part, place(shape.from), place(shape.to), [toRadius(frame, shape.radii[0]), toRadius(frame, shape.radii[1])]);
  }
  return { bone, surface, slot, part, kind: shape.kind, center: place(shape.center), radii: toRadii(frame, shape.radii), yaw: (((shape.yaw ?? 0) * Math.PI) / 180) * frame.side, pitch: (frame.pitch ?? 0) + ((shape.pitch ?? 0) * Math.PI) / 180 };
}
