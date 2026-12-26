import { Quaternion, Vector3 } from 'three';
import { LIFT_OFF, poseSteps, type JointId, type Pose, type Vec3 } from '../catalog';
import { ARM_SPREAD, LEG_SLOTS, type LegSlot, type Skeleton } from '../skeleton/build';
import { LEG_LENGTH } from '../skeleton/body';
import { legIndex } from './gait';

const RAD = Math.PI / 180;
/** No bone of a tail or trunk turns further than this against the one before, or its skin would fold into itself. */
const SHARPEST = 62 * RAD;
/** Fore and hind foot of one side stay this far apart, and every foot this far on its own side, in metres. */
const FOOT_GAP = 0.34;
const OWN_SIDE = 0.06;
/** Share by which the body follows feet that are placed elsewhere. */
const FOLLOWING = 0.55;

/** Name of a leg inside the names of its joints, such as FrontLeft. */
export const legName = (slot: LegSlot): string => slot.slice(3);
export const stepOf = (slot: LegSlot) => `step${legName(slot)}` as JointId;
export const kneeOf = (slot: LegSlot) => `knee${legName(slot)}` as JointId;
export const finOf = (slot: LegSlot) => `fin${legName(slot)}` as JointId;
/** Only front legs turn into arms. */
export const armOf = (slot: LegSlot) => (slot === 'legFrontLeft' ? 'armLeft' : 'armRight') as JointId;
export const elbowOf = (slot: LegSlot) => (slot === 'legFrontLeft' ? 'elbowLeft' : 'elbowRight') as JointId;

interface Drive {
  joint: JointId;
  /** Part of the turn that this bone takes. */
  share: number;
}
interface Mover {
  bone: number;
  drives: Drive[];
  /** Elbows only bend around their hinge. */
  hinge: Vector3 | null;
}

/** Whether a slot is a fin, an arm or a leg that carries. */
export function limbKind({ legs, legSlots, bones }: Skeleton, slot: LegSlot): 'leg' | 'arm' | 'fin' | null {
  if (legs[slot]) return legSlots.includes(slot) ? 'leg' : 'arm';
  return bones.some((b) => b.name === `${slot}.upper`) ? 'fin' : null;
}

/** Spreads three sections of a tail or trunk over its bones. */
function sections(bones: number[], joints: readonly [JointId, JointId, JointId]): Mover[] {
  return bones.map((bone, i) => ({
    bone, hinge: null,
    drives: joints.flatMap((joint, k) => {
      const overlap = Math.min((i + 1) / bones.length, (k + 1) / 3) - Math.max(i / bones.length, k / 3);
      return overlap > 1e-6 ? [{ joint, share: overlap * 3 }] : [];
    }),
  }));
}

/** What a pose means for the bones of one animal. Everything is allocated once, so that a finger can drag without garbage. */
export class PostureRig {
  /** Whether anything at all differs from the natural pose. */
  active = false;
  /** Turn of each bone before it moves, or null. */
  readonly turns: (Quaternion | null)[];
  /** Way and turn of the whole torso. */
  readonly shift = new Vector3();
  readonly torso = new Quaternion();
  /** For each leg in the order of LEG_SLOTS: way of its foot in metres, and how far its knee points outwards in radians. */
  readonly steps = [new Vector3(), new Vector3(), new Vector3(), new Vector3()] as const;
  readonly knees = new Float32Array(4);
  /** Share by which a foot is lifted for good instead of carrying: 0 or 1. */
  readonly raised = new Float32Array(4);
  /** Share by which knees give way instead of shoulders. */
  crouch = 0;

  private readonly movers: Mover[] = [];
  private readonly all: (Quaternion | null)[];
  private readonly lengths = new Float32Array(4);
  private readonly heights = new Float32Array(4);
  private readonly length: number;
  private readonly legs: { slot: LegSlot; index: number; side: 1 | -1; contact: Vec3 }[];
  /** Only an animal that stands on its feet can lean and crouch. */
  private readonly stands: boolean;
  private readonly most: number;
  private readonly vector = new Vector3();

