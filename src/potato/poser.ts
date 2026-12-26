import { Matrix4, Quaternion, Vector3 } from 'three';
import { LEAP, cycle, stepAt, type BlendedGait, type FootStep } from '../animation/gait';
import { GAITS, blendGaits, motionIndex, smooth, type MotionState } from '../animation/motion';
import { blinkAt, mouthOpening } from '../animation/poser';
import { catalog, type MotionDef } from '../catalog';
import { LEG_LENGTH } from '../skeleton/body';
import type { Piece, PotatoSkeleton } from './skeleton';
import { toWorld } from './skeleton';

const X = new Vector3(1, 0, 0);
const Y = new Vector3(0, 1, 0);
const Z = new Vector3(0, 0, 1);
const DOWN = new Vector3(0, -1, 0);
const RAD = Math.PI / 180;
const LID_OPEN = 122 * RAD;
/** A leg that points further up than this cannot carry. */
const CARRYING_CONE = 112 * RAD;
/** Legs that stand out to the side come down to this angle from the vertical. */
const SPLAY = 52 * RAD;
/** A leg folds down to this share of its length and stretches up to that one. */
const SHORTEST = 0.34;
const LONGEST = 0.985;
/** Largest lean with which a body lies on legs of different lengths, and with which it tips over. */
const MAX_LEAN = 0.6;
const MAX_TIP = 1.25;
/** How far the weight may lie beside the feet, in radii of the belly. */
const STEADY = 1.2;
/** Parts that give way on the ground instead of holding a body up. */
const SOFT_PARTS: readonly string[] = ['tail', 'nose', 'earLeft', 'earRight', 'tongue', 'horns'];
/** Height of a flight above the standing height, in metres for a creature as large as an elephant. */
const FLIGHT = 1.5;
const AIRBORNE = (['fly', 'hover', 'swim', 'dive', 'fall'] as const).map(motionIndex);
const FLY = motionIndex('fly');
const HOVER = motionIndex('hover');
const STAND = motionIndex('stand');
const GALLOP = motionIndex('gallop');

type Driver = (state: MotionState, move: Move, q: Quaternion) => void;

/** What the whole creature does at the moment; every part takes from it what it needs. */
interface Move {
  /** Share of the cycle of steps. */
  phase: number;
  /** 0 standing, about 1 walking, more when running. */
  effort: number;
  /** Share of the movements without ground: flying, floating, falling. */
  air: number;
  /** Share by which wings are open. */
  spread: number;
  /** Strength of the wing beat. */
  flap: number;
  /** Share of the idle movement. */
  ease: number;
  /** Crawling of a body without legs: its back arches by this angle. */
  arch: number;
}

interface LegRig {
  piece: Piece;
  upper: number;
  lower: number;
  foot: number;
  /** Lengths of thigh and shin. */
  l1: number;
  l2: number;
  /** Rest directions of both and of the line from hip to ankle, the axis of the knee and the side to which it points. */
  restU: Vector3;
  restV: Vector3;
  restLine: Vector3;
  restAxis: Vector3;
  restKnee: Vector3;
  /** Turn that lays the sole flat on the ground, and the ankle above the point of contact then. */
  level: Quaternion;
  ankle: Vector3;
  /** Distance from hip to ankle at rest. */
  natural: number;
  /** Hip relative to the root of the creature at rest. */
  hip: Vector3;
  carries: boolean;
  /** Where the foot stands, relative to the root at rest and on the ground. */
  home: Vector3;
  /** Moments of the cycle at which the foot lands, per gait in the order of GAITS. */
  lands: Float32Array;
  /** Another leg stands on this one: it keeps its form and lets that one do the steps. */
  holds: boolean;
  /** Own rhythm of a leg that only kicks. */
  seed: number;
  /** Angle by which a leg that hangs is lifted to the side, so that it stays above the ground. */
  tuck: number;
  step: FootStep;
  lift: number;
}

const basis = new Matrix4();
const basisRest = new Matrix4();
const side = new Vector3();

/** Turn that takes the pair of directions (a, n) to (b, m); both pairs are at right angles. */
function align(a: Vector3, n: Vector3, b: Vector3, m: Vector3, out: Quaternion): Quaternion {
  basisRest.makeBasis(a, n, side.crossVectors(a, n)).transpose();
  basis.makeBasis(b, m, side.crossVectors(b, m)).multiply(basisRest);
  return out.setFromRotationMatrix(basis);
}

const smoothstep = (a: number, b: number, value: number) => smooth(Math.min(1, Math.max(0, (value - a) / (b - a))));

/**
 * Moves a creature of any build: all legs that reach the ground walk in a common rhythm, the body lies on
 * them, everything else moves as its species does. Offers the same fields as the poser of an animal.
 */
export class PotatoPoser {
  readonly local: Quaternion[];
  readonly worldRotation: Quaternion[];
  readonly worldPosition: Vector3[];
  /** Always zero; animals stretch their legs with them. */
  readonly slide: Float32Array;
  readonly push: Float32Array;
  /** How far the body is from where it stands, for a camera that follows. */
  readonly carry = new Vector3();
  /** Length of the steps compared to an elephant; `advanceMotion` needs it, or feet slide. */
  readonly stride: number;
  readonly heft = { tempo: 1 };
  /** Share of the idle movement. */
  ease = 1;
  /** Shows the creature exactly as it was put together, for building. */
  frozen = false;
  /** From the pose in which the creature was put together (0) to the one in which it moves (1): a creature that gets up. */
  rising = 1;
  readonly legs: LegRig[];
  /** Height and lean with which the creature stands, and whether it lies on its belly. */
  readonly stand: { lift: number; turn: Quaternion; lying: boolean; tipped: number };
  /** Middle of the weight at rest. */
  readonly heart = new Vector3();
  /** Farthest point from the root, for the camera. */
  readonly reach: number;

