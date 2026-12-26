import { Quaternion, Vector3 } from 'three';
import { catalog, type SpeciesId } from '../catalog';
import { LEG_SLOTS, type LegSlot, type Skeleton } from '../skeleton/build';
import { HANGING } from '../skeleton/frame';
import { waterline, type Medium } from '../scenery/terrain';
import { TROT, cycle, landing, type BlendedGait, type GaitStyle } from './gait';
import { GAITS, MOTION_IDS, blendGaits, motionIndex, smooth, type MotionState } from './motion';

const TAU = Math.PI * 2;
const { sin, cos, max, min, abs } = Math;
const clamp = (v: number, low: number, high: number) => min(high, max(low, v));
const X = new Vector3(1, 0, 0);
const TROTTING = TROT.lands;

const [STAND, SLOW, WALK, TROT_, GALLOP_, RACE, JUMP, STUMBLE, ROLL, FALL, FLY, HOVER, SWIM, DIVE] = MOTION_IDS.map(motionIndex);

/** What matters about the body of an animal when it moves. Worked out once per animal. */
export interface BodyPlan {
  style: GaitStyle;
  /** Walks on its hind legs with an upright torso. */
  upright: boolean;
  winged: boolean;
  swims: boolean;
  /** Has nothing to walk with and wriggles along on its belly. */
  crawls: boolean;
  /** Chest or hips drag on the ground because their legs are missing. */
  drags: boolean;
  /** Length of the legs compared to an elephant, at most 1. Short ones cannot follow a rocking body far. */
  legs: number;
  /** How far the legs fold and the back bends: 0 for a massive, 1 for an agile animal. */
  agility: number;
  /** Turn that lays an upright torso almost flat. */
  prone: number;
  /** Lowest point and middle of the torso below the root bone when it lies flat. */
  belly: number;
  middle: number;
  /** Height at which an upright animal swims flat in the water, compared to how it stands in it. */
  afloat: number;
  rootHeight: number;
  /** Beats its tail up and down like a dolphin instead of sideways. */
  porpoise: boolean;
  /** Index of the only carrying leg, otherwise -1. */
  single: number;
  wingFrequency: number;
  /** Turn that brings the chin to the chest: long upright necks need more of it. */
  tuck: number;
}

/** Species whose hind legs leap together. */
const JUMPERS: readonly SpeciesId[] = ['frog', 'rabbit', 'kangaroo'];

export function planOf(skeleton: Skeleton): BodyPlan {
  const { selection, legSlots, stance, pitch, swims, shapes, bones } = skeleton;
  const upright = stance === 2;
  const fronts = legSlots.filter((slot) => slot.startsWith('legFront')).length;
  const hinds = legSlots.length - fronts;
  const mean = legSlots.reduce((sum, slot) => sum + catalog[selection[slot]].parts[slot].motion.amplitude, 0) / max(1, legSlots.length);
  const jumper = (['legHindLeft', 'legHindRight'] as const).every((slot) => legSlots.includes(slot) && JUMPERS.includes(selection[slot]));
  const prone = max(0, pitch - 0.14);
  const root = new Vector3(...bones[0].rest);
  const turned = new Quaternion().setFromAxisAngle(X, prone);
  let [belly, middle, count] = [0, 0, 0];
  for (const shape of shapes) {
    if (!['chest', 'belly', 'rump'].includes(shape.part)) continue;
    const thick = shape.kind === 'capsule' ? max(...shape.radii) : min(...shape.radii);
    for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
      const y = new Vector3(...p).sub(root).applyQuaternion(turned).y;
      belly = max(belly, thick - y);
      middle -= y;
      count++;
    }
  }
  middle /= max(1, count);
  const at = (name: string) => bones.find((b) => b.name === name)!.rest;
  const [neck, head] = [at('neck'), at('head')];
  const long = Math.hypot(head[1] - neck[1], head[2] - neck[2]);
  const raised = max(0, Math.atan2(head[1] - neck[1], head[2] - neck[2]) - pitch);
  return {
    style: upright ? 'upright' : jumper ? 'hops' : 'steps',
    upright, swims, prone, belly,
    winged: bones.some((b) => b.name.startsWith('wings.')),
    crawls: legSlots.length === 0 && !swims,
    drags: !upright && !swims && (fronts === 0 || hinds === 0),
    legs: min(1, ...legSlots.map((slot) => reach(skeleton, slot) / 1.45)),
    agility: legSlots.length > 0 ? clamp((mean - 8) / 32, 0.15, 1) : 0.6,
    middle,
    afloat: upright ? min(0, waterline(shapes, swims) - 0.12 - root.y + middle) : 0,
    rootHeight: root.y,
    tuck: min(2.9, 1.45 + 1.5 * raised * min(1, long / 0.8)),
    porpoise: selection.tail === 'dolphin',
    single: legSlots.length === 1 ? LEG_SLOTS.indexOf(legSlots[0]) : -1,
    wingFrequency: catalog[selection.wings].parts.wings.motion.frequency,
  };
}

