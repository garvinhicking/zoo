import { Quaternion, Vector3 } from 'three';
import { JOINT_IDS, LIFT_OFF, clampJoint, type JointId, type Pose, type Posture, type Weights } from '../catalog';
import { shapeDistance } from '../mesh/shapeDistance';
import type { PlacedShape, Skeleton } from '../skeleton/build';
import { boneEnd } from '../skeleton/ends';
import { cycle, landing, legIndex } from './gait';
import { GAITS, motionState, type Motion, type MotionState } from './motion';
import { Poser } from './poser';

/** Joints that are held back together when something does not fit. */
type Group = 'stand' | 'head' | 'trunk' | 'tail' | 'arms' | 'wings' | 'ears';
const groupOf = (joint: JointId): Group =>
  /^(neck|nape|head)$/.test(joint) ? 'head' : /^trunk/.test(joint) ? 'trunk' : /^tail/.test(joint) ? 'tail' : /^(arm|elbow|fin)/.test(joint) ? 'arms' : /^wing/.test(joint) ? 'wings' : /^ear/.test(joint) ? 'ears' : 'stand';
export const GROUPS: readonly Group[] = ['stand', 'head', 'trunk', 'tail', 'arms', 'wings', 'ears'];

/** How far a foot may miss its place on the ground, and how much deeper than before one part may dip into another, in metres. */
const FOOT_TOLERANCE = 0.004;
const TOUCH = 0.02;
/** Whoever moves the joints stays a bit away from the limits, so that rounded values still fit later. */
const CAREFUL = 0.7;
/** Rounding may cost a bit more than that margin. A stored pose is only bent when it misses by more, because bending changes a lot. */
export const FORGIVING = 1.6;
/** Shares of the whole pose that are tried before single parts of the body are held back. */
const EASED = [0.99, 0.98, 0.96, 0.93];
/** Degrees by which a trunk rolls up or a tail rises when it would hit the ground, step by step. */
const ASIDE = [10, 20, 30, 42, 55, 70, 85];

/** Moments of the widest steps, of the deepest crouch and of standing. */
const MOMENTS: readonly MotionState[] = [
  motionState('stand'),
  ...([['walk', 9], ['stumble', 5], ['gallop', 9], ['race', 9], ['jump', 11]] as [Motion, number][]).flatMap(([motion, count]) =>
    Array.from({ length: count }, (_, i) => motionState(motion, { phase: (motion === 'stumble' ? 1.3 : 0.02) + i / count })),
  ),
];

interface Sample {
  group: Group;
  bone: number;
  /** Relative to the bone. */
  at: Vector3;
  radius: number;
  /** What it must not enter; every sample stays above the ground as well. */
  obstacles: readonly PlacedShape[];
  /** Distance that it keeps without the pose, at most 0. */
  natural: number;
  height: number;
}

/** Tells whether an animal can hold a pose without losing the ground or growing into itself. */
export class PoseCheck {
  readonly poser: Poser;
  private readonly samples: Sample[] = [];
  private readonly point = new Vector3();
  private readonly seen = new Vector3();
  private readonly back = new Quaternion();
  /** What did not fit in the last check. */
  private problem: Group = 'stand';

  constructor(private readonly skeleton: Skeleton, private readonly weights: Weights | undefined = skeleton.shaping.weights) {
    this.poser = new Poser(skeleton, undefined, null);
    this.collect();
    this.poser.heft.calm = true;
    this.poser.setPosture({ weights }, false);
    this.poser.update(MOMENTS[0]);
    for (const sample of this.samples) {
      sample.natural = Math.min(0, this.clearance(sample));
      sample.height = Math.min(0, this.height(sample));
    }
  }

