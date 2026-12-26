import type { PotatoPlan } from '../potato/plan';
import { readOwnPotato } from '../potato/shelf';
import { isNewer, isRecord, readAnimal, readLineage, writeAnimal, type Animal, type Lineage, type ReadAnimal } from './animal';

export type AnimalStorage = Pick<Storage, 'getItem' | 'setItem'>;

export const LIBRARY_KEY = 'zoo.animals';
const DAMAGED_KEY = 'zoo.animals.damaged';
export const CURRENT_KEY = 'zoo.current';
/** Text of the shared animal that was opened last. */
const RECEIVED_KEY = 'zoo.received';
const LIBRARY_VERSION = 1;
export const MAX_NAME = 40;

/** Raw data of one saved animal. Unknown fields are kept when the list changes. */
export type Entry = Record<string, unknown> & { name: string };

export interface SavedAnimal {
  name: string;
  /** Null if missing or invalid. */
  savedAt: Date | null;
  /** Null if this version cannot read it. */
  animal: ReadAnimal | null;
  /** Only for animals that were bred. */
  parents?: Lineage;
  /** Creature of the potato mode, which stands in the list instead of an animal. Older versions keep such an entry and call it unreadable. */
  potato?: PotatoPlan;
}

/** Why the stored list could not be read as it is. */
export type ReadProblem = 'damaged' | 'newer' | 'blocked';
export type WriteProblem = 'full' | 'blocked' | 'newer' | 'taken' | 'missing';

/** Entry that a change has replaced or deleted, and where it was. */
export interface Undo {
  entry: Entry;
  index: number;
}
export type Outcome = { ok: true; undo?: Undo } | { ok: false; problem: WriteProblem };

/** Names are the keys of the list; upper and lower case count as the same. */
export const cleanName = (name: string): string => [...name.normalize('NFC').replace(/\s+/g, ' ').trim()].slice(0, MAX_NAME).join('').trim();
export const sameName = (a: string, b: string): boolean => a.toLowerCase() === b.toLowerCase();

/** Saved animals. Every call reads the storage again, because another tab may have changed it. */
export class AnimalLibrary {
  constructor(private readonly storage: AnimalStorage) {}

  list(): { animals: SavedAnimal[]; problem: ReadProblem | null } {
    const { entries, problem } = this.read();
    return { animals: entries.map((entry) => ({ name: entry.name, savedAt: readDate(entry.savedAt), animal: readAnimal(entry.animal), ...lineageOf(entry), ...potatoOf(entry) })), problem };
  }

  /** Adds the animal at the top, or replaces the one of the same name in its place. */
  save(name: string, animal: Animal, now: Date, parents?: Lineage): Outcome {
    return this.put({ name, savedAt: now.toISOString(), animal: writeAnimal(animal), ...(parents && { parents }) });
  }

  /** The same for a creature of the potato mode. */
  savePotato(name: string, potato: PotatoPlan, now: Date): Outcome {
    return this.put({ name, savedAt: now.toISOString(), potato });
  }

  private put(entry: Entry): Outcome {
    const { name } = entry;
    return this.change((entries) => {
      const index = find(entries, name);
      if (index < 0) entries.unshift(entry);
      else return { ok: true, undo: { entry: entries.splice(index, 1, entry)[0], index } };
      return { ok: true };
    });
  }

  rename(from: string, to: string): Outcome {
    return this.change((entries) => {
      const index = find(entries, from);
      const other = find(entries, to);
      if (index < 0) return { ok: false, problem: 'missing' };
      if (other >= 0 && other !== index) return { ok: false, problem: 'taken' };
      entries[index] = { ...entries[index], name: to };
      return { ok: true };
    });
  }

  remove(name: string): Outcome {
    return this.change((entries) => {
      const index = find(entries, name);
      if (index < 0) return { ok: false, problem: 'missing' };
      return { ok: true, undo: { entry: entries.splice(index, 1)[0], index } };
    });
  }

  restore({ entry, index }: Undo): Outcome {
    return this.change((entries) => {
      const replacement = find(entries, entry.name);
      if (replacement >= 0) entries[replacement] = entry;
      else entries.splice(index, 0, entry);
      return { ok: true };
    });
  }

