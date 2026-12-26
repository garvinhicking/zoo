import { isFootSlot, type SlotId, type SpeciesGroup, type SpeciesId } from '../catalog';
import { cellFor, isMirrored, pathOf, placeOf, sheetOf, type SheetId } from '../pictures/cells';
import { GROUP_FACES } from '../pictures/groups';

/** Vite gives every file a name that changes with its content, so no browser shows an old one from its cache. */
const FILES = import.meta.glob<string>('../pictures/sheets/*/*.webp', { query: '?url&no-inline', import: 'default', eager: true });
const NOTHING = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="7.5" /><path d="M6.8 17.2L17.2 6.8" /></svg>';
/** Milliseconds for which a picture has to stay near before it is loaded, so that a quick swipe skips what only flies past. */
const PATIENCE = 90;

/** Addresses of the files that have arrived or are on their way, shared by all lists. */
const loading = new Map<string, Promise<string>>();

/**
 * Pictures of the choices in one list. They are decoration: names and
 * descriptions stand next to them, their places have a fixed size, and whatever
 * does not load simply stays empty. Only what is less than one screen away has
 * its picture; the others give it back, so that the browser can free the memory.
 */
export class PartPictures {
  private readonly observer: IntersectionObserver;
  /** Entries close to the visible part of the list. */
  private readonly near = new Set<Element>();
  private timer = 0;

  constructor(list: HTMLElement) {
    this.observer = new IntersectionObserver((changes) => {
      for (const { target, isIntersecting } of changes) {
        if (isIntersecting) continue;
        this.near.delete(target);
        for (const tile of tilesIn(target)) tile.style.backgroundImage = '';
      }
      // Nothing is left of what was here: the list was opened or somebody has jumped, so this is where they look.
      const jumped = this.near.size === 0;
      for (const { target, isIntersecting } of changes) if (isIntersecting) this.near.add(target);
      if (this.near.size > 0 && !this.timer) this.timer = window.setTimeout(() => this.load(), jumped ? 0 : PATIENCE);
    }, { root: list, rootMargin: '100%' });
  }

  /** Watches the entries of a list that has just been filled, instead of older ones. */
  watch(entries: Iterable<Element>): void {
    this.observer.disconnect();
    this.near.clear();
    for (const entry of entries) this.observer.observe(entry);
  }

  /** Files that are shown right now, for measurements. */
  get shown(): string[] {
    return [...new Set([...this.near].flatMap((entry) => [...tilesIn(entry)].filter((tile) => tile.style.backgroundImage).map((tile) => tile.dataset.file!)))];
  }

  private load(): void {
    this.timer = 0;
    for (const entry of this.near) {
      for (const tile of tilesIn(entry)) {
        if (tile.style.backgroundImage) continue;
        fetchFile(tile.dataset.file!).then((url) => {
          if (this.near.has(entry)) tile.style.backgroundImage = `url("${url}")`;
        }, () => {}); // Offline or an old page after an update: the next look tries again.
      }
    }
  }
}

const tilesIn = (entry: Element) => entry.querySelectorAll<HTMLElement>('[data-file]');

export const symbolOf = (species: SpeciesId): HTMLElement => tile('symbol', 'symbols', species);

/** Pictures on the round buttons, which are few and always there: the face of a group and the chosen animal. */
export const faceOf = (group: SpeciesGroup): HTMLElement => atOnce(tile('symbol', 'groups', GROUP_FACES[group]));
export const chosenSymbol = (species: SpeciesId): HTMLElement => atOnce(symbolOf(species));

function atOnce(element: HTMLElement): HTMLElement {
  fetchFile(element.dataset.file!).then((url) => (element.style.backgroundImage = `url("${url}")`), () => {});
  return element;
}

export function pictureOf(slot: SlotId, species: SpeciesId, swapped: boolean): HTMLElement {
  const cell = cellFor(slot, species, isFootSlot(slot) && swapped);
  const picture = tile('picture', sheetOf(slot), cell);
  if (cell === null) picture.innerHTML = NOTHING;
  if (isMirrored(slot)) picture.classList.add('mirrored');
  return picture;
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
  const { file, column, row } = place;
  const share = (index: number, count: number) => (count > 1 ? (100 * index) / (count - 1) : 0);
  element.dataset.file = pathOf(file);
  element.style.backgroundSize = `${file.columns * 100}% ${file.rows * 100}%`;
  element.style.backgroundPosition = `${share(column, file.columns)}% ${share(row, file.rows)}%`;
  return element;
}

function fetchFile(path: string): Promise<string> {
  const known = loading.get(path);
  if (known) return known;
  const url = new URL(FILES[`../pictures/sheets/${path}`], document.baseURI).href;
  const file = new Promise<string>((resolve, reject) => {
    const image = new Image();
    image.onload = () => resolve(url);
    image.onerror = () => {
      loading.delete(path);
      reject(new Error(`No picture ${path}`));
    };
    image.src = url;
  });
  loading.set(path, file);
  return file;
}
