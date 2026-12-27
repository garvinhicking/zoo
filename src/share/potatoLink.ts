import { SPECIES_IDS, type Vec3 } from '../catalog/types';
import { DIRECTION_STEPS, PLACE_STEP, compactPlan, fromPlane, fromSquare, isCentred, toPlane, toSquare } from '../potato/compact';
import { CLAY_KINDS, strongest, type Clay } from '../clay/clay';
import { readPlan, type PlanProblem } from '../potato/foreign';
import { clayPart, jointKey, nameOfJoint, pieceOfClay, pieceOfJoint } from '../potato/posture';
import { POTATO_KINDS, type Hole, type PotatoPart, type PotatoPlan } from '../potato/plan';
import { SECTION, SPECIES_CODES, addressOf, cleanText, pack, readName, readSections, sealLink, unsealLink } from './animalLink';

/**
 * A creature of the potato mode in a link. It travels as section 12 of the links for animals, next to its name:
 *
 *   https://…/zoo/#tier1-AEAP…
 *
 * Older versions of the game know nothing about it. For them the link also names one animal of a species that will never
 * exist, so they ask for a newer version instead of calling the link damaged.
 *
 * Section 12 has sections of its own, written like those of the link (number, length, content). Whatever this version
 * does not know is skipped, so a creature can get new properties without spoiling any link: see `BLOCK`. Beside the plan
 * these are the joints that were moved, the weights and the kneaded skin of the normal mode.
 *
 * The plan is a row of bits, the highest of each byte first. Links live forever: never change the meaning of a bit,
 * raise `FORMAT` instead and go on reading the older one.
 *
 *   4 format, 1 whether species come from a table (then 7 its length, 8 for each of them), 12 parts, 8 free holes,
 *   4 bits per coordinate; then every part:
 *   5 kind, species (8, or its place in the table), 1 mirrored, 1 flipped, 1 bare, 1 sized (then 8), 1 turned (then 9)
 *   and, for all but the first, its carrier (as many bits as the parts before it need) and its hole:
 *   1 centred; then y, z and 10 bits of angle, or x, y, z and twice 9 bits of direction.
 *   A free hole is its carrier and its hole.
 */
const FORMAT = 1;
/** Sections within section 12. Only append, never change or reuse a number. All but the plan name parts by their place in it. */
export const BLOCK = {
  plan: 1,
  /** Joints that were moved, weights, and kneaded skin, each by part and mirrored copy, see `packPose`, `packWeights` and `packKneading`. */
  pose: 2,
  weights: 3,
  kneading: 4,
} as const;

/**
 * Names of the joints of a pose; the place in this list is the number in a link. Only append. These are the bones of all
 * donors and what `posture.ts` adds to them. A joint that is missing here would be lost in a link: the test
 * "knows every joint" fails then.
 */
export const JOINT_NAMES = [
  'core', 'step', 'shift', 'pelvis', 'spine', 'chest', 'neck', 'nape', 'head',
  'legFrontLeft.upper', 'legFrontLeft.lower', 'legFrontLeft.foot', 'legFrontLeft.hand', 'legFrontRight.upper', 'legFrontRight.lower', 'legFrontRight.foot', 'legFrontRight.hand',
  'legHindLeft.upper', 'legHindLeft.lower', 'legHindLeft.foot', 'legHindRight.upper', 'legHindRight.lower', 'legHindRight.foot',
  'mouth.jaw', 'mouth.skull', 'mouth.snout', 'mouth.arm1', 'mouth.arm2', 'tongue.t0', 'tongue.t1', 'tongue.t2',
  'nose.seg0', 'nose.seg1', 'nose.seg2', 'nose.seg3', 'nose.seg4', 'nose.seg5', 'nose.tip',
  'earLeft.base', 'earLeft.tip', 'earRight.base', 'earRight.tip', 'eyes.left', 'eyes.leftLid', 'eyes.right', 'eyes.rightLid', 'horns.base',
  'tail.seg0', 'tail.seg1', 'tail.seg2', 'tail.seg3', 'tail.seg4', 'tail.seg5', 'tail.seg6', 'tail.seg7', 'tail.seg8',
  'wings.armL', 'wings.handL', 'wings.tipL', 'wings.armR', 'wings.handR', 'wings.tipR',
] as const;
/** Format of the three blocks beside the plan; a newer one is skipped. */
const EXTRAS_FORMAT = 1;
/** Longest row of mirror images that a piece can name. */
const TWIN_BITS = 5;
/** Section 1 with one slot of a species that is no species, see above. */
export const NO_SPECIES = 255;
const FOR_OLDER_VERSIONS = [1, NO_SPECIES, 0];
/** Letters of the longest link; the largest creature that is read needs about 9,000. */
const MAX_LENGTH = 20_000;
const MIN_SIZE_STEPS = 40;

