import { Swing, pullOrScroll } from '../potato/gestures';
import { GroupedList, type Heading } from './groupedList';

/**
 * The list of parts of the potato mode: kinds of parts first, then the animals that have such a part, in the same
 * grouped list as everywhere else. It knows nothing about the game: whoever uses it says which entries exist, how they
 * look and what happens when one is tapped or pulled out. Kinds and entries are plain strings.
 */

export interface ListEntry {
  id: string;
  /** Name for screen readers and the small line below the picture. */
  name: string;
}

export interface ListSection {
  group: Heading;
  items: ListEntry[];
}

/** The rest of a pull that began on an entry. */
export interface Pull {
  move(x: number, y: number): void;
  drop(x: number, y: number): void;
  cancel(): void;
}

export interface ListHost {
  /** Name of a kind, for its tab. */
  label(kind: string): string;
  /** A picture that stands for a kind, on its tab. */
  face(kind: string): HTMLElement;
  /** Entries of a kind by group, in the order in which they are shown. */
  sections(kind: string): ListSection[];
  /** A picture for an entry. It carries `data-file` and is loaded by the list when it comes near. */
  picture(kind: string, entry: string): HTMLElement;
  /** An entry was tapped or chosen with the keyboard. */
  pick(kind: string, entry: string): void;
  /** An entry is pulled out of the list. Null refuses. `touch` tells fingers from a mouse. */
  grab(kind: string, entry: string, x: number, y: number, touch: boolean): Pull | null;
}

/** Pixels beside the row of entries from which a finger that scrolled has left it. */
const LEAVES = 12;

export class PotatoList {
  private readonly tabs = document.createElement('div');
  private readonly strip = document.createElement('div');
  private readonly tiles = document.createElement('div');
  private readonly list: GroupedList;
  private kinds: string[] = [];
  private shown = '';
  private upright = false;
  /** A pull or a swipe swallows the click that the browser sends after it. */
  private pulled = false;
  /** The list moves on after a finger has swiped it. */
  private readonly swing = new Swing();
  private coasting = 0;

  constructor(readonly root: HTMLElement, private readonly host: ListHost) {
    root.classList.add('potato-list');
    this.tabs.className = 'kinds';
    this.tabs.setAttribute('role', 'tablist');
    this.tabs.setAttribute('aria-label', 'Art des Teils');
    this.strip.className = 'groups';
    this.strip.setAttribute('role', 'group');
    this.strip.setAttribute('aria-label', 'Tiergruppen');
    this.tiles.className = 'entries';
    this.tiles.setAttribute('role', 'tabpanel');
    root.append(this.tabs, this.strip, this.tiles);
    // The list scrolls along whichever side is longer; it is asked once the styles are known.
    this.list = new GroupedList(this.strip, this.tiles, 'x');
    this.tabs.addEventListener('keydown', (event) => {
      const step = event.key === 'ArrowRight' || event.key === 'ArrowDown' ? 1 : event.key === 'ArrowLeft' || event.key === 'ArrowUp' ? -1 : 0;
      if (step === 0) return;
      event.preventDefault();
      const next = this.kinds[(this.kinds.indexOf(this.shown) + step + this.kinds.length) % this.kinds.length];
      this.show(next);
      this.tabs.querySelector<HTMLElement>('[aria-selected="true"]')?.focus();
    });
  }

  /** Kind whose entries are shown. */
  get kind(): string {
    return this.shown;
  }

  /** Says which kinds are offered. The shown kind stays if it is still among them. */
  setKinds(kinds: readonly string[]): void {
    if (kinds.join() === this.kinds.join()) return;
    const fresh = this.kinds.length > 0 && kinds.length > this.kinds.length;
    this.kinds = [...kinds];
    this.tabs.replaceChildren(...this.kinds.map((kind) => {
      const tab = document.createElement('button');
      tab.setAttribute('role', 'tab');
      tab.dataset.kind = kind;
      tab.setAttribute('aria-label', this.host.label(kind));
      tab.title = this.host.label(kind);
      tab.append(this.host.face(kind), Object.assign(document.createElement('small'), { textContent: this.host.label(kind) }));
      tab.addEventListener('click', () => this.show(kind));
      return tab;
    }));
    this.tabs.classList.toggle('fresh', fresh);
    this.tabs.hidden = this.kinds.length < 2;
    this.show(this.kinds.includes(this.shown) ? this.shown : this.kinds[0] ?? '', true);
  }

  show(kind: string, again = false): void {
    if (!this.kinds.includes(kind) || (kind === this.shown && !again)) return;
    const changed = kind !== this.shown;
    this.shown = kind;
    for (const tab of this.tabs.querySelectorAll<HTMLElement>('[role=tab]')) {
      const selected = tab.dataset.kind === kind;
      tab.setAttribute('aria-selected', String(selected));
      tab.tabIndex = selected ? 0 : -1;
      if (selected && changed) this.keepInView(tab);
    }
    if (!changed) return;
    this.tiles.setAttribute('aria-label', this.host.label(kind));
    this.list.fill(kind, this.host.sections(kind).map(({ group, items }) => ({ group, items: items.map((entry) => ({ id: entry.id, element: this.tile(kind, entry) })) })), false);
    this.reveal();
  }

  /** Called when the list has become visible or the screen has changed. */
  reveal(): void {
    this.upright = getComputedStyle(this.tiles).flexDirection === 'column';
    // The grouped list reads its direction on every call.
    (this.list as unknown as { axis: 'x' | 'y' }).axis = this.upright ? 'y' : 'x';
    if (this.tiles.clientWidth > 0) this.list.reveal();
  }

