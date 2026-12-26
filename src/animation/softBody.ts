import { Quaternion, Vector3 } from 'three';
import { legMuscles, MAX_MUSCLES, type PlacedMuscle } from '../mesh/tissue';
import { LEG_SLOTS, type LegSlot, type Skeleton } from '../skeleton/build';
import { angleBetween, legJoints, type Joint } from '../skeleton/joints';
import { HAIR_ANCHORS, hairAnchors, type HairAnchor } from '../skeleton/hairAnchors';
import { WALK, cycle, landing, legIndex } from './gait';
import { motionIndex, smooth, speedOf, type MotionState } from './motion';
import type { Weights } from '../catalog';
import type { Poser } from './poser';

/**
 * Values that the shader reads next to the bone matrices, four per texel:
 * two texels per joint (pivot and bend, hinge axis), then the tension of all
 * muscles, then the offsets of belly and loose skin, then the pull on the
 * hair of every region and its drifting.
 */
export const JOINT_TEXELS = 16;
export const MUSCLE_TEXELS = MAX_MUSCLES / 4;
export const SWAY_TEXEL = JOINT_TEXELS + MUSCLE_TEXELS;
export const HAIR_TEXEL = SWAY_TEXEL + 2;
export const DRIFT_TEXEL = HAIR_TEXEL + HAIR_ANCHORS;
/** Rounded up to whole matrices of four texels. */
export const DATA_MATRICES = Math.ceil((DRIFT_TEXEL + 1) / 4);

/** Seconds over which muscles tense and relax. */
const TENSING = 0.07;
const SPRING_STEP = 1 / 120;
/** Faster movements shake the skin hardly more; otherwise a leap would tear it off. */
const FASTEST = { rise: 0.32, roll: 0.45 };

/** Damped spring that follows a moving anchor. */
export class Spring {
  /** Distance to the anchor. */
  value = 0;
  private speed = 0;
  /** Factor for the frequency. */
  pace = 1;

  constructor(
    private readonly frequency: number,
    private readonly damping: number,
  ) {}

  /** Advances one fixed step; the anchor has gained `kick` in speed since the last one. */
  step(kick: number): void {
    const omega = this.frequency * this.pace * Math.PI * 2;
    // Whatever hangs on the anchor lags behind when it speeds up.
    this.speed -= kick;
    this.speed -= (omega * omega * this.value + 2 * this.damping * omega * this.speed) * SPRING_STEP;
    this.value += this.speed * SPRING_STEP;
  }

  reset(): void {
    this.value = this.speed = 0;
  }
}

/** Hair pulls towards the ground with length 1. How often it swings per second, and how quickly that ends. */
const HAIR = { frequency: 1.15, damping: 0.28 };
const HAIR_IN_WATER = { frequency: 0.4, damping: 0.8 };
/** Hair follows a jerk as if it was this long, in metres. */
const HAIR_LENGTH = 0.45;
/** Headwind per metre and second, compared to gravity, and its largest value. */
const HEADWIND = { gain: 0.13, most: 1.15 };
/** Hair is never pulled further than this from its natural direction. */
const FARTHEST = 1.7;
const FALL = motionIndex('fall');
const FLY = motionIndex('fly');

/** Direction in which the hair of one region hangs, as a pendulum in the world. */
interface HairSwing extends HairAnchor {
  index: number;
  pull: Vector3;
  speed: Vector3;
  /** Where the anchor was in the last frame. */
  last: Vector3;
}

/** Splits a movement that is known once per frame into fixed steps. */
class Anchor {
  constructor(private readonly fastest: number) {}

  private last = NaN;
  private slope = 0;
  private speed = 0;

  /** Starts a frame that ends at `value` after `dt` seconds. */
  moveTo(value: number, dt: number): void {
    const speed = Number.isNaN(this.last) || !(dt > 0) ? 0 : (value - this.last) / dt;
    this.slope = this.fastest * Math.tanh(speed / this.fastest);
    this.last = value;
  }

