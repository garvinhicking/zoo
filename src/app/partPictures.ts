import type { SlotId, SpeciesId } from '../catalog';
import { cellFor, isMirrored, placeOf, sheetOf, type SheetId } from '../pictures/cells';

/** Vite gives every sheet a name that changes with its content, so no browser shows an old one from its cache. */
const FILES = import.meta.glob<string>('../pictures/sheets/*.webp', { query: '?url', import: 'default', eager: true });
const NOTHING = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="7.5" /><path d="M6.8 17.2L17.2 6.8" /></svg>';

/**
 * Pictures of the choices. They are decoration: names and descriptions stand
 * next to them, their places have a fixed size, and whatever does not load
 * simply stays empty.
 */
export class PartPictures {
  private readonly loading = new Map<SheetId, Promise<string>>();
  private sheet: SheetId | null = null;

  constructor(private readonly list: HTMLElement) {}

  /** Loads the sheet of a place as soon as somebody looks at it. */
  show(slot: SlotId): void {
    const sheet = sheetOf(slot);
    if (sheet === this.sheet && this.list.style.getPropertyValue('--parts')) return;
    this.sheet = sheet;
    this.list.style.removeProperty('--parts');
    void this.load('symbols', '--symbols');
    void this.load(sheet, '--parts');
  }

  private async load(sheet: SheetId, property: string): Promise<void> {
    let file = this.loading.get(sheet);
    if (!file) this.loading.set(sheet, (file = fetchSheet(sheet)));
    try {
      const url = await file;
      if (sheet === 'symbols' || sheet === this.sheet) this.list.style.setProperty(property, `url("${url}")`);
    } catch {
      // Offline or an old page after an update: the next look tries again.
      this.loading.delete(sheet);
    }
  }

  symbol(species: SpeciesId): HTMLElement {
    return tile('symbol', 'symbols', species);
  }

  picture(slot: SlotId, species: SpeciesId, swapped: boolean): HTMLElement {
    const cell = cellFor(slot, species, swapped);
    const picture = tile('picture', sheetOf(slot), cell);
    if (cell === null) picture.innerHTML = NOTHING;
    if (isMirrored(slot)) picture.classList.add('mirrored');
    return picture;
  }
}

function tile(kind: 'symbol' | 'picture', sheet: SheetId, cell: string | null): HTMLElement {
  const element = document.createElement('span');
  element.className = kind;
  element.setAttribute('aria-hidden', 'true');
  const place = cell === null ? null : placeOf(sheet, cell);
  if (!place) {
    element.classList.add('nothing');
    return element;
  }
  const { column, row, columns, rows } = place;
  element.style.backgroundSize = `${columns * 100}% ${rows * 100}%`;
  element.style.backgroundPosition = `${(100 * column) / (columns - 1)}% ${rows > 1 ? (100 * row) / (rows - 1) : 0}%`;
  return element;
}

function fetchSheet(sheet: SheetId): Promise<string> {
  // Custom properties resolve relative addresses against the style sheet.
  const url = new URL(FILES[`../pictures/sheets/${sheet}.webp`], document.baseURI).href;
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(url);
    image.onerror = () => reject(new Error(`No picture ${sheet}`));
    image.src = url;
  });
}
