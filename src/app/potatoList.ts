/**
 * The list of parts of the potato mode: kinds of parts first, then the animals that have such a part.
 * It knows nothing about the game: whoever uses it says which entries exist, how they look and what happens
 * when one is tapped or pulled out. Kinds and entries are plain strings.
 */

export interface ListEntry {
  id: string;
  /** Name for screen readers and the small line below the picture. */
  name: string;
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
  /** Entries of a kind in the order in which they are shown. */
  entries(kind: string): ListEntry[];
  /** A picture for an entry; the first entry of a kind also stands on its tab. */
  picture(kind: string, entry: string): HTMLElement;
  /** An entry was tapped or chosen with the keyboard. */
  pick(kind: string, entry: string): void;
  /** An entry is pulled out of the list. Null refuses. `touch` tells fingers from a mouse. */
  grab(kind: string, entry: string, x: number, y: number, touch: boolean): Pull | null;
}

/** Pixels a finger has to move away from the list before an entry comes along. */
const PULL = 10;

export class PotatoList {
  private readonly tabs = document.createElement('div');
  private readonly strip = document.createElement('div');
  private kinds: string[] = [];
  private shown = '';
  /** A pull swallows the click that the browser sends after it. */
  private pulled = false;

  constructor(readonly root: HTMLElement, private readonly host: ListHost) {
    root.classList.add('potato-list');
    this.tabs.className = 'kinds';
    this.tabs.setAttribute('role', 'tablist');
    this.tabs.setAttribute('aria-label', 'Art des Teils');
    this.strip.className = 'entries';
    this.strip.setAttribute('role', 'tabpanel');
    root.append(this.tabs, this.strip);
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
      const first = this.host.entries(kind)[0];
      if (first) tab.append(this.host.picture(kind, first.id));
      tab.append(Object.assign(document.createElement('small'), { textContent: this.host.label(kind) }));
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
      if (selected && changed) tab.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
    }
    if (!changed) return;
    this.strip.setAttribute('aria-label', this.host.label(kind));
    this.strip.replaceChildren(...this.host.entries(kind).map((entry) => this.tile(kind, entry)));
    this.strip.scrollTo?.(0, 0);
  }

  /** Whether a place on the screen lies on the list: there a part is put back. */
  covers(x: number, y: number): boolean {
    const { left, right, top, bottom } = this.root.getBoundingClientRect();
    return x >= left && x <= right && y >= top && y <= bottom;
  }

  /** Lights up while a part hovers above it that would be put back. */
  setTarget(on: boolean): void {
    this.root.classList.toggle('target', on);
  }

  /** Middle of the list on the screen, where parts fly that go back. */
  get middle(): { x: number; y: number } {
    const { left, right, top, bottom } = this.strip.getBoundingClientRect();
    return { x: (left + right) / 2, y: (top + bottom) / 2 };
  }

  /** The list runs from left to right or, beside the picture, from top to bottom. */
  private get upright(): boolean {
    return getComputedStyle(this.strip).flexDirection === 'column';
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
    let start: { id: number; x: number; y: number } | null = null;
    let pull: Pull | null = null;
    const end = (event: PointerEvent, dropped: boolean) => {
      if (start?.id !== event.pointerId) return;
      start = null;
      const mine = pull;
      pull = null;
      if (!mine) return;
      if (dropped) mine.drop(event.clientX, event.clientY);
      else mine.cancel();
    };
    tile.addEventListener('pointerdown', (event) => {
      if (event.button !== 0 || start) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      this.pulled = false;
    });
    tile.addEventListener('pointermove', (event) => {
      if (start?.id !== event.pointerId) return;
      if (pull) return pull.move(event.clientX, event.clientY);
      const [dx, dy] = [event.clientX - start.x, event.clientY - start.y];
      const touch = event.pointerType !== 'mouse';
      // Along the list a finger scrolls, away from it the entry comes along. A mouse has a wheel to scroll with.
      const away = this.upright ? Math.abs(dx) : Math.abs(dy);
      const along = this.upright ? Math.abs(dy) : Math.abs(dx);
      if (touch ? away < PULL || away < along : Math.hypot(dx, dy) < PULL) return;
      pull = this.host.grab(kind, entry.id, event.clientX, event.clientY, touch);
      if (!pull) {
        start = null;
        return;
      }
      this.pulled = true;
      try {
        tile.setPointerCapture(event.pointerId);
      } catch {
        // The pointer is gone already; its end arrives anyway.
      }
    });
    tile.addEventListener('pointerup', (event) => end(event, true));
    tile.addEventListener('pointercancel', (event) => end(event, false));
    // A pull must not scroll or mark anything.
    tile.addEventListener('dragstart', (event) => event.preventDefault());
    return tile;
  }
}