  /** Gain in speed during the next fixed step, spread softly over a few steps. */
  kick(): number {
    const gain = (this.slope - this.speed) * 0.25;
    this.speed += gain;
    return gain;
  }

  reset(value: number): void {
    this.last = value;
    this.slope = this.speed = 0;
  }
}

/** Share of the body weight on a leg `p` cycles after it landed, 0 while its foot is in the air. */
export function loadAt(p: number, duty: number): number {
  if (p >= duty) return 0;
  const progress = p / duty;
  return smooth(Math.max(0, Math.min(1, Math.min(progress, 1 - progress) * 6)));
}

/** The same for a walking animal. */
export const legLoad = (slot: LegSlot, phase: number): number => loadAt(cycle(phase - landing(WALK, 'steps', legIndex(slot))), WALK.duty);

/** Tension from -1 (stretched and flat) to 1 (tense and thick). */
export function tension(role: PlacedMuscle['role'], flexion: number, load: number, walk: number): number {
  const bend = Math.min(1, Math.max(-0.3, flexion / 0.8));
  const value =
    role === 'flexor' ? 1.35 * bend - 0.3 * load * walk : role === 'extensor' ? 0.55 * load * walk - 1.2 * bend : (1.25 * load - 0.45) * walk;
  return Math.min(1, Math.max(-1, value));
}

/** Follows the poser and works out how skin, muscles and fat react to it. */
export class SoftBody {
  readonly data = new Float32Array(DATA_MATRICES * 16);
  /** Extra turn of the ear tips in radians, left and right. */
  readonly ears: [number, number] = [0, 0];
  readonly joints: Joint[];
  readonly muscles: PlacedMuscle[];

  /** Heavy bellies hang and wobble slowly, light ones hardly at all: -1 to 1 for belly and for chest and rump. */
  private readonly heft = { belly: 0, loose: 0 };
  private readonly springs = {
    bellyY: new Spring(1.9, 0.2),
    bellyX: new Spring(1.6, 0.2),
    looseY: new Spring(2.4, 0.22),
    looseX: new Spring(2.1, 0.22),
    earLeft: new Spring(2.2, 0.25),
    earRight: new Spring(2.2, 0.25),
  };
  private readonly hair: HairSwing[];
  private readonly wind = new Vector3();
  private readonly step = new Vector3();
  private readonly calm = new Vector3();
  private readonly turned = new Quaternion();
  private hairLeft = 0;
  private ground = NaN;
  private time = NaN;
  private left = 0;
  private readonly height = new Anchor(FASTEST.rise);
  private readonly side = new Anchor(FASTEST.roll);
  private readonly chest: number;
  private readonly between = new Quaternion();
  private readonly down: [number, number] = [0, 0];
  /** Loose skin swings further than firm skin. */
  private readonly looseness: number;

  constructor(skeleton: Skeleton) {
    this.joints = legJoints(skeleton);
    this.muscles = legMuscles(skeleton);
    this.looseness = 0.6 + this.joints.reduce((sum, { softness }) => sum + softness, 0) / Math.max(1, this.joints.length);
    this.chest = skeleton.bones.findIndex((b) => b.name === 'chest');
    this.setWeights(skeleton.shaping.weights);
    this.hair = hairAnchors(skeleton).flatMap((anchor, index) => (anchor ? [{ ...anchor, index, pull: new Vector3(), speed: new Vector3(), last: new Vector3() }] : []));
  }

  setWeights(weights: Weights | undefined): void {
    const { heft, springs } = this;
    heft.belly = (weights?.belly ?? 0) / 4;
    heft.loose = ((weights?.chest ?? 0) + (weights?.rump ?? 0)) / 8;
    springs.bellyY.pace = springs.bellyX.pace = 2 ** (-0.7 * heft.belly);
    springs.looseY.pace = springs.looseX.pace = 2 ** (-0.6 * heft.loose);
  }

  update(poser: Poser, state: MotionState): void {
    const dt = state.time - this.time;
    const jump = !(dt >= 0 && dt < 0.5);
    this.time = state.time;
    this.updateJoints(poser);
    this.updateMuscles(poser, state, jump ? 1 : 1 - Math.exp(-dt / TENSING));
    this.updateSprings(poser, jump ? NaN : dt);
    this.updateHair(poser, state, jump ? NaN : dt);
  }

