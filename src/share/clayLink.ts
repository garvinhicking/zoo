import type { Animal } from '../save/animal';
import { strongest, withClay } from '../clay/clay';
import type { Family } from '../save/ancestry';
import { animalUrl } from './animalLink';
import { familyUrl } from './familyCode';
import { isEasyToScan } from './qr';

export interface SharedUrl {
  url: [string, string];
  /** Strokes of clay that the animal has, and how many of them the address tells. */
  strokes: number;
  told: number;
}

/**
 * Address of a kneaded animal that a phone can still read from the screen. The form of the animal itself counts most: first the
 * ancestors give way (see `familyUrl`), and only if the animal alone is still too long, its weakest strokes of clay are left out.
 */
export function sharedUrl(address: string, animal: Animal, name: string | null, family: Family | null): SharedUrl {
  const clay = animal.shaping.clay ?? [];
  const whole = familyUrl(address, animal, name, family);
  if (clay.length === 0 || isEasyToScan(...whole)) return { url: whole, strokes: clay.length, told: clay.length };
  const withStrokes = (count: number) => animalUrl(address, { ...animal, shaping: withClay(animal.shaping, strongest(clay, count)) }, name);
  let [low, high] = [0, clay.length - 1];
  while (low < high) {
    const middle = Math.ceil((low + high) / 2);
    if (isEasyToScan(...withStrokes(middle))) low = middle;
    else high = middle - 1;
  }
  return { url: withStrokes(low), strokes: clay.length, told: low };
}

/** What the window for sharing says about clay that does not fit, or nothing. */
export function clayNotice({ strokes, told }: SharedUrl): string {
  if (told >= strokes) return '';
  return told === 0
    ? ' Das Geknetete passt nicht in den Code: Das Tier kommt glatt an. Als Text bleibt alles erhalten.'
    : ' Dein Tier ist sehr viel geknetet: In den Code passt nur das Wichtigste, es kommt etwas glatter an. Als Text bleibt alles erhalten.';
}