/** Length of thigh and shin together; long feet of birds and horses do not help to reach out. */
function reach({ legs, bones }: Skeleton, slot: LegSlot): number {
  const { upper, lower, foot } = legs[slot];
  const [a, b, c] = [upper, lower, foot].map((bone) => bones[bone].rest);
  return Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]) + Math.hypot(b[0] - c[0], b[1] - c[1], b[2] - c[2]);
}

/** Leaves the ground at the end of `contact`, flies a parabola and gives way while it carries. Unit height. */
function hop(p: number, contact: number): number {
  if (p >= contact) {
    const u = (p - contact) / (1 - contact);
    return 4 * u * (1 - u);
  }
  const depth = 0.42;
  const s = abs((2 * p) / contact - 1);
  // The exponent makes speeds meet at take-off and landing.
  return -depth * (1 - s ** ((2 * contact) / (depth * (1 - contact))));
}

/** Everything a motion wants from the body, independent of its bones. Angles in radians, lengths in metres. */
export class Figure {
  readonly plan: BodyPlan;
  readonly gait: BlendedGait = { share: 0, cadence: 0, duty: 0, stride: 0, reach: 0, rise: 0 };
  /** Position of each leg in its step, 0 to 1. */
  readonly steps = new Float32Array(4);
  /** Sideways offset of each step. */
  readonly aside = new Float32Array(4);

  /** Height of the body above its standing position, and the small part of it that belongs to every step. */
  lift = 0;
  bounce = 0;
  shift = 0;
  /** Nose down, left side down, nose to the left. */
  pitch = 0;
  roll = 0;
  yaw = 0;
  /** Bends the back: chest and hips towards the belly. */
  curl = 0;
  /** Turns neck and head down. */
  neck = 0;
  /** Bends the body sideways like a swimming fish. */
  wriggle = 0;

  /** Share by which the legs belong to the body instead of the ground. */
  air = 0;
  /** Share by which the body rolls on the ground, whatever its lowest point is. */
  touch = 0;
  /** Share by which folded legs carry such a body. */
  footing = 0;
  /** Pose of each leg in the air: sideways, down, forwards in leg lengths, and how far the foot is folded. */
  readonly limbs = new Float32Array(16);
  /** For the left and right arm: swing backwards, spread, bent elbow and flapping. */
  readonly arms = new Float32Array(8);

  /** Factors for the natural movement of wings and fins, and wings laid back along the body. */
  wings = 0;
  fins = 0;
  wingFold = 0;
  /** Share by which wings are spread; otherwise they lie against the body. */
  spread = 0;
  /** Flapping of wide ears and laying back of all ears. */
  earFlap = 0;
  earsBack = 0;
  /** Raised tail and its sideways wave. */
  tail = 0;
  tailWave = 0;
  fluke = 0;
  trunk = 0;
  gape = 0;
  /** How hard the legs work; walking is 1. */
  effort = 0;
  /** Share by which knees give way instead of shoulders and hips. */
  crouch = 0;
  /** Share by which the animal turns over, so that the camera needs all of its length as a distance. */
  spin = 0;
  /** Distance of the camera compared to a standing animal. */
  room = 1;

  constructor(skeleton: Skeleton) {
    this.plan = planOf(skeleton);
  }

