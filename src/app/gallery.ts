import { NATURAL, SPECIES_IDS, catalog, uniformSelection, type SpeciesId } from '../catalog';
import type { DetailLevel, RenderMode } from '../mesh/quality';
import { PortraitStudio, type StoppableWorker } from '../render/portraits';
import { RenderQueue } from './renderQueue';
import { ORDERS, arrange, type Order } from './speciesOrder';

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
  picture: HTMLImageElement;
  note: HTMLElement;
}

/** Page with a side view of every species. A model is only rendered when its card comes close to the screen. */
export class Gallery {
  private readonly cards = {} as Record<SpeciesId, Card>;
  private readonly queue = new RenderQueue<SpeciesId>();
  private readonly order = element<HTMLSelectElement>('gallery-order');
  /** Every model is drawn here and then kept as a small compressed picture, because a canvas for every model would take 0.7 MB each. */
  private readonly canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  /** Species whose cards are on the screen or less than one screen away. */
  private readonly near = new Set<SpeciesId>();
  private readonly observer: IntersectionObserver;
  private sorted: readonly SpeciesId[] = [];
  private running = false;
  /** Opening the page is a new chance for whatever failed before. */
  private again = false;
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
    this.observer = new IntersectionObserver((changes) => {
      for (const { target, isIntersecting } of changes) {
        const species = (target as HTMLElement).dataset.species as SpeciesId;
        if (isIntersecting) this.near.add(species);
        else this.near.delete(species);
      }
      this.proceed();
    }, { root: element('gallery'), rootMargin: '100% 0px' });
  }

  get isOpen(): boolean {
    return this.opened;
  }

  get debug() {
    return { open: this.opened, busy: this.running, held: this.studio !== null, frames: this.frames, done: this.queue.count('done'), failed: this.queue.count('failed') };
  }

  open(): void {
    if (!this.opened) this.show();
  }

  close(): void {
    if (this.opened) this.hide();
  }

  private show(): void {
    this.opened = true;
    this.again = true;
    this.host.toggled(true);
    const { mode, level } = this.host.quality();
    if (this.quality !== `${mode} ${level}`) {
      this.quality = `${mode} ${level}`;
      this.queue.reset();
      this.observer.disconnect();
      for (const species of SPECIES_IDS) {
        const old = this.cards[species]?.picture.src;
        if (old) URL.revokeObjectURL(old);
        this.cards[species] = this.createCard(species);
        this.observer.observe(this.cards[species].button);
      }
    }
    this.arrange();
    element('gallery').hidden = false;
    element('gallery').scrollTop = 0;
    element('gallery-close').focus();
    this.proceed();
  }

  private hide(): void {
    this.opened = false;
    this.queue.stop();
    this.running = false;
    this.release();
    element('gallery').hidden = true;
    this.host.toggled(false);
  }

  /** Renders whatever is close to the screen and still missing, from top to bottom. A running queue takes the new order at once. */
  private proceed(): void {
    if (!this.opened) return;
    const open = (species: SpeciesId) => this.near.has(species) && (this.again || this.queue.stateOf(species) !== 'failed');
    this.queue.order = this.sorted.filter(open);
    if (this.running || this.queue.order.every((species) => this.queue.stateOf(species) === 'done')) return;
    this.again = false;
    void this.render();
  }

  private async render(): Promise<void> {
    const { mode, level } = this.host.quality();
    const studio = (this.studio ??= new PortraitStudio(() => this.host.createWorker(), mode, level));
    this.running = true;
    const finished = await this.queue.run(
      async (species) => {
        await studio.render({ selection: uniformSelection(species), shaping: NATURAL }, this.canvas);
        this.frames++;
        const picture = await new Promise<Blob | null>((resolve) => this.canvas.toBlob(resolve, 'image/jpeg', 0.88));
        if (!picture) throw new Error('No picture');
        if (studio === this.studio) this.cards[species].picture.src = URL.createObjectURL(picture);
      },
      (species) => this.sync(species),
    );
    if (!finished) return;
    this.running = false;
    if (this.queue.count('done') + this.queue.count('failed') === SPECIES_IDS.length) this.release();
  }

  /** Worker and WebGL context are only kept while the page is open and something is missing. */
  private release(): void {
    this.studio?.dispose();
    this.studio = null;
  }

  /** Moves the cards; their pictures move with them. */
  private arrange(): void {
    const sections = arrange(this.order.value as Order);
    this.sorted = sections.flatMap(({ species }) => species);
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
    const picture = document.createElement('img');
    const name = document.createElement('strong');
    const note = document.createElement('small');
    picture.width = WIDTH;
    picture.height = HEIGHT;
    picture.alt = '';
    picture.decoding = 'async';
    button.dataset.species = species;
    name.textContent = catalog[species].label;
    button.className = 'model';
    button.append(picture, name, note);
    button.addEventListener('click', () => {
      this.close();
      this.host.choose(species);
    });
    return { button, picture, note };
  }

  private sync(species: SpeciesId): void {
    const { button, note } = this.cards[species];
    const state = this.queue.stateOf(species);
    button.dataset.state = state;
    note.textContent = state === 'running' ? 'wird gerendert …' : state === 'failed' ? 'nicht darstellbar' : '';
    const failed = this.queue.count('failed');
    element('gallery-progress').textContent = `${SPECIES_IDS.length} Modelle${failed > 0 ? `, ${failed} nicht darstellbar` : ''}`;
  }
}
