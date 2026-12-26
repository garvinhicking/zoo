import { BODY_SLOTS, SLOT_IDS, SPECIES_IDS, type SlotId, type SpeciesId } from '../catalog';
import { readAnimal, writeAnimal, type Animal, type ReadAnimal } from '../save/animal';
import { cleanName } from '../save/library';
import { fromBase32, toBase32 } from './code';

/**
 * Links carry a whole animal behind the `#`, so it never reaches a server:
 *
 *   https://…/zoo/#tier1-AEAQ…
 *
 * `1` is the version. Raise it only if older code would misunderstand the
 * data; it then asks for a newer version of the game. The rest is Base32 of
 * sections (tag, length, content) and a checksum. New properties of an animal
 * get a new section, which older code skips. Existing sections never change.
 */
const VERSION = 1;
const PATTERN = /^#?tier(\d{1,4})-([a-z2-7]*)/i;
/** Several times the largest animal; anything longer is no animal. */
const MAX_LENGTH = 4096;

/**
 * Numbers in links, independent of the order of any list. Links live forever:
 * only append the next free number, never change or reuse one.
 */
export const SPECIES_CODES: Record<SpeciesId, number> = {
  elephant: 0, dog: 1, cat: 2, fox: 3, lion: 4, tiger: 5, bear: 6, panda: 7, mouse: 8, rabbit: 9,
  horse: 10, zebra: 11, cow: 12, pig: 13, sheep: 14, goat: 15, deer: 16, giraffe: 17, camel: 18, rhino: 19, hippo: 20,
  monkey: 21, human: 22, chicken: 23, eagle: 24, penguin: 25, ostrich: 26, crocodile: 27, turtle: 28, frog: 29,
  goldfish: 30, shark: 31, dolphin: 32, trex: 33, triceratops: 34, brachiosaurus: 35, stegosaurus: 36,
  dragon: 37, unicorn: 38, pegasus: 39, griffin: 40, mammoth: 41,
};
export const SLOT_CODES: Record<SlotId, number> = {
  legFrontLeft: 0, legFrontRight: 1, legHindLeft: 2, legHindRight: 3, tail: 4, nose: 5, mouth: 6, eyes: 7,
  earLeft: 8, earRight: 9, chest: 10, belly: 11, rump: 12, head: 13, horns: 14, wings: 15,
  footFrontLeft: 16, footFrontRight: 17, footHindLeft: 18, footHindRight: 19,
  hairHead: 20, hairFace: 21, hairBrows: 22, hairArms: 23, hairLegs: 24, hairBelly: 25, hairRump: 26, hairTail: 27, tongue: 28,
};
const SLOT_COUNT = Math.max(...Object.values(SLOT_CODES)) + 1;

const SECTION = {
  /** Number of slots, main species, mask of the slots that differ, their species. */
  parts: 1,
  /** Mask of slots. */
  removed: 2,
  /** Slot, length and width in percent, repeated. */
  sizes: 3,
  /** 2 or 4. */
  stance: 4,
  /** UTF-8. */
  name: 5,
  /** Mask of the feet that have the form of the other end of their species. */
  swapped: 6,
} as const;

export type ReadLink =
  | { ok: true; animal: ReadAnimal; name: string | null }
  | { ok: false; problem: 'damaged' | 'newer' };

