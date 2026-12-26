import { catalog } from '../catalog';
import { PortraitStudio, type StoppableWorker } from '../render/portraits';
import { speciesOf } from '../save/animal';
import { relativesOf, type Relative } from '../save/ancestry';
import { setButton } from './icons';
import { RenderQueue } from './renderQueue';

/** Size of each picture in pixels, sharp on small and large screens. */
const WIDTH = 320;
const HEIGHT = 240;
/** Narrower cards than this many pixels would cut off every name. */
const CARD = 112;

export interface FamilyTreeHost {
  createWorker(): StoppableWorker;
  /** The page covers the main view or has given it free again. */
  toggled(open: boolean): void;
  /** Somebody wants to see this animal on the stage. It is complete. */
  choose(relative: Relative): void;
}

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** Page with the ancestors of an animal: it stands at the bottom, its parents above it, and so on. */
export class FamilyTree {
  private opened = false;
  /** The animal of the page and those that were looked at more closely, the last one is at the bottom of the tree. */
  private path: Relative[] = [];
  private chosen: Relative | null = null;
  private studio: PortraitStudio | null = null;
  private readonly queue = new RenderQueue<Relative>();
  private readonly pictures = new Map<Relative, HTMLCanvasElement>();
  /** Cards that show an animal; it may come up several times. */
  private cards = new Map<Relative, HTMLElement[]>();
  private links: [HTMLElement, HTMLElement][] = [];
  /** How often an animal is a parent. */
  private readonly children = new Map<Relative, number>();

  constructor(private readonly host: FamilyTreeHost) {
    element('tree-close').addEventListener('click', () => this.close());
    element('tree-down').addEventListener('click', () => this.look(null));
    element('tree-up').addEventListener('click', () => this.chosen && this.look(this.chosen));
    element('tree-load').addEventListener('click', () => {
      const { chosen } = this;
      if (!chosen?.animal) return;
      this.close();
      this.host.choose(chosen);
    });
    window.addEventListener('resize', () => this.opened && this.draw());
  }

  get isOpen(): boolean {
    return this.opened;
  }

  get debug() {
    return { open: this.opened, busy: this.studio !== null, cards: [...this.cards.values()].reduce((sum, { length }) => sum + length, 0), done: this.queue.count('done'), failed: this.queue.count('failed') };
  }

  open(relative: Relative): void {
    if (this.opened) return;
    this.opened = true;
    this.path = [relative];
    this.children.clear();
    const relatives = relativesOf(relative.parents);
    for (const { parents } of [relative, ...relatives]) for (const parent of parents ?? []) if (parent) this.children.set(parent, (this.children.get(parent) ?? 0) + 1);
    element('tree-count').textContent = relatives.length === 1 ? '1 Vorfahre' : `${relatives.length} Vorfahren`;
    this.host.toggled(true);
    element('tree').hidden = false;
    this.look(relative);
    element('tree-close').focus();
  }

  close(): void {
    if (!this.opened) return;
    this.opened = false;
    this.release();
    this.queue.reset();
    this.pictures.clear();
    this.cards.clear();
    this.links = [];
    this.path = [];
    this.chosen = null;
    element('tree-grid').replaceChildren();
    element('tree').hidden = true;
    this.host.toggled(false);
  }

  private release(): void {
    this.studio?.dispose();
    this.studio = null;
  }

  /** Puts an ancestor at the bottom; null goes back to the one before. */
  private look(relative: Relative | null): void {
    if (!relative) this.path.pop();
    else if (relative !== this.path[this.path.length - 1]) this.path.push(relative);
    this.chosen = this.path[this.path.length - 1];
    element('tree').scrollTop = 0;
    this.draw();
    void this.render();
  }

  private draw(): void {
    const root = this.path[this.path.length - 1];
    const flat = window.matchMedia('(max-height: 520px)').matches;
    // As many generations as there are and as fit side by side.
    const most = flat ? 3 : Math.max(3, Math.min(window.innerHeight < 700 ? 3 : 4, Math.floor(Math.log2(window.innerWidth / CARD)) + 1));
    let rows: { relative: Relative; index: number; card?: HTMLElement }[][] = [[{ relative: root, index: 0 }]];
    while (rows.length < most) {
      const next = rows[rows.length - 1].flatMap(({ relative, index }) => (relative.parents ?? []).flatMap((parent, i) => (parent ? [{ relative: parent, index: index * 2 + i }] : [])));
      if (next.length === 0) break;
      rows = [...rows, next];
    }
    const grid = element('tree-grid');
    grid.classList.toggle('flat', flat);
    grid.style.setProperty('--generations', String(rows.length));
    grid.style.setProperty('--places', String(2 ** (rows.length - 1)));
    this.cards = new Map();
    this.links = [];
    for (const [generation, row] of rows.entries()) {
      for (const place of row) {
        const card = this.createCard(place.relative, generation === rows.length - 1);
        const span = 2 ** (rows.length - 1 - generation);
        const across = `${place.index * span + 1} / span ${span}`;
        const along = flat ? generation + 1 : rows.length - generation;
        card.style.gridArea = '';
        card.style.gridRow = flat ? across : String(along);
        card.style.gridColumn = flat ? String(along) : across;
        place.card = card;
        this.cards.set(place.relative, [...(this.cards.get(place.relative) ?? []), card]);
        if (generation > 0) this.links.push([rows[generation - 1].find(({ index }) => index === place.index >> 1)!.card!, card]);
      }
    }
    const lines = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    lines.setAttribute('aria-hidden', 'true');
    // The oldest come first, as they are seen from top to bottom.
    grid.replaceChildren(lines, ...rows.reverse().flatMap((row) => row.map(({ card }) => card!)));
    this.connect(lines, flat);
    this.sync();
  }

