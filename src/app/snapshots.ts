import { PortraitStudio, type StoppableWorker } from '../render/portraits';
import type { Animal } from '../save/animal';
import { encodeAnimal } from '../share/animalLink';
import { chosenSymbol } from './partPictures';
import type { PictureStore } from './pictureStore';
import { RenderQueue } from './renderQueue';

/** Size of each picture in pixels, twice as large as it is shown. */
const WIDTH = 176;
const HEIGHT = 132;

/**
 * Small pictures of own animals in menus. Each is drawn only while its place is really to be seen,
 * one after the other and from top to bottom. Until then the symbol of the species of its head stands there.
 */
export class Snapshots {
  private readonly canvas = Object.assign(document.createElement('canvas'), { width: WIDTH, height: HEIGHT });
  private readonly animals = new Map<string, Animal>();
  /** Places on the screen that still wait for their picture. */
  private readonly waiting = new Set<HTMLElement>();
  private readonly queue = new RenderQueue<string>();
  private readonly failed = new Set<string>();
  private studio: PortraitStudio | null = null;
  private running = false;
  /** Changes with every beginning and end, so that late results are ignored. */
  private session = 0;
  /** Pictures drawn since the start, for the smoke test. */
  private drawn = 0;
  private readonly observer = new IntersectionObserver((changes) => {
    if (this.waiting.size === 0) this.failed.clear();
    for (const { target, isIntersecting } of changes) {
      const place = target as HTMLElement;
      if (isIntersecting) {
        this.waiting.add(place);
        if (!place.firstChild) place.append(chosenSymbol(this.animals.get(place.dataset.key!)!.selection.head));
      } else {
        this.waiting.delete(place);
      }
      // Its list was filled anew.
      if (!target.isConnected) this.observer.unobserve(target);
    }
    void this.proceed();
  });

  constructor(private readonly createWorker: () => StoppableWorker, private readonly store: PictureStore) {}

  get debug() {
    return { busy: this.running, held: this.studio !== null, drawn: this.drawn };
  }

  /** Decoration for a button that names the animal. */
  of(animal: Animal): HTMLElement {
    const place = document.createElement('span');
    place.className = 'snapshot';
    place.setAttribute('aria-hidden', 'true');
    const key = encodeAnimal(animal);
    place.dataset.key = key;
    const url = this.store.get(key);
    if (url) {
      show(place, url, false);
      return place;
    }
    this.animals.set(key, animal);
    this.observer.observe(place);
    return place;
  }

  private async proceed(): Promise<void> {
    const open = [...this.waiting].map(({ dataset }) => dataset.key!).filter((key) => !this.failed.has(key));
    this.queue.order = [...new Set(open)];
    if (open.length === 0) {
      // Worker and WebGL context are only there while something is missing on the screen.
      this.queue.stop();
      this.session++;
      this.running = false;
      this.studio?.dispose();
      this.studio = null;
      return;
    }
    if (this.running) return;
    this.running = true;
    const session = ++this.session;
    this.queue.reset();
    const finished = await this.queue.run((key) => this.draw(key, () => session === this.session), (key) => {
      if (this.queue.stateOf(key) === 'failed') this.failed.add(key);
    });
    if (!finished) return;
    this.running = false;
    void this.proceed();
  }

  private async draw(key: string, wanted: () => boolean): Promise<void> {
    const stored = await this.store.load(key);
    if (!wanted()) return;
    const url = stored ?? (await this.render(key));
    for (const place of [...this.waiting]) {
      if (place.dataset.key !== key) continue;
      show(place, url, true);
      this.waiting.delete(place);
      this.observer.unobserve(place);
    }
  }

  private async render(key: string): Promise<string> {
    const animal = this.animals.get(key)!;
    this.studio ??= new PortraitStudio(this.createWorker, 'performance', 3);
    await this.studio.render(animal, this.canvas);
    this.drawn++;
    const picture = await new Promise<Blob | null>((resolve) => this.canvas.toBlob(resolve, 'image/jpeg', 0.86));
    if (!picture) throw new Error('No picture');
    return this.store.add(key, picture);
  }
}

function show(place: HTMLElement, url: string, softly: boolean): void {
  const picture = document.createElement('img');
  picture.alt = '';
  picture.src = url;
  if (softly) picture.className = 'arriving';
  place.replaceChildren(picture);
}
