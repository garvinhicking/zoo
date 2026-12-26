import {
  CARRIER, FOOT_SLOTS, MAX_SIZE, MIN_SIZE, SLOT_IDS, SPECIES_IDS, catalog, followsCarrier, hasTwoForms, isBodySlot, tidyPose, tidyWeights, type Selection, type Shaping, type Size, type SlotId, type SpeciesId, type Pose, type Weights,
} from '../catalog';
import { clayText, readClayText } from '../clay/code';

/**
 * Raise only if older code would misunderstand the data. New optional fields
 * and new slots do not need a new version: old code ignores them, new code
 * fills them in when they are missing.
 */
export const ANIMAL_VERSION = 1;

export interface Animal {
  selection: Selection;
  shaping: Shaping;
}

/** What is stored; everything may be missing or wrong when it is read again. */
export interface StoredAnimal {
  version: number;
  parts: Record<string, string>;
  removed: readonly string[];
  sizes: Record<string, Size>;
  stance?: number;
  /** Feet that have the form of the other end of their species. */
  swapped?: readonly string[];
  /** Moved joints, see catalog/pose.ts. */
  pose?: Record<string, readonly number[]>;
  /** Steps from -4 to 4. */
  weights?: Record<string, number>;
  /** What kneading has changed, see clay/code.ts. */
  clay?: string;
  // Reserved: `colors` for children whose parents have mixed their colours as well, see breeding/mix.ts.
}

/** Keys of both parents in `save/ancestry.ts`, the first one first; null for one that nobody knows any more. */
export type Lineage = readonly [string | null, string | null];

/** Undefined for animals without parents and for anything that is no pair of keys. */
export function readLineage(data: unknown): Lineage | undefined {
  if (!Array.isArray(data) || data.length !== 2) return undefined;
  const [a, b] = data.map((id: unknown) => (typeof id === 'string' && /^[0-9a-z]{6,16}$/.test(id) ? id : null));
  return a || b ? [a, b] : undefined;
}

export interface ReadAnimal extends Animal {
  /** Slots whose stored species is unknown here. */
  replaced: SlotId[];
}

export function writeAnimal({ selection, shaping }: Animal): StoredAnimal {
  const { removed, sizes, stance, swapped } = shaping;
  const [pose, weights] = [tidyPose(shaping.pose), tidyWeights(shaping.weights)];
  return {
    version: ANIMAL_VERSION, parts: { ...selection }, removed: [...removed], sizes: { ...sizes }, ...(stance && { stance }),
    ...(swapped && swapped.length > 0 && { swapped: [...swapped] }), ...(pose && { pose }), ...(weights && { weights }),
    ...(shaping.clay && shaping.clay.length > 0 && { clay: clayText(shaping.clay) }),
  };
}

/** Null if the data comes from a newer version or names no known species at all. */
export function readAnimal(data: unknown): ReadAnimal | null {
  if (!isRecord(data) || isNewer(data, ANIMAL_VERSION) || !isRecord(data.parts)) return null;
  const { parts, removed, sizes, stance, swapped } = data;
  const [pose, weights, clay] = [readPose(data.pose), readWeights(data.weights), readClayText(data.clay)];
  const known = SLOT_IDS.map((slot) => parts[slot]).filter(isSpecies);
  if (known.length === 0) return null;
  const [fallback] = byFrequency(known);
  // Older animals have the feet of their legs, the mane of their head, the beard and tongue of their mouth and so on.
  const nameAt = (slot: SlotId): unknown => (parts[slot] === undefined && CARRIER[slot] ? parts[CARRIER[slot]] : parts[slot]);
  const selection = Object.fromEntries(SLOT_IDS.map((slot) => [slot, isSpecies(nameAt(slot)) ? nameAt(slot) : fallback])) as Selection;
  const crossed = Array.isArray(swapped) ? FOOT_SLOTS.filter((slot) => swapped.includes(slot) && hasTwoForms(selection[slot])) : [];
  const shaping: Shaping = {
    removed: Array.isArray(removed) ? SLOT_IDS.filter((slot) => !isBodySlot(slot) && removed.includes(slot)) : [],
    sizes: isRecord(sizes) ? Object.fromEntries(SLOT_IDS.flatMap((slot) => (isRecord(sizes[slot]) ? [[slot, readSize(sizes[slot])]] : []))) : {},
    ...((stance === 2 || stance === 4) && { stance }),
    ...(crossed.length > 0 && { swapped: crossed }),
    ...(pose && { pose }),
    ...(weights && { weights }),
    ...(clay && { clay }),
  };
  return { selection, shaping, replaced: SLOT_IDS.filter((slot) => parts[slot] !== undefined && !isSpecies(parts[slot])) };
}

/** Species of an animal, the most frequent first. */
export function speciesOf({ selection, shaping }: Animal): SpeciesId[] {
  // A foot or a mane that simply belongs to its leg or head does not count twice.
  const own = (slot: SlotId) => !shaping.removed.includes(slot) && !followsCarrier(slot, selection, shaping);
  return byFrequency(SLOT_IDS.filter(own).map((slot) => selection[slot]));
}

/** A free name such as "Elefant-Hund 2", so that saving needs no typing. */
export function suggestName(animal: Animal, isTaken: (name: string) => boolean): string {
  const base = speciesOf(animal).slice(0, 2).map((species) => catalog[species].label).join('-');
  let name = base;
  for (let i = 2; isTaken(name); i++) name = `${base} ${i}`;
  return name;
}

export const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
export const isNewer = (data: Record<string, unknown>, version: number): boolean => typeof data.version === 'number' && data.version > version;

const isSpecies = (value: unknown): value is SpeciesId => (SPECIES_IDS as readonly unknown[]).includes(value);

function readSize(data: Record<string, unknown>): Size {
  const read = (value: unknown) => (typeof value === 'number' && Number.isFinite(value) ? Math.min(MAX_SIZE, Math.max(MIN_SIZE, value)) : 1);
  return { length: read(data.length), width: read(data.width) };
}

const numberOr0 = (value: unknown): number => (typeof value === 'number' && Number.isFinite(value) ? value : 0);

/** Unknown joints vanish, wrong values are natural and everything stays within its limits. */
function readPose(data: unknown): Pose | undefined {
  if (!isRecord(data)) return undefined;
  return tidyPose(Object.fromEntries(Object.entries(data).flatMap(([joint, value]) => (Array.isArray(value) ? [[joint, [0, 1, 2].map((axis) => numberOr0(value[axis]))]] : []))));
}

function readWeights(data: unknown): Weights | undefined {
  return isRecord(data) ? tidyWeights(Object.fromEntries(Object.entries(data).map(([slot, value]) => [slot, numberOr0(value)]))) : undefined;
}

function byFrequency(species: readonly SpeciesId[]): SpeciesId[] {
  const counts = new Map<SpeciesId, number>();
  for (const id of species) counts.set(id, (counts.get(id) ?? 0) + 1);
  // Sorting is stable: equally frequent species keep the order of the slots.
  return [...counts].sort((a, b) => b[1] - a[1]).map(([id]) => id);
}