  /** Whether a place on the screen lies on the list: there a part is put back. */
  covers(x: number, y: number): boolean {
    const { left, right, top, bottom } = this.root.getBoundingClientRect();
    return x >= left && x <= right && y >= top && y <= bottom;
  }

  /** Whether a finger that scrolls has left the row of entries to its side. */
  private leftRow(x: number, y: number): boolean {
    const { left, right, top, bottom } = this.tiles.getBoundingClientRect();
    return this.upright ? x < left - LEAVES || x > right + LEAVES : y < top - LEAVES || y > bottom + LEAVES;
  }

  /** Lights up while a part hovers above it that would be put back. */
  setTarget(on: boolean): void {
    this.root.classList.toggle('target', on);
  }

  /** Middle of the list on the screen, where parts fly that go back. */
  get middle(): { x: number; y: number } {
    const { left, right, top, bottom } = this.tiles.getBoundingClientRect();
    return { x: (left + right) / 2, y: (top + bottom) / 2 };
  }

  /** Files of the pictures that are shown right now, for measurements. */
  get shownPictures(): string[] {
    return this.list.shownPictures;
  }

  /** The list moves on with the swing of the finger that has let it go. */
  private coast(time: number): void {
    if (!this.swing.release(time)) return;
    let last = performance.now();
    const step = (now: number) => {
      const way = this.swing.step(Math.min(64, now - last));
      last = now;
      const before = this.upright ? this.tiles.scrollTop : this.tiles.scrollLeft;
      if (this.upright) this.tiles.scrollTop -= way;
      else this.tiles.scrollLeft -= way;
      const moved = (this.upright ? this.tiles.scrollTop : this.tiles.scrollLeft) !== before;
      // At its end the list stops at once.
      this.coasting = way !== 0 && (moved || Math.abs(way) < 1) ? requestAnimationFrame(step) : 0;
      if (this.coasting === 0) this.swing.stop();
    };
    this.coasting = requestAnimationFrame(step);
  }

  /** A finger on the list stops it. */
  private rest(): void {
    cancelAnimationFrame(this.coasting);
    this.coasting = 0;
    this.swing.stop();
  }

  private keepInView(tab: HTMLElement): void {
    const { tabs } = this;
    tabs.scrollLeft = tab.offsetLeft + tab.offsetWidth / 2 - tabs.clientWidth / 2;
    tabs.scrollTop = tab.offsetTop + tab.offsetHeight / 2 - tabs.clientHeight / 2;
  }

  private tile(kind: string, entry: ListEntry): HTMLElement {
    const tile = document.createElement('button');
    tile.className = 'entry';
    tile.dataset.entry = entry.id;
    tile.setAttribute('aria-label', `${this.host.label(kind)}: ${entry.name}`);
    tile.append(this.host.picture(kind, entry.id), Object.assign(document.createElement('small'), { textContent: entry.name }));
    tile.addEventListener('click', () => {
      if (this.pulled) this.pulled = false;
      else this.host.pick(kind, entry.id);
    });
    // Fingers are followed here instead of by the browser, which would scroll at the first slanted move and take the entry away.
    let start: { id: number; x: number; y: number; scrolls: boolean; last: number } | null = null;
    let pull: Pull | null = null;
    const end = (event: PointerEvent, dropped: boolean) => {
      if (start?.id !== event.pointerId) return;
      const { scrolls } = start;
      start = null;
      const mine = pull;
      pull = null;
      if (scrolls && !mine) this.coast(event.timeStamp);
      // The click of this finger comes right away or never; a later one, by a key for instance, counts again.
      if (this.pulled) window.setTimeout(() => (this.pulled = false), 80);
      if (!mine) return;
      if (dropped) mine.drop(event.clientX, event.clientY);
      else mine.cancel();
    };
    tile.addEventListener('pointerdown', (event) => {
      this.rest();
      if (event.button !== 0 || start) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY, scrolls: false, last: 0 };
      this.pulled = false;
      try {
        tile.setPointerCapture(event.pointerId);
      } catch {
        // The pointer is gone already; its end arrives anyway.
      }
    });
    tile.addEventListener('pointermove', (event) => {
      if (start?.id !== event.pointerId) return;
      if (pull) return pull.move(event.clientX, event.clientY);
      const touch = event.pointerType !== 'mouse';
      if (!touch && (event.buttons & 1) === 0) return end(event, false);
      const along = this.upright ? event.clientY : event.clientX;
      let wish = start.scrolls ? 'scroll' : pullOrScroll(event.clientX - start.x, event.clientY - start.y, this.upright, touch);
      if (wish === 'wait') return;
      // A swipe that leaves the list has meant the entry after all.
      if (wish === 'scroll' && this.leftRow(event.clientX, event.clientY)) wish = 'pull';
      if (wish === 'scroll') {
        if (!start.scrolls) {
          start.scrolls = true;
          start.last = this.upright ? start.y : start.x;
          this.pulled = true;
        }
        if (this.upright) this.tiles.scrollTop -= along - start.last;
        else this.tiles.scrollLeft -= along - start.last;
        start.last = along;
        this.swing.track(along, event.timeStamp);
        return;
      }
      this.swing.stop();
      pull = this.host.grab(kind, entry.id, event.clientX, event.clientY, touch);
      if (!pull) {
        start = null;
        return;
      }
      this.pulled = true;
    });
    tile.addEventListener('pointerup', (event) => end(event, true));
    tile.addEventListener('pointercancel', (event) => end(event, false));
    // A pull must not scroll or mark anything.
    tile.addEventListener('dragstart', (event) => event.preventDefault());
    return tile;
  }
}