  /**
   * Hair hangs towards the ground, lags behind when its bone speeds up and
   * streams in the headwind. In water it floats and drifts. The result is seen
   * from the bone, so that hair at rest is not moved at all.
   */
  private updateHair(poser: Poser, state: MotionState, dt: number): void {
    const { wind, step, turned, calm } = this;
    const under = poser.terrain.medium === 'under';
    const still = Number.isNaN(dt);
    const speed = still || dt === 0 ? speedOf(state.mix, poser.stride) : (state.ground - this.ground) / dt;
    this.ground = state.ground;
    const blow = Math.min(HEADWIND.most, Math.max(0, speed) * HEADWIND.gain) * (state.calm ? 0.6 : 1);
    wind.set(0, -1 + 1.9 * state.mix[FALL], -blow - 0.35 * state.mix[FLY]);
    const { frequency, damping } = under ? HAIR_IN_WATER : HAIR;
    const omega = frequency * Math.PI * 2;
    if (!still) this.hairLeft += dt;
    const steps = still ? 0 : Math.floor((this.hairLeft + 1e-6) / SPRING_STEP);
    this.hairLeft -= steps * SPRING_STEP;
    if (still) this.hairLeft = 0;

    for (const { index, bone, down, pull, speed: velocity, last } of this.hair) {
      const at = poser.worldPosition[bone];
      const goal = calm.copy(wind);
      if (under) goal.set(down[0], down[1], down[2]).applyQuaternion(poser.worldRotation[bone]).multiplyScalar(0.7).add(step.set(0, 0.3, -0.35 - 0.9 * blow));
      if (still) {
        pull.copy(goal);
        velocity.set(0, 0, 0);
      } else if (steps > 0) {
        step.copy(at).sub(last).divideScalar(-HAIR_LENGTH * steps);
        // A leap shakes the hair, but does not tear it off.
        const jerk = step.length();
        if (jerk > 0.035) step.multiplyScalar(0.035 / jerk);
        for (let i = 0; i < steps; i++) {
          pull.add(step);
          velocity.addScaledVector(pull, -omega * omega * SPRING_STEP).addScaledVector(goal, omega * omega * SPRING_STEP).multiplyScalar(1 - 2 * damping * omega * SPRING_STEP);
          pull.addScaledVector(velocity, SPRING_STEP);
        }
      }
      if (still || steps > 0) last.copy(at);
      // Hair turns around its roots: on the way up it must not shrink to nothing.
      step.copy(pull);
      step.z -= 0.1 * Math.max(0, 0.6 - step.length());
      const long = step.length();
      const seen = step.multiplyScalar(Math.min(1.25, Math.max(0.8, long)) / Math.max(long, 1e-3)).applyQuaternion(turned.copy(poser.worldRotation[bone]).invert());
      const [x, y, z] = [seen.x - down[0], seen.y - down[1], seen.z - down[2]];
      const length = Math.hypot(x, y, z);
      const factor = length > 1e-6 ? (FARTHEST * Math.tanh(length / FARTHEST)) / length : 0;
      const texel = (HAIR_TEXEL + index) * 4;
      this.data[texel] = x * factor;
      this.data[texel + 1] = y * factor;
      this.data[texel + 2] = z * factor;
    }
    this.data[DRIFT_TEXEL * 4] = state.time * (under ? 0.9 : 1.7);
    this.data[DRIFT_TEXEL * 4 + 1] = (under ? 0.3 : 0.02 + 0.06 * blow) * (state.calm ? 0.5 : 1);
  }

  /** Bend of a joint relative to the rest pose, positive when it folds. */
  flexion(joint: number): number {
    return this.data[joint * 8 + 3];
  }

  tensionOf(muscle: number): number {
    return this.data[JOINT_TEXELS * 4 + muscle];
  }