  /** Blends all motions of the state. */
  compose(state: MotionState, medium: Medium): void {
    const { plan, gait, steps } = this;
    const { mix } = state;
    this.lift = this.bounce = this.shift = this.pitch = this.roll = this.yaw = this.curl = this.neck = this.wriggle = 0;
    this.air = this.touch = this.earFlap = this.earsBack = this.tail = this.tailWave = this.fluke = this.trunk = this.gape = this.effort = this.crouch = this.wingFold = this.spread = this.spin = this.footing = 0;
    this.wings = 0.55;
    this.fins = 0.5;
    this.room = 1;
    this.limbs.fill(0);
    this.arms.fill(0);
    this.aside.fill(0);

    blendGaits(mix, gait);
    for (let leg = 0; leg < 4; leg++) {
      let lands = 0;
      for (let i = 0; i < mix.length; i++) {
        const own = GAITS[i];
        if (own && mix[i] > 0) lands += mix[i] * landing(own, plan.style, leg);
      }
      steps[leg] = cycle(state.phase - (gait.share > 0 ? lands / gait.share : 0));
    }
    if (mix[STAND] > 0) this.stand(mix[STAND], state);
    for (const slow of [SLOW, WALK]) if (mix[slow] > 0) this.walk(mix[slow], state, slow === SLOW ? 0.7 : 1);
    if (mix[TROT_] > 0) this.trot(mix[TROT_], state);
    if (mix[GALLOP_] > 0) this.gallop(mix[GALLOP_], state);
    if (mix[RACE] > 0) this.race(mix[RACE], state);
    if (mix[JUMP] > 0) this.jump(mix[JUMP], state, medium);
    if (mix[STUMBLE] > 0) this.stumble(mix[STUMBLE], state);
    if (mix[ROLL] > 0 || state.turn > 0) this.tumble(mix[ROLL], state, medium);
    if (mix[FALL] > 0) this.fall(mix[FALL], state, medium);
    if (mix[FLY] > 0) this.fly(mix[FLY], state, medium);
    if (mix[HOVER] > 0) this.hover(mix[HOVER], state, medium);
    if (mix[SWIM] > 0) this.swim(mix[SWIM], state, medium);
    if (mix[DIVE] > 0) this.dive(mix[DIVE], state, medium);
    if (this.air > 0) {
      // Averages the poses of all motions in the air.
      for (let i = 0; i < 16; i++) this.limbs[i] /= this.air;
      this.air = min(1, this.air);
    }
  }

  private limb(leg: number, w: number, side: number, down: number, fore: number, fold: number): void {
    const { limbs } = this;
    limbs[leg * 4] += w * side;
    limbs[leg * 4 + 1] += w * down;
    limbs[leg * 4 + 2] += w * fore;
    limbs[leg * 4 + 3] += w * fold;
  }

  /** The same given as length of the leg, its spread to the side and its swing to the front. */
  private limbAt(leg: number, w: number, length: number, spread: number, forward: number, fold: number): void {
    this.limb(leg, w, length * sin(spread), length * cos(spread) * cos(forward), length * cos(spread) * sin(forward), fold);
  }

  /** Length of a leg that is folded by the given share of what suits the animal. */
  private folded(share: number): number {
    return 1 - share * (0.11 + 0.14 * this.plan.agility);
  }

  private arm(side: 0 | 1, w: number, swing: number, spread: number, elbow: number, flap = 0): void {
    const { arms } = this;
    arms[side * 4] += w * swing;
    arms[side * 4 + 1] += w * spread;
    arms[side * 4 + 2] += w * elbow;
    arms[side * 4 + 3] += w * flap;
  }

  /** Arms swing against the leg on their side. */
  private swingArms(w: number, state: MotionState, swing: number, elbow: number, pump: number): void {
    for (const side of [0, 1] as const) {
      const beat = cos(TAU * (this.steps[2 + side] - this.gait.duty / 2 + 0.25));
      this.arm(side, w, swing * beat + 0.035 * sin(state.time * 1.26 + side), HANGING, elbow + pump * (1 - beat));
    }
  }

  // --- on the ground --------------------------------------------------------

  private stand(w: number, state: MotionState): void {
    for (const side of [0, 1] as const) this.arm(side, w, 0.035 * sin(state.time * 1.26 - side), HANGING, 0.28);
  }

  private walk(w: number, state: MotionState, strength: number): void {
    const { plan } = this;
    const beat = TAU * state.phase;
    this.effort += w * strength;
    this.neck += w * 0.035 * strength * sin(beat * 2);
    this.bounce -= w * (0.03 + 0.014 * cos(beat * 2)) * strength;
    // The weight moves over the carrying side.
    this.roll += w * 0.019 * strength * sin(beat);
    this.shift += w * 0.018 * strength * sin(beat - 0.6);
    this.wings += w * 0.45 * strength;
    this.fins += w * 0.5 * strength;
    this.swingArms(w, state, 0.42 * strength, 0.28, 0.21 * strength);
    if (plan.single >= 0) this.oneLeg(w, 0.13);
    if (plan.crawls) this.crawl(w * strength, state, 1);
    if (plan.swims) this.glide(w * strength, state, 1);
  }