class BitWriter {
  readonly bytes: number[] = [];
  private free = 0;

  put(value: number, bits: number): void {
    for (let bit = bits - 1; bit >= 0; bit--) {
      if (this.free === 0) {
        this.bytes.push(0);
        this.free = 8;
      }
      this.free--;
      // Not `>>`, which would wrap around beyond 31 bits.
      if (Math.floor(value / 2 ** bit) % 2 === 1) this.bytes[this.bytes.length - 1] |= 1 << this.free;
    }
  }

  flag(value: unknown): void {
    this.put(value ? 1 : 0, 1);
  }
}

class BitReader {
  private at = 0;

  constructor(private readonly bytes: ArrayLike<number>) {}

  /** Throws at the end. */
  take(bits: number): number {
    let value = 0;
    for (let i = 0; i < bits; i++, this.at++) {
      if (this.at >= this.bytes.length * 8) throw new Error('Too short');
      value = value * 2 + ((this.bytes[this.at >> 3] >> (7 - (this.at & 7))) & 1);
    }
    return value;
  }

  flag(): boolean {
    return this.take(1) === 1;
  }

  /** Nothing but the empty rest of the last byte is left. */
  finish(): void {
    if (this.bytes.length * 8 - this.at >= 8) throw new Error('Too long');
    while (this.at < this.bytes.length * 8) if (this.take(1) !== 0) throw new Error('Bad end');
  }
}

/** Bits that tell numbers from 0 to `count - 1` apart. */
const bitsFor = (count: number): number => (count <= 1 ? 0 : 32 - Math.clz32(count - 1));
const steps = (value: number) => Math.round(value / PLACE_STEP);
const metres = (value: number) => Math.round(value * PLACE_STEP * 1000) / 1000 + 0;

/** The plan as bits. */
export function packPlan(given: PotatoPlan): number[] {
  const { parts, holes = [] } = compactPlan(given);
  const out = new BitWriter();
  const table = [...new Set(parts.map(({ species }) => SPECIES_CODES[species]))];
  const short = bitsFor(table.length);
  const tabled = 7 + 8 * table.length + short * parts.length < 8 * parts.length;
  const most = Math.max(0, ...[...parts, ...holes].flatMap(({ at }) => at?.map((value) => Math.abs(steps(value))) ?? []));
  const wide = bitsFor(most + 1) + 1;
  const hole = ({ at, dir }: Hole) => {
    const place = (value: number) => out.put(steps(value) + 2 ** (wide - 1), wide);
    const centred = isCentred({ at, dir });
    out.flag(centred);
    if (!centred) place(at[0]);
    place(at[1]);
    place(at[2]);
    if (centred) out.put(toPlane(dir), 10);
    else for (const value of toSquare(dir)) out.put(value + DIRECTION_STEPS, 9);
  };
  const places = new Map(parts.map(({ id }, i) => [id, i]));
  out.put(FORMAT, 4);
  out.flag(tabled);
  if (tabled) {
    out.put(table.length, 7);
    for (const code of table) out.put(code, 8);
  }
  out.put(parts.length, 12);
  out.put(holes.length, 8);
  out.put(wide, 4);
  parts.forEach((part, i) => {
    const code = SPECIES_CODES[part.species];
    out.put(POTATO_KINDS.indexOf(part.kind), 5);
    out.put(tabled ? table.indexOf(code) : code, tabled ? short : 8);
    for (const flag of [part.mirror, part.flip, part.bare, part.scale]) out.flag(flag);
    if (part.scale) out.put(Math.round(part.scale * 100) - MIN_SIZE_STEPS, 8);
    out.flag(part.turn);
    if (part.turn) out.put(part.turn, 9);
    if (i === 0) return;
    out.put(places.get(part.on!)!, bitsFor(i));
    hole(part as Hole);
  });
  for (const free of holes) {
    out.put(places.get(free.on)!, bitsFor(parts.length));
    hole(free);
  }
  return out.bytes;
}

