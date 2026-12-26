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

/**
 * Spots on the ground where a foot in the air took off and will land, relative
 * to the ground below its standing position, and how far it has got (0 to 1).
 * Null while it carries. A stride of 1 is assumed.
 */
export function footholds(slot: LegSlot, phase: number): { from: number; to: number; share: number } | null {
  const p = (((phase + OFFSETS[slot]) % 1) + 1) % 1;
  if (p < DUTY) return null;
  const perCycle = STRIDE / DUTY;
  return { from: -STRIDE / 2 - (p - DUTY) * perCycle, to: STRIDE / 2 + (1 - p) * perCycle, share: (p - DUTY) / (1 - DUTY) };
}

export function footStep(slot: LegSlot, phase: number): FootStep {
  const p = (((phase + OFFSETS[slot]) % 1) + 1) % 1;
  if (p < DUTY) return { z: STRIDE * (0.5 - p / DUTY), lift: 0 };
  const swing = (p - DUTY) / (1 - DUTY);
  const eased = swing * swing * (3 - 2 * swing);
  return { z: STRIDE * (eased - 0.5), lift: Math.sin(Math.PI * swing) ** 2 };
}