  private trot(w: number, state: MotionState): void {
    const { plan } = this;
    const lift = this.airborne(state, 0.46);
    this.effort += w * 1.15;
    this.bounce += w * (0.05 * lift - 0.05) * this.freedom;
    this.roll += w * 0.02 * sin(TAU * state.phase);
    this.neck += w * (0.03 * lift - 0.06);
    this.tail += w * 0.18;
    this.wings += w * 0.6;
    if (plan.upright) this.pitch += w * 0.1;
    this.swingArms(w, state, 0.62, 1.1, 0.12);
    if (plan.single >= 0) this.oneLeg(w, 0.2);
    if (plan.crawls) this.crawl(w, state, 1.4);
    if (plan.swims) this.glide(w, state, 1.5);
  }

  private gallop(w: number, state: MotionState): void {
    const { plan } = this;
    const beat = TAU * state.phase;
    this.effort += w * 1.3;
    this.earsBack += w * 0.35;
    this.wings += w * 0.9;
    this.tail += w * (0.45 + 0.12 * sin(beat));
    if (plan.upright) {
      const lift = this.airborne(state, 0.4);
      this.bounce += w * (0.075 * lift - 0.03) * this.freedom;
      this.pitch += w * 0.17;
      this.neck -= w * 0.18;
      this.roll += w * 0.03 * sin(beat);
    } else {
      // Rocks from the hind legs to the front legs; the flight follows after them.
      const rock = cos(beat - TAU * 0.2);
      const gathered = cos(beat - TAU * 0.93);
      this.bounce += w * (0.08 * gathered - 0.07) * this.freedom;
      this.pitch -= w * (0.12 * rock - 0.01) * this.freedom;
      this.curl += w * (0.05 + 0.1 * plan.agility) * gathered * plan.legs;
      this.neck += w * (0.09 * rock + 0.05);
    }
    this.swingArms(w, state, 0.85, 1.45, 0.1);
    this.room += w * 0.05;
    if (plan.single >= 0) this.oneLeg(w, 0.26);
    if (plan.crawls) this.crawl(w, state, 1.8);
    if (plan.swims) this.glide(w, state, 2);
  }

  private race(w: number, state: MotionState): void {
    const { plan } = this;
    const beat = TAU * state.phase;
    this.effort += w * 1.5;
    this.earsBack += w * 0.9;
    this.gape += w * 0.1;
    this.wings += w * 0.7;
    this.spread += w * 0.3;
    this.wingFold += w * 0.35;
    this.tail += w * 0.75;
    if (plan.upright) {
      const lift = this.airborne(state, 0.35);
      this.bounce += w * (0.07 * lift - 0.05) * this.freedom;
      this.pitch += w * 0.3;
      this.neck -= w * 0.32;
      this.roll += w * 0.035 * sin(beat);
    } else {
      // Gathered after the front legs, stretched after the hind legs.
      const gathered = cos(beat - TAU * 0.9);
      this.bounce += w * (0.05 * cos(beat * 2 - TAU * 0.8) - 0.12) * this.freedom;
      this.pitch -= w * 0.075 * cos(beat - TAU * 0.2) * this.freedom;
      this.curl += w * (0.07 + 0.24 * plan.agility) * gathered * plan.legs;
      this.neck += w * (0.2 - 0.08 * gathered);
    }
    this.swingArms(w, state, 1.05, 1.6, 0.08);
    this.room += w * 0.08;
    if (plan.single >= 0) this.oneLeg(w, 0.3);
    if (plan.crawls) this.crawl(w, state, 2.2);
    if (plan.swims) this.glide(w, state, 2.6);
  }