/** The plan as it was written, still to be checked. Throws if the bits are not a plan; null for a newer format. */
function unpackPlan(bytes: ArrayLike<number>): { version: number; parts: Record<string, unknown>[]; holes: Record<string, unknown>[] } | null {
  const from = new BitReader(bytes);
  if (from.take(4) > FORMAT) return null;
  const table = from.flag() ? Array.from({ length: from.take(7) }, () => from.take(8)) : null;
  const [count, free, wide] = [from.take(12), from.take(8), from.take(4)];
  const short = table && bitsFor(table.length);
  if (count === 0 || wide === 0) throw new Error('Empty');
  const place = () => metres(from.take(wide) - 2 ** (wide - 1));
  const hole = (): Hole => {
    const centred = from.flag();
    const at: Vec3 = [centred ? 0 : place(), place(), place()];
    if (centred) return { at, dir: fromPlane(from.take(10)) };
    const [a, b] = [from.take(9) - DIRECTION_STEPS, from.take(9) - DIRECTION_STEPS];
    if (Math.max(a, b) > DIRECTION_STEPS) throw new Error('Bad direction');
    return { at, dir: fromSquare(a, b) };
  };
  const nameOf = (index: number, others: number) => {
    if (index >= others) throw new Error('Unknown part');
    return index.toString(36);
  };
  const parts = Array.from({ length: count }, (_, i): Partial<Record<keyof PotatoPart, unknown>> => {
    const kind = from.take(5);
    const code = table ? table[from.take(short!)] : from.take(8);
    if (code === undefined) throw new Error('Unknown species');
    const [mirror, flip, bare, sized] = [from.flag(), from.flag(), from.flag(), from.flag()];
    const scale = sized ? (from.take(8) + MIN_SIZE_STEPS) / 100 : undefined;
    const turn = from.flag() ? from.take(9) : undefined;
    return {
      id: i.toString(36), kind: POTATO_KINDS[kind] ?? `unknown ${kind}`, species: SPECIES_IDS.find((id) => SPECIES_CODES[id] === code) ?? `unknown ${code}`,
      mirror, flip, bare, scale, turn, ...(i > 0 && { on: nameOf(from.take(bitsFor(i)), i), ...hole() }),
    };
  });
  const holes = Array.from({ length: free }, (_, i) => ({ id: (count + i).toString(36), on: nameOf(from.take(bitsFor(count)), count), ...hole() }));
  from.finish();
  return { version: 1, parts, holes };
}

/**
 * A piece in bits: its part by its place in the plan, then how many mirror images lie on its way (5 bits) and which they
 * are. All three blocks begin with 4 bits of format and 12 bits for the number of entries.
 */
function putPiece(out: BitWriter, piece: string, parts: number): boolean {
  const [id, twin = ''] = piece.split('~');
  const place = parseInt(id, 36);
  if (!(place < parts) || twin.length >= 2 ** TWIN_BITS) return false;
  out.put(place, bitsFor(parts));
  out.put(twin.length, TWIN_BITS);
  for (const bit of twin) out.flag(bit === '1');
  return true;
}

function takePiece(from: BitReader, parts: number): string {
  const place = from.take(bitsFor(parts));
  const twin = Array.from({ length: from.take(TWIN_BITS) }, () => (from.flag() ? '1' : '0')).join('');
  return place.toString(36) + (twin ? `~${twin}` : '');
}