/** The part of a link behind the `#`. The same animal always gives the same text. */
export function encodeAnimal(animal: Animal, name: string | null = null): string {
  const { parts, removed, sizes, stance, swapped = [] } = writeAnimal(animal);
  const species = new Array<number>(SLOT_COUNT).fill(-1);
  for (const slot of SLOT_IDS) species[SLOT_CODES[slot]] = SPECIES_CODES[parts[slot] as SpeciesId];
  const main = mostFrequent(species.filter((code) => code >= 0));
  const others = species.flatMap((code, slot) => (code >= 0 && code !== main ? [slot] : []));
  const resized = SLOT_IDS.filter((slot) => sizes[slot] && (percent(sizes[slot].length) !== 100 || percent(sizes[slot].width) !== 100)).sort((a, b) => SLOT_CODES[a] - SLOT_CODES[b]);

  const bytes: number[] = [];
  const add = (section: number, content: ArrayLike<number>) => {
    if (content.length > 0) bytes.push(section, ...toVarint(content.length), ...Array.from(content));
  };
  add(SECTION.parts, [SLOT_COUNT, main, ...toMask(others, SLOT_COUNT), ...others.map((slot) => species[slot])]);
  if (removed.length > 0) add(SECTION.removed, toMask(removed.map((slot) => SLOT_CODES[slot as SlotId]), SLOT_COUNT));
  add(SECTION.sizes, resized.flatMap((slot) => [SLOT_CODES[slot], percent(sizes[slot].length), percent(sizes[slot].width)]));
  if (stance) add(SECTION.stance, [stance]);
  if (swapped.length > 0) add(SECTION.swapped, toMask(swapped.map((slot) => SLOT_CODES[slot as SlotId]), SLOT_COUNT));
  if (name) add(SECTION.name, new TextEncoder().encode(cleanText(name)));
  const sum = checksum(bytes);
  return `tier${VERSION}-${toBase32(new Uint8Array([...bytes, sum >> 8, sum & 255]))}`;
}

/** Whether both look the same, however they were put together. */
export const isSameAnimal = (a: Animal, b: Animal): boolean => encodeAnimal(a) === encodeAnimal(b);