  private jump(w: number, state: MotionState, medium: Medium): void {
    const { plan } = this;
    const p = cycle(state.phase);
    const height = (medium === 'under' ? 0.95 : 0.72) * (state.calm ? 0.45 : 1);
    const y = hop(p, 0.5);
    this.effort += w * 1.4;
    this.crouch += w * (0.35 + 0.5 * plan.agility);
    this.wings += w * 1.3;
    this.spread += w * 0.9;
    this.lift += w * height * y * (y < 0 ? this.freedom : plan.drags ? 0.6 : 1);
    // Nose up at take-off, down before landing.
    const along = p > 0.5 ? cos(TAU * (p - 0.5)) : -cos(TAU * p);
    this.pitch -= w * 0.16 * along * this.freedom * (plan.upright ? -0.4 : 1);
    this.curl += w * (0.1 + 0.12 * plan.agility) * max(0, y) * plan.legs;
    this.neck += w * 0.12 * along;
    this.tail += w * 0.5 * y;
    this.earsBack -= w * 0.5 * along;
    for (const side of [0, 1] as const) this.arm(side, w, -0.5 - 1.1 * y, 0.35 + 0.4 * max(0, y), 0.7 - 0.4 * y);
    if (plan.swims) {
      this.glide(w, state, 1.6);
      this.pitch -= w * 0.4 * along;
    }
    if (plan.crawls) this.curl += w * 0.25 * -min(0, y);
    this.room += w * 0.1;
  }

  private stumble(w: number, state: MotionState): void {
    const { plan, steps } = this;
    const beat = TAU * state.phase;
    // Every third cycle the toes get caught: a quick drop, then a long way back.
    const since = state.phase % 3 - 1.1;
    const trip = since > 0 && since < 1.2 ? smooth(min(1, since / 0.24)) * smooth(min(1, (1.2 - since) / 0.75)) : 0;
    const wobble = sin(beat * 0.5) * 0.6 + sin(beat * 1.31 + 1) * 0.4;
    const strength = state.calm ? 0.5 : 1;
    this.effort += w * (1 + 0.4 * trip);
    this.bounce -= w * (0.05 + 0.014 * cos(beat * 2));
    this.lift -= w * strength * trip * (plan.upright ? 0.14 : 0.3) * this.freedom;
    this.pitch += w * strength * trip * (plan.upright ? 0.55 : 0.31) * this.freedom;
    this.roll += w * strength * (0.055 * wobble + 0.1 * trip * sin(beat * 1.31));
    this.yaw += w * 0.05 * wobble;
    this.shift += w * strength * 0.07 * wobble;
    this.neck += w * (0.05 * sin(beat * 2) - 0.35 * trip);
    this.tail += w * trip * 0.8;
    this.earsBack -= w * trip * 0.6;
    this.gape += w * trip * 0.25;
    this.wings += w * trip * 1.6;
    this.spread += w * trip;
    // Every step lands a little beside the last one.
    for (let leg = 0; leg < 4; leg++) {
      const count = Math.floor(state.phase - steps[leg] + 0.01);
      const swing = smooth(clamp((steps[leg] - this.gait.duty) / (1 - this.gait.duty), 0, 1));
      this.aside[leg] += w * strength * 0.13 * (scatter(count + leg * 7) * (1 - swing) + scatter(count + 1 + leg * 7) * swing);
    }
    for (const side of [0, 1] as const) {
      const against = side ? -1 : 1;
      this.arm(side, w, 0.4 * sin(beat + side * Math.PI) - 1.2 * trip, 0.3 + 0.9 * trip + 0.25 * wobble * against, 0.4 + 0.3 * trip, 0.35 * trip * sin(beat * 3));
    }
    if (plan.single >= 0) this.oneLeg(w, 0.15);
    if (plan.crawls) this.crawl(w, state, 1.2);
    if (plan.swims) {
      this.glide(w, state, 1);
      this.pitch += w * 0.4 * trip;
    }
  }

  // --- on and above the ground ------------------------------------------------

  /** Somersault as a ball; whoever avoids motion rocks on the spot. */
  private tumble(w: number, state: MotionState, medium: Medium): void {
    const { plan } = this;
    const angle = state.calm ? 0.3 * sin(state.time * 1.4) * w : state.turn;
    // While the last bit of the turn overlaps with the next motion, only the turn itself remains.
    this.pitch += angle;
    this.spin += w;
    this.air += w;
    this.touch += medium === 'surface' ? 0 : w;
    this.footing += w;
    this.curl += w * (0.35 + 0.25 * plan.agility);
    this.neck += w * plan.tuck;
    this.tail -= w * 2.1;
    this.trunk += w * 0.8;
    this.earsBack += w * 0.3;
    this.effort += w * 0.7;
    const kick = sin(angle);
    for (let leg = 0; leg < 4; leg++) {
      const hind = leg >= 2;
      this.limbAt(leg, w, this.folded(0.95 - 0.1 * kick), hind ? 0.06 : 0.16, hind ? 0.12 : 0.2, 0.45);
    }
    for (const side of [0, 1] as const) this.arm(side, w, -0.9, 0.12, 1.7);
    this.wings -= w * 0.45;
    this.wingFold += w * 1.1;
    this.room += w * 0.12;
  }

