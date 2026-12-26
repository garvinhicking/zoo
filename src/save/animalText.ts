import { cleanText } from '../share/animalLink';
import { isNewer, isRecord, readAnimal, writeAnimal, type Animal } from './animal';
import { MAX_RELATIVES, relativesOf, type Family, type Relative } from './ancestry';

/** Marks the text, so that any other JSON is recognised as such. */
const KIND = 'tier';
const VERSION = 1;
/** Letters of the longest text that is read; the largest family has about 300,000. */
export const MAX_TEXT = 1_000_000;

export type TextProblem = 'empty' | 'long' | 'json' | 'other' | 'newer' | 'animal' | 'family';
export type ReadText = { ok: true; animal: Animal; name: string | null; family: Family | null; replaced: boolean } | { ok: false; problem: TextProblem };

/** An animal with its whole family as JSON, every ancestor once. `parents` are places in the list of ancestors, from 0. */
export function writeText(animal: Animal, name: string | null, family: Family | null): string {
  const relatives = relativesOf(family, MAX_RELATIVES);
  const places = new Map(relatives.map((relative, i) => [relative, i]));
  const placesOf = (parents: Family | null) => {
    const both = parents?.map((parent) => (parent && places.get(parent)) ?? null);
    return both?.some((place) => place !== null) ? { parents: both } : {};
  };
  return JSON.stringify({
    zoo: KIND, version: VERSION, name, animal: writeAnimal(animal), ...placesOf(family),
    ...(relatives.length > 0 && { ancestors: relatives.map((relative) => ({ name: relative.name, ...(relative.animal && { animal: writeAnimal(relative.animal) }), ...placesOf(relative.parents) })) }),
  });
}

/** Reads whatever somebody has typed or pasted. Only known fields are copied, everything else is dropped. Never throws. */
export function readText(text: string): ReadText {
  const failed = (problem: TextProblem): ReadText => ({ ok: false, problem });
  if (text.trim() === '') return failed('empty');
  if (text.length > MAX_TEXT) return failed('long');
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return failed('json');
  }
  if (!isRecord(data) || data.zoo !== KIND) return failed('other');
  if (isNewer(data, VERSION)) return failed('newer');
  const animal = readAnimal(data.animal);
  if (!animal) return failed(isRecord(data.animal) && isRecord(data.animal.parts) && Object.keys(data.animal.parts).length > 0 ? 'newer' : 'animal');
  try {
    const { selection, shaping, replaced } = animal;
    return { ok: true, animal: { selection, shaping }, name: readName(data.name), family: readFamily(data), replaced: replaced.length > 0 };
  } catch {
    return failed('family');
  }
}

const readName = (value: unknown): string | null => (typeof value === 'string' && cleanText(value.slice(0, 1000))) || null;

/** Throws if the list is too long, names animals that are not there or leads back to itself. */
function readFamily(data: Record<string, unknown>): Family | null {
  if (data.parents === undefined) return null;
  const list = data.ancestors;
  if (!Array.isArray(list) || list.length > MAX_RELATIVES || !list.every(isRecord)) throw new Error('Bad list');
  const built = new Map<number, Relative>();
  const open = new Set<number>();
  const build = (place: unknown): Relative | null => {
    if (place === null) return null;
    if (typeof place !== 'number' || !Number.isInteger(place) || place < 0 || place >= list.length || open.has(place)) throw new Error('Bad place');
    const before = built.get(place);
    if (before) return before;
    open.add(place);
    const raw = list[place];
    const animal = readAnimal(raw.animal);
    const relative: Relative = { name: readName(raw.name), animal: animal && { selection: animal.selection, shaping: animal.shaping }, parents: raw.parents === undefined ? null : both(raw.parents) };
    open.delete(place);
    built.set(place, relative);
    return relative;
  };
  const both = (parents: unknown): Family | null => {
    if (!Array.isArray(parents) || parents.length !== 2) throw new Error('Bad parents');
    const family = [build(parents[0]), build(parents[1])] as const;
    return family[0] || family[1] ? family : null;
  };
  return both(data.parents);
}