/** Reads the part of an address behind the `#`. Null if it is about something else. */
export function readLink(hash: string): ReadLink | null {
  if (!/^#?tier/i.test(hash)) return null;
  const damaged: ReadLink = { ok: false, problem: 'damaged' };
  if (hash.length > MAX_LENGTH) return damaged;
  // Whatever a messenger has appended is cut off by the pattern.
  const match = PATTERN.exec(hash.replace(/%2D/gi, '-'));
  if (!match) return damaged;
  if (Number(match[1]) > VERSION) return { ok: false, problem: 'newer' };
  const bytes = fromBase32(match[2].toUpperCase());
  const content = bytes.subarray(0, -2);
  if (bytes.length < 3 || checksum(content) !== ((bytes[bytes.length - 2] << 8) | bytes[bytes.length - 1])) return damaged;
  try {
    const sections = readSections(content);
    // Nothing but unknown species: they must be newer than this code.
    const animal = readAnimal(toStored(sections));
    return animal ? { ok: true, animal, name: readName(sections.get(SECTION.name)) } : { ok: false, problem: 'newer' };
  } catch {
    return damaged;
  }
}

/**
 * The address that is open right now, with the animal instead of whatever stood behind the `#`.
 * Only the second half consists of nothing but the letters that QR codes store compactly.
 */
export function animalUrl(address: string, animal: Animal, name: string | null): [string, string] {
  const url = new URL(address);
  url.hash = '';
  // Never hand on a password.
  url.username = url.password = '';
  const [version, data] = encodeAnimal(animal, name).split('-');
  return [`${url.href.replace(/#$/, '')}#${version}-`, data];
}

/** Whether others cannot reach this address. */
export const isLocalAddress = (host: string): boolean => /^(localhost|.*\.localhost|127\.[\d.]+|\[::1\]|)$/i.test(host);

// --- content --------------------------------------------------------------

/** Throws if anything is not exactly as `encodeAnimal` writes it. */
function readSections(bytes: Uint8Array): Map<number, Uint8Array> {
  const sections = new Map<number, Uint8Array>();
  for (let at = 0; at < bytes.length; ) {
    const section = bytes[at++];
    let length = 0;
    for (let shift = 0; ; shift += 7) {
      if (at >= bytes.length || shift > 14) throw new Error('Bad length');
      const byte = bytes[at++];
      length |= (byte & 127) << shift;
      if (byte < 128) break;
    }
    if (at + length > bytes.length || sections.has(section)) throw new Error('Bad section');
    sections.set(section, bytes.subarray(at, at + length));
    at += length;
  }
  return sections;
}

/** The form of a saved animal, so that `readAnimal` treats old and unknown data in one place. */
function toStored(sections: Map<number, Uint8Array>): unknown {
  const parts: Record<string, string> = {};
  const [count = 0, main = 0, ...rest] = sections.get(SECTION.parts) ?? [];
  const maskSize = Math.ceil(count / 8);
  const others = fromMask(rest.slice(0, maskSize));
  if (count === 0 || rest.length !== maskSize + others.length || others.some((slot) => slot >= count)) throw new Error('Bad parts');
  // Slots that did not exist when the link was made stay open; `readAnimal` fills them.
  for (const slot of SLOT_IDS) {
    const code = SLOT_CODES[slot];
    if (code >= count) continue;
    const species = others.includes(code) ? rest[maskSize + others.indexOf(code)] : main;
    parts[slot] = SPECIES_IDS.find((id) => SPECIES_CODES[id] === species) ?? `unknown ${species}`;
  }

  const removed = fromMask([...(sections.get(SECTION.removed) ?? [])]).map(slotOf);
  if (removed.some((slot) => (BODY_SLOTS as readonly unknown[]).includes(slot))) throw new Error('Bad removed part');

  const sizes: Record<string, unknown> = {};
  const data = sections.get(SECTION.sizes) ?? [];
  if (data.length % 3 !== 0) throw new Error('Bad sizes');
  for (let i = 0; i < data.length; i += 3) {
    const slot = slotOf(data[i]);
    if (slot) sizes[slot] = { length: data[i + 1] / 100, width: data[i + 2] / 100 };
  }
  const swapped = fromMask([...(sections.get(SECTION.swapped) ?? [])]).map(slotOf);
  return { parts, removed, sizes, swapped, stance: sections.get(SECTION.stance)?.[0] };
}

const slotOf = (code: number): SlotId | undefined => SLOT_IDS.find((slot) => SLOT_CODES[slot] === code);

function readName(bytes: Uint8Array | undefined): string | null {
  return bytes ? cleanText(new TextDecoder('utf-8', { fatal: true }).decode(bytes)) || null : null;
}

/** Control characters and those that turn the writing direction could garble the text around the name. */
const cleanText = (name: string): string => cleanName(name.replace(/[\u0000-\u001f\u007f-\u009f]/g, ' ').replace(/[\u200e\u200f\u202a-\u202e\u2066-\u2069]/g, ''));

// --- bytes ----------------------------------------------------------------

const percent = (value: number): number => Math.min(255, Math.max(0, Math.round(value * 100)));

function mostFrequent(codes: readonly number[]): number {
  const count = (code: number) => codes.filter((other) => other === code).length;
  return codes.reduce((best, code) => (count(code) > count(best) ? code : best));
}

function toVarint(value: number): number[] {
  return value < 128 ? [value] : [(value & 127) | 128, ...toVarint(value >> 7)];
}

function toMask(bits: readonly number[], count: number): number[] {
  const mask = new Array<number>(Math.ceil(count / 8)).fill(0);
  for (const bit of bits) mask[bit >> 3] |= 1 << (bit & 7);
  return mask;
}

const fromMask = (mask: readonly number[]): number[] => mask.flatMap((byte, i) => [0, 1, 2, 3, 4, 5, 6, 7].filter((bit) => byte & (1 << bit)).map((bit) => i * 8 + bit));

/** CRC-16/CCITT. Finds typing errors and links that were cut off. */
function checksum(bytes: ArrayLike<number>): number {
  let sum = 0xffff;
  for (let i = 0; i < bytes.length; i++) {
    sum ^= bytes[i] << 8;
    for (let bit = 0; bit < 8; bit++) sum = sum & 0x8000 ? ((sum << 1) ^ 0x1021) & 0xffff : sum << 1;
  }
  return sum;
}
