import type { Selection } from '../catalog';
import { legMuscles, MAX_MUSCLES, type PlacedMuscle } from '../mesh/tissue';
import { LEG_SLOTS, type LegSlot, type Skeleton } from '../skeleton/build';
import { angleBetween, legJoints, type Joint } from '../skeleton/joints';
import { DUTY, footStep } from './gait';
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

/** Damped spring that follows a moving anchor. */
export class Spring {
  value = 0;
  private speed = 0;

  constructor(
    private readonly frequency: number,
    private readonly damping: number,
  ) {}

  /** Advances one fixed step; `push` is an acceleration. */
  step(push: number): void {
    const omega = this.frequency * Math.PI * 2;
    this.speed += (push - omega * omega * this.value - 2 * this.damping * omega * this.speed) * SPRING_STEP;
    this.value += this.speed * SPRING_STEP;
  }

  reset(): void {
    this.value = this.speed = 0;
  }
}

/** Share of the body weight on a leg, 0 while its foot is in the air. */
export function legLoad(slot: LegSlot, phase: number): number {
  const { z, lift } = footStep(slot, phase);
  if (lift > 0) return 0;
  // The foot moves evenly backwards while it carries, so z tells the time.
  const progress = 0.5 - z / 0.8;
  const t = Math.min(1, Math.min(progress, 1 - progress) * DUTY * 9);
  return smooth(Math.max(0, t));
}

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
  private last: { y: number; x: number } = { y: 0, x: 0 };
  private speed: { y: number; x: number } = { y: 0, x: 0 };
  private readonly chest: number;

  constructor(skeleton: Skeleton, selection: Selection) {
    this.joints = legJoints(skeleton, selection);
    this.muscles = legMuscles(selection);
    this.chest = skeleton.bones.findIndex((b) => b.name === 'chest');
  }

  update(poser: Poser, state: MotionState): void {
    const dt = state.time - this.time;
    const jump = !(dt >= 0 && dt < 0.5);
    this.time = state.time;
    this.updateJoints(poser);
    this.updateMuscles(state, jump ? 1 : 1 - Math.exp(-dt / TENSING));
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
    this.joints.forEach((joint, j) => {
      const direction = ([y, z]: readonly [number, number], bone: number): [number, number] => {
        const q = poser.worldRotation[bone];
        // Second and third component of the vector (0, y, z) turned by q.
        return [
          (1 - 2 * (q.x * q.x + q.z * q.z)) * y + 2 * (q.y * q.z - q.w * q.x) * z,
          2 * (q.y * q.z + q.w * q.x) * y + (1 - 2 * (q.x * q.x + q.y * q.y)) * z,
        ];
      };
      const now = angleBetween(direction(joint.up, joint.upper), direction(joint.down, joint.lower), joint.turn);
      const pivot = poser.worldPosition[joint.lower];
      const q = poser.worldRotation[joint.lower];
      this.data.set([pivot.x, pivot.y, pivot.z, joint.angle - now], j * 8);
      // The X axis of the lower bone is the hinge.
      this.data.set([1 - 2 * (q.y * q.y + q.z * q.z), 2 * (q.x * q.y + q.w * q.z), 2 * (q.x * q.z - q.w * q.y), 0], j * 8 + 4);
    });
  }

  private updateMuscles(state: MotionState, blend: number): void {
    const walk = state.still ? 0 : smooth(state.walk);
    this.muscles.forEach((muscle, m) => {
      const flexion = this.flexion(LEG_SLOTS.indexOf(muscle.slot) * 2);
      const target = tension(muscle.role, flexion, legLoad(muscle.slot, state.phase), walk);
      const at = JOINT_TEXELS * 4 + m;
      this.data[at] += (target - this.data[at]) * blend;
    });
  }

  private updateSprings(poser: Poser, dt: number): void {
    const { springs, last, speed } = this;
    const q = poser.worldRotation[this.chest];
    // The rolling chest pushes everything below it to the side.
    const now = { y: poser.rootOffset, x: 2 * (q.x * q.y + q.w * q.z) };
    if (Number.isNaN(dt)) {
      for (const spring of Object.values(springs)) spring.reset();
      speed.y = speed.x = this.left = 0;
    } else if (dt > 0) {
      const next = { y: (now.y - last.y) / dt, x: (now.x - last.x) / dt };
      const push = { y: (next.y - speed.y) / dt, x: (next.x - speed.x) / dt };
      this.speed = next;
      this.left += dt;
      while (this.left >= SPRING_STEP) {
        this.left -= SPRING_STEP;
        springs.bellyY.step(-9 * push.y);
        springs.bellyX.step(9 * push.x);
        springs.looseY.step(-11 * push.y);
        springs.looseX.step(12 * push.x);
        springs.earLeft.step(-30 * push.y + 10 * push.x);
        springs.earRight.step(-30 * push.y - 10 * push.x);
      }
    }
    this.last = now;
    const cap = (value: number, limit: number) => limit * Math.tanh(value / limit);
    const at = SWAY_TEXEL * 4;
    this.data[at] = cap(springs.bellyX.value, 0.06);
    this.data[at + 1] = cap(springs.bellyY.value, 0.06);
    this.data[at + 4] = cap(springs.looseX.value, 0.07);
    this.data[at + 5] = cap(springs.looseY.value, 0.05);
    this.ears[0] = cap(springs.earLeft.value, 0.22);
    this.ears[1] = cap(springs.earRight.value, 0.22);
  }
}