  private updateJoints(poser: Poser): void {
    this.joints.forEach((joint) => {
      const j = joint.index;
      // Seen from the upper bone, so that it does not matter how the animal turns.
      const between = this.between.copy(poser.worldRotation[joint.upper]).invert().multiply(poser.worldRotation[joint.lower]);
      const [y, z] = joint.down;
      const { x: qx, y: qy, z: qz, w: qw } = between;
      const down = this.down;
      // Second and third component of the vector (0, y, z) turned by that.
      down[0] = (1 - 2 * (qx * qx + qz * qz)) * y + 2 * (qy * qz - qw * qx) * z;
      down[1] = 2 * (qy * qz + qw * qx) * y + (1 - 2 * (qx * qx + qy * qy)) * z;
      const now = angleBetween(joint.up, down, joint.turn);
      const pivot = poser.worldPosition[joint.lower];
      const q = poser.worldRotation[joint.lower];
      this.data.set([pivot.x, pivot.y, pivot.z, joint.angle - now], j * 8);
      // The X axis of the lower bone is the hinge.
      this.data.set([1 - 2 * (q.y * q.y + q.z * q.z), 2 * (q.x * q.y + q.w * q.z), 2 * (q.x * q.z - q.w * q.y), 0], j * 8 + 4);
    });
  }

  private updateMuscles({ figure }: Poser, state: MotionState, blend: number): void {
    const effort = state.still ? 0 : figure.effort;
    const grounded = figure.gait.share * (1 - figure.air);
    this.muscles.forEach((muscle, m) => {
      const flexion = this.flexion(LEG_SLOTS.indexOf(muscle.slot) * 2);
      const work = tension(muscle.role, flexion, grounded * loadAt(figure.steps[legIndex(muscle.slot)], figure.gait.duty), effort);
      // A muscle that is stretched loses its tone, one that works can only reach its maximum.
      const target = work > 0 ? muscle.tone + (1 - muscle.tone) * work : muscle.tone * (1 + work) + work;
      const at = JOINT_TEXELS * 4 + m;
      this.data[at] += (target - this.data[at]) * blend;
    });
  }

  private updateSprings(poser: Poser, dt: number): void {
    const { springs, height, side, looseness, heft } = this;
    const [belly, loose] = [1 + 0.8 * heft.belly, 1 + 0.7 * heft.loose];
    const q = poser.worldRotation[this.chest];
    // The rolling chest pushes everything below it to the side.
    const roll = 2 * (q.x * q.y + q.w * q.z);
    if (Number.isNaN(dt)) {
      for (const spring of Object.values(springs)) spring.reset();
      height.reset(poser.rootOffset);
      side.reset(roll);
      this.left = 0;
    } else {
      height.moveTo(poser.rootOffset, dt);
      side.moveTo(roll, dt);
      this.left += dt;
      // The tolerance keeps rounding errors from dropping a step.
      while (this.left >= SPRING_STEP - 1e-6) {
        this.left -= SPRING_STEP;
        const up = height.kick() * looseness;
        const aside = side.kick() * looseness;
        springs.bellyY.step(11 * up * belly);
        springs.bellyX.step(-11 * aside * belly);
        springs.looseY.step(13 * up * loose);
        springs.looseX.step(-14 * aside * loose);
        springs.earLeft.step(34 * up - 12 * aside);
        springs.earRight.step(34 * up + 12 * aside);
      }
    }
    const cap = (value: number, limit: number) => limit * Math.tanh(value / limit);
    const at = SWAY_TEXEL * 4;
    this.data[at] = cap(springs.bellyX.value, 0.115);
    this.data[at + 1] = cap(springs.bellyY.value, 0.115) - (heft.belly > 0 ? 0.075 : 0.03) * heft.belly;
    this.data[at + 4] = cap(springs.looseX.value, 0.09);
    this.data[at + 5] = cap(springs.looseY.value, 0.09) - 0.03 * heft.loose;
    this.ears[0] = cap(springs.earLeft.value, 0.32);
    this.ears[1] = cap(springs.earRight.value, 0.32);
  }
}
