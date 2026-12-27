import { Matrix4, Quaternion, Vector3 } from 'three';
import { LEAP, cycle, holdsAt, stepAt, type Footholds, type FootStep } from '../animation/gait';
import { GAITS, motionIndex, smooth, type MotionState } from '../animation/motion';
import { blinkAt, mouthOpening } from '../animation/poser';
import { catalog, type MotionDef } from '../catalog';
import { LEVEL, restOn, soleOf, type Hull, type Rest, type Sole, type Terrain } from '../scenery/terrain';
import { LEG_LENGTH } from '../skeleton/body';
import { PotatoFigure, type Limb } from './figure';
import { Footing, isLimp } from './footing';
import { SHIFT, STEP, jointKey, nameOfJoint, pieceOfJoint, type PlanPose, type PlanWeights } from './posture';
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
const STAND = motionIndex('stand');
const GALLOP = motionIndex('gallop');
const RACE = motionIndex('race');
const SWIM = motionIndex('swim');
const DIVE = motionIndex('dive');
/** Largest bend of a knee; beyond it a leg would grow into itself. */
const MAX_FOLD = 1.9;
/** A belly that lies on uneven ground. */
const LYING: Sole = { front: 0.4, back: 0.4, side: 0.3, give: 1 };
/** Steepest lean of a creature on a slope. */
const STEEPEST = 0.5;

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
  /** How wildly whatever is plugged in shakes along. */
  shake: number;
  /** Bends the body sideways like a fish; `wave` is the same for tails. */
  wriggle: number;
  wave: number;
  /** Share by which tails and trunks curl in. */
  tuck: number;
  /** Turns heads down, in radians, and opens mouths. */
  nod: number;
  gape: number;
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
  /** The sole and how it lies on the ground at the moment. */
  sole: Sole;
  rest: Rest;
  /** Metres that the foot reaches ahead of and behind the point on which it stands. */
  toe: number;
  heel: number;
  /** Metres by which its ankle can rise before the knee is folded as far as it goes. */
  room: number;
  /** Share by which it stands out to the side, 0 for a leg below its hip. */
  splay: number;
  /** Side of the knee in this picture and in the last one. */
  pole: Vector3;
  poleBefore: Vector3;
  /** 1 on the left, -1 on the right, 0 in the middle; and whether it sits ahead of the middle. */
  side: number;
  fore: boolean;
  /** Bend of the knee as built. */
  flex: number;
  /** Sideways offset of the current step. */
  aside: number;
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
  private readonly move: Move = { phase: 0, effort: 0, air: 0, spread: 0, flap: 0, ease: 1, arch: 0, shake: 1, wriggle: 0, wave: 0, tuck: 0, nod: 0, gape: 0 };
  readonly figure: PotatoFigure;
  /** Ground below the creature; changed from outside. */
  terrain: Terrain = LEVEL;
  /** Height of the water in which the creature stands up to its middle, and its outline there. */
  readonly level: number;
  readonly outline: Hull;
  private readonly footing: Footing;
  /** Bones that hold the body up when they touch the ground; those of legs; and hard ones that hang on a leg. */
  private readonly firm: number[] = [];
  private readonly legBones: number[] = [];
  private readonly onLegs: { bone: number; leg: LegRig }[] = [];
  /** How far a bone reaches into the ground where it stands: soles are cut from rounder forms. */
  private readonly sunk: Float32Array;
  /** Direction away from the middle for every bone that gives way on the ground. */
  private readonly limp: (Vector3 | undefined)[];
  /** Middle of the weight as seen from the root. */
  private readonly middle = new Vector3();
  /** Height and lean of the ground below the creature. */
  private readonly slope = { y: 0, x: 0, z: 0 };
  private readonly under: Rest = { y: 0, across: 0, along: 0 };
  private readonly landing: Rest = { y: 0, across: 0, along: 0 };
  private readonly holds: Footholds = { from: 0, to: 0, share: -1 };
  private readonly limb: Limb = { back: 0, out: 0, swing: 0, bend: 0 };
  /** Reach of the body on the ground: ahead, behind, left and right of its root. */
  private readonly extent = { front: 0.5, back: -0.5, left: 0.3, right: -0.3 };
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

  /**
   * `weights` makes parts heavier or lighter than they are built, by the id of their piece: the creature balances and
   * moves differently then. Joints that were moved come from the plan and can be changed with `setPosture`.
   */
  constructor(readonly skeleton: PotatoSkeleton, readonly weights: PlanWeights | undefined = skeleton.plan.weights) {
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
      const weight = piece.def.mass * piece.scale ** 3 * 2 ** ((weights?.[piece.id] ?? 0) / 2);
      const centre = new Vector3(...toWorld(piece, piece.def.center));
      this.heart.addScaledVector(centre, weight);
      mass += weight;
      reach = Math.max(reach, centre.distanceTo(root) + piece.def.reach * piece.scale);
    }
    if (mass > 0) this.heart.divideScalar(mass);
    this.reach = reach;

    this.middle.copy(this.heart).sub(root);

    this.legs = this.findLegs();
    this.footing = new Footing(skeleton);
    this.footing.standOn(LEVEL, 0);
    this.sunk = new Float32Array(count);
    this.limp = this.sortBones();
    this.stand = this.settle();
    this.sequence();
    const carrying = this.legs.filter((leg) => leg.carries);
    this.stride = carrying.length > 0 ? Math.min(1.35, Math.max(0.2, Math.min(...carrying.map((leg) => (leg.natural + leg.ankle.y) / LEG_LENGTH)))) : 0.3;
    this.winged = pieces.some((piece) => piece.def.wing && !piece.rigid);
    this.drivers = bones.map((_, i) => this.driverFor(i));
    const size = Math.max(0.35, Math.min(1.3, this.stride));
    const build = { winged: this.winged, walks: carrying.length > 0, size, clear: 0, nod: 1, long: Math.max(0.5, reach) };
    this.figure = new PotatoFigure(build);
    // Short legs step faster, as those of small animals do.
    this.heft.tempo = Math.min(1.7, Math.max(0.85, this.stride ** -0.4));
    this.limp.forEach((away, i) => {
      if (away) [this.bends[i], this.bendsBefore[i]] = [new Quaternion(), new Quaternion()];
    });
    const still: MotionState = { time: 0, phase: 0, beat: 0, ground: 0, turn: 0, mix: STANDING, from: STANDING, target: STAND, progress: 1, calm: false };
    this.update(still);
    for (const leg of this.legs) if (leg.carries) for (const bone of [leg.upper, leg.lower, leg.foot]) this.sunk[bone] = Math.min(0.2, Math.max(0, -this.footing.lowest(bone, this.worldRotation[bone], this.worldPosition[bone])));
    for (const leg of this.legs) {
      [leg.toe, leg.heel] = this.footing.span(leg.foot, leg.level, leg.ankle.z);
      const [hip, ankle] = [this.worldPosition[leg.upper], this.worldPosition[leg.foot]];
      leg.splay = smoothstep(25 * RAD, 70 * RAD, this.a.copy(ankle).sub(hip).angleTo(DOWN));
      const nearest = Math.min((leg.l1 + leg.l2) * SHORTEST, leg.natural * 0.8);
      leg.room = Math.max(0.02, hip.y - ankle.y - Math.sqrt(Math.max(0, nearest ** 2 - (hip.x - ankle.x) ** 2 - (hip.z - ankle.z) ** 2)));
    }
    const clear = this.lowest(0, 0);
    build.clear = Number.isFinite(clear) ? Math.max(0, clear) : 0;
    // On stilts of legs even a small nod moves the feet far.
    build.nod = Math.min(1, ...carrying.map((leg) => (0.7 * (leg.l1 + leg.l2)) / Math.max(0.3, leg.hip.length())));
    [this.level, this.outline] = this.waterline();
    // Heavy parts swing less and light ones more.
    if (weights) for (const piece of pieces) {
      const weight = weights[piece.id];
      if (!weight) continue;
      for (const bone of new Set([piece.core, ...piece.bones])) if (bones[bone].name.startsWith(`${piece.id}:`)) (this.gains ??= new Float32Array(count).fill(1))[bone] = 2 ** (-weight / 4);
    }
    this.setPosture(skeleton.plan.pose);
    this.update(still);
  }

  /** Per bone how far it follows its movement, 1 for all without weights. */
  private gains: Float32Array | null = null;
  /** Turns that somebody has given to joints, per bone; where feet were put that carry, per leg in metres; and the way of the whole body. */
  private turns: (Quaternion | undefined)[] = [];
  private readonly steps = new Map<LegRig, Vector3>();
  private readonly shift = new Vector3();
  private bent = false;
  private boneNames: Map<string, number> | null = null;

  /**
   * Joints that were moved, see `PlanPose`: a turn in degrees for the bone of that name, around the axes in which the
   * creature was put together; `step` for the foot of a leg that carries, in percent of its length; `shift` for the body.
   * It lies below every movement. A creature that is shown as it was built (`frozen`) does not show it.
   */
  setPosture(pose: PlanPose | undefined): void {
    const { bones, pieces } = this.skeleton;
    this.turns = [];
    this.steps.clear();
    this.shift.set(0, 0, 0);
    this.bent = false;
    this.posedAt = NaN;
    if (!pose) return;
    this.boneNames ??= new Map(bones.map(({ name }, i) => [name, i]));
    for (const [key, value] of Object.entries(pose)) {
      const joint = nameOfJoint(key);
      if (joint === SHIFT) {
        if (pieces[0]?.id === pieceOfJoint(key)) this.shift.set(value[0], value[1], value[2]).multiplyScalar(0.01);
      } else if (joint === STEP) {
        const leg = this.legs.find((one) => one.piece.id === pieceOfJoint(key) && one.carries);
        if (leg) this.steps.set(leg, new Vector3(value[0], value[1], value[2]).multiplyScalar(0.01 * (leg.l1 + leg.l2)));
      } else {
        const bone = this.boneNames.get(key);
        const angle = Math.hypot(value[0], value[1], value[2]);
        if (bone === undefined || angle === 0) continue;
        // Legs that carry stand where their feet are; nothing can turn them.
        const leg = this.legOf.get(bone);
        if (leg?.carries && !leg.holds) continue;
        this.turns[bone] = new Quaternion().setFromAxisAngle(new Vector3(value[0] / angle, value[1] / angle, value[2] / angle), angle * RAD);
      }
      this.bent = true;
    }
  }

  /** Forgets the picture before: the next one shows every bend at once instead of following softly. For whoever tries poses. */
  forget(): void {
    this.posedAt = NaN;
  }

  /** Name of the joint of a piece, as a pose tells it. */
  static joint = jointKey;

  /** Sorts all bones by what they do when they meet the ground. */
  private sortBones(): (Vector3 | undefined)[] {
    const { bones, pieces } = this.skeleton;
    /** Leg on which a piece hangs, directly or not. */
    const onLeg: (LegRig | undefined)[] = [];
    for (const piece of pieces) onLeg.push(piece.parent < 0 ? undefined : this.legs.find((leg) => leg.piece.index === piece.parent) ?? onLeg[piece.parent]);
    const owner = new Map<number, Piece>();
    for (const piece of pieces) {
      for (const bone of piece.bones) if (!owner.has(bone)) owner.set(bone, piece);
      owner.set(piece.core, piece);
    }
    const middle = this.heart;
    return bones.map(({ name }, i) => {
      const piece = owner.get(i);
      if (!piece) return undefined;
      const limp = !piece.rigid && isLimp(piece, name.split(':')[1]);
      const leg = onLeg[piece.index];
      const own = this.legOf.get(i);
      // A leg on which others stand is as hard as a body.
      if (own?.holds) this.onLegs.push({ bone: i, leg: own });
      else if (own) this.legBones.push(i);
      else if (!limp && leg) this.onLegs.push({ bone: i, leg });
      else if (!limp) this.firm.push(i);
      if (!limp && !this.legOf.has(i)) return undefined;
      // Trunks reach ahead, whatever they hang on; everything else points away from the middle.
      const away = new Vector3(piece.origin[0] - middle.x, 0, piece.origin[2] - middle.z);
      return away.lengthSq() > 0.0025 ? away.normalize() : away.set(0, 0, 1);
    });
  }

  /**
   * Lowest point above the ground in the pose of the last update. `air` is the share by which legs that carry count as well,
   * `ball` that of all legs and of whatever else gives way otherwise.
   */
  private lowest(air: number, ball: number): number {
    const { footing, worldRotation, worldPosition } = this;
    let low = Infinity;
    for (const bone of this.firm) low = Math.min(low, footing.lowest(bone, worldRotation[bone], worldPosition[bone]));
    let more = low;
    for (const { bone, leg } of this.onLegs) {
      const here = footing.lowest(bone, worldRotation[bone], worldPosition[bone]);
      if (leg.carries) more = Math.min(more, here);
      else low = Math.min(low, here);
    }
    // The upper end of a leg is as hard as the body in which it sits.
    for (const leg of this.legs) {
      if (leg.holds || (leg.carries && air === 0)) continue;
      const here = footing.lowest(leg.upper, worldRotation[leg.upper], worldPosition[leg.upper], leg.l1 * 0.3);
      if (leg.carries) more = Math.min(more, here);
      else low = Math.min(low, here);
    }
    if (air > 0 && more < low) low += (more - low) * air;
    if (ball === 0) return low;
    this.limp.forEach((away, bone) => {
      if (away && !this.legOf.has(bone)) low = Math.min(low, footing.lowest(bone, worldRotation[bone], worldPosition[bone]) + 2 * (1 - ball));
    });
    for (const bone of this.legBones) low = Math.min(low, footing.lowest(bone, worldRotation[bone], worldPosition[bone]) + this.sunk[bone] * (1 - ball));
    return low;
  }

  /** Where the water ends around the standing creature: half of its belly is wet, and it can breathe. */
  private waterline(): [number, Hull] {
    const { pieces } = this.skeleton;
    const { extent } = this;
    let [low, high, chin] = [Infinity, -Infinity, Infinity];
    Object.assign(extent, { front: -Infinity, back: Infinity, left: -Infinity, right: Infinity });
    const at = new Vector3();
    for (const piece of pieces) {
      const own = piece.index === 0;
      for (const shape of piece.def.view.shapes) {
        const breathes = shape.part === 'mouth' || shape.part === 'eyes' || shape.part === 'head';
        if (!own && !breathes) continue;
        const radius = (shape.kind === 'capsule' ? Math.max(...shape.radii) : Math.min(shape.radii[1], shape.radii[2])) * piece.scale;
        for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
          at.set(...toWorld(piece, p)).sub(this.rest[0]).applyQuaternion(this.stand.turn).add(this.rest[0]).add(this.tipShift);
          const y = at.y + this.stand.lift;
          if (!own) {
            chin = Math.min(chin, y - radius);
            continue;
          }
          [low, high] = [Math.min(low, y - radius), Math.max(high, y + radius)];
          extent.front = Math.max(extent.front, at.z + radius);
          extent.back = Math.min(extent.back, at.z - radius);
          extent.left = Math.max(extent.left, at.x + radius);
          extent.right = Math.min(extent.right, at.x - radius);
        }
      }
    }
    if (!(high > low)) {
      Object.assign(extent, { front: 0.5, back: -0.5, left: 0.3, right: -0.3 });
      return [0.3, { z: 0, halfWidth: 0.4, halfLength: 0.5 }];
    }
    const tall = high - low;
    const level = Math.max(low + 0.15 * tall, Math.min(low + 0.5 * tall, Math.max(chin, low + 0.3 * tall)));
    return [level, { z: (extent.front + extent.back) / 2, halfWidth: Math.max(0.2, (extent.left - extent.right) / 2) * 0.95, halfLength: ((extent.front - extent.back) / 2) * 0.95 }];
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
        sole: soleBelow(piece, leg.foot, leg.contact), rest: { y: 0, across: 0, along: 0 }, toe: 0, heel: 0, room: 1, splay: 0, pole: restKnee.clone(), poleBefore: restKnee.clone(), aside: 0, flex: restU.angleTo(restV),
        side: Math.abs(hip.x - this.rest[0].x) < 0.08 ? 0 : hip.x > this.rest[0].x ? 1 : -1, fore: hip.z > this.heart.z,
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
    const place = new Vector3();
    /** Lowest point of everything hard that does not hang on one of these legs. */
    const lowestOf = (q: Quaternion, root: Vector3, except: readonly LegRig[]) => {
      let low = Infinity;
      for (const bone of this.firm) low = Math.min(low, this.footing.lowest(bone, q, place.copy(this.rest[bone]).sub(this.rest[0]).applyQuaternion(q).add(root)));
      for (const { bone, leg } of this.onLegs) {
        if (except.includes(leg)) continue;
        low = Math.min(low, this.footing.lowest(bone, q, place.copy(this.rest[bone]).sub(this.rest[0]).applyQuaternion(q).add(root)));
      }
      // The upper end of a leg that only hangs is as hard as the body.
      for (const leg of legs) {
        if (leg.holds || except.includes(leg)) continue;
        low = Math.min(low, this.footing.lowest(leg.upper, q, place.copy(leg.hip).applyQuaternion(q).add(root), leg.l1 * 0.3));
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
    // What hangs on legs that do not carry after all may hold the body higher, and then further legs do not reach the ground.
    for (let round = 0; round < 4 && standing.length > 0; round++) {
      const floor = -lowestOf(turn, this.a.set(0, 0, 0), standing);
      if (floor <= height + 0.01) break;
      height = floor;
      standing = standing.filter((leg) => hipOf(leg, at).y + height - leg.ankle.y <= (leg.l1 + leg.l2) * LONGEST);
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
        if (hip.distanceTo(this.c.copy(leg.home).add(leg.ankle)) > (leg.l1 + leg.l2) * LONGEST) leg.carries = false;
      }
    }
    this.tuckHanging(turn, height);
    return { lift: height - base, turn, lying: false, tipped };
  }

  /** Feet keep their places relative to the root, which a body that tips over leaves. */
  private readonly tipShift = new Vector3();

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
    // A part on which a standing leg hangs does not look around or wag by itself, or it would pull the foot off the ground.
    const bears = piece.parent >= 0 && !piece.def.leg && this.legs.some((leg) => {
      if (!leg.carries) return false;
      for (let at = leg.piece.parent; at >= 0; at = pieces[at].parent) if (at === piece.index) return true;
      return false;
    });
    /** Turns given in the axes of the donor become turns of the piece as it sits in the creature. */
    const placed = (driver: Driver): Driver => (state, move, q) => {
      const { ease } = move;
      if (bears) move.ease = 0;
      driver(state, move, q);
      move.ease = ease;
      q.premultiply(turn).multiply(back);
    };
    const wave = (state: MotionState, frequency: number, lag = 0) => Math.sin((state.time + seed) * frequency * Math.PI * 2 - lag);
    if (name === 'core') {
      // Whatever is plugged in wobbles a bit with every step, a head more than a horn.
      if (piece.parent < 0 || piece.def.leg) return undefined;
      const loose = piece.def.kind === 'head' || piece.def.kind === 'skull' || piece.def.kind === 'body' ? 0.05 : 0.03;
      const axis = new Vector3(...piece.def.axis).cross(Y).normalize();
      if (axis.length() < 0.5) axis.copy(X);
      return placed((s, m, q) => q.setFromAxisAngle(axis, loose * m.shake * Math.min(1.5, m.effort) * Math.sin(m.phase * Math.PI * 4 + seed) + 0.012 * m.ease * wave(s, 0.31)));
    }
    switch (name) {
      case 'spine':
        return placed((_s, m, q) => also(q.setFromAxisAngle(X, 0.5 * m.arch), Y, 0.3 * m.wriggle));
      case 'pelvis':
        return placed((_s, m, q) => also(q.setFromAxisAngle(X, -m.arch), Y, -0.9 * m.wriggle));
      case 'chest':
        return placed((_s, m, q) => also(q.setFromAxisAngle(X, 0.6 * m.arch), Y, 0.7 * m.wriggle));
      case 'neck':
      case 'nape':
        // Heads look around, each one at its own pace.
        return placed((s, m, q) => also(q.setFromAxisAngle(Y, 0.16 * m.ease * (1 - 0.6 * Math.min(1, m.effort)) * wave(s, 0.11)), X, 0.05 * m.ease * wave(s, 0.17, 1) + 0.35 * m.nod));
      case 'head':
        return placed((s, m, q) => also(also(q.setFromAxisAngle(Y, 0.22 * m.ease * (1 - 0.6 * Math.min(1, m.effort)) * wave(s, 0.11, 0.5)), X, 0.07 * m.ease * wave(s, 0.23, 2) + 0.45 * m.nod), Z, 0.06 * m.ease * wave(s, 0.07, 1)));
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
        q.setFromAxisAngle(sideways, wide * wave(s, frequency, segment * 0.55) + (m.wave === 0 ? 0 : (m.wave / count ** 0.5) * Math.sin(m.phase * Math.PI * 2 - 1 - segment * 0.7)));
        if (nose) also(q, X, wide * (0.45 + 0.3 * Math.min(1, m.effort)) * wave(s, frequency * 0.7, segment * 0.7 + 1) - (1.1 * m.tuck) / count);
        else also(q, X, (0.25 * Math.min(1.2, m.effort) * share * Math.sin(m.phase * Math.PI * 2 - 0.9 - segment * 0.7)) * (0.6 + 0.4 * m.shake) + (0.5 * m.air - 2.3 * m.tuck) / count);
      });
    }
    if (slot === 'horns') return amplitude === 0 ? undefined : placed((s, m, q) => q.setFromAxisAngle(X, swing * m.ease * (wave(s, frequency) + 0.6 * wave(s, frequency * 2.7, 1))));
    if (slot === 'nose') return placed((s, _m, q) => q.setFromAxisAngle(X, swing * wave(s, frequency) * Math.max(0, wave(s, 0.15))));
    if (slot === 'mouth' && !piece.def.jaw) return placed((s, m, q) => q.setFromAxisAngle(X, swing * m.ease * wave(s, frequency) * Math.max(0, wave(s, 0.21))));
    if (bone === 'jaw' && motion) {
      const rest = piece.def.jaw?.angle ?? 0;
      return placed((s, m, q) => q.setFromAxisAngle(X, mouthOpening(s.time + seed * 3, motion).angle * RAD + m.gape - rest));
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
    const { move, figure, stand, legs, footing, slope } = this;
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
    const { medium, flat } = this.terrain;
    const wet = medium === 'surface';
    figure.compose(state, medium, state.beat * this.wingPace * Math.PI * 2, this.ease);
    const { gait, air } = figure;
    const walking = gait.share;
    footing.standOn(this.terrain, state.ground);
    // A head on which the creature leans does not look around.
    Object.assign(move, { phase: state.phase, air, ease: this.ease * (stand.tipped > 0 ? 0.2 + 0.8 * air : 1), effort: figure.effort, spread: figure.spread, flap: figure.flap, shake: figure.shake, wriggle: figure.wriggle, tuck: figure.tuck, nod: figure.nod, gape: figure.gape });
    move.wave = 0.42 * (mix[SWIM] + 0.6 * mix[DIVE]);
    const carrying = legs.some((leg) => leg.carries);
    // A body without legs crawls like a caterpillar and leaps when it is in a hurry.
    const crawl = carrying ? 0 : walking * (1 - air);
    move.arch = crawl * 0.16 * Math.sin(state.phase * Math.PI * 2);

    // --- steps ---
    const size = this.stride;
    const scale = Math.max(0.35, Math.min(1.3, size));
    let lowest = 1;
    for (const leg of legs) {
      if (!leg.carries) continue;
      let lands = 0;
      for (let g = 0; g < mix.length; g++) if (GAITS[g] && mix[g] > 0) lands += mix[g] * leg.lands[g];
      if (walking > 0) lands /= walking;
      const p = cycle(state.phase - lands);
      stepAt(p, gait, leg.step);
      leg.lift = leg.step.lift * Math.min(1, walking * 4);
      leg.aside = scale * figure.aside(state, lands, leg.seed);
      lowest = Math.min(lowest, leg.lift);
      if (!flat) this.findRest(leg, p, size, walking > 0);
      else leg.rest.y = leg.rest.across = leg.rest.along = 0;
    }
    if (!carrying) lowest = 0;
    this.findSlope(flat || wet);

    // --- body ---
    // Running is no quick walk: the body leaps and rocks.
    const rush = (mix[GALLOP] + 0.6 * mix[RACE]) * (1 - air) * (state.calm ? 0.4 : 1);
    // Short legs take steps so small that running would look like walking: their leap is that of longer ones.
    const hop = lowest * (0.16 + 1.25 * gait.rise) * (scale + rush * Math.max(0, 0.8 - scale)) * (1 + 0.7 * rush);
    const leap = crawl * Math.abs(Math.sin(state.phase * Math.PI)) ** 2 * (0.05 + 1.1 * gait.rise + 0.25 * Math.max(0, gait.cadence - 0.8));
    const bob = walking * (1 - air) * 0.035 * scale * Math.sin(state.phase * Math.PI * 4);
    // Water carries it where it stands; in the air it hangs as it was built.
    const rise = stand.lift * (wet ? 1 : 1 - air) + hop + leap + bob + figure.lift + slope.y * (1 - air);
    this.hop = hop;
    const root = this.rootTurn.copy(stand.turn);
    // In the air nothing leans on legs.
    if (air > 0) root.slerp(this.q.identity(), air);
    if (slope.x !== 0 || slope.z !== 0) {
      root.premultiply(this.q.setFromAxisAngle(Z, Math.atan(slope.x) * (1 - air))).premultiply(this.q.setFromAxisAngle(X, -Math.atan(slope.z) * (1 - air)));
    }
    if (figure.yaw !== 0) root.multiply(this.q.setFromAxisAngle(Y, figure.yaw));
    root.multiply(this.q.setFromAxisAngle(X, figure.pitch));
    // A body that leans on something else wobbles along instead of gliding.
    root.multiply(this.q.setFromAxisAngle(Z, figure.roll + walking * (1 - air) * (0.035 + 0.09 * Math.min(1, stand.tipped)) * Math.sin(state.phase * Math.PI * 2)));
    root.multiply(this.q.setFromAxisAngle(X, walking * (1 - air) * (0.02 + 0.25 * gait.reach) * Math.sin(state.phase * Math.PI * 2 + 1) + 0.006 * Math.sin(state.time * 1.5) * this.ease - 0.5 * leap));
    if (this.turns[0]) root.multiply(this.turns[0]);
    this.rootAt.copy(this.rest[0]).addScaledVector(this.tipShift, 1 - air);
    if (this.bent) this.rootAt.add(this.shift);
    // Without ground it turns around its own middle.
    if (air > 0) this.rootAt.addScaledVector(this.middle, air).addScaledVector(this.a.copy(this.middle).applyQuaternion(root), -air);
    this.rootAt.x += figure.shift;
    this.rootAt.y += rise;

    // No foot may be further away than its leg is long, and none so near that its knee would have to break.
    if (air < 1) {
      let [drop, push] = [0, 0];
      for (const leg of legs) {
        if (!leg.carries) continue;
        const hip = this.a.copy(leg.hip).applyQuaternion(root).add(this.rootAt);
        this.footTarget(leg, size, scale, this.target);
        const longest = (leg.l1 + leg.l2) * LONGEST;
        const away = (hip.x - this.target.x) ** 2 + (hip.z - this.target.z) ** 2;
        const high = hip.y - this.target.y;
        if (away + high * high > longest * longest) drop = Math.max(drop, (away < longest * longest ? high - Math.sqrt(longest * longest - away) : high) * (1 - leg.lift));
        const nearest = Math.min((leg.l1 + leg.l2) * SHORTEST, leg.natural * 0.8);
        if (!flat && away + high * high < nearest * nearest) push = Math.max(push, (Math.sqrt(nearest * nearest - away) - high) * (1 - leg.lift));
      }
      this.rootAt.y += (push - Math.min(drop, Math.max(0, this.rootAt.y) * 0.5)) * (1 - air);
    }

    // --- bones ---
    const passed = state.time - this.posedAt;
    this.posedAt = state.time;
    this.yielding = passed >= 0 && passed < 0.2 ? 1 - Math.exp(-passed * 30) : 1;
    for (const leg of legs) leg.poleBefore.copy(leg.pole);
    this.bends.forEach((bend, i) => bend && this.bendsBefore[i]!.copy(bend));
    this.pose(state, size, scale);
    // Whatever the motion wants, nothing sinks into the ground, and whoever lies or rolls touches it.
    const lying = carrying ? 0 : 1 - air;
    const held = wet ? 1 - air : 1;
    const low = this.lowest(air, figure.ball);
    if (Number.isFinite(low)) {
      const touch = Math.min(1, figure.touch + lying);
      let shift = held * (touch * (leap * lying - low) + (1 - touch) * Math.max(0, -low));
      // Only while it stands: in a walk the feet leave the ground anyway, and the share fades with the change of the motion.
      const still = mix[STAND];
      if (shift > 0 && carrying && air === 0 && still > 0) {
        // A part that sways into the ground must not lift a standing body off its feet: the body rises only as far as its
        // legs reach, and whatever looks around or wags does so less, until nothing is below the ground.
        const reach = (): number => {
          let most = Infinity;
          for (const leg of legs) {
            if (!leg.carries || leg.lift > 0) continue;
            const hip = this.worldPosition[leg.upper];
            this.footTarget(leg, size, scale, this.target);
            const longest = (leg.l1 + leg.l2) * LONGEST;
            const away = (hip.x - this.target.x) ** 2 + (hip.z - this.target.z) ** 2;
            most = Math.min(most, Math.max(0, Math.sqrt(Math.max(0, longest * longest - away)) - (hip.y - this.target.y)));
          }
          return most;
        };
        const wanted = (): number => Math.max(0, -this.lowest(air, figure.ball));
        if (shift > reach() + 1e-4 && move.ease > 0) {
          const full = move.ease;
          const fits = (share: number): boolean => {
            move.ease = full * share;
            this.pose(state, size, scale);
            return wanted() <= reach() + 1e-4;
          };
          // Only where standing still helps at all; a part that hangs into the ground by itself carries the body as before.
          let [calm, wild] = [fits(0) ? 0 : 1, 1];
          for (let i = 0; i < 5 && calm < wild; i++) {
            const middle = (calm + wild) / 2;
            if (fits(middle)) calm = middle;
            else wild = middle;
          }
          move.ease = full * (1 - (1 - calm) * still);
          this.pose(state, size, scale);
          shift = calm < 1 ? wanted() : shift;
        }
      }
      if (Math.abs(shift) > 1e-5) {
        this.rootAt.y += shift;
        // Legs that stand have to follow the body, and tails the ground.
        this.pose(state, size, scale);
      }
    }
    this.carry.copy(this.rootAt).add(this.a.copy(this.middle).applyQuaternion(this.worldRotation[0]));
    this.carry.sub(this.rest[0]).sub(this.tipShift).sub(this.a.copy(this.middle).applyQuaternion(stand.turn));
    this.carry.y -= stand.lift;
    if (this.rising < 1) this.getUp(Math.max(0, this.rising));
  }

  /** Turns every bone for a body whose root has its place already. */
  private pose(state: MotionState, size: number, scale: number): void {
    const { bones } = this.skeleton;
    const { move, figure } = this;
    this.local[0].copy(this.rootTurn);
    this.worldRotation[0].copy(this.rootTurn);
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
        if (this.gains && this.gains[i] !== 1 && driver) this.local[i].copy(this.q.identity().slerp(this.local[i], this.gains[i]));
        if (this.turns[i]) this.local[i].premultiply(this.turns[i]!);
        this.worldRotation[i].multiplyQuaternions(parentTurn, this.local[i]);
        const away = this.limp[i];
        if (away && this.terrain.medium !== 'surface') {
          this.layBone(i, this.worldRotation[i], this.worldPosition[i], this.a.copy(away).applyQuaternion(this.rootTurn), 1 - figure.ball);
          this.local[i].copy(this.inverse.copy(parentTurn).invert()).multiply(this.worldRotation[i]);
        }
        continue;
      }
      if (i === leg.upper) {
        this.poseLeg(leg, state, parentTurn, size, scale, figure.air);
        if (this.bent && (!leg.carries || leg.holds)) this.bendLeg(leg, parentTurn);
      }
      const world = i === leg.upper ? this.ikUpper : i === leg.lower ? this.ikLower : this.ikFoot;
      this.worldRotation[i].copy(world);
      this.local[i].copy(this.inverse.copy(parentTurn).invert()).multiply(world);
    }
  }

  /** Turns the bones of a leg that hangs by what somebody has given its joints: each one in the frame of the bone that carries it. */
  private bendLeg(leg: LegRig, parentTurn: Quaternion): void {
    const [tu, tl, tf] = [this.turns[leg.upper], this.turns[leg.lower], this.turns[leg.foot]];
    if (!tu && !tl && !tf) return;
    const { ikUpper, ikLower, ikFoot, q, inverse } = this;
    // The lower bone as the upper one sees it, and the foot as the lower one does, before anything turns.
    const lower = this.hangLower.copy(inverse.copy(ikUpper).invert()).multiply(ikLower);
    const foot = this.hangUpper.copy(inverse.copy(ikLower).invert()).multiply(ikFoot);
    if (tu) ikUpper.copy(q.copy(parentTurn).multiply(tu).multiply(inverse.copy(parentTurn).invert()).multiply(ikUpper));
    if (tl) lower.premultiply(tl);
    ikLower.copy(ikUpper).multiply(lower);
    if (tf) foot.premultiply(tf);
    ikFoot.copy(ikLower).multiply(foot);
  }

  /** Lays the sole of a leg onto the ground below its step; in the air it changes smoothly from where it left to where it will land. */
  private findRest(leg: LegRig, p: number, size: number, walks: boolean): void {
    const { terrain, landing, holds, footing: { ground } } = this;
    const { rest, sole } = leg;
    const x = leg.home.x + this.rest[0].x + leg.aside;
    const z = ground + leg.home.z + this.rest[0].z;
    if (walks) holdsAt(p, this.figure.gait, holds);
    if (walks && holds.share >= 0) {
      const share = smooth(holds.share);
      restOn(terrain, x, z + holds.from * size, sole, rest);
      restOn(terrain, x, z + holds.to * size, sole, landing);
      rest.y += (landing.y - rest.y) * share;
      rest.across += (landing.across - rest.across) * share;
      rest.along += (landing.along - rest.along) * share;
    } else restOn(terrain, x, z + leg.step.z * size, sole, rest);
    rest.y -= terrain.base(ground);
  }

  /** Height and lean of the ground on which the creature stands or lies, as a plane through its feet or below its belly. */
  private findSlope(level: boolean): void {
    const { slope, terrain, extent, under, footing: { ground } } = this;
    slope.y = slope.x = slope.z = 0;
    if (level) return;
    let [n, sx, sz, sy, sxx, szz, sxz, sxy, szy] = [0, 0, 0, 0, 0, 0, 0, 0, 0];
    const add = (x: number, z: number, y: number) => {
      n++; sx += x; sz += z; sy += y; sxx += x * x; szz += z * z; sxz += x * z; sxy += x * y; szy += z * y;
    };
    const lies = (x: number, z: number) => add(x, z, restOn(terrain, x + this.rest[0].x, ground + z + this.rest[0].z, LYING, under).y - terrain.base(ground));
    for (const leg of this.legs) if (leg.carries) add(leg.home.x, leg.home.z, leg.rest.y);
    if (n === 0 || this.stand.tipped > 0) {
      lies(0, extent.front - this.rest[0].z);
      lies(0, extent.back - this.rest[0].z);
      lies(extent.left - this.rest[0].x, 0);
      lies(extent.right - this.rest[0].x, 0);
    }
    const [mx, mz, my] = [sx / n, sz / n, sy / n];
    // Little evidence gives little lean.
    const [vxx, vzz, vxz] = [sxx / n - mx * mx + 0.08, szz / n - mz * mz + 0.08, sxz / n - mx * mz];
    const [cx, cz] = [sxy / n - mx * my, szy / n - mz * my];
    const det = vxx * vzz - vxz * vxz;
    slope.x = Math.min(STEEPEST, Math.max(-STEEPEST, (cx * vzz - cz * vxz) / det));
    slope.z = Math.min(STEEPEST, Math.max(-STEEPEST, (cz * vxx - cx * vxz) / det));
    slope.y = my - slope.x * mx - slope.z * mz;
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
    // On its way it does not pass through the ground: one that ends up on its side rolls over instead.
    const low = this.lowest(1, 1);
    if (low < 0) for (const place of this.worldPosition) place.y -= low * Math.min(1, share * 5);
  }

  /** Where the ankle of a carrying leg is at the moment, on the ground or above it, and in `ikFoot` how the foot lies. */
  private footTarget(leg: LegRig, size: number, scale: number, out: Vector3): Vector3 {
    const { rest } = leg;
    const { rise } = this.figure.gait;
    const turn = this.ikFoot;
    if (rest.across === 0 && rest.along === 0) turn.identity();
    else turn.setFromUnitVectors(Y, out.set(-rest.across, 1, -rest.along).normalize());
    // Toes hang while the foot leaves the ground and rise before it lands; the ankle goes up as far as they would dip into it.
    const height = (0.1 + 0.25 * rise) * scale * Math.min(1.4, (leg.l1 + leg.l2) / LEG_LENGTH + 0.3);
    const lift = leg.lift * Math.min(1, leg.room / (height + 0.43 * leg.toe));
    const tilt = lift > 0 ? 0.45 * lift * (1 - 1.4 * smoothstep(-0.25, 0.25, leg.step.z)) : 0;
    if (tilt !== 0) turn.multiply(this.q.setFromAxisAngle(X, tilt));
    const dip = tilt > 0 ? Math.sin(tilt) * leg.toe : -Math.sin(tilt) * leg.heel;
    out.copy(leg.ankle).applyQuaternion(turn);
    turn.multiply(leg.level);
    out.add(leg.home).add(this.rest[0]).sub(this.a2.set(0, this.rest[0].y, 0));
    out.x += leg.aside;
    out.z += leg.step.z * size;
    const put = this.bent ? this.steps.get(leg) : undefined;
    if (put) out.add(put);
    // In a flight the feet stay below the body.
    out.y += rest.y + dip + lift * height + this.hop * 0.92;
    return out;
  }
  private readonly a2 = new Vector3();

  /** Height of the body in a flight between steps. */
  private hop = 0;
  private readonly hangUpper = new Quaternion();
  private readonly hangLower = new Quaternion();
  private readonly laid = new Quaternion();

  /** Fills `ikUpper`, `ikLower` and `ikFoot` with the turns of one leg in the world. */
  private poseLeg(leg: LegRig, state: MotionState, parentTurn: Quaternion, size: number, scale: number, air: number): void {
    const hip = this.worldPosition[leg.upper];
    const { figure, limb } = this;
    if (leg.holds) {
      // Stiff enough to stand on, loose enough to show that it is a leg.
      const give = 0.25 * air * (1 - figure.ball) * Math.sin((state.time + leg.seed) * 5);
      this.ikUpper.copy(parentTurn).multiply(this.q.setFromAxisAngle(leg.restAxis, give));
      this.ikLower.copy(this.ikUpper).multiply(this.q.setFromAxisAngle(leg.restAxis, -1.6 * give));
      this.ikFoot.copy(this.ikLower);
      return;
    }
    const hanging = leg.carries ? air : 1;
    if (hanging < 1) this.solve(leg, hip, this.footTarget(leg, size, scale, this.target));
    if (hanging === 0) return;
    figure.limb(state, leg.side, leg.seed, leg.fore, limb);
    if (!leg.carries && air < 1) {
      // An arm that carries nothing swings with the steps and hangs still otherwise; only in the air everything kicks.
      const walking = figure.gait.share * (1 - air);
      const beat = state.phase * Math.PI * 2 + (leg.hip.x < 0 ? Math.PI : 0) + leg.seed * 0.3;
      const calm = (state.time + leg.seed) * 0.4 * Math.PI * 2;
      limb.swing += walking * 0.42 * Math.sin(beat) + (1 - walking) * (1 - air) * 0.06 * Math.sin(calm);
      limb.bend += 0.3 * (1 - air) + walking * 0.3 * Math.max(0, Math.sin(beat + 0.8));
    } else if (air > 0 && air < 1 && leg.carries) {
      // Its share of the ground is in the steps.
      for (const key of ['back', 'out', 'swing', 'bend'] as const) limb[key] /= air;
    }
    const bend = Math.min(limb.bend, Math.max(0.1, MAX_FOLD - leg.flex));
    // First the whole leg points somewhere, then it swings and folds in its own plane.
    const aside = leg.side === 0 ? (leg.piece.index % 2 ? 0.7 : -0.7) : leg.side;
    const [back, out] = [Math.min(1, Math.max(0, limb.back)), Math.min(1, Math.max(0, limb.out))];
    const upper = this.hangUpper.copy(parentTurn);
    if (back > 0 || out > 0) {
      const aim = this.a.copy(leg.restLine).multiplyScalar(1 - Math.max(back, out)).add(this.b.set(out * aside, -0.25 * (back + out * (1 - out)), -back)).normalize();
      upper.multiply(this.q.setFromUnitVectors(leg.restLine, aim));
    }
    upper.multiply(this.q.setFromAxisAngle(leg.restAxis, limb.swing - 0.35 * bend));
    if (leg.tuck > 0 && air < 1) {
      const over = this.a.copy(leg.restLine).applyQuaternion(parentTurn).cross(DOWN);
      if (over.lengthSq() > 0.0025) upper.premultiply(this.q.setFromAxisAngle(over.normalize(), -leg.tuck * (1 - air)));
    }
    const lower = this.hangLower.copy(upper).multiply(this.q.setFromAxisAngle(leg.restAxis, bend));
    if (hanging >= 1) {
      this.ikUpper.copy(upper);
      this.ikLower.copy(lower);
      this.ikFoot.copy(lower);
    } else {
      this.ikUpper.slerp(upper, hanging);
      this.ikLower.slerp(lower, hanging);
      // Toes only begin to hang once the foot has left the ground.
      this.ikFoot.slerp(lower, hanging ** 2);
    }
    // What hangs in the way of the ground is bent aside, except in a somersault, where legs are a part of the ball.
    if (figure.ball >= 1 || this.terrain.medium === 'surface') return;
    const soft = 1 - figure.ball;
    const away = this.b.copy(this.limp[leg.upper]!).applyQuaternion(this.rootTurn);
    const at = this.c.copy(hip);
    this.layBone(leg.upper, this.ikUpper, at, away, soft);
    at.add(this.a.copy(this.offsets[leg.lower]).applyQuaternion(this.ikUpper));
    this.layBone(leg.lower, this.ikLower, at, away, soft);
    at.add(this.a.copy(this.offsets[leg.foot]).applyQuaternion(this.ikLower));
    this.layBone(leg.foot, this.ikFoot, at, away, soft);
  }

  /**
   * Bends a bone out of the ground. A tail that swings from one side of the body to the other below it would have to jump, so
   * the bend follows with a short delay whenever pictures come one after the other.
   */
  private layBone(bone: number, turn: Quaternion, place: Vector3, away: Vector3, share: number): void {
    const wanted = this.footing.lay(bone, this.laid.copy(turn), place, away, this.sunk[bone]).multiply(this.unlaid.copy(turn).invert());
    if (share < 1) wanted.slerp(this.unlaid.identity(), 1 - share);
    const now = this.bends[bone];
    if (now) {
      now.copy(this.bendsBefore[bone]!).slerp(wanted, this.yielding);
      // Whoever falls on it leaves it no time.
      const deep = this.yielding < 1 ? -this.footing.lowest(bone, this.unlaid.copy(turn).premultiply(now), place) - this.sunk[bone] : 0;
      if (deep > 0.12) now.slerp(wanted, smoothstep(0.12, 0.4, deep) * share);
    }
    turn.premultiply(now ?? wanted);
  }
  private readonly unlaid = new Quaternion();
  /** Bends of the last picture and of this one, and how much of the way between the pose and a new bend one picture goes. */
  private readonly bends: (Quaternion | undefined)[] = [];
  private readonly bendsBefore: (Quaternion | undefined)[] = [];
  private yielding = 1;
  private posedAt = NaN;

  /** Two bones between hip and ankle: the knee keeps its side, and points up when the leg stands out. */
  private solve(leg: LegRig, hip: Vector3, ankle: Vector3): void {
    const line = this.a.copy(ankle).sub(hip);
    const longest = (leg.l1 + leg.l2) * 0.999;
    const length = Math.min(longest, Math.max(Math.min((leg.l1 + leg.l2) * SHORTEST, leg.natural * 0.8), Math.abs(leg.l1 - leg.l2) * 1.02 + 1e-3, line.length()));
    if (line.lengthSq() < 1e-8) line.copy(DOWN);
    line.normalize();
    // The knee comes along with the leg and rises with it.
    const swing = this.q.setFromUnitVectors(leg.restLine, line);
    // Mostly it stays where it is: a foot that passes close below its hip would whirl it around otherwise.
    const pole = this.b.copy(leg.restKnee).applyQuaternion(swing).multiplyScalar(0.3).addScaledVector(leg.restKnee, 0.7);
    // Where the leg points to the same side as its knee, that side says nothing any more: up decides.
    pole.y += 2 * line.dot(leg.restKnee) ** 2;
    // Legs that stand far out keep their knees up; the way of a single step does not matter, or the knee would dance.
    const out = leg.splay;
    if (out > 0) pole.lerp(this.c.set(0, 1, 0), out * 0.85);
    pole.addScaledVector(line, -pole.dot(line));
    if (pole.lengthSq() < 1e-6) pole.copy(leg.restKnee).applyQuaternion(swing);
    pole.normalize();
    const cos = Math.min(1, Math.max(-1, (leg.l1 * leg.l1 + length * length - leg.l2 * leg.l2) / (2 * leg.l1 * length)));
    const sin = Math.sqrt(1 - cos * cos);
    // A knee that points down gives way before it meets the ground.
    const knee = hip.y + leg.l1 * (line.y * cos + pole.y * sin);
    const lift = smoothstep(0.35, 0.1, knee);
    if (lift > 0) {
      pole.lerp(this.c.set(0, 1, 0), lift);
      pole.addScaledVector(line, -pole.dot(line));
      if (pole.lengthSq() < 1e-6) pole.copy(leg.restKnee).applyQuaternion(swing);
      pole.normalize();
    }
    // Whatever turns it around at once, such as a foot right below a low hip, it follows within a few pictures.
    if (this.yielding < 1) {
      pole.lerpVectors(leg.poleBefore, pole, 1 - (1 - this.yielding) ** 0.35);
      pole.addScaledVector(line, -pole.dot(line));
      if (pole.lengthSq() < 1e-4) pole.copy(leg.restKnee).applyQuaternion(swing);
      pole.normalize();
    }
    leg.pole.copy(pole);
    const thigh = this.c.copy(line).multiplyScalar(cos).addScaledVector(pole, sin);
    this.knee.copy(hip).addScaledVector(thigh, leg.l1);
    const shin = this.e.copy(hip).addScaledVector(line, length).sub(this.knee).normalize();
    // Axis of the knee: at right angles to the plane of the leg, on the same side as at rest.
    const axis = this.b.copy(pole).cross(line).normalize();
    align(leg.restU, leg.restAxis, thigh.normalize(), axis, this.ikUpper);
    align(leg.restV, leg.restAxis, shin, axis, this.ikLower);
  }
}

/** Area of a sole on the ground. A foot that is plugged in the wrong way round may point anywhere, so it counts as round then. */
function soleBelow(piece: Piece, foot: number, contact: readonly [number, number, number]): Sole {
  const { view } = piece.def;
  const ankle = Math.max(0.05, view.bones[foot].rest[1] - contact[1]);
  const { front, back, side, give } = soleOf(view, foot, contact, ankle);
  const ahead = new Vector3(0, 0, 1).applyQuaternion(new Quaternion(...piece.turn)).setY(0).normalize();
  const [f, b, w] = ahead.z > 0.8 ? [front, back, side] : [Math.max(front, side), Math.max(front, side), Math.max(front, side)];
  return { front: f * piece.scale, back: b * piece.scale, side: w * piece.scale, give };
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