  private readonly rest: Vector3[];
  private readonly offsets: Vector3[];
  private readonly drivers: (Driver | undefined)[];
  private readonly legOf = new Map<number, LegRig>();
  private readonly gait: BlendedGait = { share: 0, cadence: 0, duty: 0, stride: 0, reach: 0, rise: 0 };
  private readonly move: Move = { phase: 0, effort: 0, air: 0, spread: 0, flap: 0, ease: 1, arch: 0 };
  private readonly rootAt = new Vector3();
  private readonly rootTurn = new Quaternion();
  private readonly a = new Vector3();
  private readonly b = new Vector3();
  private readonly c = new Vector3();
  private readonly e = new Vector3();
  private readonly knee = new Vector3();
  private readonly target = new Vector3();
  private readonly q = new Quaternion();
  private readonly ikUpper = new Quaternion();
  private readonly ikLower = new Quaternion();
  private readonly ikFoot = new Quaternion();
  private readonly inverse = new Quaternion();

  constructor(readonly skeleton: PotatoSkeleton) {
    const { bones, pieces } = skeleton;
    const count = bones.length;
    this.local = Array.from({ length: count }, () => new Quaternion());
    this.worldRotation = Array.from({ length: count }, () => new Quaternion());
    this.worldPosition = Array.from({ length: count }, () => new Vector3());
    this.slide = new Float32Array(count);
    this.push = new Float32Array(count);
    this.rest = bones.map(({ rest }) => new Vector3(...rest));
    this.offsets = bones.map(({ parent }, i) => (parent < 0 ? this.rest[i].clone() : this.rest[i].clone().sub(this.rest[parent])));

    // Middle of the weight and farthest point.
    let mass = 0;
    let reach = 0;
    const root = this.rest[0] ?? new Vector3();
    for (const piece of pieces) {
      const weight = piece.def.mass * piece.scale ** 3;
      const centre = new Vector3(...toWorld(piece, piece.def.center));
      this.heart.addScaledVector(centre, weight);
      mass += weight;
      reach = Math.max(reach, centre.distanceTo(root) + piece.def.reach * piece.scale);
    }
    if (mass > 0) this.heart.divideScalar(mass);
    this.reach = reach;

    this.legs = this.findLegs();
    this.stand = this.settle();
    this.sequence();
    const carrying = this.legs.filter((leg) => leg.carries);
    this.stride = carrying.length > 0 ? Math.min(1.35, Math.max(0.2, Math.min(...carrying.map((leg) => (leg.natural + leg.ankle.y) / LEG_LENGTH)))) : 0.3;
    this.winged = pieces.some((piece) => piece.def.wing && !piece.rigid);
    this.drivers = bones.map((_, i) => this.driverFor(i));
    // Short legs step faster, as those of small animals do.
    this.heft.tempo = Math.min(1.7, Math.max(0.85, this.stride ** -0.4));
    this.update({ time: 0, phase: 0, beat: 0, ground: 0, turn: 0, mix: STANDING, from: STANDING, target: STAND, progress: 1, calm: false });
  }

  private findLegs(): LegRig[] {
    const { pieces } = this.skeleton;
    const hasLegBelow = pieces.map(() => false);
    for (let i = pieces.length - 1; i > 0; i--) {
      const { parent } = pieces[i];
      if (hasLegBelow[i] || (pieces[i].def.leg && !pieces[i].rigid)) hasLegBelow[parent] = true;
    }
    const legs: LegRig[] = [];
    for (const piece of pieces) {
      const { leg } = piece.def;
      if (!leg || piece.rigid) continue;
      const [upper, lower, foot] = [piece.bones[leg.upper], piece.bones[leg.lower], piece.bones[leg.foot]];
      const [hip, knee, ankle] = [this.rest[upper], this.rest[lower], this.rest[foot]];
      const contact = new Vector3(...toWorld(piece, leg.contact));
      const turn = new Quaternion(...piece.turn);
      const restU = knee.clone().sub(hip).normalize();
      const restV = ankle.clone().sub(knee).normalize();
      const restLine = ankle.clone().sub(hip).normalize();
      // Knees of all species fold around the X axis of their donor.
      const hinge = X.clone().applyQuaternion(turn);
      let restAxis = restU.clone().cross(restV);
      if (restAxis.length() < 0.05) restAxis = hinge.clone().sub(restLine.clone().multiplyScalar(hinge.dot(restLine)));
      restAxis.normalize();
      const restKnee = restLine.clone().cross(restAxis).normalize();
      const up = Y.clone().applyQuaternion(turn);
      const level = new Quaternion().setFromUnitVectors(up, Y);
      const line = contact.clone().sub(hip);
      const angle = line.angleTo(DOWN);
      const rig: LegRig = {
        piece, upper, lower, foot, l1: knee.distanceTo(hip), l2: ankle.distanceTo(knee), restU, restV, restLine, restAxis, restKnee, level,
        ankle: ankle.clone().sub(contact).applyQuaternion(level), natural: ankle.distanceTo(hip), hip: hip.clone().sub(this.rest[0]),
        carries: !hasLegBelow[piece.index] && angle < CARRYING_CONE && knee.distanceTo(hip) > 1e-3 && ankle.distanceTo(knee) > 1e-3,
        holds: hasLegBelow[piece.index], home: new Vector3(), lands: new Float32Array(GAITS.length), seed: piece.index * 2.399, tuck: 0, step: { z: 0, lift: 0 }, lift: 0,
      };
      legs.push(rig);
      for (const bone of [upper, lower, foot]) this.legOf.set(bone, rig);
    }
    return legs;
  }