  constructor(skeleton: Skeleton) {
    const { bones, legSlots, legs, stance, swims } = skeleton;
    const at = (name: string) => bones.findIndex((b) => b.name === name);
    const add = (name: string, joint: JointId, share = 1, hinge: Vector3 | null = null) => {
      const bone = at(name);
      if (bone >= 0) this.movers.push({ bone, drives: [{ joint, share }], hinge });
    };
    add('spine', 'back');
    for (const name of ['neck', 'nape', 'head'] as const) add(name, name);
    const chain = (prefix: string) => bones.flatMap((b, i) => (b.name.startsWith(prefix) ? [i] : []));
    this.movers.push(...sections(chain('tail.seg'), ['tail0', 'tail1', 'tail2']), ...sections(chain('nose.seg'), ['trunk0', 'trunk1', 'trunk2']));
    for (const [side, letter] of [['Left', 'L'], ['Right', 'R']] as const) {
      add(`ear${side}.base`, `ear${side}`, 0.65);
      add(`ear${side}.tip`, `ear${side}`, 0.5);
      add(`wings.arm${letter}`, `wing${side}`);
      add(`wings.hand${letter}`, `wingTip${side}`, 0.65);
      add(`wings.tip${letter}`, `wingTip${side}`, 0.45);
    }
    for (const slot of LEG_SLOTS) {
      const kind = limbKind(skeleton, slot);
      const side = slot.endsWith('Left') ? 1 : -1;
      if (kind === 'fin') add(`${slot}.upper`, finOf(slot));
      if (kind !== 'arm') continue;
      add(`${slot}.upper`, armOf(slot));
      add(`${slot}.lower`, elbowOf(slot), 1, new Vector3(Math.cos(ARM_SPREAD), side * Math.sin(ARM_SPREAD), 0));
    }
    this.all = bones.map(() => null);
    this.turns = bones.map(() => null);
    for (const { bone } of this.movers) this.all[bone] = new Quaternion();

    this.legs = legSlots.map((slot) => ({ slot, index: legIndex(slot), side: slot.endsWith('Left') ? 1 : -1, contact: legs[slot].contact }));
    for (const { slot, index } of this.legs) {
      const { upper, lower, foot } = legs[slot];
      const [a, b, c] = [upper, lower, foot].map((bone) => new Vector3(...bones[bone].rest));
      this.lengths[index] = a.distanceTo(b) + b.distanceTo(c);
    }
    // The shortest leg decides how far a body can go.
    this.length = legSlots.length > 0 ? Math.min(...this.legs.map(({ index }) => this.lengths[index])) * 1.1 : LEG_LENGTH;
    const ends = new Set(legSlots.map((slot) => slot.startsWith('legFront')));
    this.stands = !swims && (stance === 2 ? legSlots.length > 0 : ends.size === 2);
    this.most = legSlots.length > 2 ? legSlots.length - 2 : Math.max(0, legSlots.length - 1);
  }

  /** Metres that one percent of a step means. */
  metres(slot: LegSlot): number {
    return this.lengths[legIndex(slot)] / 100;
  }

  set(pose: Pose | undefined): void {
    const { turns, shift, torso, steps, knees, raised, vector } = this;
    this.active = pose !== undefined && Object.keys(pose).length > 0;
    turns.fill(null);
    shift.set(0, 0, 0);
    torso.identity();
    knees.fill(0);
    raised.fill(0);
    for (const step of steps) step.set(0, 0, 0);
    this.crouch = 0;
    if (!this.active || !pose) return;

    for (const { bone, drives, hinge } of this.movers) {
      vector.set(0, 0, 0);
      for (const { joint, share } of drives) {
        const value = pose[joint];
        if (!value) continue;
        vector.x += value[0] * share * RAD;
        vector.y += value[1] * share * RAD;
        vector.z += value[2] * share * RAD;
      }
      const angle = vector.length();
      if (angle < 1e-6) continue;
      const turn = (turns[bone] = this.all[bone]!);
      if (hinge) turn.setFromAxisAngle(hinge, -vector.x);
      else turn.setFromAxisAngle(vector.divideScalar(angle), drives.length > 1 || drives[0].share !== 1 ? Math.min(SHARPEST, angle) : angle);
    }

    const { torso: lean, body } = pose;
    if (lean) {
      // Whoever lies on the ground can only turn on it a little.
      vector.set(this.stands ? lean[0] : 0, lean[1], this.stands ? lean[2] : 0).multiplyScalar(RAD);
      const angle = vector.length();
      if (angle > 1e-6) torso.setFromAxisAngle(vector.divideScalar(angle), angle);
    }
    this.placeFeet(pose);
    if (this.stands && body) {
      shift.x += (body[0] / 100) * this.length;
      shift.y += (body[1] / 100) * this.length;
      shift.z += (body[2] / 100) * this.length;
    }
    this.crouch = Math.min(1, Math.max(0, -shift.y) / 0.2 + (lean ? Math.abs(lean[0]) / 20 : 0) + (pose.back ? Math.abs(pose.back[0]) / 14 : 0));
  }

