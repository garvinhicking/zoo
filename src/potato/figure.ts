import { cycle } from '../animation/gait';
import { MOTION_IDS, blendGaits, motionIndex, smooth, type MotionState } from '../animation/motion';
import type { BlendedGait } from '../animation/gait';
import type { Medium } from '../scenery/terrain';

const TAU = Math.PI * 2;
const { sin, cos, abs, max, min } = Math;
const [STAND, , , TROT, GALLOP, RACE, JUMP, STUMBLE, ROLL, FALL, FLY, HOVER, SWIM, DIVE] = MOTION_IDS.map(motionIndex);

/** What matters about a creature when it moves; worked out once. */
export interface Build {
  winged: boolean;
  /** Has legs that carry it. */
  walks: boolean;
  /** Size of its steps compared to an elephant, within sensible limits. */
  size: number;
  /** Metres by which its body may sink before it touches the ground. */
  clear: number;
  /** Metres from its middle to its nose or tail. */
  long: number;
  /** Share by which it may nod without tearing its feet off the ground. */
  nod: number;
}

/** Repeatable number between -1 and 1. */
const scatter = (i: number): number => cycle(sin(i * 12.9898 + 4.1) * 43758.5453) * 2 - 1;

/** Leaves the ground at the end of `contact`, flies a parabola and gives way while it carries. */
function hop(p: number, contact: number): number {
  if (p >= contact) {
    const u = (p - contact) / (1 - contact);
    return 4 * u * (1 - u);
  }
  return -0.42 * (1 - abs((2 * p) / contact - 1) ** ((2 * contact) / (0.42 * (1 - contact))));
}

/** How a leg is held in the air. Angles in radians, shares from 0 to 1. */
export interface Limb {
  /** Share by which it points backwards along the body, and out to its side. */
  back: number;
  out: number;
  /** Swing from the hip and bend of the knee on top of its own form. */
  swing: number;
  bend: number;
}

/**
 * What a motion wants from a creature, whatever that consists of. Every motion adds its share, so that all transitions
 * are smooth. Angles in radians, lengths in metres.
 */
export class PotatoFigure {
  readonly gait: BlendedGait = { share: 0, cadence: 0, duty: 0, stride: 0, reach: 0, rise: 0 };
  /** Share of the movements in which feet do not belong to the ground. */
  air = 0;
  /** Share by which the body lies on the ground, whatever its lowest point is. */
  touch = 0;
  /** Share of the somersault: legs count as a part of the ball then. */
  ball = 0;
  /** Height above the standing creature, or above the resting one in the air. */
  lift = 0;
  shift = 0;
  pitch = 0;
  roll = 0;
  yaw = 0;
  /** Share by which wings are open, and strength of their beat. */
  spread = 0;
  flap = 0;
  /** Bends the body sideways like a fish, bends tails and trunks in and heads to the chest. */
  wriggle = 0;
  tuck = 0;
  nod = 0;
  gape = 0;
  /** 0 standing, about 1 walking, more when running. */
  effort = 0;
  /** How wildly everything that is plugged in shakes along. */
  shake = 0;
  /** Distance of the camera compared to a standing creature. */
  room = 1;
  /** How far a caught toe throws the creature, 0 to 1. */
  trip = 0;

  constructor(private readonly build: Build) {}

