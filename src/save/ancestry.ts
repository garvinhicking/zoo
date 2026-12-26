import { encodeAnimal } from '../share/animalLink';
import { isNewer, isRecord, readAnimal, readLineage, writeAnimal, type Animal, type Lineage } from './animal';
import { CURRENT_KEY, LIBRARY_KEY, cleanName, parse, write, type AnimalStorage } from './library';
import { STASH_KEY } from './stash';

const KEY = 'zoo.ancestors';
const DAMAGED_KEY = 'zoo.ancestors.damaged';
/** Both animals of the breeding mode, see breeding/pair.ts. */
export const PAIR_KEY = 'zoo.breeding';
const VERSION = 1;
/**
 * Most ancestors that belong to one animal, the nearest ones first: seven full generations, and many more where the same animals
 * come up again and again. In the storage they take about 1 kB each and exist only once, however many children they have.
 */
export const MAX_RELATIVES = 254;

/** An animal in a family tree. Ancestors that come up in several places are the same object. */
export interface Relative {
  name: string | null;
  /** Null if nothing but the name is known. */
  animal: Animal | null;
  parents: Family | null;
}
export type Family = readonly [Relative | null, Relative | null];

type Raw = Record<string, unknown>;

/**
 * All animals that have children, each one kept once. Their keys come from their content, so equal animals with equal parents
 * share one place and a tree can never lead back to itself. What cannot be written stays until the page is left.
 */
export class Ancestry {
  /** Everything that was read or added since the start. */
  private readonly known = new Map<string, Raw>();
  /** The stored text that `known` contains already. */
  private seen: string | null = null;
  private stored: unknown = {};

  constructor(private readonly storage: AnimalStorage) {}

  /** Takes over a whole tree. Remembers it for this visit; `keep` stores it. */
  add(family: Family): Lineage {
    this.read();
    const keys = new Map<Relative, string>();
    const keyOf = (relative: Relative | null): string | null => {
      if (!relative) return null;
      const before = keys.get(relative);
      if (before) return before;
      const { animal, name } = relative;
      const parents = relative.parents && ([keyOf(relative.parents[0]), keyOf(relative.parents[1])] as const);
      const key = hash(JSON.stringify([name, animal && encodeAnimal(animal), parents]));
      keys.set(relative, key);
      if (!this.known.has(key)) this.known.set(key, { name, ...(animal && { animal: writeAnimal(animal) }), ...(parents && { parents }) });
      return key;
    };
    return [keyOf(family[0]), keyOf(family[1])];
  }

  /** The tree behind the keys, without the oldest animals if there are too many. Null if none of them is known. */
  family(lineage: Lineage | undefined): Family | null {
    if (!lineage) return null;
    this.read();
    const chosen = this.nearest(lineage);
    const built = new Map<string, Relative>();
    const build = (key: string | null): Relative | null => {
      if (!key || !chosen.has(key)) return null;
      const before = built.get(key);
      if (before) return before;
      const raw = this.known.get(key)!;
      const animal = readAnimal(raw.animal);
      const relative: Relative = {
        name: (typeof raw.name === 'string' && cleanName(raw.name)) || null, animal: animal && { selection: animal.selection, shaping: animal.shaping }, parents: null,
      };
      built.set(key, relative);
      const parents = readLineage(raw.parents);
      const pair = parents && ([build(parents[0]), build(parents[1])] as const);
      if (pair && (pair[0] || pair[1])) relative.parents = pair;
      return relative;
    };
    const family = [build(lineage[0]), build(lineage[1])] as const;
    return family[0] || family[1] ? family : null;
  }

