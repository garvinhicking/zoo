import {
  FOOT_SLOTS, LEG_SLOTS, canCarry, catalog, footOf, isBare, partAt, type FootSlot, type JointId, type LegSlot, type Pose, type Selection, type Shaping, type SlotId, type SpeciesId, type Vec3,
} from '../catalog';
import { AT_LIMIT, AT_STEPS, WAY_LIMIT, WAY_STEPS, packUp, sizeFor, type Clay, type ClayStroke } from '../clay/clay';
import { partBoxes, radiusOn, sweepOf, toBox } from '../clay/warp';
import { LEG_LENGTH } from '../skeleton/body';
import { buildSkeleton, type Skeleton } from '../skeleton/build';
import { HANGING, type Frame } from '../skeleton/frame';
import { clayParts } from './clay';
import { pieceDef, type PieceDef } from './donor';
import { IDENTITY, add, arc, axisAngle, dot, inverse, mirrorX, multiply, rotate, scale, sub, unit, type Quat } from './math';
import { MAX_SCALE, MIN_SCALE, repairPlan, tidyHole, type PotatoKind, type PotatoPart, type PotatoPlan } from './plan';
import { MOST_SHIFT, SHIFT, STEP, clayPart, jointKey, tidyKneading, tidyPlanPose, tidyPlanWeights, withExtras } from './posture';
import { buildPotatoSkeleton, holeAt, toWorld, type Piece } from './skeleton';

/**
 * An animal of the normal mode as a plan of the workshop, so that it can be built on there. The animal is built as usual
 * and every part of the plan is put where the animal has it: the same place, the same direction, the same size.
 *
 * A plan knows less than an animal. It has one belly of one species where the animal has chest, belly and rump, one size
 * per part instead of length and width, no hair, and a belly that stands as its species stands. Whatever does not come
 * along is named in `lost`, so that the game can say so.
 */
export interface Animal {
  selection: Selection;
  shaping: Shaping;
}

/** What a plan cannot keep of an animal. */
export const LOSSES = ['torso', 'stance', 'sizes', 'hair', 'pose', 'weights', 'clay'] as const;
export type Loss = (typeof LOSSES)[number];

export interface Translated {
  plan: PotatoPlan;
  lost: Loss[];
}

const RAD = Math.PI / 180;
const X_AXIS: Vec3 = [1, 0, 0];
const TORSO = ['chest', 'belly', 'rump'] as const;
/** Parts of a face that a head of the workshop brings along. */
const FACE = ['mouth', 'nose', 'eyes', 'earLeft', 'earRight', 'horns'] as const;
/** Sizes that differ by less than this share look the same. */
const SAME_SIZE = 0.06;
/** Length and width that differ by more than this share cannot both be kept by one size. */
const UNEVEN = 0.14;
/** Hair shorter than this is not missed, in metres. */
const SHORT_HAIR = 0.12;
/** A head turns with its neck at most this far, in radians; the rest is made up by its place. */
const NECK_TURN = 0.45;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const sized = (value: number) => Math.round(clamp(value, MIN_SCALE, MAX_SCALE) * 100) / 100;
const pitched = (angle: number): Quat => (Math.abs(angle) < 1e-6 ? IDENTITY : axisAngle(X_AXIS, -angle));
const sizeOf = (shaping: Shaping, slot: SlotId) => shaping.sizes[slot] ?? { length: 1, width: 1 };

/** A part of the plan as it is built, see `Piece`, and how the animal is turned into it. */
interface Seat {
  id: string;
  def: PieceDef;
  turn: Quat;
  origin: Vec3;
  scale: number;
  mirrored: false;
  /** Turn from the animal as it is built to the creature, for whatever sits on this part. */
  rel: Quat;
  /** Where the plug lies in the animal. */
  from: Vec3;
  twin: boolean;
}

/** How large a part of the animal is compared to the same part of its species. */
function ratio(now: Frame | undefined, natural: Frame | undefined): number {
  if (!now || !natural) return 1;
  const [l, w] = [now.length / natural.length, now.width / natural.width];
  switch (now.kind) {
    case 'leg': return l;
    case 'chain': return l ** 0.65 * w ** 0.35;
    case 'ear': return Math.sqrt(l * w);
    case 'mouth': return Math.cbrt(w * w * l);
    default: return w;
  }
}