  /** Falls on its belly, bounces up high and falls again. */
  private fall(w: number, state: MotionState, medium: Medium): void {
    const { plan } = this;
    const p = cycle(state.phase);
    const contact = 0.16;
    const height = (medium === 'under' ? 1.4 : 2.5) * (state.calm ? 0.35 : 1);
    const y = hop(p, contact);
    const ground = medium === 'surface' ? plan.afloat - 0.1 : plan.belly - plan.rootHeight + 0.02;
    const flight = p > contact ? (p - contact) / (1 - contact) : 0;
    const high = max(0, y);
    const flat = p < contact ? sin((Math.PI * p) / contact) : 0;
    this.touch += medium === 'surface' ? 0 : w * flat;
    // Turns a little to another side each time.
    const round = Math.floor(state.phase);
    const swing = sin(Math.PI * flight) ** 2 * (state.calm ? 0.35 : 1);
    this.spin += w * 0.7;
    this.air += w;
    this.lift += w * (ground + height * max(y, medium === 'surface' ? -1 : -0.02));
    this.pitch += w * (plan.prone + 0.4 * swing * scatter(round) + 0.1 * high);
    this.roll += w * 0.55 * swing * scatter(round + 11);
    this.yaw += w * 0.4 * swing * scatter(round + 23);
    this.neck -= w * (0.35 * plan.prone + 0.3 * high);
    this.curl -= w * 0.12 * high;
    this.tail += w * (0.9 * high + 0.1);
    this.trunk -= w * 1.35;
    this.earFlap += w * 0.5 * high;
    this.gape += w * 0.35 * high;
    this.wings += w * 1.2 * high;
    this.spread += w * high;
    this.fins += w * 1.5;
    this.wriggle += w * 0.5 * high * sin(state.beat * 7);
    this.effort += w * 0.5;
    for (let leg = 0; leg < 4; leg++) {
      const paddle = sin(state.time * 8.5 + leg * 2.1);
      if (plan.upright) {
        this.limbAt(leg, w, 0.95 - 0.06 * high, 0.3 + 0.12 * paddle * high, 0.02 + 0.4 * paddle * high - 0.3 * high, 0.9);
        continue;
      }
      // On impact all legs slip away to the sides.
      this.limbAt(leg, w, 0.86 - 0.12 * paddle * high, 1.0 + 0.35 * flat + 0.16 * paddle * high, (leg < 2 ? 0.35 : -0.35) + 0.4 * high * cos(state.time * 8.5 + leg * 2.1), 0.3);
    }
    for (const side of [0, 1] as const) this.arm(side, w, -1.2 * high, 1.35, 0.35 + 0.3 * high, 0.55 * high * sin(state.time * 9 + side * 2));
    this.room += w * 0.22;
  }

