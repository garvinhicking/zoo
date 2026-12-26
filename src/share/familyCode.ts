import { SLOT_IDS, SPECIES_IDS, catalog } from '../catalog';
import { readAnimal, type Animal } from '../save/animal';
import { MAX_RELATIVES, relativesOf, type Family, type Relative } from '../save/ancestry';
import { SECTION, SLOT_CODES, SLOT_COUNT, SPECIES_CODES, animalUrl, cleanText, fromMask, mostFrequent, pack, readName, readSections, sectionsOf, toMask, toStored, toVarint } from './animalLink';
import { isEasyToScan } from './qr';

/**
 * The family of an animal as a section of its link:
 *
 *   number of slots, number of ancestors, both parents, then every ancestor once.
 *
 * Animals are named by their place in the list; 0 stands for one that is not told. An ancestor is a byte of flags and then, as
 * far as the flags say so: both parents, the parts, everything else about its shape, its name. If both parents are in the list
 * as well, the parts only say for every slot from which of them it comes. A natural animal needs no more than its species.
 */
const NAME = { none: 0, text: 1, /** That of its species. */ natural: 2, /** That of another species. */ species: 3 };
const BODY = { none: 0, natural: 1, own: 2, inherited: 3 };
const BODY_SHIFT = 2;
const SHAPED = 16;
const PARENTS = 32;

/** What is told about an ancestor. */
type Told = 'all' | 'name' | 'nothing';

const codesOf = ({ selection }: Animal): number[] => {
  const codes = new Array<number>(SLOT_COUNT).fill(0);
  for (const slot of SLOT_IDS) codes[SLOT_CODES[slot]] = SPECIES_CODES[selection[slot]];
  return codes;
};
const speciesOf = (code: number) => SPECIES_IDS.find((id) => SPECIES_CODES[id] === code);

/** Content of the section, empty if there is nothing to tell. */
export function encodeFamily(family: Family | null, tell: (relative: Relative) => Told = () => 'all'): number[] {
  if (!family) return [];
  const relatives = relativesOf(family, MAX_RELATIVES).filter((relative) => tell(relative) !== 'nothing');
  if (relatives.length === 0) return [];
  const places = new Map(relatives.map((relative, i) => [relative, i + 1]));
  const placeOf = (relative: Relative | null | undefined): number => (relative && places.get(relative)) ?? 0;
  const animalOf = (relative: Relative | null): Animal | null => (relative && placeOf(relative) > 0 && tell(relative) === 'all' ? relative.animal : null);
  const bytes = [SLOT_COUNT, relatives.length, placeOf(family[0]), placeOf(family[1])];
  for (const relative of relatives) {
    let flags = 0;
    const content: number[] = [];
    const parents = [placeOf(relative.parents?.[0]), placeOf(relative.parents?.[1])];
    if (parents[0] || parents[1]) {
      flags |= PARENTS;
      content.push(...parents);
    }
    const animal = animalOf(relative);
    let main = -1;
    if (animal) {
      const own = codesOf(animal);
      main = mostFrequent(own);
      if (own.every((code) => code === main)) {
        flags |= BODY.natural << BODY_SHIFT;
        content.push(main);
      } else {
        const others = own.flatMap((code, slot) => (code === main ? [] : [slot]));
        const plain = [main, ...toMask(others, SLOT_COUNT), ...others.map((slot) => own[slot])];
        const [first, second] = [relative.parents && animalOf(relative.parents[0]), relative.parents && animalOf(relative.parents[1])];
        const inherited = first && second && inheritedParts(own, codesOf(first), codesOf(second));
        const shorter = inherited && inherited.length <= plain.length ? inherited : null;
        flags |= (shorter ? BODY.inherited : BODY.own) << BODY_SHIFT;
        content.push(...(shorter ?? plain));
      }
      const shape = pack(sectionsOf(animal).slice(1));
      if (shape.length > 0) {
        flags |= SHAPED;
        content.push(...toVarint(shape.length), ...shape);
      }
    }
    const name = cleanText(relative.name ?? '');
    const species = name ? SPECIES_IDS.find((id) => catalog[id].label === name) : undefined;
    if (species && SPECIES_CODES[species] === main) {
      flags |= NAME.natural;
    } else if (species) {
      flags |= NAME.species;
      content.push(SPECIES_CODES[species]);
    } else if (name) {
      flags |= NAME.text;
      const text = new TextEncoder().encode(name);
      content.push(text.length, ...text);
    }
    bytes.push(flags, ...content);
  }
  return bytes;
}

