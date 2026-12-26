import type { SlotId, SpeciesId } from '../catalog';
import type { PotatoKind } from '../potato/plan';
import { pictureOf } from './partPictures';

/*
 * Pictures for the list of the potato mode, taken from the sheets of the part selection. This file is the only
 * place of the mode that knows which picture stands for which kind of part.
 */

/** Place of the body whose picture stands for a kind of part. */
const SLOT_OF: Record<PotatoKind, SlotId> = {
  body: 'belly', legFront: 'legFrontLeft', legHind: 'legHindLeft', footFront: 'footFrontLeft', footHind: 'footHindLeft', head: 'head', skull: 'head',
  mouth: 'mouth', nose: 'nose', eye: 'eyes', ear: 'earLeft', horns: 'horns', tail: 'tail', wing: 'wings',
};

/** The same addresses as the part selection asks for, so every file is loaded once. */
const FILES = import.meta.glob<string>('../pictures/sheets/*/*.webp', { query: '?url&no-inline', import: 'default', eager: true });

/** A picture of one part. Inside a list it is only loaded when it comes near the screen. */
export const potatoPicture = (kind: PotatoKind, species: SpeciesId): HTMLElement => pictureOf(SLOT_OF[kind], species, false);

/** The same for a picture that is always there, such as the one on a tab. */
export function potatoPictureNow(kind: PotatoKind, species: SpeciesId): HTMLElement {
  const picture = potatoPicture(kind, species);
  const file = FILES[`../pictures/sheets/${picture.dataset.file}`];
  if (file) picture.style.backgroundImage = `url("${new URL(file, document.baseURI).href}")`;
  delete picture.dataset.file;
  return picture;
}
