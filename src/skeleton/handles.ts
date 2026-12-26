import type { JointId, Vec3, WeightSlot } from '../catalog';
import { armOf, elbowOf, finOf, kneeOf, legName, limbKind, stepOf } from '../animation/posture';
import { footOf } from '../catalog';
import { LEG_SLOTS, footMiddle, type LegSlot, type Skeleton } from './build';
import { boneEnd } from './ends';

/** Point that moves with a bone, relative to it in the built shape. */
export interface BonePoint {
  bone: number;
  offset: Vec3;
}

/** One value of a joint that a handle may change, and how willingly compared to the others. */
export interface Freedom {
  joint: JointId;
  axis: 0 | 1 | 2;
  share: number;
}

/** Point of the skeleton that somebody can pull. */
export interface Handle extends BonePoint {
  id: string;
  label: string;
  /** Part whose weight belongs to this point. */
  slot: WeightSlot;
  freedoms: Freedom[];
  /** Joints that become natural when this point is reset. */
  joints: JointId[];
  /** Low numbers stay visible where points would lie too close together. */
  rank: number;
  /** 1 on the left, -1 on the right side of the animal, 0 in its middle. */
  side: -1 | 0 | 1;
  /** Leg whose foot follows the finger exactly. */
  foot: LegSlot | null;
}

export interface BoneLine {
  from: BonePoint;
  to: BonePoint;
  /** Thickness compared to others. */
  width: number;
  side: -1 | 0 | 1;
}

const all = (joint: JointId, share = 1): Freedom[] => [0, 1, 2].map((axis) => ({ joint, axis: axis as 0 | 1 | 2, share }));
/** For everything in the middle of the body: seen from the side it rather nods than twists. */
const nodding = (joint: JointId, share = 1): Freedom[] => all(joint, share).map((f) => (f.axis === 0 ? f : { ...f, share: share * 0.55 }));
const one = (joint: JointId, axis: 0 | 1 | 2, share = 1): Freedom => ({ joint, axis, share });

const PLACES: Record<LegSlot, string> = { legFrontLeft: 'vorn links', legFrontRight: 'vorn rechts', legHindLeft: 'hinten links', legHindRight: 'hinten rechts' };

/** Bones by the names of their part, in order. */
const chainOf = ({ bones }: Skeleton, prefix: string) => bones.flatMap((b, i) => (b.name.startsWith(prefix) ? [i] : []));

/** All points that this body offers. */
export function handlesOf(skeleton: Skeleton): Handle[] {
  const { bones, legs, legSlots, swims, stance } = skeleton;
  const at = (name: string) => bones.findIndex((b) => b.name === name);
  const handles: Handle[] = [];
  const add = (id: string, label: string, slot: WeightSlot, bone: number, rank: number, freedoms: Freedom[], given: Partial<Pick<Handle, 'offset' | 'side' | 'foot' | 'joints'>> = {}) => {
    if (bone < 0) return;
    const joints = given.joints ?? [...new Set(freedoms.filter(({ share }) => share >= 0.5).map(({ joint }) => joint))];
    handles.push({ id, label, slot, bone, rank, freedoms, joints, offset: given.offset ?? [0, 0, 0], side: given.side ?? 0, foot: given.foot ?? null });
  };
  const beyond = (bone: number): Vec3 => boneEnd(skeleton, bone).map((v, a) => v - bones[bone].rest[a]) as [number, number, number];

  const ends = new Set(legSlots.map((slot) => slot.startsWith('legFront'))).size;
  const stands = !swims && (stance === 2 ? legSlots.length > 0 : ends === 2);
  if (stands) add('body', 'Körper', 'belly', at('spine'), 4, all('body'));
  add('chest', 'Brust', 'chest', at('chest'), 6, [...all('back'), one('torso', 0, 0.4), one('torso', 1, 0.4), ...(stands ? [one('body', 1, 0.3), one('body', 0, 0.3), one('body', 2, 0.3)] : [])]);
  add('rump', 'Becken', 'rump', at('pelvis'), 7, [one('torso', 0), one('torso', 1), ...(stands ? [one('torso', 2, 0.6), one('body', 1, 0.45), one('body', 0, 0.3), one('body', 2, 0.3)] : [])]);
  add('neck', 'Hals', 'head', at('nape'), 9, nodding('neck'));
  add('head', 'Kopf', 'head', at('head'), 1, [...nodding('neck'), ...nodding('nape')], { joints: ['neck', 'nape', 'head'] });
  add('snout', 'Schnauze', 'nose', at('head'), 8, [...nodding('head'), ...nodding('nape', 0.35)], { offset: beyond(at('head')), joints: ['head'] });

  const chain = (prefix: string, joints: readonly [JointId, JointId, JointId], id: string, slot: WeightSlot, names: readonly [string, string]) => {
    const found = chainOf(skeleton, prefix);
    if (found.length === 0) return;
    const middle = found[Math.ceil(found.length / 2)];
    if (found.length > 1) add(`${id}Middle`, names[0], slot, middle, 13, [...nodding(joints[0]), ...nodding(joints[1], 0.6)], { joints: joints.slice(0, 2) });
    const last = found[found.length - 1];
    add(`${id}Tip`, names[1], slot, last, 2, [...nodding(joints[0], 0.7), ...nodding(joints[1], 0.9), ...nodding(joints[2])], { offset: beyond(last), joints: [...joints] });
  };
  chain('tail.seg', ['tail0', 'tail1', 'tail2'], 'tail', 'tail', ['Schwanzmitte', 'Schwanzspitze']);
  chain('nose.seg', ['trunk0', 'trunk1', 'trunk2'], 'trunk', 'nose', ['Rüsselmitte', 'Rüsselspitze']);

  for (const [side, letter, name] of [['Left', 'L', 'Link'], ['Right', 'R', 'Recht']] as const) {
    const sign = side === 'Left' ? 1 : -1;
    const ear = at(`ear${side}.tip`);
    // Many ears are hardly more than a hole in the skin.
    const [root, end] = ear >= 0 ? [bones[bones[ear].parent].rest, boneEnd(skeleton, ear)] : [[0, 0, 0], [0, 0, 0]];
    if (Math.hypot(...end.map((v, a) => v - root[a])) > 0.14) add(`ear${side}`, `${name}es Ohr`, `ear${side}`, ear, 11, all(`ear${side}`), { offset: beyond(ear), side: sign });
    const [hand, tip] = [at(`wings.hand${letter}`), at(`wings.tip${letter}`)];
    add(`wing${side}`, `${name}er Flügel`, 'wings', hand, 12, all(`wing${side}`), { side: sign });
    if (tip >= 0) add(`wingTip${side}`, `${name}e Flügelspitze`, 'wings', tip, 3, [...all(`wingTip${side}`), ...all(`wing${side}`, 0.6)], { offset: beyond(tip), side: sign });
  }

  for (const slot of LEG_SLOTS) {
    const kind = limbKind(skeleton, slot);
    const side = slot.endsWith('Left') ? 1 : -1;
    const place = PLACES[slot];
    if (kind === 'fin') {
      const bone = at(`${slot}.upper`);
      add(`fin${legName(slot)}`, `Flosse ${place}`, slot, bone, 5, all(finOf(slot)), { offset: beyond(bone), side });
      continue;
    }
    if (kind === null) continue;
    const { lower, foot } = legs[slot];
    const offset = footMiddle(skeleton, footOf(slot));
    if (kind === 'arm') {
      add(`elbow${legName(slot)}`, `Ellenbogen ${side > 0 ? 'links' : 'rechts'}`, slot, lower, 10, all(armOf(slot)), { side });
      add(`hand${legName(slot)}`, `Hand ${side > 0 ? 'links' : 'rechts'}`, footOf(slot), foot, 0, [...all(armOf(slot), 0.7), one(elbowOf(slot), 0)], { offset, side });
      continue;
    }
    add(`knee${legName(slot)}`, `Knie ${place}`, slot, lower, 10, [one(kneeOf(slot), 0), one(stepOf(slot), 0, 0.4), one(stepOf(slot), 2, 0.4), ...(stands ? [one('body', 1, 0.4), one('body', 2, 0.2)] : [])], { side, joints: [kneeOf(slot)] });
    add(`foot${legName(slot)}`, `Fuß ${place}`, footOf(slot), foot, 0, all(stepOf(slot)), { offset, side, foot: slot });
  }
  return handles;
}