  /** Finds height and lean at which most legs stand comfortably, and lets a body tip over that they cannot balance. */
  private settle(): PotatoPoser['stand'] {
    const turn = new Quaternion();
    const { legs } = this;
    const candidates = legs.filter((leg) => leg.carries);
    const spread = (leg: LegRig) => Math.min(SPLAY, leg.restLine.angleTo(DOWN));
    /** Length that a leg likes to have: as built, a bit shorter when it stands out. */
    const comfort = (leg: LegRig) => leg.natural * (1 - 0.14 * smoothstep(SPLAY, SPLAY + 0.3, leg.restLine.angleTo(DOWN)));
    const hipOf = (leg: LegRig, out: Vector3) => out.copy(leg.hip).applyQuaternion(turn);
    const at = new Vector3();
    const balls = this.balls();
    const lowestOf = (q: Quaternion, root: Vector3, except: readonly LegRig[]) => {
      let low = Infinity;
      for (const { centre, radius, piece } of balls) {
        if (except.some((leg) => leg.piece === piece)) continue;
        low = Math.min(low, at.copy(centre).sub(this.rest[0]).applyQuaternion(q).add(root).y - radius);
      }
      return Number.isFinite(low) ? low : 0;
    };
    /** Height of the root above the ground. */
    let height = this.rest[0].y;
    const base = this.rest[0].y;
    let standing = candidates;
    for (let round = 0; round < 3 && standing.length > 0; round++) {
      // Lean: heights that hips want, fitted by a plane; little evidence gives little lean.
      let [sz, sx, szz, sxx, szx, sh, szh, sxh] = [0, 0, 0, 0, 0, 0, 0, 0];
      let n = 0;
      for (const leg of standing) {
        // Long legs decide: a body does not bow down to stand on its tiny arms as well.
        const w = (leg.l1 + leg.l2) ** 2;
        const wanted = leg.ankle.y + comfort(leg) * Math.cos(spread(leg)) - leg.hip.y;
        n += w; sz += w * leg.hip.z; sx += w * leg.hip.x; szz += w * leg.hip.z ** 2; sxx += w * leg.hip.x ** 2; szx += w * leg.hip.z * leg.hip.x; sh += w * wanted; szh += w * leg.hip.z * wanted; sxh += w * leg.hip.x * wanted;
      }
      const [vzz, vxx, vzx] = [szz - (sz * sz) / n + 0.15 * n, sxx - (sx * sx) / n + 0.15 * n, szx - (sz * sx) / n];
      const [czh, cxh] = [szh - (sz * sh) / n, sxh - (sx * sh) / n];
      const det = vzz * vxx - vzx * vzx;
      const slopeZ = Math.min(MAX_LEAN, Math.max(-MAX_LEAN, (czh * vxx - cxh * vzx) / det));
      const slopeX = Math.min(MAX_LEAN * 0.7, Math.max(-MAX_LEAN * 0.7, (cxh * vzz - czh * vzx) / det));
      // A point further ahead lies higher by `slopeZ`: the nose goes up.
      turn.setFromAxisAngle(X, -Math.atan(slopeZ)).multiply(this.q.setFromAxisAngle(Z, Math.atan(slopeX)));
      // Height: as many legs as possible within their reach, and nothing but feet below the ground:
      // a head that hangs lower than the legs are long carries the creature instead of them.
      const floor = -lowestOf(turn, this.a.set(0, 0, 0), candidates);
      const ranges = candidates.flatMap((leg) => {
        const y = hipOf(leg, at).y;
        const longest = (leg.l1 + leg.l2) * LONGEST;
        const low = Math.max(floor, leg.ankle.y + Math.min(longest * SHORTEST * 1.3, leg.natural * 0.85) - y);
        const high = leg.ankle.y + longest - y;
        return high >= low ? [{ leg, low, high, wish: leg.ankle.y + comfort(leg) * Math.cos(spread(leg)) - y }] : [];
      });
      if (ranges.length === 0) {
        standing = [];
        break;
      }
      // Among equally good heights the lowest, which is the steadiest.
      let [best, most] = [0, -1];
      for (const { low, high } of ranges) {
        for (const tried of [low, high]) {
          let fitting = 0;
          for (const range of ranges) if (tried >= range.low - 1e-6 && tried <= range.high + 1e-6) fitting += range.leg.l1 + range.leg.l2;
          if (fitting > most + 1e-6 || (fitting > most - 1e-6 && tried < best)) [best, most] = [tried, fitting];
        }
      }
      const fitting = ranges.filter((range) => best >= range.low - 1e-6 && best <= range.high + 1e-6);
      const wishes = fitting.map((range) => range.wish).sort((p, q) => p - q);
      const wish = wishes[Math.floor((wishes.length - 1) / 2)];
      height = Math.min(Math.min(...fitting.map((range) => range.high)), Math.max(Math.max(...fitting.map((range) => range.low)), wish));
      const next = fitting.map((range) => range.leg);
      const same = next.length === standing.length && next.every((leg, i) => leg === standing[i]);
      standing = next;
      if (same) break;
    }
    for (const leg of legs) leg.carries = standing.includes(leg);

    if (standing.length === 0) {
      // Without legs it lies as it was built; whatever hangs down is lifted to the side.
      turn.identity();
      this.tuckHanging(turn, base);
      return { lift: 0, turn, lying: true, tipped: 0 };
    }

    // Feet stand below their hips, or as far out as a leg points that was plugged in sideways.
    for (const leg of legs) {
      const hip = hipOf(leg, at);
      const out = this.a.copy(leg.restLine).applyQuaternion(turn).setY(0);
      const drop = Math.max(0, Math.min(comfort(leg), hip.y + height - leg.ankle.y));
      const wide = Math.min(Math.sqrt(comfort(leg) ** 2 - drop ** 2), comfort(leg) * Math.sin(spread(leg)));
      if (out.length() > 0.05) out.setLength(wide);
      else out.set(0, 0, 0);
      leg.home.set(hip.x + out.x, 0, hip.z + out.z);
    }

    // Balance: the weight has to lie above the feet, or the body tips until something else touches the ground.
    const heart = this.heart.clone().sub(this.rest[0]).applyQuaternion(turn);
    let nearest = nearestInHull(standing.map((leg) => leg.home), heart.x, heart.z);
    const off = new Vector3(heart.x - nearest.x, 0, heart.z - nearest.z);
    const shortest = Math.min(...standing.map((leg) => leg.l1 + leg.l2));
    // Many animals carry their weight far ahead of their feet, a duck for one; only what lies beyond the belly makes a creature fall.
    const first = this.skeleton.pieces[0];
    // Every further pair of legs is something to lean on.
    const stable = first.def.reach * first.scale * STEADY * (1 + 0.12 * Math.max(0, standing.length - 2));
    if (off.length() > stable) {
      // Like every animal it first puts its feet below its weight, as far as its legs allow, and crouches for that.
      const step = off.clone().setLength(Math.min(off.length(), shortest * 0.55));
      let drop = 0;
      for (const leg of standing) {
        leg.home.add(step);
        const hip = hipOf(leg, at);
        const longest = (leg.l1 + leg.l2) * LONGEST;
        const flat = Math.min(longest * 0.92, Math.hypot(hip.x - leg.home.x, hip.z - leg.home.z));
        drop = Math.max(drop, hip.y + height - leg.ankle.y - Math.sqrt(longest * longest - flat * flat));
      }
      const room = Math.max(0, lowestOf(turn, this.a.set(0, height, 0), standing));
      height -= Math.min(drop, room, shortest * 0.4);
      nearest = nearestInHull(standing.map((leg) => leg.home), heart.x, heart.z);
      off.set(heart.x - nearest.x, 0, heart.z - nearest.z);
    }
    let tipped = 0;
    if (off.length() > stable) {
      const axis = new Vector3(off.z, 0, -off.x).normalize();
      const pivot = new Vector3(nearest.x, 0, nearest.z);
      const upright = turn.clone();
      const root0 = new Vector3(0, height, 0);
      const moved = new Vector3();
      const tilted = new Quaternion();
      const lowestAt = (angle: number) => {
        tilted.setFromAxisAngle(axis, angle);
        moved.copy(root0).sub(pivot).applyQuaternion(tilted).add(pivot);
        return lowestOf(tilted.multiply(upright), moved, standing);
      };
      let [from, to] = [0, MAX_TIP];
      if (lowestAt(to) < 0) {
        for (let i = 0; i < 18; i++) {
          const middle = (from + to) / 2;
          if (lowestAt(middle) < 0) to = middle;
          else from = middle;
        }
      } else from = to * 0.35;
      tipped = from;
      lowestAt(tipped);
      turn.copy(tilted);
      height = moved.y;
      this.tipShift.set(moved.x, 0, moved.z);
      // Legs that no longer reach hang.
      for (const leg of standing) {
        const hip = hipOf(leg, at).add(moved);
        if (hip.distanceTo(this.c.copy(leg.home).add(leg.ankle)) > (leg.l1 + leg.l2) * 1.25) leg.carries = false;
      }
    }
    this.tuckHanging(turn, height);
    return { lift: height - base, turn, lying: false, tipped };
  }