/** Half the width of the three parts of a torso, in metres. */
function girth({ shapes }: Pick<Skeleton, 'shapes'>): number {
  let sum = 0;
  for (const part of TORSO) sum += Math.max(0.01, ...shapes.filter((shape) => shape.part === part).map((shape) => (shape.kind === 'capsule' ? Math.max(...shape.radii) : shape.radii[0])));
  return sum / TORSO.length;
}

const boneOf = ({ bones }: Pick<Skeleton, 'bones'>, name: string) => bones.find((bone) => bone.name === name);
const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/** The species whose belly stands for the torso of the animal: the one that stands like it, then the most frequent one. */
function torsoSpecies(selection: Selection, pitch: number): SpeciesId {
  const count = new Map<SpeciesId, number>();
  for (const slot of TORSO) count.set(selection[slot], (count.get(selection[slot]) ?? 0) + (slot === 'belly' ? 1.1 : 1));
  let [best, most] = [selection.belly, -Infinity];
  for (const [species, share] of count) {
    const own = pieceDef('body', species)?.pitch ?? 0;
    const score = share + (Math.abs(own - pitch) < 0.18 ? 1.5 : 0);
    if (score > most) [best, most] = [species, score];
  }
  return best;
}

/** What a species has at a place, or nothing. */
const formAt = (selection: Selection, shaping: Shaping, slot: SlotId): string => {
  if (shaping.removed.includes(slot)) return '';
  const part = catalog[selection[slot]].parts[slot];
  return isBare(part) || (slot === 'horns' && part.bones.length === 0) ? '' : selection[slot];
};

/**
 * Translates an animal into a plan. Never throws for an animal that the game can show.
 *
 * Arms hang down in every picture of an animal, so they are plugged in hanging. A creature of the workshop stands on every
 * leg that reaches the ground, though: one with long arms leans on them, as the ready creature of its species does too.
 */
