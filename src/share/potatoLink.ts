import { SPECIES_IDS, type Vec3 } from '../catalog/types';
import { DIRECTION_STEPS, PLACE_STEP, compactPlan, fromPlane, fromSquare, isCentred, toPlane, toSquare } from '../potato/compact';
import { readPlan, type PlanProblem } from '../potato/foreign';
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
 * does not know is skipped, so a creature can get new properties without spoiling any link: see `BLOCK`.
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
  /** Reserved for the change `kartoffel-uebernehmen`: joints that were moved, weights, and kneaded skin, each by part and mirrored copy. */
  pose: 2,
  weights: 3,
  kneading: 4,
} as const;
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

/** The part of a link behind the `#`. The same creature always gives the same text. */
export function encodePotato(plan: PotatoPlan, name: string | null = null): string {
  return sealLink([[SECTION.parts, FOR_OLDER_VERSIONS], [SECTION.name, name ? new TextEncoder().encode(cleanText(name)) : []], [SECTION.potato, pack([[BLOCK.plan, packPlan(plan)]])]]);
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
    const read = readPlan(raw);
    return read.ok ? { ...read, name: readName(sections.get(SECTION.name)) } : read;
  } catch {
    return { ok: false, problem: 'damaged' };
  }
}