  /** With wings like a bird, otherwise rowing with legs, arms, fins and ears. */
  private fly(w: number, state: MotionState, medium: Medium): void {
    const { plan } = this;
    const beat = TAU * state.phase;
    this.air += w;
    // The body rises while wings or legs go down.
    const stroke = plan.winged ? TAU * plan.wingFrequency * state.beat : beat;
    this.lift += w * (this.dry(medium) + 1.15 - 0.13 * sin(stroke - 0.4) - (plan.upright ? 0.25 : 0));
    this.pitch += w * (plan.prone - 0.05 + 0.04 * cos(beat));
    const bank = sin(state.time * 0.6);
    this.roll += w * 0.1 * bank * (state.calm ? 0.4 : 1);
    this.yaw += w * 0.07 * sin(state.time * 0.6 + 0.7);
    this.neck -= w * 0.72 * plan.prone;
    this.tail += w * 0.35;
    this.earsBack += w * 0.2;
    this.fins += w * 2;
    this.wriggle += w * 0.5 * sin(beat);
    this.effort += w * 0.6;
    this.wings += w * 2;
    this.spread += w;
    if (!plan.winged) this.earFlap += w * sin(beat);
    for (let leg = 0; leg < 4; leg++) {
      const hind = leg >= 2;
      if (plan.upright) {
        this.limbAt(leg, w, 0.93 - 0.05 * sin(beat + leg * Math.PI), 0.06, -0.12 + 0.16 * sin(beat * 2 + leg * Math.PI), 0.9);
      } else if (plan.winged) {
        this.limbAt(leg, w, this.folded(hind ? 0.55 : 1), 0.08, (hind ? -0.85 : 0.35) + 0.1 * sin(beat + leg), hind ? 0.7 : 0.9);
      } else {
        // Wide strokes: down and back with a stretched leg, up again with a bent one.
        const at = beat - (hind ? 0.9 : 0);
        this.limbAt(leg, w, 0.9 + 0.08 * cos(at), 0.95 + 0.42 * sin(at), (hind ? -0.2 : 0.2) + 0.35 * cos(at), 0.5 - 0.25 * cos(at));
      }
    }
    for (const side of [0, 1] as const) {
      if (plan.winged) this.arm(side, w, 0.5, 0.2, 0.9);
      else this.arm(side, w, -0.1, 1.45, 0.25 + 0.2 * cos(beat), 0.55 * sin(beat));
    }
    this.room += w * 0.16;
  }

  /** Weightless: everything hangs loosely and drifts. */
  private hover(w: number, state: MotionState, medium: Medium): void {
    const { plan } = this;
    const { time } = state;
    this.air += w;
    this.lift += w * (this.dry(medium) + 0.75 + 0.13 * sin(time * 0.95));
    this.pitch += w * (0.25 * plan.prone + 0.08 * sin(time * 0.53 + 0.5));
    this.roll += w * 0.09 * sin(time * 0.41);
    this.yaw += w * 0.14 * sin(time * 0.29);
    this.shift += w * 0.1 * sin(time * 0.37);
    this.neck -= w * (0.1 + 0.06 * sin(time * 0.7));
    this.tail += w * (0.35 + 0.15 * sin(time * 0.8));
    this.trunk -= w * 0.3;
    this.wings += w * 0.5;
    this.spread += w;
    this.fins += w * 0.6;
    for (let leg = 0; leg < 4; leg++) {
      const drift = time * 0.8 + leg * 1.9;
      this.limbAt(leg, w, this.folded(0.35 + 0.2 * sin(drift)), 0.2 + 0.08 * sin(drift * 0.8), (leg < 2 ? 0.28 : -0.24) + 0.16 * cos(drift), 0.55);
    }
    for (const side of [0, 1] as const) this.arm(side, w, -0.75 + 0.2 * sin(time * 0.8 + side * 2), 0.65 + 0.12 * sin(time * 0.6 + side), 0.55);
    this.room += w * 0.1;
  }

  // --- in the water -------------------------------------------------------------

  private swim(w: number, state: MotionState, medium: Medium): void {
    const { plan } = this;
    const beat = TAU * state.phase;
    this.air += w;
    // On dry land it swims through the air, just above the ground.
    this.lift += w * (medium === 'surface' ? plan.afloat - 0.04 : medium === 'under' ? 0.55 : 0.42);
    this.lift += w * 0.05 * sin(beat * 2);
    if (medium !== 'surface') this.lift += w * 0.1 * sin(state.time * 0.8);
    this.pitch += w * (plan.prone * 0.92 - (plan.swims ? 0 : 0.07) + 0.035 * sin(beat * 2 + 1));
    this.roll += w * 0.05 * sin(beat);
    this.neck -= w * (0.7 * plan.prone + (plan.swims ? 0 : 0.12));
    this.tail += w * 0.25;
    this.effort += w * 0.8;
    this.wingFold += w * 0.5;
    this.spread += w * 0.85;
    this.trunk -= w * 0.75;
    this.glide(w, state, plan.swims ? 1.9 : 0.5);
    for (let leg = 0; leg < 4; leg++) {
      if (plan.upright) {
        // Crawl: legs beat quickly up and down.
        this.limbAt(leg, w, 0.95, 0.05, -0.05 + 0.24 * sin(beat * 2 + leg * Math.PI), 0.95);
      } else {
        // Paddling in diagonal pairs: stretched to the back, folded to the front.
        const at = beat - TAU * TROTTING[leg];
        this.limbAt(leg, w, this.folded(0.5 - 0.5 * sin(at)), 0.1, 0.05 + 0.6 * cos(at), 0.35 - 0.35 * sin(at));
      }
    }
    for (const side of [0, 1] as const) {
      // Reaches forwards, pulls down to the hips and comes back beside the body.
      const at = beat + side * Math.PI;
      this.arm(side, w, -1.55 + 1.25 * cos(at), 0.25 + 0.55 * max(0, sin(at)), 0.2 + 0.5 * max(0, sin(at)));
    }
    this.room += w * 0.05;
  }

