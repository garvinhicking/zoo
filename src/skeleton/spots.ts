import { FOOT_SLOTS, legOf, type SlotId, type Vec3 } from '../catalog';
import { shapeDistance } from '../mesh/shapeDistance';
import { footMiddle, type PlacedShape, type Skeleton } from './build';
import { onJaw } from './hairAnchors';

/** Point that moves with a bone, relative to it in the built shape. */
export interface Spot {
  bone: number;
  offset: Vec3;
}

/**
 * Points of feet, hair and tongue. They exist wherever something could grow,
 * so that a mane can also be given to an animal without one.
 */
export function spotsOf(skeleton: Skeleton): Partial<Record<SlotId, Spot>> {
  const { bones, shapes, legs, frames, jaw } = skeleton;
  const spots: Partial<Record<SlotId, Spot>> = {};
  const find = (name: string) => bones.findIndex((b) => b.name === name);
  const put = (slot: SlotId, bone: number, at: Vec3) => {
    const { rest } = bones[bone];
    spots[slot] = { bone, offset: [at[0] - rest[0], at[1] - rest[1], at[2] - rest[2]] };
  };
  for (const slot of FOOT_SLOTS) if (frames[slot]) spots[slot] = { bone: legs[legOf(slot)].foot, offset: footMiddle(skeleton, slot) };

  const skull = shapes.filter((s) => s.part === 'head' && s.bone === find('head') && s.kind !== 'capsule');
  const [first] = skull;
  if (first && first.kind !== 'capsule') put('hairHead', find('head'), leave(skull, first.center, [0.15, 0.85, -0.5]));
  const eye = find('eyes.left');
  if (eye >= 0) put('hairBrows', eye, [bones[eye].rest[0] + 0.03, bones[eye].rest[1] + 0.2, bones[eye].rest[2]]);
  else if (first && first.kind !== 'capsule') put('hairBrows', find('head'), leave(skull, first.center, [0.35, 0.35, 0.85]));

  const bud = jaw ? undefined : shapes.find((s) => s.bone === find('mouth.snout'));
  if (bud?.kind === 'capsule') put('hairFace', bud.bone, [bud.to[0], bud.to[1] - bud.radii[1] - 0.1, bud.to[2]]);
  const chin = shapes.find((s) => s.bone === jaw?.bone);
  if (jaw && chin) {
    const [down, ahead] = [onJaw([0, -1, 0], skeleton), onJaw([0, 0, 1], skeleton)];
    // A wide jaw, like that of a frog or a shark, is one flat ellipsoid instead of a capsule.
    const front = chin.kind === 'capsule' ? 0 : chin.radii[2] * 0.8;
    const radius = chin.radii[1];
    const from = chin.kind === 'capsule' ? chin.to : chin.center;
    const to: Vec3 = [from[0], from[1] + ahead[1] * front, from[2] + ahead[2] * front];
    put('hairFace', jaw.bone, [to[0], to[1] + down[1] * (radius + 0.1), to[2] + down[2] * (radius + 0.1)]);
    put('tongue', jaw.bone, [to[0], to[1] + ahead[1] * (radius + 0.08) - down[1] * radius * 0.4, to[2] + ahead[2] * (radius + 0.08) - down[2] * radius * 0.4]);
  }

  const limb = (slot: SlotId, [left, right]: readonly ['legFrontLeft', 'legFrontRight'] | readonly ['legHindLeft', 'legHindRight']) => {
    const leg = legs[left] ?? legs[right];
    if (!leg) return;
    const [a, b] = [bones[leg.upper].rest, bones[leg.lower].rest];
    put(slot, leg.upper, [a[0] * 0.45 + b[0] * 0.55, a[1] * 0.45 + b[1] * 0.55, a[2] * 0.45 + b[2] * 0.55]);
  };
  limb('hairArms', ['legFrontLeft', 'legFrontRight']);
  limb('hairLegs', ['legHindLeft', 'legHindRight']);

  const torso = shapes.filter((s) => s.part === 'belly' || s.part === 'rump');
  const [spine, pelvis] = [find('spine'), find('pelvis')];
  // Below the belly of a horizontal and in front of that of an upright animal.
  put('hairBelly', spine, leave(torso, bones[spine].rest, [0.6, -Math.cos(skeleton.pitch), Math.sin(skeleton.pitch)]));
  put('hairRump', pelvis, leave(torso, bones[pelvis].rest, [0.55, 0.25, -0.8]));

  const tail = shapes.filter((s) => s.part === 'tail');
  const last = tail[tail.length - 1];
  if (last?.kind === 'capsule') put('hairTail', last.bone, last.to);
  else put('hairTail', pelvis, leave(torso, bones[pelvis].rest, [0, 0.45, -0.9]));
  return spots;
}

/** Walks from inside of the given shapes to their skin. */
function leave(shapes: readonly PlacedShape[], [x, y, z]: Vec3, way: Vec3): Vec3 {
  const length = Math.hypot(...way);
  const [dx, dy, dz] = way.map((v) => v / length);
  let t = 0;
  for (let i = 0; i < 60; i++) {
    const d = Math.min(...shapes.map((s) => shapeDistance(s, x + dx * t, y + dy * t, z + dz * t)));
    if (d > -1e-3) break;
    t += Math.max(-d * 0.7, 0.003);
  }
  return [x + dx * t, y + dy * t, z + dz * t];
}
