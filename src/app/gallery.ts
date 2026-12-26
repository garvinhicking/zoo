import { SPECIES_IDS, catalog, type SpeciesId } from '../catalog';
import type { DetailLevel, RenderMode } from '../mesh/quality';
import { PortraitStudio, type StoppableWorker } from '../render/portraits';
import { RenderQueue } from './renderQueue';
import { ORDERS, arrange, type Order } from './speciesOrder';

const HASH = '#modelle';
/** Size of each picture in pixels, sharp on small and large screens. */
const WIDTH = 480;
const HEIGHT = 360;

export interface GalleryHost {
  createWorker(): StoppableWorker;
  quality(): { mode: RenderMode; level: DetailLevel };
  /** The page covers the main view or has given it free again. */
  toggled(open: boolean): void;
  choose(species: SpeciesId): void;
}

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

interface Card {
  button: HTMLButtonElement;
  canvas: HTMLCanvasElement;
  note: HTMLElement;
}

/** Page with a side view of every species. Its address makes the back button of the browser work. */
export class Gallery {
  private readonly cards = {} as Record<SpeciesId, Card>;
  private readonly queue = new RenderQueue<SpeciesId>();
  private readonly order = element<HTMLSelectElement>('gallery-order');
  private studio: PortraitStudio | null = null;
  /** Mode and level of the finished pictures. */
  private quality = '';
  private opened = false;
  /** Pictures rendered since the start, for the smoke test. */
  private frames = 0;

  constructor(private readonly host: GalleryHost) {
    this.order.replaceChildren(...Object.entries(ORDERS).map(([value, label]) => new Option(label, value)));
    this.order.addEventListener('change', () => {
      this.arrange();
      element('gallery').scrollTop = 0;
    });
    element('gallery-close').addEventListener('click', () => this.close());
    window.addEventListener('popstate', () => this.follow());
  }

  get isOpen(): boolean {
    return this.opened;
  }

  get debug() {
    return { open: this.opened, busy: this.studio !== null, frames: this.frames, done: this.queue.count('done'), failed: this.queue.count('failed') };
  }

  open(): void {
    if (this.opened) return;
    history.pushState({ gallery: true }, '', HASH);
    this.follow();
  }

  close(): void {
    if (!this.opened) return;
    const own = history.state?.gallery === true;
    if (!own) history.replaceState(null, '', location.pathname + location.search);
    this.hide();
    // Removes the entry of this page, so that the back button leaves the game as usual.
    if (own) history.back();
  }

  /** Shows what the address asks for. */
  follow(): void {
    if ((location.hash === HASH) === this.opened) return;
    if (this.opened) this.hide();
    else this.show();
  }

  private show(): void {
    this.opened = true;
    this.host.toggled(true);
    const { mode, level } = this.host.quality();
    if (this.quality !== `${mode} ${level}`) {
      this.quality = `${mode} ${level}`;
      this.queue.reset();
      for (const species of SPECIES_IDS) this.cards[species] = this.createCard(species);
    }
    this.arrange();
    element('gallery').hidden = false;
    element('gallery').scrollTop = 0;
    element('gallery-close').focus();
    void this.render(mode, level);
  }

  private hide(): void {
    this.opened = false;
    this.queue.stop();
    this.release();
    element('gallery').hidden = true;
    this.host.toggled(false);
  }

  private async render(mode: RenderMode, level: DetailLevel): Promise<void> {
    if (this.queue.count('done') === SPECIES_IDS.length) return;
    const studio = (this.studio = new PortraitStudio(() => this.host.createWorker(), mode, level));
    const finished = await this.queue.run(
      async (species) => {
        await studio.render(species, this.cards[species].canvas);
        this.frames++;
      },
      (species) => this.sync(species),
    );
    if (finished) this.release();
  }

  /** Worker and WebGL context are only kept while there is something to render. */
  private release(): void {
    this.studio?.dispose();
    this.studio = null;
  }

  /** Moves the cards; their pictures move with them. */
  private arrange(): void {
    const sections = arrange(this.order.value as Order);
    this.queue.order = sections.flatMap(({ species }) => species);
    element('gallery-list').replaceChildren(
      ...sections.flatMap(({ title, species }) => [
        ...(title ? [Object.assign(document.createElement('h3'), { textContent: title })] : []),
        ...species.map((id) => this.cards[id].button),
      ]),
    );
    for (const species of SPECIES_IDS) this.sync(species);
  }

  private createCard(species: SpeciesId): Card {
    const button = document.createElement('button');
    const canvas = document.createElement('canvas');
    const name = document.createElement('strong');
    const note = document.createElement('small');
    canvas.width = WIDTH;
    canvas.height = HEIGHT;
    canvas.setAttribute('aria-hidden', 'true');
    name.textContent = catalog[species].label;
    button.className = 'model';
    button.append(canvas, name, note);
    button.addEventListener('click', () => {
      this.close();
      this.host.choose(species);
    });
    return { button, canvas, note };
  }

  private sync(species: SpeciesId): void {
    const { button, note } = this.cards[species];
    const state = this.queue.stateOf(species);
    button.dataset.state = state;
    note.textContent = state === 'running' ? 'wird gerendert …' : state === 'failed' ? 'nicht darstellbar' : '';
    const done = this.queue.count('done');
    const failed = this.queue.count('failed');
    const all = SPECIES_IDS.length;
    element('gallery-progress').textContent =
      done + failed < all ? `${done + failed} von ${all}` : failed > 0 ? `${done} Modelle, ${failed} nicht darstellbar` : `${all} Modelle`;
  }
}
