/** Every way to play. A new one only needs an entry here and its case in `App.chooseMode`. */
export const GAME_MODES = [
  { id: 'build', label: 'Basteln', about: 'Ein Tier aus Teilen bauen', icon: 'M9.5 4.500a2.300 2.300 0 0 1 4.600 0V7h4.400v4.300a2.300 2.300 0 0 1 0 4.700V20.500H5.500V16a2.300 2.300 0 0 0 0-4.700V7h4z' },
  { id: 'breed', label: 'Paaren', about: 'Zwei Tiere bekommen ein Junges', icon: 'M8.300 13.500C4.800 10.900 2.500 9 2.500 6.500A3 3 0 0 1 8.300 5.300 3 3 0 0 1 14.100 6.500c0 2.500-2.300 4.400-5.800 7zM16.700 20.500c-2.700-2-4.500-3.500-4.500-5.400a2.350 2.350 0 0 1 4.500-.900 2.350 2.350 0 0 1 4.500.900c0 1.900-1.800 3.400-4.500 5.400z' },
] as const;
export type GameMode = (typeof GAME_MODES)[number]['id'];

/** Something left to do that a hint has offered before it disappeared. */
export interface Offer {
  id: 'fetch' | 'save' | 'problem';
  label: string;
  about: string;
  picture: Element;
  run(): void;
}

/** Panel in which one of the modes is chosen. Below them stands what a hint has offered. */
export class ModePanel {
  constructor(private readonly root: HTMLElement, choose: (mode: GameMode) => void) {
    root.replaceChildren(...GAME_MODES.map(({ id, label, about, icon }) => {
      const button = document.createElement('button');
      button.dataset.mode = id;
      fill(button, icon, label, about);
      button.addEventListener('click', () => choose(id));
      return button;
    }));
  }

  /** Replaces the offers. Without any, only the modes are there. */
  offer(offers: readonly Offer[]): void {
    this.root.querySelector('.offers')?.remove();
    if (offers.length === 0) return;
    const group = document.createElement('div');
    group.className = 'offers';
    group.append(...offers.map(({ id, label, about, picture, run }) => {
      const button = document.createElement('button');
      button.dataset.offer = id;
      fill(button, picture, label, about);
      button.addEventListener('click', run);
      return button;
    }));
    this.root.append(group);
  }

  sync(mode: GameMode): void {
    for (const button of this.root.querySelectorAll<HTMLElement>('[data-mode]')) button.setAttribute('aria-pressed', String(button.dataset.mode === mode));
  }
}

/** `picture` is a drawing as a path, or whatever shows the animal. */
function fill(button: HTMLElement, picture: Element | string, label: string, about: string): void {
  if (typeof picture === 'string') button.innerHTML = `<svg viewBox="0 0 24 24" width="34" height="34" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${picture}" /></svg>`;
  else button.append(picture);
  const text = document.createElement('span');
  text.append(Object.assign(document.createElement('strong'), { textContent: label }), Object.assign(document.createElement('small'), { textContent: about }));
  button.append(text);
}