  private connect(lines: SVGElement, flat: boolean): void {
    const base = element('tree-grid').getBoundingClientRect();
    lines.setAttribute('viewBox', `0 0 ${base.width} ${base.height}`);
    lines.replaceChildren(...this.links.map(([child, parent]) => {
      const [a, b] = [child.getBoundingClientRect(), parent.getBoundingClientRect()];
      const from = flat ? [a.right - base.left, a.top + a.height / 2 - base.top] : [a.left + a.width / 2 - base.left, a.top - base.top];
      const to = flat ? [b.left - base.left, b.top + b.height / 2 - base.top] : [b.left + b.width / 2 - base.left, b.bottom - base.top];
      const middle = flat ? (from[0] + to[0]) / 2 : (from[1] + to[1]) / 2;
      const path = document.createElementNS('http://www.w3.org/2000/svg', 'path');
      path.setAttribute('d', flat ? `M${from} C${middle} ${from[1]} ${middle} ${to[1]} ${to}` : `M${from} C${from[0]} ${middle} ${to[0]} ${middle} ${to}`);
      return path;
    }));
  }

  private createCard(relative: Relative, last: boolean): HTMLElement {
    const card = document.createElement('button');
    card.className = 'relative';
    const picture = document.createElement('canvas');
    [picture.width, picture.height] = [WIDTH, HEIGHT];
    picture.setAttribute('aria-hidden', 'true');
    const name = Object.assign(document.createElement('strong'), { textContent: relative.name ?? 'Ohne Namen' });
    card.append(picture, name);
    const times = this.children.get(relative) ?? 0;
    const notes = [times > 1 ? `${times}×` : '', last && relative.parents ? '…' : ''].filter(Boolean).join(' ');
    if (notes) card.append(Object.assign(document.createElement('small'), { textContent: notes }));
    if (!relative.animal) card.dataset.state = 'unknown';
    card.addEventListener('click', () => {
      this.chosen = relative;
      this.sync();
    });
    return card;
  }

  private async render(): Promise<void> {
    const studio = (this.studio ??= new PortraitStudio(() => this.host.createWorker(), 'performance', 3));
    this.queue.order = [...this.cards.keys()].filter(({ animal }) => animal);
    const finished = await this.queue.run(
      async (relative) => {
        const picture = document.createElement('canvas');
        [picture.width, picture.height] = [WIDTH, HEIGHT];
        await studio.render(relative.animal!, picture);
        this.pictures.set(relative, picture);
      },
      () => this.sync(),
    );
    if (finished && this.studio === studio) this.release();
  }

  private sync(): void {
    const { chosen, path } = this;
    for (const [relative, cards] of this.cards) {
      const picture = this.pictures.get(relative);
      for (const card of cards) {
        card.setAttribute('aria-pressed', String(relative === chosen));
        if (!relative.animal || card.dataset.state === 'done') continue;
        card.dataset.state = picture ? 'done' : this.queue.stateOf(relative);
        if (picture) card.querySelector('canvas')!.getContext('2d')?.drawImage(picture, 0, 0);
      }
    }
    const root = path[path.length - 1];
    element('tree-title').textContent = `Stammbaum von ${root?.name ?? 'diesem Tier'}`;
    element('tree-down').hidden = path.length < 2;
    const before = path[path.length - 2]?.name ?? 'vorher';
    setButton(element('tree-down'), 'back', before);
    element('tree-down').setAttribute('aria-label', `Zurück zu ${before}`);
    if (!chosen) return;
    element('tree-name').textContent = chosen.name ?? 'Ohne Namen';
    const times = this.children.get(chosen) ?? 0;
    element('tree-about').textContent = chosen.animal
      ? `${describe(chosen)}${times > 1 ? `. Hat hier ${times} Kinder.` : ''}`
      : 'Von diesem Tier ist nur noch der Name bekannt.';
    // The first animal of the page is on the stage already.
    element('tree-load').hidden = !chosen.animal || chosen === path[0];
    element('tree-up').hidden = !chosen.parents || chosen === root;
  }
}

function describe({ animal }: Relative): string {
  const species = speciesOf(animal!).map((id) => catalog[id].label);
  return `${species.slice(0, 3).join(', ')}${species.length > 3 ? ` und ${species.length - 3} mehr` : ''}`;
}