  /**
   * Stores the ancestors of the given animals and of every other one that is kept, and forgets all others. Has to come before
   * the animals themselves are stored, so that a tree is never missing.
   */
  keep(...lineages: (Lineage | undefined)[]): 'full' | 'blocked' | 'newer' | null {
    const problem = this.read();
    if (problem === 'blocked' || problem === 'newer') return problem;
    const stored = isRecord(this.stored) ? this.stored : {};
    const needed = lineages.flatMap((lineage) => (lineage ? [...this.nearest(lineage)] : []));
    if (needed.every((key) => key in stored)) return null;
    // What other animals need is only known if all of them can be read.
    const others = this.others();
    const keys = others ? new Set([...needed, ...others.flatMap((lineage) => [...this.nearest(lineage)])]) : new Set([...Object.keys(stored), ...needed]);
    const animals = Object.fromEntries([...keys].map((key) => [key, this.known.get(key)!]));
    if (problem === 'damaged') write(this.storage, DAMAGED_KEY, this.seen!);
    const text = JSON.stringify({ version: VERSION, animals });
    const failure = write(this.storage, KEY, text);
    if (failure) return failure;
    this.seen = text;
    this.stored = animals;
    return null;
  }

  /** Keys of the nearest ancestors, generation by generation. */
  private nearest(lineage: Lineage): Set<string> {
    const found = new Set<string>();
    let generation: readonly (string | null)[] = lineage;
    while (generation.length > 0) {
      const next: (string | null)[] = [];
      for (const key of generation) {
        if (!key || found.has(key) || found.size >= MAX_RELATIVES) continue;
        const raw = this.known.get(key);
        if (!raw) continue;
        found.add(key);
        next.push(...(readLineage(raw.parents) ?? []));
      }
      generation = next;
    }
    return found;
  }

  /** Parents of every animal in the storage; null if some of them cannot be read. */
  private others(): Lineage[] | null {
    const lineages: Lineage[] = [];
    for (const [key, list] of [[LIBRARY_KEY, 'animals'], [CURRENT_KEY, null], [STASH_KEY, 'animals'], [PAIR_KEY, 'animals']] as const) {
      const text = this.storage.getItem(key);
      if (text === null) continue;
      const data = parse(text);
      if (!isRecord(data)) return null;
      const entries = list === null ? [data] : data[list] ?? [data];
      if (!Array.isArray(entries)) return null;
      for (const entry of entries) {
        const lineage = isRecord(entry) && readLineage(entry.parents);
        if (lineage) lineages.push(lineage);
      }
    }
    return lineages;
  }

  /** Another tab may have added something. */
  private read(): 'damaged' | 'blocked' | 'newer' | null {
    let text: string | null;
    try {
      text = this.storage.getItem(KEY);
    } catch {
      return 'blocked';
    }
    if (text !== null && text === this.seen && isRecord(this.stored)) return null;
    this.seen = text;
    const data = text === null ? { animals: {} } : parse(text);
    const newer = isRecord(data) && isNewer(data, VERSION);
    this.stored = !newer && isRecord(data) && isRecord(data.animals) ? data.animals : null;
    if (newer) return 'newer';
    if (!isRecord(this.stored)) return 'damaged';
    for (const [key, raw] of Object.entries(this.stored)) if (isRecord(raw)) this.known.set(key, raw);
    return null;
  }
}

/** 53 bits of a text as letters and digits (cyrb53 by bryc, public domain). */
function hash(text: string): string {
  let [a, b] = [0xdeadbeef, 0x41c6ce57];
  for (let i = 0; i < text.length; i++) {
    const code = text.charCodeAt(i);
    a = Math.imul(a ^ code, 2654435761);
    b = Math.imul(b ^ code, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36).padStart(8, '0');
}

/** Every animal of a tree once, the nearest generation first. */
export function relativesOf(family: Family | null, most = Infinity): Relative[] {
  const found = new Set<Relative>();
  let generation: (Relative | null)[] = family ? [...family] : [];
  while (generation.length > 0 && found.size < most) {
    const next: (Relative | null)[] = [];
    for (const relative of generation) {
      if (!relative || found.has(relative) || found.size >= most) continue;
      found.add(relative);
      if (relative.parents) next.push(...relative.parents);
    }
    generation = next;
  }
  return [...found];
}
