import { PartPictures } from './partPictures';
import { Places, centred, sectionAt, type Section, type Window } from './sections';

export interface Entry {
  /** Tells the entries of a list apart. */
  id: string;
  element: HTMLElement;
}
export interface Heading {
  label: string;
  /** Creates the picture on the button of the group. */
  face(): Element;
}

/**
 * A long list of choices in groups of animals and a row of round buttons that
 * jump to them. It scrolls sideways (`x`) or up and down (`y`). The list knows
 * nothing about what its entries mean: whoever fills it creates their elements
 * and decides what a tap or a drag on them does.
 */
export class GroupedList {
  private readonly pictures: PartPictures;
  private readonly places = new Places();
  private name = '';
  private entries: Entry[] = [];
  private groups: { button: HTMLButtonElement; first: HTMLElement }[] = [];
  private chosen: string | null = null;
  private readonly back = document.createElement('button');
  /** Group that was just tapped, or the one of the chosen entry that was just brought to the middle. It counts until somebody scrolls, even if the list ends before it reaches the edge. */
  private held: number | null = null;
  private waiting = false;
  /** The list stands where it should, so that its place counts. */
  private settled = false;

  constructor(private readonly strip: HTMLElement, private readonly list: HTMLElement, private readonly axis: 'x' | 'y') {
    this.pictures = new PartPictures(list);
    this.back.className = 'chosen';
    this.back.hidden = true;
    this.back.addEventListener('click', () => {
      const entry = this.entries.find(({ id }) => id === this.chosen);
      if (entry) this.showEntry(entry);
    });
    list.addEventListener('scroll', () => {
      if (this.waiting) return;
      this.waiting = true;
      requestAnimationFrame(() => {
        this.waiting = false;
        this.follow();
      });
    }, { passive: true });
    strip.addEventListener('scroll', () => this.hint(), { passive: true });
    // Also tells when the row appears or the screen is turned.
    new ResizeObserver(() => this.hint()).observe(strip);
    for (const event of ['pointerdown', 'wheel', 'keydown'] as const) list.addEventListener(event, () => (this.held = null), { passive: true });
  }

  /** Files of the pictures that are shown right now. */
  get shownPictures(): string[] {
    return this.pictures.shown;
  }

  /** Whether the list with this name is there already. */
  holds(name: string): boolean {
    return this.name === name;
  }

  /** Shows other entries. `name` tells the places apart at which people have scrolled. */
  fill(name: string, sections: readonly Section<Heading, Entry>[], headings: boolean): void {
    this.name = name;
    this.held = null;
    this.chosen = null;
    this.settled = false;
    this.entries = sections.flatMap(({ items }) => items);
    this.groups = sections.map(({ group, items }) => {
      const button = document.createElement('button');
      button.append(group.face());
      button.title = group.label;
      button.setAttribute('aria-label', `Gruppe ${group.label}`);
      const title = headings ? Object.assign(document.createElement('h3'), { textContent: group.label }) : null;
      const first = title ?? items[0].element;
      if (!title) first.classList.add('starts');
      const index = sections.findIndex((section) => section.group === group);
      button.addEventListener('click', () => {
        this.scrollTo(this.startOf(first));
        this.held = index;
        this.mark(index);
      });
      return { button, first };
    });
    this.strip.replaceChildren(this.back, ...this.groups.map(({ button }) => button));
    this.list.replaceChildren(...sections.flatMap(({ items }, i) => [...(headings ? [this.groups[i].first] : []), ...items.map(({ element }) => element)]));
    this.pictures.watch(this.entries.map(({ element }) => element));
  }

  /** Marks the chosen entry. The first round button, which shows `symbol`, always leads back to it. */
  choose(id: string | null, label = '', symbol?: () => Element): void {
    if (id !== this.chosen || this.back.hidden === (id !== null)) {
      this.chosen = id;
      this.back.hidden = id === null;
      if (id !== null && symbol) {
        this.back.replaceChildren(symbol());
        this.back.title = `Zum gewählten Teil: ${label}`;
        this.back.setAttribute('aria-label', this.back.title);
      }
      this.remember();
    }
    for (const entry of this.entries) entry.element.setAttribute('aria-pressed', String(entry.id === id));
  }

  /** Called when the list has just become visible: goes back to the old place, or to what is chosen. */
  reveal(): void {
    const entry = this.entries.find(({ id }) => id === this.chosen);
    const place = this.places.get(this.name, this.chosen);
    if (place === null && entry) this.showEntry(entry);
    else this.scrollTo(place ?? 0);
    this.settled = true;
    this.follow();
  }

  private get isVisible(): boolean {
    return this.list.clientWidth > 0;
  }

  private get window(): Window {
    const { list } = this;
    return this.axis === 'x'
      ? { at: list.scrollLeft, room: list.clientWidth, most: list.scrollWidth - list.clientWidth }
      : { at: list.scrollTop, room: list.clientHeight, most: list.scrollHeight - list.clientHeight };
  }

  private scrollTo(at: number): void {
    if (this.axis === 'x') this.list.scrollLeft = at;
    else this.list.scrollTop = at;
  }

  private showEntry({ element }: Entry): void {
    this.scrollTo(this.middleOf(element));
    const behind = this.groups.findIndex(({ first }) => this.startOf(first) > this.startOf(element));
    this.held = (behind < 0 ? this.groups.length : behind) - 1;
    this.mark(this.held);
  }

  /** The list is the offset parent of its entries. */
  private startOf(element: HTMLElement): number {
    return (this.axis === 'x' ? element.offsetLeft : element.offsetTop) - 4;
  }

  private middleOf(element: HTMLElement): number {
    return centred(this.startOf(element), this.axis === 'x' ? element.offsetWidth : element.offsetHeight, this.window);
  }

  private follow(): void {
    if (!this.isVisible) return;
    this.remember();
    this.mark(this.held ?? sectionAt(this.groups.map(({ first }) => this.startOf(first)), this.window));
  }

  /** A hidden list has lost its place and reports the beginning. */
  private remember(): void {
    if (!this.settled || !this.isVisible) return;
    this.places.put(this.name, this.window.at, this.chosen);
  }

  /** Marks the group in view and keeps its button visible. */
  private mark(index: number): void {
    this.groups.forEach(({ button }, i) => {
      if (i === index) button.setAttribute('aria-current', 'true');
      else button.removeAttribute('aria-current');
    });
    const button = this.groups[index]?.button;
    if (!button) return;
    // Not scrollIntoView, which would also move everything around the row.
    const { strip } = this;
    strip.scrollLeft = button.offsetLeft + button.offsetWidth / 2 - strip.clientWidth / 2;
    strip.scrollTop = button.offsetTop + button.offsetHeight / 2 - strip.clientHeight / 2;
    this.hint();
  }

  /** Says on which sides of the row more buttons follow. The styles draw an arrow there. */
  private hint(): void {
    const { strip } = this;
    const before = Math.max(strip.scrollLeft, strip.scrollTop);
    const after = Math.max(strip.scrollWidth - strip.clientWidth - strip.scrollLeft, strip.scrollHeight - strip.clientHeight - strip.scrollTop);
    strip.dataset.more = [before > 2 ? 'before' : '', after > 2 ? 'after' : ''].join(' ').trim();
  }
}
