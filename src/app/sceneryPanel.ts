import { atmosphereOf } from '../scenery/atmosphere';
import { css, linear } from '../scenery/colors';
import { BACKDROPS, BODIES, CLOUDS, TIMES, WEATHERS, isIndoors, showsSky, type Backdrop, type Scenery } from '../scenery/scenery';
import { iconOf, type IconName } from './icons';

/** Colours for the plain backdrop that need no colour picker. */
const PAINTS = [['#8fc7d8', 'Hellblau'], ['#f4f1e8', 'Creme'], ['#f3c6cf', 'Rosa'], ['#b9d9a8', 'Hellgrün'], ['#f2c94c', 'Gelb'], ['#2f4858', 'Dunkelblau'], ['#1f2220', 'Schwarz']] as const;

/** Ground in the small preview of each place. */
const GROUNDS: Record<Exclude<Backdrop, 'plain'>, number> = {
  meadow: 0x9fbf6c, steppe: 0xcdb471, desert: 0xe8cd92, stones: 0xa9aaa2, mountains: 0x7f8f8a, water: 0x2d7f9f, underwater: 0xd9cc98, city: 0x8f949a, stable: 0x8a5d3b, apartment: 0xc69a6b,
};

/** Panel with all choices about the surroundings. Every tap takes effect at once. */
export class SceneryPanel {
  private readonly color: HTMLInputElement;

  constructor(
    private readonly root: HTMLElement,
    private scenery: Scenery,
    private readonly changed: (scenery: Scenery) => void,
  ) {
    const paints = document.createElement('div');
    paints.className = 'paints';
    paints.id = 'scenery-paints';
    for (const [paint, label] of PAINTS) {
      const button = document.createElement('button');
      button.setAttribute('aria-label', label);
      button.dataset.paint = paint;
      button.style.background = paint;
      button.addEventListener('click', () => this.set({ color: paint }));
      paints.append(button);
    }
    this.color = Object.assign(document.createElement('input'), { type: 'color' });
    const own = document.createElement('label');
    own.append(this.color, 'Eigene Farbe');
    this.color.addEventListener('input', () => this.set({ color: this.color.value }));
    paints.append(own);

    const hint = document.createElement('p');
    hint.id = 'scenery-hint';
    root.replaceChildren(
      this.choice('backdrop', 'Ort', BACKDROPS, 'places'),
      paints,
      this.choice('time', 'Tageszeit', TIMES, 'pairs'),
      hint,
      this.choice('clouds', 'Wolken', CLOUDS, 'triples'),
      this.choice('weather', 'Wetter', WEATHERS, 'pairs'),
      this.choice('body', 'Am Himmel', BODIES, 'triples'),
    );
    this.sync();
  }

  private set(change: Partial<Scenery>): void {
    this.scenery = { ...this.scenery, ...change };
    this.sync();
    this.changed(this.scenery);
  }

  private choice<K extends 'backdrop' | 'time' | 'clouds' | 'weather' | 'body'>(key: K, title: string, options: readonly (readonly [Scenery[K], string])[], layout: string): HTMLFieldSetElement {
    const field = document.createElement('fieldset');
    const legend = document.createElement('legend');
    legend.textContent = title;
    const grid = document.createElement('div');
    grid.className = `choices ${layout}`;
    for (const [value, text] of options) {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'radio', name: `scenery-${key}`, value });
      input.addEventListener('change', () => this.set({ [key]: value } as Partial<Scenery>));
      const name = document.createElement('span');
      if (key === 'backdrop') name.append(Object.assign(document.createElement('i'), { ariaHidden: 'true' }));
      else name.append(iconOf(`${key === 'body' ? 'sky' : key}.${value}` as IconName));
      name.append(text);
      label.append(input, name);
      grid.append(label);
    }
    field.id = `scenery-${key}`;
    field.append(legend, grid);
    return field;
  }

  private sync(): void {
    const { scenery, root } = this;
    for (const input of root.querySelectorAll<HTMLInputElement>('input[type=radio]')) {
      input.checked = scenery[input.name.slice(8) as keyof Scenery] === input.value;
      const swatch = input.parentElement!.querySelector('i');
      if (swatch) swatch.style.background = this.preview(input.value as Backdrop);
    }
    const plain = scenery.backdrop === 'plain';
    root.querySelector<HTMLElement>('#scenery-paints')!.hidden = !plain;
    for (const button of root.querySelectorAll<HTMLElement>('[data-paint]')) button.setAttribute('aria-pressed', String(button.dataset.paint === scenery.color));
    this.color.value = scenery.color;
    const sky = showsSky(scenery);
    for (const key of ['clouds', 'weather', 'body']) root.querySelector<HTMLElement>(`#scenery-${key}`)!.hidden = !sky;
    const hint = root.querySelector<HTMLElement>('#scenery-hint')!;
    hint.textContent = plain
      ? 'Vor der einfarbigen Wand ist kein Himmel zu sehen.'
      : isIndoors(scenery) ? 'Himmel und Wetter siehst du hier durch die Fenster.' : 'Unter Wasser ist kein Himmel zu sehen.';
    hint.hidden = sky && !isIndoors(scenery);
  }

  /** Sky above ground in the light of the chosen time. */
  private preview(backdrop: Backdrop): string {
    if (backdrop === 'plain') return this.scenery.color;
    const { sky, tint } = atmosphereOf({ ...this.scenery, backdrop });
    const ground = linear(GROUNDS[backdrop]);
    return `linear-gradient(${css(sky[2])} 0 20%, ${css(sky[0])} 58%, ${css([ground[0] * tint[0], ground[1] * tint[1], ground[2] * tint[2]])} 58%)`;
  }
}