  private collect(): void {
    const { bones, shapes, legSlots, legs } = this.skeleton;
    const torso = shapes.filter((s) => s.part === 'chest' || s.part === 'belly' || s.part === 'rump');
    const skull = shapes.filter((s) => bones[s.bone].name === 'head');
    const limbs = shapes.filter((s) => legSlots.some((slot) => legs[slot].upper === s.bone || legs[slot].lower === s.bone));
    const add = (group: Group, bone: number, at: readonly [number, number, number], radius: number, obstacles: readonly PlacedShape[]) => {
      const { rest } = bones[bone];
      this.samples.push({ group, bone, at: new Vector3(at[0] - rest[0], at[1] - rest[1], at[2] - rest[2]), radius, obstacles, natural: 0, height: 0 });
    };
    const ends = (s: PlacedShape) => (s.kind === 'capsule' ? ([[s.to, s.radii[1]]] as const) : ([[s.center, Math.min(...s.radii)]] as const));
    for (const shape of shapes) {
      const [part, name = ''] = bones[shape.bone].name.split('.');
      const later = Number(name.slice(3)) >= 1;
      for (const [at, radius] of ends(shape)) {
        if (part === 'head' || part === 'mouth') add('head', shape.bone, at, radius, torso);
        else if (part === 'nose' && later) add('trunk', shape.bone, at, radius, [...torso, ...skull, ...limbs]);
        else if (part === 'tail' && later) add('tail', shape.bone, at, radius, [...torso, ...limbs]);
        else if (torso.includes(shape)) add('stand', shape.bone, at, radius, []);
        else if (part.startsWith('leg') && !legSlots.some((slot) => slot === part) && name !== 'upper') add('arms', shape.bone, at, radius, [...torso, ...skull]);
      }
    }
    for (const [i, { name }] of bones.entries()) {
      const end = () => boneEnd(this.skeleton, i);
      if (/^wings\.(hand|tip)/.test(name)) add('wings', i, end(), 0.04, torso);
      if (/^ear.*tip$/.test(name)) add('ears', i, end(), 0.02, [...skull, ...torso]);
      if (/^leg.*upper$/.test(name) && !legs[name.split('.')[0] as keyof typeof legs]) add('arms', i, end(), 0.04, torso);
    }
    for (const slot of legSlots) {
      const others = shapes.filter((s) => legSlots.some((other) => other !== slot && (legs[other].lower === s.bone || legs[other].upper === s.bone)));
      const knee = bones[legs[slot].lower].rest;
      const shape = shapes.find((s) => s.bone === legs[slot].lower && s.kind === 'capsule');
      add('stand', legs[slot].lower, [knee[0], knee[1], knee[2]], shape ? shape.radii[0] : 0.1, others);
    }
  }

  private height({ bone, at, radius }: Sample): number {
    const { worldRotation, worldPosition } = this.poser;
    return this.point.copy(at).applyQuaternion(worldRotation[bone]).add(worldPosition[bone]).y - radius;
  }

  /** Distance to the nearest obstacle, which may have turned as well. */
  private clearance({ bone, at, radius, obstacles }: Sample): number {
    const { worldRotation, worldPosition } = this.poser;
    const p = this.point.copy(at).applyQuaternion(worldRotation[bone]).add(worldPosition[bone]);
    let least = Infinity;
    for (const shape of obstacles) {
      const { rest } = this.skeleton.bones[shape.bone];
      const q = this.seen.copy(p).sub(worldPosition[shape.bone]).applyQuaternion(this.back.copy(worldRotation[shape.bone]).invert());
      least = Math.min(least, shapeDistance(shape, q.x + rest[0], q.y + rest[1], q.z + rest[2]));
    }
    return least - 0.6 * radius;
  }

  /** Whether the pose suits the animal; `group` looks at one part of the body only. */
  fits(pose: Pose | undefined, group: Group | null = null, tolerance = 1): boolean {
    const { poser } = this;
    poser.setPosture({ pose, weights: this.weights }, false);
    poser.update(MOMENTS[0]);
    for (const sample of this.samples) {
      if (group && sample.group !== group) continue;
      if (this.height(sample) < sample.height - TOUCH * tolerance) return this.refuse(sample.group);
      if (sample.obstacles.length > 0 && this.clearance(sample) < sample.natural - TOUCH * tolerance) return this.refuse(sample.group);
    }
    return (group && group !== 'stand') || this.feetHold(FOOT_TOLERANCE * tolerance) || this.refuse('stand');
  }

  private refuse(group: Group): false {
    this.problem = group;
    return false;
  }

  /** Trunk and tail give way when only they are in the way, for example of a head that goes down. */
  private giveWay(pose: Pose, tolerance: number): Pose | null {
    let current = pose;
    for (const more of ASIDE) {
      const [trunk, tail] = [this.problem === 'trunk', this.problem === 'tail'];
      if (!trunk && !tail) return null;
      const add = (joint: JointId, angle: number) => ({ [joint]: [clampJoint(joint, 0, (pose[joint]?.[0] ?? 0) + angle), pose[joint]?.[1] ?? 0, pose[joint]?.[2] ?? 0] as const });
      current = { ...current, ...(trunk ? { ...add('trunk1', -0.8 * more), ...add('trunk2', -more) } : add('tail0', 0.8 * more)) };
      if (this.fits(current, null, tolerance)) return current;
    }
    return null;
  }