  private change(edit: (entries: Entry[]) => Outcome): Outcome {
    const { entries, problem, text } = this.read();
    if (problem === 'newer' || problem === 'blocked') return { ok: false, problem };
    const outcome = edit(entries);
    if (!outcome.ok) return outcome;
    // If there is no room for the backup, saving new animals still matters more.
    if (problem === 'damaged') write(this.storage, DAMAGED_KEY, text!);
    const failure = write(this.storage, LIBRARY_KEY, JSON.stringify({ version: LIBRARY_VERSION, animals: entries }));
    return failure ? { ok: false, problem: failure } : outcome;
  }

  private read(): { entries: Entry[]; problem: ReadProblem | null; text: string | null } {
    let text: string | null;
    try {
      text = this.storage.getItem(LIBRARY_KEY);
    } catch {
      return { entries: [], problem: 'blocked', text: null };
    }
    if (text === null) return { entries: [], problem: null, text };
    const data = parse(text);
    if (isRecord(data) && isNewer(data, LIBRARY_VERSION)) return { entries: [], problem: 'newer', text };
    if (!isRecord(data) || !Array.isArray(data.animals)) return { entries: [], problem: 'damaged', text };
    const entries: Entry[] = [];
    for (const raw of data.animals.filter(isRecord)) {
      const base = (typeof raw.name === 'string' && cleanName(raw.name)) || 'Ohne Namen';
      let name = base;
      for (let i = 2; find(entries, name) >= 0; i++) name = `${base} ${i}`;
      entries.push({ ...raw, name });
    }
    return { entries, problem: entries.length < data.animals.length ? 'damaged' : null, text };
  }
}

/** The animal on the stage, with the name under which it was saved or loaded. */
export interface CurrentAnimal {
  animal: Animal;
  name: string | null;
  parents?: Lineage;
}

export function loadCurrent(storage: AnimalStorage): CurrentAnimal | null {
  try {
    return readCurrent(parse(storage.getItem(CURRENT_KEY) ?? ''));
  } catch {
    return null;
  }
}
/** If it fails, the animal lasts until reload. */
export const saveCurrent = (storage: AnimalStorage, current: CurrentAnimal): 'full' | 'blocked' | null => write(storage, CURRENT_KEY, JSON.stringify(writeCurrent(current)));

export const writeCurrent = ({ animal, name, parents }: CurrentAnimal) => ({ name, animal: writeAnimal(animal), ...(parents && { parents }) });

export function loadReceived(storage: AnimalStorage): string | null {
  try {
    return storage.getItem(RECEIVED_KEY);
  } catch {
    return null;
  }
}
export const saveReceived = (storage: AnimalStorage, text: string): void => void write(storage, RECEIVED_KEY, text);

/** Reads foreign data; null if there is no animal in it that this version understands. */
export function readCurrent(data: unknown): CurrentAnimal | null {
  const animal = isRecord(data) ? readAnimal(data.animal) : null;
  if (!isRecord(data) || !animal) return null;
  const { selection, shaping } = animal;
  return { animal: { selection, shaping }, name: (typeof data.name === 'string' && cleanName(data.name)) || null, ...lineageOf(data) };
}

const lineageOf = (data: Record<string, unknown>): { parents?: Lineage } => {
  const parents = readLineage(data.parents);
  return parents ? { parents } : {};
};

const potatoOf = (entry: Entry): { potato?: PotatoPlan } => {
  const own = entry.potato === undefined ? null : readOwnPotato(entry);
  return own ? { potato: own.plan } : {};
};

const find = (entries: readonly Entry[], name: string) => entries.findIndex((entry) => sameName(entry.name, name));

function readDate(value: unknown): Date | null {
  const date = typeof value === 'string' ? new Date(value) : null;
  return date && !Number.isNaN(date.getTime()) ? date : null;
}

export function parse(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}

export function write(storage: AnimalStorage, key: string, text: string): 'full' | 'blocked' | null {
  try {
    storage.setItem(key, text);
    return null;
  } catch (error) {
    const name = error instanceof Error || isRecord(error) ? String((error as { name?: unknown }).name) : '';
    return /quota/i.test(name) ? 'full' : 'blocked';
  }
}