  /** Feet keep their places relative to the root, which a body that tips over leaves. */
  private readonly tipShift = new Vector3();

  /** Balls that roughly fill every piece, for the ground below a body that tips over. */
  private balls(): { centre: Vector3; radius: number; piece: Piece }[] {
    return this.skeleton.pieces.flatMap((piece) => {
      const { shapes } = piece.def.view;
      // Wings and feathers give way; they do not hold a body up.
      const hard = piece.def.wing || piece.def.kind === 'tail' ? [] : piece.def.outline;
      const firm = shapes.filter((shape) => !SOFT_PARTS.includes(shape.part));
      return [
        ...firm.flatMap((shape) => (shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]).map((p) => ({ piece, centre: new Vector3(...toWorld(piece, p)), radius: Math.min(...shape.radii) * piece.scale }))),
        ...hard.map((p) => ({ piece, centre: new Vector3(...toWorld(piece, p)), radius: 0.02 * piece.scale })),
      ];
    });
  }

  /** Legs that only hang are lifted until their feet are above the ground. */
  private tuckHanging(turn: Quaternion, height: number): void {
    for (const leg of this.legs) {
      leg.tuck = 0;
      if (leg.carries || leg.holds) continue;
      const hip = this.a.copy(leg.hip).applyQuaternion(turn).y + height;
      const long = leg.natural + leg.ankle.length();
      const down = Math.max(0, -this.b.copy(leg.restLine).applyQuaternion(turn).y);
      const room = Math.max(0.05, hip - 0.12);
      leg.tuck = down * long > room ? Math.acos(Math.min(1, room / long)) - Math.acos(Math.min(1, down)) : 0;
    }
  }

  /** Gives every carrying leg its moment in each gait: rows from back to front, left before right. */
  private sequence(): void {
    const legs = this.legs.filter((leg) => leg.carries).sort((p, q) => p.home.z - q.home.z);
    if (legs.length === 0) return;
    const reach = Math.max(0.3, ...legs.map((leg) => leg.natural)) * 0.45;
    const rows: number[] = [];
    let row = 0;
    legs.forEach((leg, i) => {
      if (i > 0 && leg.home.z - legs[i - 1].home.z > reach) row++;
      rows.push(row);
    });
    const middle = legs.reduce((sum, leg) => sum + leg.home.x, 0) / legs.length;
    const seen = new Map<string, number>();
    legs.forEach((leg, i) => {
      const off = leg.home.x - middle;
      // Legs in the middle take turns.
      const right = Math.abs(off) < 0.08 ? (rows[i] + (seen.get(`${rows[i]}m`) ?? 0)) % 2 : off < 0 ? 1 : 0;
      const key = `${rows[i]}${Math.abs(off) < 0.08 ? 'm' : right}`;
      const same = seen.get(key) ?? 0;
      seen.set(key, same + 1);
      GAITS.forEach((gait, g) => {
        if (!gait) return;
        const [front, , hind, hindRight] = gait.lands;
        const along = row === 0 ? 0 : front - hind;
        const across = row === 0 ? (gait === LEAP ? 0.03 : 0.5) : hindRight - hind;
        // Several legs in one place follow each other closely, like the fingers of a drumming hand.
        leg.lands[g] = along * rows[i] + across * right + same * 0.19;
      });
    });
  }

  /** Movement of one bone, in the axes of its donor. */
  private driverFor(index: number): Driver | undefined {
    const { pieces, bones } = this.skeleton;
    const [id, name] = bones[index].name.split(':');
    const piece = pieces.find((other) => other.id === id);
    if (!piece) return undefined;
    const turn = new Quaternion(...piece.turn);
    const back = turn.clone().invert();
    const seed = piece.index * 1.618 + 0.4;
    const more = new Quaternion();
    const also = (q: Quaternion, axis: Vector3, angle: number) => (angle === 0 ? q : q.multiply(more.setFromAxisAngle(axis, angle)));
    /** Turns given in the axes of the donor become turns of the piece as it sits in the creature. */
    const placed = (driver: Driver): Driver => (state, move, q) => {
      driver(state, move, q);
      q.premultiply(turn).multiply(back);
    };
    const wave = (state: MotionState, frequency: number, lag = 0) => Math.sin((state.time + seed) * frequency * Math.PI * 2 - lag);
    if (name === 'core') {
      // Whatever is plugged in wobbles a bit with every step, a head more than a horn.
      if (piece.parent < 0 || piece.def.leg) return undefined;
      const loose = piece.def.kind === 'head' || piece.def.kind === 'skull' || piece.def.kind === 'body' ? 0.05 : 0.03;
      const axis = new Vector3(...piece.def.axis).cross(Y).normalize();
      if (axis.length() < 0.5) axis.copy(X);
      return placed((s, m, q) => q.setFromAxisAngle(axis, loose * Math.min(1.5, m.effort) * Math.sin(m.phase * Math.PI * 4 + seed) + 0.012 * m.ease * wave(s, 0.31)));
    }
    switch (name) {
      case 'spine':
        return placed((_s, m, q) => q.setFromAxisAngle(X, 0.5 * m.arch));
      case 'pelvis':
        return placed((_s, m, q) => q.setFromAxisAngle(X, -m.arch));
      case 'chest':
        return placed((_s, m, q) => q.setFromAxisAngle(X, 0.6 * m.arch));
      case 'neck':
      case 'nape':
        // Heads look around, each one at its own pace.
        return placed((s, m, q) => also(q.setFromAxisAngle(Y, 0.16 * m.ease * (1 - 0.6 * Math.min(1, m.effort)) * wave(s, 0.11)), X, 0.05 * m.ease * wave(s, 0.17, 1) - 0.1 * m.air));
      case 'head':
        return placed((s, m, q) => also(also(q.setFromAxisAngle(Y, 0.22 * m.ease * (1 - 0.6 * Math.min(1, m.effort)) * wave(s, 0.11, 0.5)), X, 0.07 * m.ease * wave(s, 0.23, 2)), Z, 0.06 * m.ease * wave(s, 0.07, 1)));
    }
    const [slot, bone] = name.split('.');
    if (!bone) return undefined;
    const motion: MotionDef | undefined = piece.def.motions[slot];
    const { frequency = 1, amplitude = 0, ears } = motion ?? {};
    const swing = amplitude * RAD;
    const mirror = slot.endsWith('Right') || bone === 'right' || bone === 'rightLid' ? -1 : 1;

    if (slot.startsWith('leg')) {
      if (this.legOf.has(index)) return undefined;
      // Fins row.
      return placed((s, m, q) => q.setFromAxisAngle(Z, mirror * swing * (0.4 + 0.6 * m.air + 0.3 * Math.min(1, m.effort)) * Math.sin((s.beat + seed) * frequency * Math.PI * 2)));
    }
    if (slot === 'wings') {
      const sideOf = bone.endsWith('L') ? 1 : -1;
      const part = bone.startsWith('arm') ? 0 : bone.startsWith('hand') ? 1 : 2;
      const share = swing * [1, 1.2, 0.8][part];
      const { pitch } = piece.def;
      const chord = new Vector3(0, Math.sin(pitch), Math.cos(pitch));
      const up = new Vector3(0, Math.cos(pitch), -Math.sin(pitch));
      const fold = catalog[piece.def.species].parts.wings.fold;
      let tucked: Quaternion | null = null;
      if (fold) {
        tucked = new Quaternion();
        [fold.arm, fold.hand, fold.tip][part].forEach(([axis, degrees], i) => {
          // On a body of its own a wing would find out how far it can fold; here it keeps a safe distance.
          const angle = (part === 0 && i === 0 ? degrees - Math.sign(degrees) * fold.fit * 0.5 : degrees) * RAD;
          tucked!.premultiply(axis === 'x' ? more.setFromAxisAngle(X, angle) : more.setFromAxisAngle(axis === 'y' ? up : chord, sideOf * angle));
        });
      }
      const row = this.wingRow(piece);
      return placed((s, m, q) => {
        const tuck = smooth(Math.min(1, Math.max(0, 1 - m.spread)));
        q.identity();
        if (tucked && tuck > 0) q.slerp(tucked, tuck);
        // All wings beat at one pace, pair by pair from front to back.
        also(q, chord, sideOf * share * m.flap * (tucked ? 1 - 0.8 * tuck : 1) * Math.sin(s.beat * this.wingPace * Math.PI * 2 - part * 0.7 - row * 0.9));
      });
    }
    if (slot === 'tail' || (slot === 'nose' && bone.startsWith('seg'))) {
      const donor = piece.def.view;
      const at = donor.bones.findIndex((b) => b.name === name);
      const shape = donor.shapes.find((s) => s.bone === at);
      const next = donor.bones.findIndex((b) => b.parent === at && b.name.startsWith(`${slot}.seg`));
      const [from, to] = shape?.kind === 'capsule' ? [shape.from, shape.to] : shape ? [] : next >= 0 ? [donor.bones[at].rest, donor.bones[next].rest] : [donor.bones[donor.bones[at].parent].rest, donor.bones[at].rest];
      if (!from || !to) return undefined;
      const along = new Vector3(...to).sub(new Vector3(...from)).normalize();
      const sideways = along.clone().cross(X).normalize();
      if (sideways.length() < 0.5) sideways.copy(Y);
      const segment = Number(bone.slice(3)) || 0;
      const count = donor.bones.filter((b) => b.name.startsWith(`${slot}.seg`)).length || 1;
      const share = (1.6 * (segment + 1)) / count / 2;
      const nose = slot === 'nose';
      return placed((s, m, q) => {
        const wide = swing * share * m.ease;
        q.setFromAxisAngle(sideways, wide * wave(s, frequency, segment * 0.55));
        if (nose) also(q, X, wide * (0.45 + 0.3 * Math.min(1, m.effort)) * wave(s, frequency * 0.7, segment * 0.7 + 1));
        else also(q, X, (0.25 * Math.min(1.2, m.effort) * share * Math.sin(m.phase * Math.PI * 2 - 0.9 - segment * 0.7)) + (0.5 * m.air) / count);
      });
    }
    if (slot === 'horns') return amplitude === 0 ? undefined : placed((s, m, q) => q.setFromAxisAngle(X, swing * m.ease * (wave(s, frequency) + 0.6 * wave(s, frequency * 2.7, 1))));
    if (slot === 'nose') return placed((s, _m, q) => q.setFromAxisAngle(X, swing * wave(s, frequency) * Math.max(0, wave(s, 0.15))));
    if (slot === 'mouth' && !piece.def.jaw) return placed((s, m, q) => q.setFromAxisAngle(X, swing * m.ease * wave(s, frequency) * Math.max(0, wave(s, 0.21))));
    if (bone === 'jaw' && motion) {
      const rest = piece.def.jaw?.angle ?? 0;
      return placed((s, m, q) => q.setFromAxisAngle(X, mouthOpening(s.time + seed * 3, motion).angle * RAD + 0.25 * m.air - rest));
    }
    if (slot.startsWith('ear') && ears !== 'still') {
      const lag = bone === 'tip' ? 0.8 : 0;
      const share = bone === 'tip' ? 0.5 : 1;
      if (ears === 'fan') return placed((s, m, q) => also(q.setFromAxisAngle(Y, -mirror * swing * share * m.ease * (0.5 + 0.5 * wave(s, frequency, lag))), Z, mirror * share * 0.5 * m.air * Math.sin(s.beat * 2 * Math.PI)));
      return placed((s, m, q) => {
        const burst = Math.max(0, wave(s, 0.17, mirror)) ** 2;
        const bounce = 0.5 * Math.min(1.4, m.effort) * Math.sin(m.phase * Math.PI * 4 - lag);
        q.setFromAxisAngle(Z, mirror * swing * share * m.ease * (burst * wave(s, frequency * 2, lag) + bounce));
      });
    }
    if (bone.endsWith('Lid')) {
      const eye = piece.def.view.details.find(({ detail }) => detail.kind === 'eye' && `${slot}.${detail.lidBone}` === name);
      const yaw = eye?.detail.kind === 'eye' ? eye.detail.yaw * eye.frame.side * RAD : 0;
      const axis = new Vector3(Math.cos(yaw), 0, -Math.sin(yaw));
      return placed((s, _m, q) => q.setFromAxisAngle(axis, -LID_OPEN * (1 - blinkAt(s.time + seed * 2.3, frequency || 0.25))));
    }
    return undefined;
  }

  /** Whether anything can carry the creature through the air. */
  private readonly winged: boolean;
  /** Beats per unit of `beat` that all wings share. */
  private wingPace = 1;

  private wingRow(piece: Piece): number {
    const wings = this.skeleton.pieces.filter((other) => other.def.wing && !other.rigid);
    this.wingPace = wings.reduce((sum, other) => sum + (other.def.motions.wings?.frequency ?? 1), 0) / Math.max(1, wings.length);
    const places = [...new Set(wings.map((other) => Math.round(other.origin[2] / 0.4)))].sort((p, q) => q - p);
    return places.indexOf(Math.round(piece.origin[2] / 0.4));
  }

  update(state: MotionState): void {
    const { bones } = this.skeleton;
    if (bones.length === 0) return;
    const { move, gait, stand, legs } = this;
    if (this.frozen) {
      for (let i = 0; i < bones.length; i++) {
        this.local[i].identity();
        this.worldRotation[i].identity();
        this.worldPosition[i].copy(this.rest[i]);
      }
      this.carry.set(0, 0, 0);
      return;
    }
    const { mix } = state;
    blendGaits(mix, gait);
    let air = 0;
    for (const index of AIRBORNE) air += mix[index];
    const walking = gait.share;
    move.phase = state.phase;
    move.air = air;
    move.ease = this.ease;
    move.effort = walking * (gait.cadence / 0.55) * (0.5 + gait.stride) + 0.6 * air;
    move.spread = Math.min(1, 0.22 + 0.1 * Math.min(1, move.effort) + air + 0.5 * gait.rise * walking);
    move.flap = 0.35 + 0.25 * Math.min(1, move.effort) + 1.9 * mix[FLY] + 1.2 * mix[HOVER] + 1.4 * (air - mix[FLY] - mix[HOVER]);
    const carrying = legs.some((leg) => leg.carries);
    // A body without legs crawls like a caterpillar and leaps when it is in a hurry.
    const crawl = carrying ? 0 : walking * (1 - air);
    move.arch = crawl * 0.16 * Math.sin(state.phase * Math.PI * 2);

    // --- steps ---
    const size = this.stride;
    let lowest = 1;
    for (const leg of legs) {
      if (!leg.carries) continue;
      let lands = 0;
      for (let g = 0; g < mix.length; g++) if (GAITS[g] && mix[g] > 0) lands += mix[g] * leg.lands[g];
      stepAt(cycle(state.phase - (walking > 0 ? lands / walking : 0)), gait, leg.step);
      leg.lift = leg.step.lift * Math.min(1, walking * 4);
      lowest = Math.min(lowest, leg.lift);
    }
    if (!carrying) lowest = 0;

    // --- body ---
    const breath = Math.sin(state.time * 1.5);
    const scale = Math.max(0.35, Math.min(1.3, size));
    // Running is no quick walk: the body leaps and rocks.
    const rush = mix[GALLOP] * (1 - air);
    // Short legs take steps so small that running would look like walking: their leap is that of longer ones.
    const hop = lowest * (0.16 + 1.25 * gait.rise) * (scale + rush * Math.max(0, 0.8 - scale)) * (1 + 0.7 * rush);
    const leap = crawl * Math.abs(Math.sin(state.phase * Math.PI)) ** 2 * (0.05 + 1.1 * gait.rise + 0.25 * Math.max(0, gait.cadence - 0.8));
    // Without wings nothing stays up: the creature jumps as high as it can, again and again.
    const flight = this.winged
      ? air * (FLIGHT * Math.max(0.6, scale) + 0.14 * Math.sin(state.beat * this.wingPace * Math.PI * 2 - 1.2) * (mix[FLY] + mix[HOVER]) + 0.1 * Math.sin(state.time * 1.1))
      : air * 0.75 * Math.max(0.5, scale) * Math.abs(Math.sin(state.time * Math.PI * 1.25)) ** 1.5;
    const bob = walking * (1 - air) * 0.035 * scale * Math.sin(state.phase * Math.PI * 4);
    const rise = stand.lift * (1 - air) + hop + leap + flight + bob + 0.008 * breath * this.ease;
    this.hop = hop;
    const root = this.rootTurn.copy(stand.turn);
    // In the air nothing leans on legs.
    if (air > 0) root.slerp(this.q.setFromAxisAngle(X, this.winged ? -0.12 * mix[FLY] : 0.12 * Math.sin(state.time * Math.PI * 2.5)), air);
    // A body that leans on something else wobbles along instead of gliding.
    root.multiply(this.q.setFromAxisAngle(Z, walking * (1 - air) * (0.035 + 0.09 * Math.min(1, stand.tipped)) * Math.sin(state.phase * Math.PI * 2)));
    root.multiply(this.q.setFromAxisAngle(X, walking * (1 - air) * (0.02 + 0.25 * gait.reach) * Math.sin(state.phase * Math.PI * 2 + 1) + 0.006 * breath * this.ease - 0.5 * leap));
    this.rootAt.copy(this.rest[0]).addScaledVector(this.tipShift, 1 - air);
    this.rootAt.y += rise;

    // No foot may be further away than its leg is long.
    if (air < 1) {
      let drop = 0;
      for (const leg of legs) {
        if (!leg.carries) continue;
        const hip = this.a.copy(leg.hip).applyQuaternion(root).add(this.rootAt);
        this.footTarget(leg, size, scale, gait.rise, this.target).add(leg.ankle);
        const longest = (leg.l1 + leg.l2) * LONGEST;
        const flat = Math.hypot(hip.x - this.target.x, hip.z - this.target.z);
        const high = hip.y - this.target.y;
        if (flat * flat + high * high <= longest * longest) continue;
        const needed = flat < longest ? high - Math.sqrt(longest * longest - flat * flat) : high;
        drop = Math.max(drop, needed * (1 - leg.lift));
      }
      this.rootAt.y -= Math.min(drop, this.rootAt.y * 0.5) * (1 - air);
    }
    this.carry.set(0, this.rootAt.y - this.rest[0].y - stand.lift, 0);

    // --- bones ---
    this.local[0].copy(root);
    this.worldRotation[0].copy(root);
    this.worldPosition[0].copy(this.rootAt);
    for (let i = 1; i < bones.length; i++) {
      const parent = bones[i].parent;
      const parentTurn = this.worldRotation[parent];
      this.worldPosition[i].copy(this.offsets[i]).applyQuaternion(parentTurn).add(this.worldPosition[parent]);
      const leg = this.legOf.get(i);
      if (!leg) {
        const driver = this.drivers[i];
        if (driver) driver(state, move, this.local[i]);
        else this.local[i].identity();
        this.worldRotation[i].multiplyQuaternions(parentTurn, this.local[i]);
        continue;
      }
      if (i === leg.upper) this.poseLeg(leg, state, parentTurn, size, scale, air);
      const world = i === leg.upper ? this.ikUpper : i === leg.lower ? this.ikLower : this.ikFoot;
      this.worldRotation[i].copy(world);
      this.local[i].copy(this.inverse.copy(parentTurn).invert()).multiply(world);
    }
    if (this.rising < 1) this.getUp(Math.max(0, this.rising));
  }

  /** Leads every bone from where it was built to where the pose wants it. */
  private getUp(share: number): void {
    const { bones } = this.skeleton;
    const t = share * share * (3 - 2 * share);
    this.worldPosition[0].lerpVectors(this.rest[0], this.worldPosition[0], t);
    this.carry.multiplyScalar(t);
    for (let i = 0; i < bones.length; i++) {
      this.local[i].copy(this.q.identity().slerp(this.local[i], t));
      const parent = bones[i].parent;
      if (parent < 0) {
        this.worldRotation[i].copy(this.local[i]);
        continue;
      }
      this.worldRotation[i].multiplyQuaternions(this.worldRotation[parent], this.local[i]);
      this.worldPosition[i].copy(this.offsets[i]).applyQuaternion(this.worldRotation[parent]).add(this.worldPosition[parent]);
    }
  }

  /** Where the foot of a carrying leg is at the moment, on the ground or above it. */
  private footTarget(leg: LegRig, size: number, scale: number, rise: number, out: Vector3): Vector3 {
    out.copy(leg.home).add(this.rest[0]).setY(0);
    out.z += leg.step.z * size;
    // In a flight the feet stay below the body.
    out.y = leg.lift * (0.1 + 0.25 * rise) * scale * Math.min(1.4, (leg.l1 + leg.l2) / LEG_LENGTH + 0.3) + this.hop * 0.92;
    return out;
  }

  /** Height of the body in a flight between steps. */
  private hop = 0;
  private readonly hangUpper = new Quaternion();
  private readonly hangLower = new Quaternion();

  /** Fills `ikUpper`, `ikLower` and `ikFoot` with the turns of one leg in the world. */
  private poseLeg(leg: LegRig, state: MotionState, parentTurn: Quaternion, size: number, scale: number, air: number): void {
    const hip = this.worldPosition[leg.upper];
    if (leg.holds) {
      // Stiff enough to stand on, loose enough to show that it is a leg.
      const give = 0.25 * air * Math.sin((state.time + leg.seed) * 5);
      this.ikUpper.copy(parentTurn).multiply(this.q.setFromAxisAngle(leg.restAxis, give));
      this.ikLower.copy(this.ikUpper).multiply(this.q.setFromAxisAngle(leg.restAxis, -1.6 * give));
      this.ikFoot.copy(this.ikLower);
      return;
    }
    const hanging = leg.carries ? air : 1;
    if (hanging < 1) {
      const ankle = this.footTarget(leg, size, scale, this.gait.rise, this.target).add(leg.ankle);
      this.solve(leg, hip, ankle);
      // Toes hang while the foot leaves the ground and rise before it lands.
      this.ikFoot.copy(leg.level);
      if (leg.lift > 0) this.ikFoot.premultiply(this.q.setFromAxisAngle(X, 0.45 * leg.lift * (leg.step.z < 0 ? 1 : -0.4)));
    }
    if (hanging > 0) {
      // Kicking: the whole leg swings from the hip, the knee bends in turns.
      const t = (state.time + leg.seed) * (1.7 + 0.5 * Math.sin(leg.seed)) * Math.PI * 2;
      // An arm that carries nothing swings with the steps and hangs still otherwise; only in the air everything kicks.
      const walking = this.gait.share * (1 - air);
      const beat = state.phase * Math.PI * 2 + (leg.hip.x < 0 ? Math.PI : 0) + leg.seed * 0.3;
      const calm = (state.time + leg.seed) * 0.4 * Math.PI * 2;
      const swing = leg.carries ? 0.15 * Math.sin(t) : walking * 0.42 * Math.sin(beat) + (1 - walking) * (1 - air) * 0.06 * Math.sin(calm) + air * 0.3 * Math.sin(t);
      const bend = leg.carries ? 0.14 * Math.sin(t * 1.31 + 1) : walking * 0.3 * Math.max(0, Math.sin(beat + 0.8)) + air * 0.28 * Math.sin(t * 1.31 + 1);
      const upper = this.hangUpper.copy(parentTurn).multiply(this.q.setFromAxisAngle(leg.restAxis, swing + 0.2 * air));
      if (leg.tuck > 0) {
        const out = this.a.copy(leg.restLine).applyQuaternion(parentTurn).cross(DOWN);
        if (out.lengthSq() > 0.0025) upper.premultiply(this.q.setFromAxisAngle(out.normalize(), -leg.tuck));
      }
      const lower = this.hangLower.copy(upper).multiply(this.q.setFromAxisAngle(leg.restAxis, 0.3 + bend + 0.3 * air));
      if (hanging >= 1) {
        this.ikUpper.copy(upper);
        this.ikLower.copy(lower);
        this.ikFoot.copy(lower);
      } else {
        this.ikUpper.slerp(upper, hanging);
        this.ikLower.slerp(lower, hanging);
        this.ikFoot.slerp(lower, hanging);
      }
    }
  }

  /** Two bones between hip and ankle: the knee keeps its side, and points up when the leg stands out. */
  private solve(leg: LegRig, hip: Vector3, ankle: Vector3): void {
    const line = this.a.copy(ankle).sub(hip);
    const longest = (leg.l1 + leg.l2) * 0.999;
    const length = Math.min(longest, Math.max(Math.min((leg.l1 + leg.l2) * SHORTEST, leg.natural * 0.8), Math.abs(leg.l1 - leg.l2) * 1.02 + 1e-3, line.length()));
    if (line.lengthSq() < 1e-8) line.copy(DOWN);
    line.normalize();
    // The knee comes along with the leg and rises with it.
    const swing = this.q.setFromUnitVectors(leg.restLine, line);
    const pole = this.b.copy(leg.restKnee).applyQuaternion(swing);
    const out = smoothstep(25 * RAD, 70 * RAD, line.angleTo(DOWN));
    if (out > 0) pole.lerp(this.c.set(0, 1, 0), out * 0.85);
    pole.addScaledVector(line, -pole.dot(line));
    if (pole.lengthSq() < 1e-6) pole.copy(leg.restKnee).applyQuaternion(swing);
    pole.normalize();
    const cos = Math.min(1, Math.max(-1, (leg.l1 * leg.l1 + length * length - leg.l2 * leg.l2) / (2 * leg.l1 * length)));
    const sin = Math.sqrt(1 - cos * cos);
    const thigh = this.c.copy(line).multiplyScalar(cos).addScaledVector(pole, sin);
    this.knee.copy(hip).addScaledVector(thigh, leg.l1);
    const shin = this.e.copy(hip).addScaledVector(line, length).sub(this.knee).normalize();
    // Axis of the knee: at right angles to the plane of the leg, on the same side as at rest.
    const axis = this.b.copy(pole).cross(line).normalize();
    align(leg.restU, leg.restAxis, thigh.normalize(), axis, this.ikUpper);
    align(leg.restV, leg.restAxis, shin, axis, this.ikLower);
  }
}