  /** Whether all carrying feet reach their place on the ground, whatever the animal does. */
  private feetHold(tolerance: number): boolean {
    const { poser, skeleton } = this;
    for (const state of MOMENTS) {
      poser.update(state);
      const gait = GAITS[state.target];
      for (const slot of skeleton.legSlots) {
        const index = legIndex(slot);
        if (poser.rig.raised[index] > 0) continue;
        if (gait && cycle(state.phase - landing(gait, poser.figure.plan.style, index)) >= gait.duty) continue;
        if (poser.missing(slot) > tolerance) return false;
      }
    }
    return true;
  }

  /** The pose itself, or as much of it as this body can hold. */
  fit(pose: Pose | undefined): Pose | undefined {
    if (!pose || this.fits(pose, null, FORGIVING)) return pose;
    // Often a little less of everything is enough, and hardly to be seen.
    // A lifted foot stays lifted if it can: just below the limit it would come down, and that is no small change.
    for (const lifted of [true, false]) {
      if (lifted && !JOINT_IDS.some((joint) => joint.startsWith('step') && (pose[joint]?.[1] ?? 0) >= LIFT_OFF)) continue;
      for (const share of EASED) {
        const eased = Object.fromEntries(Object.entries(pose).map(([joint, value]) =>
          [joint, value.map((v, axis) => (lifted && axis === 1 && joint.startsWith('step') && v >= LIFT_OFF ? Math.max(LIFT_OFF, v * share) : v * share))])) as Pose;
        if (this.fits(eased)) return eased;
      }
    }
    // Each part of the body for itself, the stance first, because everything else hangs on it.
    let result: Pose = {};
    const aside = this.giveWay(pose, 1);
    if (aside) return aside;
    for (const group of GROUPS) {
      const own = JOINT_IDS.filter((joint) => pose[joint] && groupOf(joint) === group);
      if (own.length === 0) continue;
      const at = (share: number): Pose => ({ ...result, ...Object.fromEntries(own.map((joint) => [joint, pose[joint]!.map((v) => v * share)])) });
      let [good, bad] = [0, 1];
      if (this.fits(at(1), group)) good = 1;
      else for (let i = 0; i < 6; i++) {
        const middle = (good + bad) / 2;
        if (this.fits(at(middle), group)) good = middle;
        else bad = middle;
      }
      result = at(good);
    }
    return this.fits(result) ? result : this.giveWay(result, 1) ?? result;
  }

  /** Way from a pose that fits towards another one, as far as it goes. */
  between(from: Pose, to: Pose): Pose {
    if (this.fits(to, null, CAREFUL)) return to;
    const aside = this.giveWay(to, CAREFUL);
    if (aside) return aside;
    const joints = JOINT_IDS.filter((joint) => from[joint] || to[joint]);
    const at = (share: number): Pose =>
      Object.fromEntries(joints.map((joint) => [joint, [0, 1, 2].map((k) => (from[joint]?.[k] ?? 0) * (1 - share) + (to[joint]?.[k] ?? 0) * share)]));
    let [good, bad] = [0, 1];
    for (let i = 0; i < 4; i++) {
      const middle = (good + bad) / 2;
      if (this.fits(at(middle), null, CAREFUL)) good = middle;
      else bad = middle;
    }
    return good > 0 ? at(good) : from;
  }
}

const known = new WeakMap<Skeleton, { pose: Pose | undefined; weights: Weights | undefined; result: Posture }>();

/** Pose and weights of an animal the way this body can hold them. A pose may come from a body with other parts. */
export function fittedPosture(skeleton: Skeleton): Posture {
  const { pose, weights } = skeleton.shaping;
  if (!pose) return { weights };
  const last = known.get(skeleton);
  if (last && last.pose === pose && last.weights === weights) return last.result;
  const result = { pose: new PoseCheck(skeleton).fit(pose), weights };
  known.set(skeleton, { pose, weights, result });
  return result;
}