/** The skeleton as it is drawn: every bone from joint to joint. */
export function boneLines(skeleton: Skeleton): BoneLine[] {
  const { bones, legs } = skeleton;
  const lines: BoneLine[] = [];
  const at = (name: string) => bones.findIndex((b) => b.name === name);
  const sideOf = (bone: number) => (Math.abs(bones[bone].rest[0]) < 0.05 ? 0 : Math.sign(bones[bone].rest[0])) as -1 | 0 | 1;
  const joint = (bone: number, offset: Vec3 = [0, 0, 0]): BonePoint => ({ bone, offset });
  const link = (from: BonePoint, to: BonePoint, width: number) => lines.push({ from, to, width, side: sideOf(to.bone) || sideOf(from.bone) });
  const spine = ['pelvis', 'spine', 'chest', 'neck', 'nape', 'head'].map(at);
  for (let i = 1; i < spine.length; i++) link(joint(spine[i - 1]), joint(spine[i]), 1.25);
  const end = (bone: number): BonePoint => joint(bone, boneEnd(skeleton, bone).map((v, a) => v - bones[bone].rest[a]) as [number, number, number]);
  link(joint(at('head')), end(at('head')), 1.25);
  const chain = (root: number, found: number[], width: number) => {
    if (found.length === 0) return;
    if (root >= 0) link(joint(root), joint(found[0]), width * 0.7);
    for (let i = 1; i < found.length; i++) link(joint(found[i - 1]), joint(found[i]), width);
    link(joint(found[found.length - 1]), end(found[found.length - 1]), width * 0.85);
  };
  chain(at('pelvis'), chainOf(skeleton, 'tail.seg'), 0.8);
  chain(at('head'), chainOf(skeleton, 'nose.seg'), 0.8);
  for (const side of ['Left', 'Right'] as const) chain(-1, chainOf(skeleton, `ear${side}.`), 0.6);
  for (const letter of ['L', 'R']) chain(at('chest'), bones.flatMap((b, i) => (b.name.startsWith('wings.') && b.name.endsWith(letter) ? [i] : [])), 0.8);
  for (const slot of LEG_SLOTS) {
    const root = at(slot.startsWith('legFront') ? 'chest' : 'pelvis');
    if (legs[slot]) {
      const { upper, lower, foot } = legs[slot];
      link(joint(root), joint(upper), 0.8);
      link(joint(upper), joint(lower), 1.1);
      link(joint(lower), joint(foot), 1);
      link(joint(foot), joint(foot, footMiddle(skeleton, footOf(slot))), 0.8);
    } else chain(root, chainOf(skeleton, `${slot}.`), 0.8);
  }
  return lines;
}
