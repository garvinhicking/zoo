import { Quaternion } from 'three';
import { legMuscles, MAX_MUSCLES, type PlacedMuscle } from '../mesh/tissue';
import { LEG_SLOTS, type LegSlot, type Skeleton } from '../skeleton/build';
import { angleBetween, legJoints, type Joint } from '../skeleton/joints';
import { WALK, cycle, landing, legIndex } from './gait';
import { smooth, type MotionState } from './motion';
import type { Poser } from './poser';

/**
 * Values that the shader reads next to the bone matrices, four per texel:
 * two texels per joint (pivot and bend, hinge axis), then the tension of all
 * muscles, then the offsets of belly and loose skin.
 */
export const JOINT_TEXELS = 16;
export const MUSCLE_TEXELS = MAX_MUSCLES / 4;
export const SWAY_TEXEL = JOINT_TEXELS + MUSCLE_TEXELS;
/** Rounded up to whole matrices of four texels. */
export const DATA_MATRICES = Math.ceil((SWAY_TEXEL + 2) / 4);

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

  constructor(
    private readonly frequency: number,
    private readonly damping: number,
  ) {}

  /** Advances one fixed step; the anchor has gained `kick` in speed since the last one. */
  step(kick: number): void {
    const omega = this.frequency * Math.PI * 2;
    // Whatever hangs on the anchor lags behind when it speeds up.
    this.speed -= kick;
    this.speed -= (omega * omega * this.value + 2 * this.damping * omega * this.speed) * SPRING_STEP;
    this.value += this.speed * SPRING_STEP;
  }

  reset(): void {
    this.value = this.speed = 0;
  }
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

  private readonly springs = {
    bellyY: new Spring(1.9, 0.2),
    bellyX: new Spring(1.6, 0.2),
    looseY: new Spring(2.4, 0.22),
    looseX: new Spring(2.1, 0.22),
    earLeft: new Spring(2.2, 0.25),
    earRight: new Spring(2.2, 0.25),
  };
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
  }

  update(poser: Poser, state: MotionState): void {
    const dt = state.time - this.time;
    const jump = !(dt >= 0 && dt < 0.5);
    this.time = state.time;
    this.updateJoints(poser);
    this.updateMuscles(poser, state, jump ? 1 : 1 - Math.exp(-dt / TENSING));
    this.updateSprings(poser, jump ? NaN : dt);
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
    const { springs, height, side, looseness } = this;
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
        springs.bellyY.step(11 * up);
        springs.bellyX.step(-11 * aside);
        springs.looseY.step(13 * up);
        springs.looseX.step(-14 * aside);
        springs.earLeft.step(34 * up - 12 * aside);
        springs.earRight.step(34 * up + 12 * aside);
      }
    }
    const cap = (value: number, limit: number) => limit * Math.tanh(value / limit);
    const at = SWAY_TEXEL * 4;
    this.data[at] = cap(springs.bellyX.value, 0.115);
    this.data[at + 1] = cap(springs.bellyY.value, 0.115);
    this.data[at + 4] = cap(springs.looseX.value, 0.09);
    this.data[at + 5] = cap(springs.looseY.value, 0.09);
    this.ears[0] = cap(springs.earLeft.value, 0.32);
    this.ears[1] = cap(springs.earRight.value, 0.32);
  }
}
