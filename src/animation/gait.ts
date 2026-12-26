import type { LegSlot } from '../skeleton/build';

/** How the feet of a gait follow each other. Lengths belong to an elephant and scale with the legs. */
export interface Gait {
  /** Cycles per second. */
  cadence: number;
  /** Share of the cycle during which a foot carries weight; below a half the animal leaves the ground. */
  duty: number;
  /** Way of a foot on the ground. */
  stride: number;
  /** How far a leg reaches out before it lands and after it has pushed off, 0 to 1. */
  reach: number;
  /** Extra height of a swinging foot in metres. */
  rise: number;
  /** Moment of the cycle at which each foot lands, in the order of LEG_SLOTS. Values may exceed 1, so that gaits blend the short way. */
  lands: readonly [number, number, number, number];
  /** The same for animals that run on their hind legs. */
  upright: readonly [number, number];
}

/** Position of each leg in `lands`; the same order as LEG_SLOTS. */
const INDEX: Record<LegSlot, number> = { legFrontLeft: 0, legFrontRight: 1, legHindLeft: 2, legHindRight: 3 };
export const legIndex = (slot: LegSlot): number => INDEX[slot];

const TWO = [0, 0.5] as const;
/** One foot after the other, the front foot following the hind foot of its side; two or three feet carry. */
export const WALK: Gait = { cadence: 0.55, duty: 0.68, stride: 0.8, reach: 0, rise: 0, lands: [0.25, 0.75, 0, 0.5], upright: TWO };
export const SLOW: Gait = { cadence: 0.32, duty: 0.76, stride: 0.6, reach: 0, rise: 0, lands: [0.25, 0.75, 0, 0.5], upright: TWO };
/** Diagonal pairs with a short flight after each of them. */
export const TROT: Gait = { cadence: 1.05, duty: 0.42, stride: 0.86, reach: 0.12, rise: 0.05, lands: [0.5, 1, 0, 0.5], upright: TWO };
/** Hind, hind, front, front, then one flight with gathered legs. */
export const GALLOP: Gait = { cadence: 1.1, duty: 0.3, stride: 0.96, reach: 0.2, rise: 0.12, lands: [0.42, 0.56, 0, 0.14], upright: TWO };
/** Two flights: stretched after the hind legs, gathered after the front legs. */
export const RACE: Gait = { cadence: 1.55, duty: 0.2, stride: 1, reach: 0.22, rise: 0.16, lands: [0.5, 0.6, 0, 0.1], upright: TWO };
/** All feet nearly at once. */
export const LEAP: Gait = { cadence: 0.78, duty: 0.44, stride: 0.62, reach: 0.1, rise: 0.62, lands: [0, 0.02, 0.05, 0.07], upright: [0, 0.03] };
export const TRIP: Gait = { cadence: 0.68, duty: 0.62, stride: 0.72, reach: 0.05, rise: 0.05, lands: [0.25, 0.75, 0, 0.5], upright: TWO };

/** Frogs and rabbits push off with both hind legs whenever they hurry. */
const HOPPING: Gait['lands'] = [0.5, 0.56, 0, 0.02];

export type GaitStyle = 'steps' | 'hops' | 'upright';

export function landing(gait: Gait, style: GaitStyle, leg: number): number {
  if (style === 'upright') return leg < 2 ? 0 : gait.upright[leg - 2];
  return style === 'hops' && gait !== LEAP && gait.duty < 0.5 ? HOPPING[leg] : gait.lands[leg];
}

export const speedOf = ({ stride, cadence, duty }: Gait): number => (stride * cadence) / duty;

/** Speed at which the ground passes below a walking elephant, in metres per second. */
export const WALK_SPEED = speedOf(WALK);

/** Values of all gaits that take part, blended. `share` is how much of the animal walks at all. */
export interface BlendedGait {
  share: number;
  cadence: number;
  duty: number;
  stride: number;
  reach: number;
  rise: number;
}

export interface FootStep {
  /** Offset along the walking direction relative to the standing position. */
  z: number;
  /** 0 on the ground, 1 at the highest point; starts gently because straight legs bend quickly. */
  lift: number;
}

export const cycle = (value: number): number => value - Math.floor(value);

/** Step of a foot that landed `p` cycles ago (0 to 1). */
export function stepAt(p: number, { duty, stride, reach }: Pick<Gait, 'duty' | 'stride' | 'reach'>, out: FootStep = { z: 0, lift: 0 }): FootStep {
  if (p < duty) {
    out.z = stride * (0.5 - p / duty);
    out.lift = 0;
    return out;
  }
  const swing = (p - duty) / (1 - duty);
  const eased = swing * swing * (3 - 2 * swing);
  // With full reach the foot would leave and meet the ground at exactly its speed.
  const beyond = ((stride * (1 - duty)) / duty) * reach * swing * (1 - swing) * (1 - 2 * swing);
  out.z = stride * (eased - 0.5) - beyond;
  out.lift = Math.sin(Math.PI * swing) ** 2;
  return out;
}

export interface Footholds {
  from: number;
  to: number;
  /** 0 when the foot takes off, 1 when it lands; -1 while it carries. */
  share: number;
}

/**
 * Spots on the ground where a foot in the air took off and will land, relative
 * to the ground below its standing position, and how far it has got.
 */
export function holdsAt(p: number, { duty, stride }: Pick<Gait, 'duty' | 'stride'>, out: Footholds): Footholds {
  if (p < duty) {
    out.share = -1;
    return out;
  }
  const perCycle = stride / duty;
  out.from = -stride / 2 - (p - duty) * perCycle;
  out.to = stride / 2 + (1 - p) * perCycle;
  out.share = (p - duty) / (1 - duty);
  return out;
}

/** Step of a foot in one pure gait. */
export function footStep(slot: LegSlot, phase: number, gait: Gait = WALK, style: GaitStyle = 'steps'): FootStep {
  return stepAt(cycle(phase - landing(gait, style, INDEX[slot])), gait);
}