export function planOfAnimal({ selection, shaping }: Animal): Translated {
  const lost = new Set<Loss>();
  const animal = buildSkeleton(selection, shaping);

  // --- the belly: one species for chest, belly and rump ---
  const species = torsoSpecies(selection, animal.pitch);
  const body = pieceDef('body', species)!;
  const donor = body.view;
  if (TORSO.some((slot) => selection[slot] !== species)) lost.add('torso');
  // On four feet the way from rump to chest depends on nothing but the sizes of the torso; heights follow the legs.
  const span = (skeleton: Skeleton) => {
    const [chest, pelvis] = [boneOf(skeleton, 'chest')!.rest, boneOf(skeleton, 'pelvis')!.rest];
    return skeleton.stance === 2 ? distance(chest, pelvis) : chest[2] - pelvis[2];
  };
  const long = span(animal) / span(donor);
  const wide = girth(animal) / girth(donor);
  const size = sized(Math.sqrt(long * wide));
  if (Math.abs(Math.log(long / wide)) > UNEVEN && TORSO.some((slot) => shaping.sizes[slot])) lost.add('sizes');

  // The animal as the plan can show it: with that torso, standing as its species stands. Every part is placed as in this one.
  const { stance: _stance, pose, weights, clay, ...rest } = shaping;
  const like: Shaping = {
    ...rest, stance: catalog[species].stance,
    sizes: { ...shaping.sizes, chest: { length: size, width: size }, belly: { length: size, width: size }, rump: { length: size, width: size } },
  };
  const given: Selection = { ...selection, chest: species, belly: species, rump: species };
  const model = buildSkeleton(given, like);
  if (model.stance !== animal.stance) lost.add('stance');
  for (const [slot, { length, width }] of Object.entries(shaping.sizes) as [SlotId, { length: number; width: number }][]) {
    if (!TORSO.includes(slot as 'chest') && !shaping.removed.includes(slot) && Math.abs(Math.log(length / width)) > UNEVEN) lost.add('sizes');
  }
  if (animal.hair.some(({ def, length }) => !def.fine && Math.max(...[def.length].flat()) * length >= SHORT_HAIR)) lost.add('hair');

  const parts: PotatoPart[] = [{ id: '0', kind: 'body', species, scale: size }];
  const root: Seat = { id: '0', def: body, turn: IDENTITY, origin: [0, 0, 0], scale: size, mirrored: false, rel: pitched(body.pitch - model.pitch), from: body.plug, twin: false };
  /** Which piece carries the bones of the animal that begin like this. */
  const owners: { prefix: string; seat: Seat; right?: true }[] = [];
  const seats = new Map<string, Seat>([['0', root]]);
  /** Pieces by the place of the animal that they stand for; `~1` is the copy on the other side. */
  const pieceOf = new Map<SlotId, string>(TORSO.map((slot) => [slot, '0']));
  const ownerOf = (name: string): Seat => {
    for (const { prefix, seat } of owners) if (name === prefix || name.startsWith(`${prefix}.`)) return seat;
    return root;
  };

  /**
   * Plugs a part into the piece that carries `bone` of the animal, so that its plug comes to lie at `at` of the animal and
   * it is turned by `own` against its species.
   */
  const plug = (kind: PotatoKind, of: SpeciesId, options: Pick<PotatoPart, 'flip' | 'bare' | 'mirror'>, bone: string, at: Vec3, own: Quat, wanted: number, upright = false): Seat | null => {
    const def = pieceDef(kind, of, options.flip === true, options.bare === true);
    const carrier = ownerOf(bone);
    const [there, here] = [boneOf(model, bone), boneOf(carrier.def.view, bone)];
    if (!def || !there || !here) return null;
    const origin = add(toWorld(carrier, here.rest), rotate(carrier.rel, sub(at, there.rest)));
    // Legs that carry point down, however the belly lies.
    const rel = upright ? IDENTITY : carrier.rel;
    const turn = multiply(rel, own);
    const hole = tidyHole(holeAt(carrier as unknown as Piece, origin, rotate(turn, def.axis)));
    const dir = unit(rotate(carrier.turn, hole.dir));
    const base = multiply(arc(rotate(carrier.turn, def.axis), dir, rotate(carrier.turn, def.hinge)), carrier.turn);
    const [qx, qy, qz, qw] = multiply(turn, inverse(base));
    const twist = Math.round((2 * Math.atan2(dot([qx, qy, qz], dir), qw)) / RAD);
    const degrees = ((twist % 360) + 360) % 360;
    const id = parts.length.toString(36);
    const amount = sized(wanted);
    parts.push({ id, kind, species: of, on: carrier.id, ...hole, ...(amount !== 1 ? { scale: amount } : {}), ...(degrees ? { turn: degrees } : {}), ...options });
    const seat: Seat = {
      id, def, scale: amount, mirrored: false, rel, from: at, twin: options.mirror === true || carrier.twin,
      turn: multiply(axisAngle(dir, degrees * RAD), base), origin: toWorld(carrier, add(carrier.def.plug, hole.at)),
    };
    seats.set(id, seat);
    return seat;
  };
  const natural = (of: SpeciesId) => pieceDef('body', of)!.view;
  const sameSize = (a: SlotId, b: SlotId) => {
    const [p, q] = [sizeOf(shaping, a), sizeOf(shaping, b)];
    return Math.abs(p.length - q.length) < SAME_SIZE && Math.abs(p.width - q.width) < SAME_SIZE;
  };
  const present = (slot: SlotId) => !shaping.removed.includes(slot);

  // --- legs, arms and fins, with their feet ---
  const footIsOwn = (leg: LegSlot) => {
    const foot = footOf(leg);
    const { length, width } = sizeOf(shaping, foot);
    return present(foot) && selection[foot] === selection[leg] && !shaping.swapped?.includes(foot) && Math.abs(length - 1) < SAME_SIZE && Math.abs(width - 1) < SAME_SIZE;
  };
  const hasFoot = (leg: LegSlot) => present(footOf(leg)) && canCarry(footOf(leg), selection, shaping) && partAt(footOf(leg), selection, shaping).foot !== undefined;
  const sameLegs = (a: LegSlot, b: LegSlot) =>
    present(a) && present(b) && selection[a] === selection[b] && sameSize(a, b) && hasFoot(a) === hasFoot(b) && footIsOwn(a) === footIsOwn(b)
    && (footIsOwn(a) || !hasFoot(a) || (selection[footOf(a)] === selection[footOf(b)] && sameSize(footOf(a), footOf(b)) && shaping.swapped?.includes(footOf(a)) === shaping.swapped?.includes(footOf(b))));
  for (const end of ['Front', 'Hind'] as const) {
    const [left, right] = [`leg${end}Left`, `leg${end}Right`] as [LegSlot, LegSlot];
    const both = sameLegs(left, right);
    for (const slot of both ? [left] : [left, right]) {
      const first = model.bones.find((bone) => bone.name.startsWith(`${slot}.`));
      if (!present(slot) || !first) continue;
      const flip = slot === right;
      const bare = !footIsOwn(slot) && catalog[selection[slot]].parts[slot].end !== undefined;
      const kind = `leg${end}` as PotatoKind;
      const options = { ...(flip && { flip: true as const }), ...(bare && { bare: true as const }), ...(both && { mirror: true as const }) };
      const def = pieceDef(kind, selection[slot], flip, bare);
      if (!def) continue;
      const own = natural(selection[slot]);
      // A leg keeps its line from hip to ankle: an arm that carries here stands, a leg that hangs here is spread like an arm.
      const [a, b] = [model.legs[slot], own.legs[slot]];
      const line = (skeleton: Skeleton, leg: typeof a) => unit(sub(skeleton.bones[leg.foot].rest, skeleton.bones[leg.upper].rest), [0, -1, 0]);
      const carries = model.legSlots.includes(slot);
      // An arm is built spread from the body and hangs down in every picture of the animal; it is plugged in as it hangs.
      const spread = model.frames[slot]?.spread ?? 0;
      const hung = !carries && spread > HANGING ? axisAngle([0, 0, 1], (flip ? 1 : -1) * (spread - HANGING)) : IDENTITY;
      const turn = a && b && def.leg ? multiply(hung, arc(line(own, b), line(model, a))) : IDENTITY;
      const seat = plug(kind, selection[slot], options, model.bones[first.parent].name, first.rest, turn, ratio(model.frames[slot], own.frames[slot]), carries);
      if (!seat) continue;
      owners.push({ prefix: slot, seat });
      pieceOf.set(slot, seat.id);
      if (both) pieceOf.set(right, `${seat.id}~1`);
      if (footIsOwn(slot)) {
        pieceOf.set(footOf(slot), seat.id);
        if (both) pieceOf.set(footOf(right), `${seat.id}~1`);
      }
      if (!bare || !hasFoot(slot)) continue;
      // A foot of its own: of another species, of the other end of its species or of another size.
      const footSlot = footOf(slot);
      const swapped = shaping.swapped?.includes(footSlot) === true;
      const footKind = `foot${(end === 'Front') !== swapped ? 'Front' : 'Hind'}` as PotatoKind;
      const theirs = natural(selection[footSlot]);
      const theirSlot = (swapped ? FOOT_SLOTS[(FOOT_SLOTS.indexOf(footSlot) + 2) % 4] : footSlot) as FootSlot;
      const footDef = pieceDef(footKind, selection[footSlot], flip);
      const [now, was] = [model.frames[footSlot], theirs.frames[theirSlot]];
      if (!footDef || !now || !was) continue;
      const amount = ratio(now, was);
      const ankle = `${slot}.foot`;
      const at = carries ? add(now.origin, scale(sub(footDef.plug, was.origin), amount)) : boneOf(model, ankle)!.rest;
      const foot = plug(footKind, selection[footSlot], flip ? { flip: true } : {}, ankle, at, IDENTITY, amount, carries);
      if (!foot) continue;
      pieceOf.set(footSlot, foot.id);
      if (both) pieceOf.set(footOf(right), `${foot.id}~1`);
    }
  }

  // --- head: as one part if everything on it belongs to its species, else a skull with a face of single parts ---
  const whole = FACE.every((slot) => formAt(selection, shaping, slot) === formAt({ ...selection, [slot]: selection.head }, { ...shaping, removed: [] }, slot) && (formAt(selection, shaping, slot) === '' || sameSize(slot, 'head')));
  {
    const own = natural(selection.head);
    const [neck, head] = [boneOf(model, 'neck')!.rest, boneOf(model, 'head')!.rest];
    const [theirNeck, theirHead] = [boneOf(own, 'neck')!.rest, boneOf(own, 'head')!.rest];
    const lean = (from: Vec3, to: Vec3) => Math.atan2(to[1] - from[1], to[2] - from[2]);
    // A neck that leans otherwise than that of its species takes the head along a little; the head itself stays where the animal has it.
    const far = distance(neck, head) > 0.05 && distance(theirNeck, theirHead) > 0.05;
    const turn = far ? clamp(lean(neck, head) - lean(theirNeck, theirHead), -NECK_TURN, NECK_TURN) : 0;
    const amount = sized(ratio(model.frames.head, own.frames.head));
    const at = sub(head, rotate(pitched(turn), scale(sub(theirHead, theirNeck), amount)));
    const seat = plug(whole ? 'head' : 'skull', selection.head, {}, 'chest', at, pitched(turn), amount);
    if (seat) {
      for (const prefix of ['neck', 'nape', 'head', ...(whole ? [...FACE, 'tongue'] : [])]) owners.push({ prefix, seat });
      pieceOf.set('head', seat.id);
      if (whole) for (const slot of FACE) pieceOf.set(slot, seat.id);
    }
  }
  /** A single part at a place of the animal, where the animal has it. */
  const single = (kind: PotatoKind, slot: SlotId, options: Pick<PotatoPart, 'flip' | 'mirror'> = {}, prefix: string = slot): Seat | null => {
    const of = selection[slot];
    const def = pieceDef(kind, of, options.flip === true);
    const first = model.bones.find((bone) => bone.name.startsWith(`${prefix}.`));
    const [now, was] = [model.frames[slot], natural(of).frames[slot]];
    if (!def || !first || !present(slot)) return null;
    const amount = ratio(now, was);
    const theirs = boneOf(def.view, first.name);
    // The plug of most parts is the origin of their frame; that of eyes and wings is their first bone.
    const at = theirs && distance(theirs.rest, def.plug) < 1e-9 ? first.rest : now && was ? add(now.origin, scale(sub(def.plug, was.origin), amount)) : first.rest;
    const seat = plug(kind, of, options, model.bones[first.parent].name, at, pitched((now?.pitch ?? 0) - (was?.pitch ?? 0)), amount);
    if (!seat) return null;
    pieceOf.set(slot, seat.id);
    return seat;
  };
  if (!whole) {
    const mouth = single('mouth', 'mouth');
    if (mouth) for (const prefix of ['mouth', 'tongue']) owners.push({ prefix, seat: mouth });
    single('nose', 'nose');
    single('eye', 'eyes', { mirror: true });
    const ears = formAt(selection, shaping, 'earLeft') === formAt(selection, shaping, 'earRight') && sameSize('earLeft', 'earRight');
    const left = single('ear', 'earLeft', ears ? { mirror: true } : {});
    if (ears && left) pieceOf.set('earRight', `${left.id}~1`);
    if (!ears) single('ear', 'earRight', { flip: true });
    single('horns', 'horns');
  }
  single('tail', 'tail');
  const wing = single('wing', 'wings', { mirror: true });

  let plan = repairPlan({ parts });

  // --- joints, weights and clay ---
  const extras = { pose: poseOf(pose, model, animal, pieceOf, wing?.id, lost), weights: weightsOf(weights, pieceOf, wing?.id, lost), kneading: undefined as Clay | undefined };
  if (clay && clay.length > 0) {
    extras.kneading = clayOf(clay, animal, plan, seats, pieceOf);
    if ((extras.kneading?.length ?? 0) < clay.length) lost.add('clay');
  }
  plan = withExtras(plan, { pose: tidyPlanPose(extras.pose), weights: tidyPlanWeights(extras.weights), kneading: tidyKneading(extras.kneading) });
  return { plan, lost: LOSSES.filter((loss) => lost.has(loss)) };
}

