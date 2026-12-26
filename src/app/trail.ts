export const GALLERY_HASH = '#modelle';
/** A step back that the browser never reports counts as done after this time in milliseconds. */
const PATIENCE = 1000;

export interface TrailHost {
  /** How many things are open on top of each other, including the overview of all models. */
  count(): number;
  /** Closes the topmost of them. */
  closeTop(): void;
  galleryOpen(): boolean;
  showGallery(open: boolean): void;
  /** Opens an animal that is part of the address and takes it out of there. */
  readAddress(): void;
}

export interface TrailWindow {
  history: Pick<History, 'state' | 'pushState' | 'replaceState' | 'go'>;
  location: Pick<Location, 'hash' | 'pathname' | 'search'>;
  addEventListener(type: 'popstate' | 'hashchange', listener: () => void): void;
}

/**
 * Makes the back button of the browser close what is open. Every open thing has one entry in the history, numbered by `depth`.
 * With nothing open the game is at depth 0, and the next step back leaves it.
 */
export class Trail {
  private depth = 0;
  /** Since when a step back of our own is on its way. */
  private leaving: number | null = null;
  private planned = false;

  constructor(private readonly host: TrailHost, private readonly win: TrailWindow, private readonly now = () => Date.now()) {
    const known = readDepth(win.history.state);
    this.depth = known ?? 0;
    if (known === null) this.replace(win.location.hash);
    win.addEventListener('popstate', () => this.follow());
    // Browsers that report no "popstate" for a typed address or a link; otherwise the entry is known by now.
    win.addEventListener('hashchange', () => readDepth(win.history.state) === null && this.follow());
  }

  /** Shows what the address asks for at the start. Entries of things that were open before a reload are left behind. */
  begin(): void {
    if (this.win.location.hash === GALLERY_HASH) this.host.showGallery(true);
    this.settle();
  }

  /** Something was opened or closed. Several changes at once count as one. */
  changed(): void {
    if (this.planned) return;
    this.planned = true;
    queueMicrotask(() => {
      this.planned = false;
      this.settle();
    });
  }

  private follow(): void {
    const { host, win } = this;
    const depth = readDepth(win.history.state);
    const own = this.leaving !== null && depth !== null;
    this.leaving = null;
    this.depth = depth ?? this.depth + 1;
    // An address that somebody has typed or a link: from now on this entry belongs to the others.
    if (depth === null) this.replace(win.location.hash);
    host.readAddress();
    // After an own step back, whatever has been opened meanwhile stays open.
    if (!own) {
      const wanted = win.location.hash === GALLERY_HASH;
      if (wanted !== host.galleryOpen()) host.showGallery(wanted);
      if (!wanted) for (let count = host.count(); count > this.depth; count = host.count()) {
        host.closeTop();
        if (host.count() >= count) break;
      }
    }
    this.settle();
  }

  /** Brings the history in line with what is open. */
  private settle(): void {
    const { host, win } = this;
    if (this.leaving !== null && this.now() - this.leaving < PATIENCE) return;
    this.leaving = null;
    const open = host.galleryOpen();
    const shown = win.location.hash === GALLERY_HASH;
    if (open && shown) return;
    const count = host.count();
    if (count < this.depth && !open) {
      this.leaving = this.now();
      win.history.go(count - this.depth);
      return;
    }
    if (count <= this.depth) {
      if (open !== shown) this.replace(open ? GALLERY_HASH : '');
      return;
    }
    if (shown) this.replace('');
    while (this.depth < count) win.history.pushState({ depth: ++this.depth }, '', this.address(open && this.depth === count ? GALLERY_HASH : ''));
  }

  private replace(hash: string): void {
    this.win.history.replaceState({ depth: this.depth }, '', this.address(hash));
  }

  private address(hash: string): string {
    return this.win.location.pathname + this.win.location.search + hash;
  }
}

const readDepth = (state: unknown): number | null => {
  const depth = (state as { depth?: unknown } | null)?.depth;
  return typeof depth === 'number' ? depth : null;
};