/** For every slot a bit that says which parent it is from, then those that somebody has exchanged since. */
function inheritedParts(own: readonly number[], first: readonly number[], second: readonly number[]): number[] {
  const slots = own.map((_, slot) => slot);
  const other = slots.filter((slot) => own[slot] !== first[slot] && own[slot] !== second[slot]);
  return [...toMask(slots.filter((slot) => own[slot] !== first[slot]), SLOT_COUNT), other.length, ...other.flatMap((slot) => [slot, own[slot]])];
}

interface Entry {
  parents: [number, number];
  /** Species codes by slot, as soon as those of the parents are known. */
  codes: ((of: (place: number) => number[]) => number[]) | null;
  main: number;
  shape: Uint8Array;
  name: string | null;
}

/** Null if anything is not exactly as `encodeFamily` writes it: the animal itself is still worth showing. */
export function decodeFamily(bytes: Uint8Array | undefined): Family | null {
  if (!bytes) return null;
  let at = 0;
  const next = (): number => {
    if (at >= bytes.length) throw new Error('Too short');
    return bytes[at++];
  };
  const take = (length: number): Uint8Array => {
    if (at + length > bytes.length) throw new Error('Too short');
    return bytes.subarray(at, (at += length));
  };
  try {
    const [slots, count] = [next(), next()];
    if (slots === 0 || count > MAX_RELATIVES) throw new Error('Bad size');
    const place = (): number => {
      const value = next();
      if (value > count) throw new Error('Unknown ancestor');
      return value;
    };
    const readMask = (): number[] => {
      const mask = fromMask([...take(Math.ceil(slots / 8))]);
      if (mask.some((slot) => slot >= slots)) throw new Error('Unknown slot');
      return mask;
    };
    const root: [number, number] = [place(), place()];
    const entries = Array.from({ length: count }, (): Entry => {
      const flags = next();
      if (flags >= PARENTS * 2) throw new Error('Unknown flags');
      const parents: [number, number] = flags & PARENTS ? [place(), place()] : [0, 0];
      const body = (flags >> BODY_SHIFT) & 3;
      let codes: Entry['codes'] = null;
      let main = -1;
      if (body === BODY.natural) {
        main = next();
        codes = () => new Array<number>(slots).fill(main);
      } else if (body === BODY.own) {
        main = next();
        const others = readMask();
        const species = take(others.length);
        codes = () => Array.from({ length: slots }, (_, slot) => (others.includes(slot) ? species[others.indexOf(slot)] : main));
      } else if (body === BODY.inherited) {
        const second = readMask();
        const others = Array.from({ length: next() }, () => [next(), next()]);
        if (others.some(([slot]) => slot >= slots)) throw new Error('Unknown slot');
        codes = (of) => {
          const [a, b] = [of(parents[0]), of(parents[1])];
          const own = a.map((code, slot) => (second.includes(slot) ? b[slot] : code));
          for (const [slot, code] of others) own[slot] = code;
          return own;
        };
      }
      let length = 0;
      if (flags & SHAPED) for (let shift = 0; ; shift += 7) {
        const byte = next();
        length |= (byte & 127) << shift;
        if (byte < 128) break;
        if (shift > 7) throw new Error('Bad length');
      }
      const shape = take(length);
      const kind = flags & 3;
      const code = kind === NAME.species ? next() : main;
      const species = speciesOf(code);
      const name = kind === NAME.text ? readName(take(next())) : kind !== NAME.none && species ? catalog[species].label : null;
      return { parents, codes, main, shape, name };
    });
    if (at !== bytes.length) throw new Error('Too long');

    const known = new Map<number, number[]>();
    const open = new Set<number>();
    /** Guards against ancestors that are their own ancestors. */
    const once = <T>(index: number, results: Map<number, T>, make: () => T): T => {
      const before = results.get(index);
      if (before !== undefined) return before;
      if (open.has(index)) throw new Error('Endless family');
      open.add(index);
      const result = make();
      open.delete(index);
      results.set(index, result);
      return result;
    };
    const codesAt = (index: number): number[] => once(index, known, () => {
      const { codes } = entries[index - 1] ?? {};
      if (!codes) throw new Error('Nothing to inherit');
      return codes(codesAt);
    });
    const built = new Map<number, Relative>();
    const build = (index: number): Relative | null => (index === 0 ? null : once(index, built, () => {
      const { parents, codes, shape, name } = entries[index - 1];
      const both = [build(parents[0]), build(parents[1])] as const;
      return { name, animal: codes ? readParts(codesAt(index), shape) : null, parents: both[0] || both[1] ? both : null };
    }));
    // The parts first, because `open` serves both.
    entries.forEach(({ codes }, i) => codes && codesAt(i + 1));
    const family = [build(root[0]), build(root[1])] as const;
    return family[0] || family[1] ? family : null;
  } catch {
    return null;
  }
}

