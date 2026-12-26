import type { LegSlot } from '../skeleton/build';
import { GALLOP, LEAP, RACE, SLOW, TRIP, TROT, WALK, type BlendedGait, type Gait } from './gait';

/** All ways to move, in the order in which they are offered. */
export const MOTIONS = [
  ['stand', 'Stehend'], ['slow', 'Langsam'], ['walk', 'Normal'], ['trot', 'Trabend'], ['gallop', 'Galoppierend'], ['race', 'Rasend schnell'],
  ['jump', 'Springend'], ['stumble', 'Stolpernd'], ['roll', 'Rollend'], ['fall', 'Fallend'],
  ['fly', 'Fliegend'], ['hover', 'Schwebend'], ['swim', 'Schwimmend'], ['dive', 'Tauchend'],
] as const;
export type Motion = (typeof MOTIONS)[number][0];
export const MOTION_IDS: readonly Motion[] = MOTIONS.map(([id]) => id);
export const isMotion = (value: unknown): value is Motion => MOTION_IDS.includes(value as Motion);

const INDEX = Object.fromEntries(MOTION_IDS.map((id, i) => [id, i])) as Record<Motion, number>;
export const motionIndex = (motion: Motion): number => INDEX[motion];

/** Gaits by position in MOTIONS; everything else moves without steps. */
export const GAITS: readonly (Gait | null)[] = MOTION_IDS.map(
  (id) => ({ slow: SLOW, walk: WALK, trot: TROT, gallop: GALLOP, race: RACE, jump: LEAP, stumble: TRIP } as Partial<Record<Motion, Gait>>)[id] ?? null,
);
/** Cycles per second without steps. */
const CADENCES: readonly number[] = MOTION_IDS.map((id, i) => GAITS[i]?.cadence ?? ({ fall: 0.56, fly: 0.9, swim: 0.75, dive: 0.27 } as Partial<Record<Motion, number>>)[id] ?? 0);
/** Metres per second that the ground passes without steps. */
const SPEEDS: readonly number[] = MOTION_IDS.map((id) => ({ fly: 3.4, swim: 1.1, dive: 1.7 } as Partial<Record<Motion, number>>)[id] ?? 0);
/** Pace of wings and fins compared to standing. */
const BEATS: readonly number[] = MOTION_IDS.map((id) => ({ walk: 1.6, trot: 2, gallop: 2.4, race: 2.8, jump: 2.2, stumble: 2.2, roll: 1.4, fall: 3.2, fly: 2.4, hover: 1.3, swim: 1.8, dive: 1.5 } as Partial<Record<Motion, number>>)[id] ?? 1);

const STAND = INDEX.stand;
const ROLL = INDEX.roll;
/** Radians per second of a somersault and metres that the ground passes per radian. */
const ROLLING = 3.7;
const ROLL_RADIUS = 0.95;
/** An animal that shall do something else first gets back onto its feet; this much of the turn may overlap with the next motion. */
const LAST_BIT = 1.3;
/** Strong movements slow down to this share for people who avoid motion. */
const CALM_PACE = 0.55;

/** One object per scene; `advanceMotion` changes it in place, so that no memory is needed per frame. */
export interface MotionState {
  time: number;
  /** Counts the cycles of the current motion. */
  phase: number;
  /** Time as wings and fins feel it. */
  beat: number;
  /** Distance the ground has passed below the animal. */
  ground: number;
  /** Angle of a somersault, from 0 to 2π. */
  turn: number;
  /** Share of each motion, in the order of MOTIONS; the sum is 1. */
  mix: Float32Array;
  /** Shares at the beginning of the current transition. */
  from: Float32Array;
  target: number;
  progress: number;
  /** Less turning, height and speed. */
  calm: boolean;
  /** Share of `LEGS_APART` while standing: 1 in the 2D mode, where the far legs would hide behind the near ones. */
  apart?: number;
  /** Fixed stance for still pictures; replaces the steps. */
  still?: {
    /** Forward offsets of the feet. */
    feet: Record<LegSlot, number>;
    /** Turns wide ears towards the viewer, in degrees. */
    ears: number;
  };
}

/** Forward offsets of the feet with which all four legs are seen from the side. */
export const LEGS_APART: Record<LegSlot, number> = { legFrontLeft: 0.3, legFrontRight: -0.38, legHindLeft: -0.3, legHindRight: 0.38 };

const TRANSITION_SECONDS = 0.8;

export const smooth = (t: number): number => t * t * (3 - 2 * t);