/** No bone of a tail or trunk turns further than this against the one before, as in `PostureRig`. */
const SHARPEST = 62;
/** Arms are built spread from the body; their elbows fold around this line. */
const ARM_SPREAD = 0.65;

/** Joints of an animal as joints of the pieces that stand for its parts. */
function poseOf(pose: Pose | undefined, model: Skeleton, animal: Skeleton, pieceOf: Map<SlotId, string>, wing: string | undefined, lost: Set<Loss>): Record<string, Vec3> | undefined {
  if (!pose || Object.keys(pose).length === 0) return undefined;
  // Feet and arms mean something else once the animal stands otherwise.
  if (model.stance !== animal.stance) return void lost.add('pose');
  const out: Record<string, Vec3> = {};
  const used = new Set<JointId>();
  const names = model.bones.map((bone) => bone.name);
  const turn = (piece: string | undefined, bone: string, drives: readonly (readonly [JointId, number])[], hinge?: Vec3) => {
    if (piece === undefined || !names.includes(bone)) return;
    let v: Vec3 = [0, 0, 0];
    for (const [joint, share] of drives) {
      const value = pose[joint];
      if (!value) continue;
      used.add(joint);
      v = add(v, scale(value, share));
    }
    const angle = Math.hypot(...v);
    if (angle < 1e-6) return;
    if (hinge) v = scale(hinge, -v[0]);
    else if ((drives.length > 1 || drives[0][1] !== 1) && angle > SHARPEST) v = scale(v, SHARPEST / angle);
    out[jointKey(piece, bone)] = v;
  };
  turn('0', 'spine', [['back', 1]]);
  for (const name of ['neck', 'nape', 'head'] as const) turn(pieceOf.get('head'), name, [[name, 1]]);
  const chain = (slot: SlotId, joints: readonly [JointId, JointId, JointId]) => {
    const bones = names.filter((name) => name.startsWith(`${slot}.seg`));
    bones.forEach((bone, i) => turn(pieceOf.get(slot), bone, joints.flatMap((joint, k): [JointId, number][] => {
      const overlap = Math.min((i + 1) / bones.length, (k + 1) / 3) - Math.max(i / bones.length, k / 3);
      return overlap > 1e-6 ? [[joint, overlap * 3]] : [];
    })));
  };
  chain('tail', ['tail0', 'tail1', 'tail2']);
  chain('nose', ['trunk0', 'trunk1', 'trunk2']);
  for (const [side, letter] of [['Left', 'L'], ['Right', 'R']] as const) {
    const ear = pieceOf.get(`ear${side}`);
    turn(ear, `ear${side}.base`, [[`ear${side}`, 0.65]]);
    turn(ear, `ear${side}.tip`, [[`ear${side}`, 0.5]]);
    const piece = wing === undefined ? undefined : side === 'Left' ? wing : `${wing}~1`;
    turn(piece, `wings.arm${letter}`, [[`wing${side}`, 1]]);
    turn(piece, `wings.hand${letter}`, [[`wingTip${side}`, 0.65]]);
    turn(piece, `wings.tip${letter}`, [[`wingTip${side}`, 0.45]]);
  }
  let shortest = Infinity;
  for (const slot of LEG_SLOTS) {
    const piece = pieceOf.get(slot);
    const name = slot.slice(3);
    const leg = model.legs[slot];
    if (leg && model.legSlots.includes(slot)) {
      const [a, b, c] = [leg.upper, leg.lower, leg.foot].map((bone) => model.bones[bone].rest);
      shortest = Math.min(shortest, distance(a, b) + distance(b, c));
      const step = pose[`step${name}` as JointId];
      if (step && piece !== undefined) {
        out[jointKey(piece, STEP)] = step;
        used.add(`step${name}` as JointId);
      }
    } else if (leg && slot.startsWith('legFront')) {
      const side = slot.endsWith('Left') ? 1 : -1;
      turn(piece, `${slot}.upper`, [[`arm${name.slice(5)}` as JointId, 1]]);
      turn(piece, `${slot}.lower`, [[`elbow${name.slice(5)}` as JointId, 1]], [Math.cos(ARM_SPREAD), side * Math.sin(ARM_SPREAD), 0]);
    } else {
      turn(piece, `${slot}.upper`, [[`fin${name}` as JointId, 1]]);
    }
  }
  const stands = !model.swims && (model.stance === 2 ? model.legSlots.length > 0 : new Set(model.legSlots.map((slot) => slot.startsWith('legFront'))).size === 2);
  if (pose.torso) {
    const [x, y, z] = pose.torso;
    out[jointKey('0', 'core')] = [stands ? x : 0, y, stands ? z : 0];
    used.add('torso');
  }
  if (pose.body && stands) {
    // Percent of the shortest leg there, centimetres here.
    const metres = (Number.isFinite(shortest) ? shortest * 1.1 : LEG_LENGTH) / 100;
    out[jointKey('0', SHIFT)] = pose.body.map((value) => clamp(value * metres * 100, -MOST_SHIFT, MOST_SHIFT)) as unknown as Vec3;
    used.add('body');
  }
  if ((Object.keys(pose) as JointId[]).some((joint) => !used.has(joint))) lost.add('pose');
  return out;
}