function readParts(codes: readonly number[], shape: Uint8Array): Animal | null {
  const others = codes.flatMap((code, slot) => (code === codes[0] ? [] : [slot]));
  const sections = readSections(shape);
  sections.set(SECTION.parts, Uint8Array.from([codes.length, codes[0], ...toMask(others, codes.length), ...others.map((slot) => codes[slot])]));
  const animal = readAnimal(toStored(sections));
  return animal && { selection: animal.selection, shaping: animal.shaping };
}

// --- as much as fits into a code ---------------------------------------------

/** Parents and grandparents are told completely, older ancestors only by name. */
const COMPLETE = 2;

const isNatural = ({ animal }: Relative): boolean => animal !== null && new Set(Object.values(animal.selection)).size === 1 && sectionsOf(animal).slice(1).every(([, content]) => content.length === 0);

/**
 * Address of an animal with as much of its family as a phone can still read from the screen. The oldest ancestors are left out
 * first; when nothing but the two nearest generations is left, they are shortened to their names.
 */
export function familyUrl(address: string, animal: Animal, name: string | null, family: Family | null): [string, string] {
  if (!family) return animalUrl(address, animal, name);
  const relatives = relativesOf(family, MAX_RELATIVES);
  const generation = new Map<Relative, number>();
  for (const parent of family) if (parent) generation.set(parent, 1);
  for (const relative of relatives) for (const parent of relative.parents ?? []) if (parent && !generation.has(parent)) generation.set(parent, generation.get(relative)! + 1);
  const near = relatives.filter((relative) => generation.get(relative)! <= COMPLETE);
  const old = relatives.filter((relative) => generation.get(relative)! > COMPLETE);
  // A natural animal is as short as its name.
  const told = new Map<Relative, Told>([...near.map((relative) => [relative, 'all'] as const), ...old.map((relative) => [relative, isNatural(relative) ? 'all' : 'name'] as const)]);
  const attempt = (tell: (relative: Relative) => Told): [string, string] | null => {
    const url = animalUrl(address, animal, name, encodeFamily(family, tell));
    return isEasyToScan(...url) ? url : null;
  };
  const withOld = (count: number) => attempt((relative) => (old.indexOf(relative) >= count ? 'nothing' : told.get(relative) ?? 'nothing'));

  let best = withOld(0);
  if (best) {
    let [low, high] = [0, old.length];
    while (low < high) {
      const middle = Math.ceil((low + high) / 2);
      const url = withOld(middle);
      if (url) [low, best] = [middle, url];
      else high = middle - 1;
    }
    return best;
  }
  for (const relative of old) told.set(relative, 'nothing');
  for (const less of ['name', 'nothing'] as const) {
    for (const relative of [...near].reverse()) {
      told.set(relative, less);
      best = attempt((other) => told.get(other) ?? 'nothing');
      if (best) return best;
    }
  }
  return animalUrl(address, animal, name);
}