/** State in which only one motion takes place. */
export function motionState(motion: Motion = 'stand', given: Partial<MotionState> = {}): MotionState {
  const target = INDEX[motion];
  const mix = new Float32Array(MOTION_IDS.length);
  mix[target] = 1;
  return { time: 0, phase: 0, beat: given.time ?? 0, ground: 0, turn: 0, mix, from: mix.slice(), target, progress: 1, calm: false, ...given };
}
export const initialMotion = (): MotionState => motionState();

export function blendGaits(mix: Float32Array, out: BlendedGait): BlendedGait {
  out.share = out.cadence = out.duty = out.stride = out.reach = out.rise = 0;
  for (let i = 0; i < mix.length; i++) {
    const gait = GAITS[i];
    const w = mix[i];
    if (!gait || w === 0) continue;
    out.share += w;
    out.cadence += w * gait.cadence;
    out.duty += w * gait.duty;
    // Whoever does not walk stands: steps get shorter along with the share.
    out.stride += w * gait.stride;
    out.reach += w * gait.reach;
    out.rise += w * gait.rise;
  }
  if (out.share > 0) {
    out.cadence /= out.share;
    out.duty /= out.share;
    out.reach /= out.share;
    out.rise /= out.share;
  } else {
    out.duty = WALK.duty;
  }
  return out;
}

const gait: BlendedGait = { share: 0, cadence: 0, duty: 0, stride: 0, reach: 0, rise: 0 };

/** Forward offset of a standing foot in the 2D mode. */
export const apartOf = ({ apart = 0, mix }: MotionState, slot: LegSlot): number => (apart === 0 ? 0 : apart * mix[STAND] * LEGS_APART[slot]);

/** Metres per second at which an animal moves forward, for pictures of a single moment. */
export function speedOf(mix: Float32Array, stride = 1): number {
  blendGaits(mix, gait);
  const steps = gait.share > 0 ? (gait.stride * gait.cadence * stride) / gait.duty : 0;
  return mix.reduce((sum, share, i) => sum + share * SPEEDS[i], steps);
}

/** Moves on by `dt` seconds towards the wanted motion. Changes and returns the given state. `tempo` slows down heavy legs. */
export function advanceMotion(state: MotionState, dt: number, motion: Motion, stride = 1, tempo = 1): MotionState {
  const { mix, from, calm } = state;
  const wanted = INDEX[motion];
  let pace = 1;
  if (state.target !== wanted) {
    if (state.target === ROLL && state.turn > 1 && Math.PI * 2 - state.turn > LAST_BIT) {
      pace = 1.6;
    } else {
      from.set(mix);
      state.target = wanted;
      state.progress = 0;
    }
  }
  if (state.progress < 1) {
    state.progress = Math.min(1, state.progress + dt / TRANSITION_SECONDS);
    const share = smooth(state.progress);
    for (let i = 0; i < mix.length; i++) mix[i] = from[i] + ((i === state.target ? 1 : 0) - from[i]) * share;
  }

  const strong = 1 - mix[STAND] - mix[INDEX.slow] - mix[INDEX.walk] - mix[INDEX.hover];
  const slower = calm ? 1 + (CALM_PACE - 1) * strong : 1;
  blendGaits(mix, gait);
  let [cadence, moving, speed, beat] = [0, 0, 0, 0];
  for (let i = 0; i < mix.length; i++) {
    if (CADENCES[i] > 0) {
      cadence += mix[i] * CADENCES[i];
      moving += mix[i];
    }
    speed += mix[i] * SPEEDS[i];
    beat += mix[i] * BEATS[i];
  }
  cadence = moving > 0 ? (cadence / moving) * slower * tempo : 0;
  // Exactly the speed at which the carrying feet move backwards.
  speed = speed * slower + (gait.share > 0 ? (gait.stride * cadence * stride) / gait.duty : 0);

  const before = state.turn;
  if (calm) {
    state.turn = 0;
  } else if (state.target === ROLL) {
    state.turn = (before + dt * ROLLING * pace * mix[ROLL]) % (Math.PI * 2);
    speed += ROLLING * pace * mix[ROLL] * ROLL_RADIUS;
  } else if (before > 0) {
    const rest = Math.PI * 2 - before;
    // Hardly begun: back again. Otherwise the last bit onto the feet.
    if (before <= 1) state.turn = Math.max(0, before - dt * ROLLING * Math.max(0.35, before));
    else state.turn = rest <= dt * ROLLING * Math.max(0.35, rest / LAST_BIT) ? 0 : before + dt * ROLLING * Math.max(0.35, rest / LAST_BIT);
  }

  state.time += dt;
  state.beat += dt * beat;
  state.phase = moving > 0 ? state.phase + dt * cadence : 0;
  state.ground += dt * speed;
  return state;
}