  private placeFeet(pose: Pose): void {
    const { legs, steps, knees, raised, lengths, heights, shift } = this;
    let up = 0;
    for (const { slot, index, side, contact } of legs) {
      const step = pose[stepOf(slot)];
      const knee = pose[kneeOf(slot)];
      if (knee) knees[index] = knee[0] * RAD;
      if (!step) continue;
      const scale = lengths[index] / 100;
      steps[index].set(step[0] * scale, step[1] * scale, step[2] * scale);
      // Feet never cross to the other side.
      steps[index].x = side * Math.max(OWN_SIDE, side * (contact[0] + steps[index].x)) - contact[0];
      // The same rule as in `tidyPose`; otherwise the body would shift once the pose is stored.
      if (step[1] < LIFT_OFF) {
        steps[index].y = Math.min(0, steps[index].y);
        continue;
      }
      raised[index] = 1;
      heights[index] = Math.round(step[1] * poseSteps(stepOf(slot))) * lengths[index];
      up++;
    }
    // Enough feet have to carry the animal: the lowest ones come down again. Heights are compared as they are stored, or two
    // feet of nearly the same height would change places once the pose is rounded.
    while (up > this.most) {
      let lowest = -1;
      for (const { index } of legs) if (raised[index] > 0 && (lowest < 0 || heights[index] < heights[lowest])) lowest = index;
      raised[lowest] = 0;
      steps[lowest].y = 0;
      up--;
    }
    // Fore and hind feet do not step on each other.
    for (const front of legs) {
      if (front.index > 1) continue;
      const hind = legs.find(({ index }) => index === front.index + 2);
      if (!hind || (!steps[front.index].lengthSq() && !steps[hind.index].lengthSq())) continue;
      const natural = front.contact[2] - hind.contact[2];
      const overlap = Math.min(FOOT_GAP, natural) - (natural + steps[front.index].z - steps[hind.index].z);
      if (overlap <= 0) continue;
      const [a, b] = [Math.abs(steps[front.index].z), Math.abs(steps[hind.index].z)];
      const share = a / Math.max(1e-6, a + b);
      steps[front.index].z += overlap * share;
      steps[hind.index].z -= overlap * (1 - share);
    }
    // The body stays above the feet that carry it.
    let [x, z, count, restX, restZ] = [0, 0, 0, 0, 0];
    for (const { index, contact } of legs) {
      restX += contact[0] / legs.length;
      restZ += contact[2] / legs.length;
      if (raised[index] > 0) continue;
      x += contact[0] + steps[index].x;
      z += contact[2] + steps[index].z;
      count++;
    }
    if (count === 0 || !this.stands) return;
    shift.x = (x / count - restX) * FOLLOWING;
    shift.z = (z / count - restZ) * FOLLOWING;
  }
}

/** Steps get shorter when feet stand far from their natural place, or legs could not reach the ground. */
export function strideOf({ stride, legSlots }: Skeleton, pose: Pose | undefined): number {
  if (!pose) return stride;
  let [far, low] = [0, 0];
  for (const slot of legSlots) far = Math.max(far, Math.abs(pose[stepOf(slot)]?.[2] ?? 0));
  low = Math.max(0, -(pose.body?.[1] ?? 0)) + Math.abs(pose.body?.[2] ?? 0) * 0.7 + Math.abs(pose.torso?.[0] ?? 0) * 0.4;
  return stride * Math.max(0.45, 1 - 0.011 * far - 0.004 * low);
}
