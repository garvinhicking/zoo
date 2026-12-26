import { SPECIES_IDS, catalog, type SpeciesId } from '../catalog';
import { GROUPS } from '../pictures/groups';
import { GroupedList, type Entry, type Heading } from './groupedList';
import { faceOf, symbolOf } from './partPictures';
import { sectionsOf, type Section } from './sections';

const HEART = 'M12 19.5C7 15.8 3.5 12.7 3.5 9A4.3 4.3 0 0 1 12 7.3 4.3 4.3 0 0 1 20.5 9c0 3.7-3.5 6.8-8.5 10.5z';

/** An animal somebody has built, as it stands in the list. */
export interface OwnAnimal {
  name: string;
  /** Species of its head, whose symbol it carries. */
  head: SpeciesId;
  choose(): void;
}

/** All animals with their symbols, by group. "Tiere" and the choice in the breeding mode look the same. */
export class AnimalList {
  private readonly list: GroupedList;
  private readonly tiles = document.createElement('div');

  constructor(panel: HTMLElement, private readonly choose: (species: SpeciesId) => void) {
    const strip = Object.assign(document.createElement('div'), { className: 'groups' });
    strip.setAttribute('role', 'group');
    strip.setAttribute('aria-label', 'Tiergruppen');
    this.tiles.className = 'tiles';
    panel.classList.add('animal-list');
    panel.append(strip, this.tiles);
    this.list = new GroupedList(strip, this.tiles, 'y');
  }

  /** Called when the panel is visible. */
  show(own: readonly OwnAnimal[] = []): void {
    const name = 'animals';
    if (!this.list.holds(name) || own.length > 0 || this.hadOwn) {
      const species: Section<Heading, Entry>[] = sectionsOf(SPECIES_IDS, (id) => catalog[id].group, GROUPS).map(({ group, items }) => ({
        group: { label: group, face: () => faceOf(group) },
        items: items.map((id) => ({ id, element: tileOf(catalog[id].label, id, () => this.choose(id)) })),
      }));
      const mine: Section<Heading, Entry> = {
        group: { label: 'Meine Tiere', face: heart },
        items: own.map(({ name: label, head, choose }, i) => ({ id: `own ${i}`, element: tileOf(label, head, choose) })),
      };
      this.list.fill(name, own.length > 0 ? [mine, ...species] : species, true);
      this.hadOwn = own.length > 0;
    }
    this.list.reveal();
  }
  private hadOwn = false;

  focus(): void {
    this.tiles.querySelector('button')?.focus({ preventScroll: true });
  }

  get shownPictures(): string[] {
    return this.list.shownPictures;
  }
}

function tileOf(name: string, symbol: SpeciesId, choose: () => void): HTMLButtonElement {
  const button = document.createElement('button');
  button.append(symbolOf(symbol), Object.assign(document.createElement('span'), { className: 'name', textContent: name }));
  button.addEventListener('click', choose);
  return button;
}

function heart(): Element {
  const face = document.createElement('span');
  face.className = 'symbol heart';
  face.innerHTML = `<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="${HEART}" /></svg>`;
  return face;
}
