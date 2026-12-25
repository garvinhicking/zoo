import type { LegSlot } from '../skeleton/build';
import { CADENCE, WALK_SPEED } from './gait';

export type Motion = 'stand' | 'walk';

export interface MotionState {
  time: number;
  /** Position within the walk cycle, in cycles. */
  phase: number;
  /** 0 while standing, 1 while walking, in between during the transition. */
  walk: number;
  /** Distance the ground has passed below the animal. */
  ground: number;
  /** Fixed stance for still pictures; replaces the walk cycle. */
  still?: {
    /** Forward offsets of the feet. */
    feet: Record<LegSlot, number>;
    /** Turns wide ears towards the viewer, in degrees. */
    ears: number;
  };
}

const TRANSITION_SECONDS = 0.8;

export const initialMotion = (): MotionState => ({ time: 0, phase: 0, walk: 0, ground: 0 });

export function advanceMotion(state: MotionState, dt: number, motion: Motion, stride = 1): MotionState {
  const step = dt / TRANSITION_SECONDS;
  const walk = motion === 'walk' ? Math.min(1, state.walk + step) : Math.max(0, state.walk - step);
  return {
    time: state.time + dt,
    phase: walk > 0 ? state.phase + dt * CADENCE : 0,
    walk,
    ground: state.ground + dt * WALK_SPEED * smooth(walk) * stride,
  };
}

export const smooth = (t: number): number => t * t * (3 - 2 * t);