const STANDING = (() => {
  const mix = new Float32Array(GAITS.length);
  mix[STAND] = 1;
  return mix;
})();

/** Nearest point to (x, z) within the hull around points on the ground. */
function nearestInHull(points: readonly Vector3[], x: number, z: number): { x: number; z: number } {
  if (points.length === 1) return { x: points[0].x, z: points[0].z };
  // Hull by gift wrapping; a handful of feet at most.
  const start = points.reduce((best, p) => (p.x < best.x || (p.x === best.x && p.z < best.z) ? p : best));
  const hull: Vector3[] = [];
  let current = start;
  do {
    hull.push(current);
    let next = points[0] === current ? points[1] : points[0];
    for (const p of points) {
      if (p === current) continue;
      const turn = (next.x - current.x) * (p.z - current.z) - (next.z - current.z) * (p.x - current.x);
      const farther = (p.x - current.x) ** 2 + (p.z - current.z) ** 2 > (next.x - current.x) ** 2 + (next.z - current.z) ** 2;
      if (turn < -1e-9 || (Math.abs(turn) <= 1e-9 && farther)) next = p;
    }
    current = next;
  } while (current !== start && hull.length <= points.length);
  let inside = hull.length > 2;
  let best = { x: hull[0].x, z: hull[0].z };
  let nearest = Infinity;
  for (let i = 0; i < hull.length; i++) {
    const [p, q] = [hull[i], hull[(i + 1) % hull.length]];
    const [ex, ez] = [q.x - p.x, q.z - p.z];
    if (ex * (z - p.z) - ez * (x - p.x) < 0) inside = false;
    const t = Math.min(1, Math.max(0, ((x - p.x) * ex + (z - p.z) * ez) / (ex * ex + ez * ez || 1)));
    const [cx, cz] = [p.x + ex * t, p.z + ez * t];
    const d = (x - cx) ** 2 + (z - cz) ** 2;
    if (d < nearest) [nearest, best] = [d, { x: cx, z: cz }];
  }
  return inside ? { x, z } : best;
}