  /** Blends all motions of the state. `flapAt` is the moment in the beat of the wings. */
  compose(state: MotionState, medium: Medium, flapAt: number, ease: number): void {
    const { mix, time, phase, calm } = state;
    const { winged, walks, size, clear, long, nod } = this.build;
    const gait = blendGaits(mix, this.gait);
    const beat = phase * TAU;
    this.air = this.touch = this.ball = this.lift = this.shift = this.pitch = this.roll = this.yaw = this.wriggle = this.tuck = this.nod = this.gape = this.trip = 0;
    this.room = 1;
    for (const i of [ROLL, FALL, FLY, HOVER, SWIM, DIVE]) this.air += mix[i];
    this.air = min(1, this.air);
    const strength = calm ? 0.5 : 1;
    const rush = (mix[GALLOP] + mix[RACE]) * strength;
    this.effort = gait.share * (gait.cadence / 0.55) * (0.5 + gait.stride) + 0.6 * this.air;
    this.shake = 1 + 1.3 * rush + 0.4 * mix[TROT] + 0.8 * mix[STUMBLE];
    this.spread = 0.22 + 0.1 * min(1, this.effort) + 0.5 * gait.rise * gait.share + 0.25 * mix[RACE];
    this.flap = 0.35 + 0.25 * min(1, this.effort);
    /** The highest leaps belong to tall creatures. */
    const tall = max(0.55, size);

    if (walks && mix[JUMP] > 0) {
      // Goes down before it leaps.
      const p = cycle(phase);
      const down = p > 0.1 && p < 0.46 ? sin(((p - 0.1) / 0.36) * Math.PI) ** 2 : 0;
      this.lift -= mix[JUMP] * strength * min(0.2 * size, 0.6 * clear) * down;
    }
    if (mix[RACE] > 0) {
      this.lift -= mix[RACE] * min(0.07 * size, 0.3 * clear);
      this.nod += 0.12 * mix[RACE];
    }
    if (rush > 0) {
      // Rocks from the hind legs to the front legs, as far as its nose has room above the ground.
      const rock = min(0.05 * nod, (0.35 * clear) / long);
      this.pitch += rush * rock * sin(beat + 0.6);
      this.nod += rush * 0.13 * sin(beat - 0.5);
    }
    if (mix[STUMBLE] > 0) {
      // Every third step its toes get caught: a quick drop, then a long way back.
      const w = mix[STUMBLE] * strength;
      const since = phase % 3 - 1.1;
      this.trip = since > 0 && since < 1.2 ? smooth(min(1, since / 0.24)) * smooth(min(1, (1.2 - since) / 0.75)) : 0;
      const wobble = 0.6 * sin(beat * 0.5) + 0.4 * sin(beat * 1.31 + 1);
      this.lift -= w * this.trip * min(0.3 * size, 0.7 * clear);
      this.pitch += w * this.trip * min(0.3 * nod, (0.75 * clear) / long);
      this.roll += w * (0.055 * wobble + 0.09 * this.trip * sin(beat * 1.31));
      this.yaw += w * 0.05 * wobble;
      this.shift += w * 0.06 * wobble;
      this.nod += w * (0.06 * sin(beat * 2) - 0.35 * this.trip);
      this.gape += w * 0.3 * this.trip;
      this.spread += w * this.trip;
      this.flap += 1.2 * w * this.trip;
    }
    if (mix[ROLL] > 0 || state.turn > 0) {
      const w = mix[ROLL];
      // Whoever avoids motion sees it rock on the spot.
      this.pitch += calm ? 0.3 * sin(time * 1.4) * w : state.turn;
      this.touch += medium === 'surface' ? 0 : w;
      this.ball += w;
      this.tuck += w;
      this.nod += 0.75 * w;
      this.spread -= 0.3 * w;
      this.flap -= 0.35 * w;
      this.lift -= medium === 'surface' ? 0.1 * w : 0;
      this.room += 0.12 * w;
    }
    if (mix[FALL] > 0) {
      const w = mix[FALL];
      const p = cycle(phase);
      const y = hop(p, 0.16);
      const high = max(0, y);
      const flight = p > 0.16 ? (p - 0.16) / 0.84 : 0;
      const swing = sin(Math.PI * flight) ** 2 * (calm ? 0.35 : 1);
      const round = Math.floor(phase);
      this.touch += medium === 'surface' ? 0 : w * (p < 0.16 ? sin((Math.PI * p) / 0.16) : 0);
      this.lift += w * ((medium === 'under' ? 1.4 : 2.3) * (calm ? 0.35 : 1) * tall ** 0.5 * max(y, medium === 'surface' ? -1 : -0.02) - (medium === 'surface' ? 0.1 : 0));
      // Turns a little to another side each time.
      this.pitch += w * (0.45 * swing * scatter(round) + 0.1 * high);
      this.roll += w * 0.6 * swing * scatter(round + 11);
      this.yaw += w * 0.45 * swing * scatter(round + 23);
      this.gape += w * 0.4 * high;
      this.nod -= w * 0.25 * high;
      this.spread += w * high;
      this.flap += 1.6 * w * high;
      this.wriggle += w * 0.35 * high * sin(state.beat * 7);
      this.room += 0.2 * w;
    }
    if (mix[FLY] > 0) {
      const w = mix[FLY];
      const dry = medium === 'surface' ? 0.45 : 0;
      this.spread += w;
      this.flap += 1.9 * w;
      this.gape += 0.1 * w;
      this.room += (winged ? 0.12 : 0.05) * w;
      if (winged) {
        this.lift += w * (dry + 1.5 * max(0.6, size) + 0.14 * sin(flapAt - 1.2) + 0.1 * sin(time * 1.1));
        this.pitch -= 0.12 * w;
        this.roll += w * 0.1 * strength * sin(time * 0.6);
      } else {
        // Without wings nothing stays up: it jumps as high as it can, again and again.
        this.lift += w * (0.75 * max(0.5, size) * abs(sin(time * Math.PI * 1.25)) ** 1.5 - (medium === 'surface' ? 0.1 : 0));
        this.pitch += w * 0.12 * sin(time * Math.PI * 2.5);
      }
    }
    if (mix[HOVER] > 0) {
      // Weightless: everything hangs loosely and drifts.
      const w = mix[HOVER];
      this.lift += w * ((medium === 'surface' ? 0.45 : 0) + 0.8 * tall + 0.13 * sin(time * 0.95));
      this.pitch += w * 0.1 * sin(time * 0.53 + 0.5);
      this.roll += w * 0.11 * sin(time * 0.41);
      this.yaw += w * 0.16 * sin(time * 0.29);
      this.shift += w * 0.1 * sin(time * 0.37);
      this.spread += w;
      this.flap += 0.5 * w;
      this.room += 0.08 * w;
    }
    if (mix[SWIM] > 0) {
      const w = mix[SWIM];
      // On dry land it swims through the air, just above the ground.
      this.lift += w * ((medium === 'surface' ? -0.04 : medium === 'under' ? 0.55 : 0.42) + 0.05 * sin(beat * 2) + (medium === 'surface' ? 0 : 0.1 * sin(time * 0.8)));
      this.pitch += w * (0.045 * sin(beat * 2 + 1) - 0.06);
      this.roll += w * 0.06 * sin(beat);
      this.nod -= 0.12 * w;
      this.wriggle += 0.2 * w * sin(beat);
      this.spread += 0.35 * w;
      this.flap += 0.3 * w;
      this.room += 0.05 * w;
    }
    if (mix[DIVE] > 0) {
      const w = mix[DIVE];
      const [middle, height] = medium === 'surface' ? [-0.62, 0.85] : medium === 'under' ? [1.05, 0.7] : [1.15, 0.65];
      this.lift += w * (middle + strength * height * cos(beat));
      // The nose always points to where it is going.
      this.pitch += w * strength * 0.62 * sin(beat);
      this.roll += w * 0.08 * sin(beat * 0.5);
      this.nod += w * 0.12 * sin(beat + 0.7);
      this.wriggle += 0.12 * w * sin(beat * 2);
      this.spread += 0.1 * w;
      this.flap -= 0.2 * w;
      this.room += 0.1 * w;
    }
    this.spread = min(1, max(0, this.spread));
    this.flap = max(0, this.flap);
    this.lift += 0.008 * sin(time * 1.5) * ease * (mix[STAND] + gait.share);
  }

