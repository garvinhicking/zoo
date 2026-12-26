import type { SlotId, SpeciesId } from '../catalog';
import { cellFor, placeOf, sheetOf, type SheetId } from '../pictures/cells';
import type { PotatoKind } from '../potato/plan';

/*
 * Pictures for the list of the potato mode, taken from the sheets of the part selection. This file is the only
 * place of the mode that knows how those sheets are laid out: whoever changes them only has to keep `potatoPicture` working.
 */

/** Place of the body whose picture stands for a kind of part. */
const SLOT_OF: Record<PotatoKind, SlotId> = {
  body: 'belly', legFront: 'legFrontLeft', legHind: 'legHindLeft', footFront: 'footFrontLeft', footHind: 'footHindLeft', head: 'head', skull: 'head',
  mouth: 'mouth', nose: 'nose', eye: 'eyes', ear: 'earLeft', horns: 'horns', tail: 'tail', wing: 'wings',
};

/** Vite gives every sheet a name that changes with its content. */
const FILES = import.meta.glob<string>('../pictures/sheets/*.webp', { query: '?url', import: 'default', eager: true });
const urlOf = (sheet: SheetId): string | null => {
  const file = FILES[`../pictures/sheets/${sheet}.webp`];
  return file ? new URL(file, document.baseURI).href : null;
};

/**
 * A picture of one part: decoration with a fixed size that simply stays empty if nothing loads.
 * The sheet is only fetched when the picture comes near the screen.
 */
export function potatoPicture(kind: PotatoKind, species: SpeciesId): HTMLElement {
  const element = document.createElement('span');
  element.className = 'picture';
  element.setAttribute('aria-hidden', 'true');
  const slot = SLOT_OF[kind];
  const sheet = sheetOf(slot);
  const cell = cellFor(slot, species);
  const place = cell === null ? null : placeOf(sheet, cell);
  const url = urlOf(sheet);
  if (!place || !url) return element;
  const { column, row, columns, rows } = place;
  element.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
  element.style.backgroundPosition = `${(100 * column) / (columns - 1)}% ${rows > 1 ? (100 * row) / (rows - 1) : 0}%`;
  element.style.backgroundImage = `url("${url}")`;
  return element;
}