  private dive(w: number, state: MotionState, medium: Medium): void {
    const { plan } = this;
    const beat = TAU * state.phase;
    const strength = state.calm ? 0.5 : 1;
    const [middle, height] = medium === 'surface' ? [plan.afloat - 0.62, 0.85] : medium === 'under' ? [1.05, 0.7] : [1.15, 0.65];
    this.air += w;
    this.lift += w * (middle + strength * height * cos(beat));
    // The nose always points to where it is going.
    this.pitch += w * (plan.prone + strength * 0.62 * sin(beat));
    this.curl += w * 0.14 * cos(beat) * strength;
    this.neck -= w * (0.42 * plan.prone - 0.12 - 0.18 * sin(beat + 0.7));
    this.roll += w * 0.07 * sin(beat * 0.5);
    this.tail += w * 0.12;
    this.earsBack += w * 0.9;
    this.effort += w * 0.6;
    this.wings -= w * 0.3;
    this.wingFold += w * 1;
    this.spread += w * 0.6;
    this.trunk -= w * 1.7;
    this.glide(w, state, plan.swims ? 1.9 : 1);
    for (let leg = 0; leg < 4; leg++) {
      const kick = sin(beat * 4 + (leg < 2 ? 0 : 1));
      if (plan.upright) this.limbAt(leg, w, 0.97, 0.04, -0.1 + 0.16 * sin(beat * 4 + leg * 0.4), 1);
      // Legs trail behind along the body.
      else this.limbAt(leg, w, 0.9 - 0.06 * kick, 0.14, -1.0 + 0.16 * kick, 0.8);
    }
    for (const side of [0, 1] as const) this.arm(side, w, -2.75 + 0.1 * sin(beat), 0.1, 0.05);
    this.room += w * 0.1;
  }

  /** Swimming animals start lower, half in the water; flying ones shall leave it. */
  private dry(medium: Medium): number {
    return medium === 'surface' ? 0.65 + (this.plan.upright ? this.plan.afloat * 0.5 : 0) : 0;
  }

  // --- helpers --------------------------------------------------------------------

  /** Whatever drags on the ground cannot rock, and short legs only a little. */
  private get freedom(): number {
    return this.plan.drags || this.plan.crawls ? 0.2 : this.plan.legs;
  }

  /** 1 in the middle of a flight between two landings, -1 in the middle of the ground contact. */
  private airborne(state: MotionState, middle: number): number {
    return cos(2 * TAU * (state.phase - middle));
  }

  /** A single leg can only hop. */
  private oneLeg(w: number, height: number): void {
    this.lift += w * height * hop(this.steps[this.plan.single], min(0.6, this.gait.duty));
  }

  private crawl(w: number, state: MotionState, pace: number): void {
    const beat = TAU * state.phase;
    this.air += w;
    this.touch += w;
    this.curl += w * 0.16 * sin(beat);
    this.neck -= w * 0.22 * (0.5 + 0.5 * sin(beat - 0.8));
    this.wriggle += w * 0.18 * pace * sin(beat);
    this.tailWave += w * 0.3;
  }

  /** Wave that runs through the body from head to tail. */
  private glide(w: number, state: MotionState, strength: number): void {
    const beat = TAU * state.phase;
    const wide = w * strength ** 0.5;
    if (this.plan.porpoise) {
      this.curl += 0.16 * wide * sin(beat);
      this.fluke += 0.42 * wide;
    } else {
      this.wriggle += 0.3 * wide * sin(beat);
      this.tailWave += 0.42 * wide;
    }
    this.fins += w * 0.5 * strength;
  }
}

/** Repeatable random number between -1 and 1. */
function scatter(i: number): number {
  return cycle(sin(i * 12.9898 + 4.1) * 43758.5453) * 2 - 1;
}