function weightsOf(weights: Shaping['weights'], pieceOf: Map<SlotId, string>, wing: string | undefined, lost: Set<Loss>): Record<string, number> | undefined {
  if (!weights) return undefined;
  const out: Record<string, number> = {};
  for (const [slot, value] of Object.entries(weights) as [SlotId, number][]) {
    if (!value) continue;
    const pieces = slot === 'wings' ? (wing === undefined ? [] : [wing, `${wing}~1`]) : [pieceOf.get(slot)].flatMap((id) => id ?? []);
    if (pieces.length === 0) lost.add('weights');
    // Several places of the animal may share one piece; the heaviest wish counts.
    for (const piece of pieces) if (Math.abs(value) > Math.abs(out[piece] ?? 0)) out[piece] = value;
  }
  return out;
}

/** Strokes of the animal on the pieces that stand for its parts, each at the same place of the skin. */
function clayOf(clay: Clay, animal: Skeleton, plan: PotatoPlan, seats: Map<string, Seat>, pieceOf: Map<SlotId, string>): Clay {
  const boxes = partBoxes(animal);
  const built = buildPotatoSkeleton(plan);
  const lift = built.pieces[0]?.origin[1] ?? 0;
  const there = clayParts(built).boxes;
  const whole = (value: number, limit: number) => Math.round(clamp(value, -limit, limit)) + 0;
  return clay.flatMap((stroke): ClayStroke[] => {
    const piece = pieceOf.get(stroke.part as SlotId);
    const sweep = sweepOf(stroke, boxes);
    const [id, twin] = (piece ?? '').split('~');
    const seat = seats.get(id);
    const box = piece === undefined ? undefined : there.get(clayPart(piece));
    if (!sweep || !seat || !box) return [];
    const side = (v: Vec3): Vec3 => (twin ? mirrorX(v) : v);
    // The same way as the plug of the piece went, from the animal into the creature.
    const moved = (p: Vec3): Vec3 => side(add(seat.origin, rotate(seat.rel, sub(side(p), seat.from))));
    const turned = (v: Vec3): Vec3 => side(rotate(seat.rel, side(v)));
    const [cx, cy, cz] = moved([sweep.cx, sweep.cy, sweep.cz]);
    const at = toBox(box, [cx - box.center[0], cy + lift - box.center[1], cz - box.center[2]]);
    const size = sizeFor(sweep.radius / box.scale);
    const radius = radiusOn(box, size);
    const way = toBox(box, turned([sweep.vx, sweep.vy, sweep.vz])).map((v) => whole((v / radius) * WAY_STEPS, WAY_LIMIT)) as [number, number, number];
    if (way.every((v) => v === 0)) return [];
    const up = stroke.kind === 'pull' ? { up: packUp(...toBox(box, turned([sweep.nx, sweep.ny, sweep.nz]))) } : {};
    return [{ part: clayPart(piece!), kind: stroke.kind, size, at: at.map((v, a) => whole((v / box.half[a]) * AT_STEPS, AT_LIMIT)) as [number, number, number], way, ...up }];
  });
}

const WORDS: Record<Loss, string> = {
  torso: 'der Bauch ist jetzt aus einem Stück',
  stance: 'es steht wie sein Bauch',
  sizes: 'lang und dick gibt es hier nur zusammen',
  hair: 'Haare gibt es hier nicht',
  pose: 'ein paar Gelenke stehen wieder gerade',
  weights: 'manche Gewichte fehlen',
  clay: 'ein Teil der Knete ist glatt',
};

/** One short sentence for children about what did not come along, or nothing. */
export function lossText(lost: readonly Loss[]): string {
  if (lost.length === 0) return '';
  const words = lost.slice(0, 3).map((loss) => WORDS[loss]);
  const list = words.length > 1 ? `${words.slice(0, -1).join(', ')} und ${words[words.length - 1]}` : words[0];
  return `Nicht alles kommt mit: ${list[0].toUpperCase()}${list.slice(1)}.`;
}
