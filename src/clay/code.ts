import { SLOT_IDS, type SlotId } from '../catalog';
import { SLOT_CODES } from '../share/animalLink';
import { fromBase32, toBase32 } from '../share/code';
import { CLAY_KINDS, MAX_STROKES, tidyStroke, type Clay, type ClayStroke } from './clay';

/**
 * Clay as bytes, for links and for saved animals. Every stroke is
 *
 *   slot, kind (2 bits) and size (6 bits), three places (16 bits each, signed), three ways (8 bits each, signed)
 *
 * and for a pull two more bytes for the direction away from the skin: 11 or 13 bytes. The numbers of slots are those
 * of links and never change; numbers from 128 on are free for parts that are no places of the body, such as those of
 * a freely built creature. A kind that nobody knows yet ends the reading; strokes on unknown parts are left out.
 */
const PLAIN = 11;
const WITH_UP = 13;

export function packClay(clay: Clay | undefined): number[] {
  return (clay ?? []).filter(({ part }) => part in SLOT_CODES).slice(0, MAX_STROKES).flatMap(({ part, kind, size, at, way, up }) => [
    SLOT_CODES[part as SlotId], (CLAY_KINDS.indexOf(kind) << 6) | size,
    ...at.flatMap((value) => [(value >> 8) & 255, value & 255]), ...way.map((value) => value & 255), ...(kind === 'pull' ? (up ?? [0, 0]).map((value) => value & 255) : []),
  ]);
}

const signed8 = (value: number) => (value << 24) >> 24;
const signed16 = (high: number, low: number) => (((high << 8) | low) << 16) >> 16;

/** Reads what `packClay` has written. Undefined if there is no clay or anything is not as it should be. Never throws. */
export function unpackClay(bytes: ArrayLike<number> | undefined): Clay | undefined {
  if (!bytes || bytes.length === 0) return undefined;
  const strokes: ClayStroke[] = [];
  let at = 0;
  while (at < bytes.length) {
    if (at + PLAIN > bytes.length) return undefined;
    const kind = CLAY_KINDS[bytes[at + 1] >> 6];
    if (!kind) return undefined;
    const length = kind === 'pull' ? WITH_UP : PLAIN;
    if (at + length > bytes.length) return undefined;
    const slot: SlotId | undefined = SLOT_IDS.find((id) => SLOT_CODES[id] === bytes[at]);
    const stroke = tidyStroke({
      part: slot, kind, size: bytes[at + 1] & 63,
      at: [0, 1, 2].map((a) => signed16(bytes[at + 2 + a * 2], bytes[at + 3 + a * 2])),
      way: [0, 1, 2].map((a) => signed8(bytes[at + 8 + a])),
      ...(kind === 'pull' && { up: [signed8(bytes[at + 11]), signed8(bytes[at + 12])] }),
    });
    at += length;
    // -32768 and -128 are no values of a stroke, and a way of nothing is none.
    if (!stroke && slot) return undefined;
    if (stroke && strokes.length < MAX_STROKES) strokes.push(stroke);
  }
  return strokes.length > 0 ? strokes : undefined;
}

/** Clay as it is stored with an animal: letters and digits only. */
export const clayText = (clay: Clay | undefined): string => toBase32(Uint8Array.from(packClay(clay)));

/** Longest text of clay that is read at all. */
const MAX_TEXT = Math.ceil((MAX_STROKES * WITH_UP * 8) / 5) + 8;

export function readClayText(text: unknown): Clay | undefined {
  if (typeof text !== 'string' || text.length === 0 || text.length > MAX_TEXT || !/^[A-Z2-7]+$/.test(text)) return undefined;
  return unpackClay(fromBase32(text));
}