  /** Pose of a leg in the air. `side` is 1 on the left, -1 on the right and 0 in the middle, `seed` its own number, `fore` whether it sits ahead. */
  limb(state: MotionState, side: number, seed: number, fore: boolean, out: Limb): Limb {
    const { mix, time, phase } = state;
    const beat = phase * TAU;
    out.back = out.out = out.swing = out.bend = 0;
    if (mix[ROLL] > 0) {
      out.bend += 1.25 * mix[ROLL];
      out.swing -= 0.5 * mix[ROLL];
    }
    if (mix[FALL] > 0) {
      const w = mix[FALL];
      const high = max(0, hop(cycle(phase), 0.16));
      const kick = sin(time * 8.5 + seed);
      // All legs slip away to the sides before the belly lands.
      out.out += w * (0.62 + 0.36 * (1 - min(1, high * 1.6)));
      out.swing += w * 0.35 * high * kick;
      out.bend += w * (0.2 + 0.25 * high * cos(time * 8.5 + seed));
    }
    if (mix[FLY] > 0) {
      const w = mix[FLY];
      if (this.build.winged) {
        out.back += (fore ? 0.25 : 0.55) * w;
        out.bend += (fore ? 0.7 : 0.35) * w + 0.08 * w * sin(time * 2 + seed);
        out.swing += 0.08 * w * sin(time * 2.6 + seed);
      } else {
        const t = (time + seed) * (1.7 + 0.5 * sin(seed)) * TAU;
        out.swing += w * (0.2 + 0.3 * sin(t));
        out.bend += w * (0.6 + 0.28 * sin(t * 1.31 + 1));
      }
    }
    if (mix[HOVER] > 0) {
      const w = mix[HOVER];
      const drift = time * 0.8 + seed;
      out.out += 0.12 * w;
      out.swing += w * 0.2 * cos(drift);
      out.bend += w * (0.45 + 0.25 * sin(drift));
    }
    if (mix[SWIM] > 0) {
      const w = mix[SWIM];
      // Paddles in diagonal pairs: stretched to the back, folded to the front.
      const at = beat + (side < 0 ? Math.PI : 0) + (fore ? 0 : Math.PI) + 0.25 * seed;
      out.back += 0.12 * w;
      out.swing += w * 0.6 * cos(at);
      out.bend += w * (0.4 - 0.35 * sin(at));
    }
    if (mix[DIVE] > 0) {
      const w = mix[DIVE];
      out.back += 0.8 * w;
      out.swing += w * 0.16 * sin(beat * 4 + seed);
      out.bend += w * 0.12;
    }
    return out;
  }

  /** Sideways offset of a stumbling step: every one lands a little beside the last. */
  aside(state: MotionState, lands: number, seed: number): number {
    const w = state.mix[STUMBLE];
    if (w === 0) return 0;
    const at = state.phase - lands;
    const count = Math.floor(at);
    const swing = smooth(min(1, max(0, (at - count - this.gait.duty) / (1 - this.gait.duty))));
    return w * (state.calm ? 0.05 : 0.11) * (scatter(count + seed) * (1 - swing) + scatter(count + 1 + seed) * swing);
  }
}