/** Opens a block: null for one of a format that this version does not know. */
function begin(bytes: ArrayLike<number>): { from: BitReader; count: number } | null {
  const from = new BitReader(bytes);
  return from.take(4) === EXTRAS_FORMAT ? { from, count: from.take(12) } : null;
}

function started(count: number): BitWriter {
  const out = new BitWriter();
  out.put(EXTRAS_FORMAT, 4);
  out.put(count, 12);
  return out;
}

/** Joints: the piece, 8 bits for the name of the joint, 3 bits for the axes that are not zero, 8 bits for each of those. */
function packPose(pose: NonNullable<PotatoPlan['pose']>, parts: number): number[] {
  const entries = Object.entries(pose).filter(([key]) => (JOINT_NAMES as readonly string[]).includes(nameOfJoint(key))).slice(0, 4095);
  const out = started(entries.length);
  for (const [key, value] of entries) {
    putPiece(out, pieceOfJoint(key), parts);
    out.put((JOINT_NAMES as readonly string[]).indexOf(nameOfJoint(key)), 8);
    for (const v of value) out.flag(v !== 0);
    for (const v of value) if (v !== 0) out.put(v + 128, 8);
  }
  return out.bytes;
}

function unpackPose(bytes: ArrayLike<number>, parts: number): Record<string, number[]> | undefined {
  const block = begin(bytes);
  if (!block) return undefined;
  const pose: Record<string, number[]> = {};
  for (let i = 0; i < block.count; i++) {
    const piece = takePiece(block.from, parts);
    const joint = JOINT_NAMES[block.from.take(8)];
    const used = [block.from.flag(), block.from.flag(), block.from.flag()];
    const value = used.map((one) => (one ? block.from.take(8) - 128 : 0));
    // A joint that only a newer version knows.
    if (joint) pose[jointKey(piece, joint)] = value;
  }
  return pose;
}

/** Weights: the piece and 4 bits, the weight plus 4. */
function packWeights(weights: NonNullable<PotatoPlan['weights']>, parts: number): number[] {
  const entries = Object.entries(weights).slice(0, 4095);
  const out = started(entries.length);
  for (const [piece, weight] of entries) {
    putPiece(out, piece, parts);
    out.put(weight + 4, 4);
  }
  return out.bytes;
}

function unpackWeights(bytes: ArrayLike<number>, parts: number): Record<string, number> | undefined {
  const block = begin(bytes);
  if (!block) return undefined;
  return Object.fromEntries(Array.from({ length: block.count }, () => [takePiece(block.from, parts), block.from.take(4) - 4]));
}

/** Clay: the piece, 2 bits kind, 6 size, three times 16 for the place, three times 8 for the way, and twice 8 for the direction of a pull. */
function packKneading(clay: Clay, parts: number): number[] {
  const out = started(clay.length);
  for (const stroke of clay) {
    putPiece(out, pieceOfClay(stroke.part) ?? '0', parts);
    out.put(CLAY_KINDS.indexOf(stroke.kind), 2);
    out.put(stroke.size, 6);
    for (const v of stroke.at) out.put(v + 32768, 16);
    for (const v of stroke.way) out.put(v + 128, 8);
    if (stroke.kind === 'pull') for (const v of stroke.up ?? [0, 0]) out.put(v + 128, 8);
  }
  return out.bytes;
}

function unpackKneading(bytes: ArrayLike<number>, parts: number): unknown[] | undefined {
  const block = begin(bytes);
  if (!block) return undefined;
  const { from } = block;
  return Array.from({ length: block.count }, () => {
    const part = clayPart(takePiece(from, parts));
    const kind = CLAY_KINDS[from.take(2)];
    const size = from.take(6);
    const at = [from.take(16) - 32768, from.take(16) - 32768, from.take(16) - 32768];
    const way = [from.take(8) - 128, from.take(8) - 128, from.take(8) - 128];
    return { part, kind, size, at, way, ...(kind === 'pull' && { up: [from.take(8) - 128, from.take(8) - 128] }) };
  });
}

