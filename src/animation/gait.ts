import type { LegSlot } from '../skeleton/build';

/** Walk of a large quadruped: one foot after the other, mostly three on the ground. */
export const CADENCE = 0.55;
export const STRIDE = 0.8;
/** Share of the cycle during which a foot carries weight. */
export const DUTY = 0.68;
/** Speed at which the ground passes below the animal, in metres per second. */
export const WALK_SPEED = (STRIDE * CADENCE) / DUTY;

const OFFSETS: Record<LegSlot, number> = {
  legHindLeft: 0,
  legFrontLeft: 0.25,
  legHindRight: 0.5,
  legFrontRight: 0.75,
};

export interface FootStep {
  /** Offset along the walking direction relative to the standing position. */
  z: number;
  /** 0 on the ground, 1 at the highest point; starts gently because straight legs bend quickly. */
  lift: number;
}

export function footStep(slot: LegSlot, phase: number): FootStep {
  const p = (((phase + OFFSETS[slot]) % 1) + 1) % 1;
  if (p < DUTY) return { z: STRIDE * (0.5 - p / DUTY), lift: 0 };
  const swing = (p - DUTY) / (1 - DUTY);
  const eased = swing * swing * (3 - 2 * swing);
  return { z: STRIDE * (eased - 0.5), lift: Math.sin(Math.PI * swing) ** 2 };
}