/** Reads one of the blocks beside the plan. A block that is damaged or newer leaves the creature without it. */
function extra<T>(bytes: Uint8Array | undefined, read: (bytes: ArrayLike<number>) => T | undefined): T | undefined {
  if (!bytes) return undefined;
  try {
    return read(bytes);
  } catch {
    return undefined;
  }
}

/**
 * The part of a link behind the `#`. The same creature always gives the same text. `strokes` leaves out all but the
 * strongest strokes of its clay, for a code that a camera can still read.
 */
export function encodePotato(given: PotatoPlan, name: string | null = null, strokes = Infinity): string {
  const plan = compactPlan(given);
  const count = plan.parts.length;
  const clay = strongest(plan.kneading ?? [], strokes);
  const blocks: [number, number[]][] = [[BLOCK.plan, packPlan(plan)]];
  if (plan.pose) blocks.push([BLOCK.pose, packPose(plan.pose, count)]);
  if (plan.weights) blocks.push([BLOCK.weights, packWeights(plan.weights, count)]);
  if (clay.length > 0) blocks.push([BLOCK.kneading, packKneading(clay, count)]);
  return sealLink([[SECTION.parts, FOR_OLDER_VERSIONS], [SECTION.name, name ? new TextEncoder().encode(cleanText(name)) : []], [SECTION.potato, pack(blocks)]]);
}

export interface SharedPotato {
  url: [string, string];
  /** Strokes of clay that the creature has, and how many of them the address tells. */
  strokes: number;
  told: number;
}

/**
 * Address of a creature that a phone can still read from the screen, if there is one: its weakest strokes of clay are left
 * out until the code fits, as for animals. A creature that is too large even without clay keeps all of it.
 */
export function sharedPotatoUrl(address: string, plan: PotatoPlan, name: string | null, fits: (prefix: string, code: string) => boolean): SharedPotato {
  const strokes = plan.kneading?.length ?? 0;
  const withStrokes = (count: number) => addressOf(address, encodePotato(plan, name, count));
  const whole = withStrokes(strokes);
  if (strokes === 0 || fits(...whole) || !fits(...withStrokes(0))) return { url: whole, strokes, told: strokes };
  let [low, high] = [0, strokes - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (fits(...withStrokes(middle))) low = middle;
    else high = middle - 1;
  }
  return { url: withStrokes(low), strokes, told: low };
}

/** The address that is open right now with a creature behind the `#`, in the two halves that `qrPath` expects. */
export const potatoUrl = (address: string, plan: PotatoPlan, name: string | null): [string, string] => addressOf(address, encodePotato(plan, name));

export type ReadPotatoLink = { ok: true; plan: PotatoPlan; name: string | null; replaced: boolean } | { ok: false; problem: PlanProblem };

/** Reads the part of an address behind the `#`. Null if there is no creature in it, whatever else it may be. */
export function readPotatoLink(hash: string): ReadPotatoLink | null {
  const sections = unsealLink(hash, MAX_LENGTH);
  const packed = sections instanceof Map && sections.get(SECTION.potato);
  if (!packed) return null;
  try {
    const bits = readSections(packed).get(BLOCK.plan);
    // Without a plan that this version knows the rest means nothing.
    const raw = bits && unpackPlan(bits);
    if (!raw) return { ok: false, problem: 'newer' };
    const blocks = readSections(packed);
    const count = raw.parts.length;
    const read = readPlan({
      ...raw,
      pose: extra(blocks.get(BLOCK.pose), (bytes) => unpackPose(bytes, count)),
      weights: extra(blocks.get(BLOCK.weights), (bytes) => unpackWeights(bytes, count)),
      kneading: extra(blocks.get(BLOCK.kneading), (bytes) => unpackKneading(bytes, count)),
    });
    return read.ok ? { ...read, name: readName(sections.get(SECTION.name)) } : read;
  } catch {
    return { ok: false, problem: 'damaged' };
  }
}
