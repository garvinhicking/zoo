import { MOTIONS, type Motion } from '../animation/motion';
import type { Medium } from '../scenery/terrain';

/** Says what to expect where a motion does not seem to fit. */
export function motionHint(motion: Motion, medium: Medium): string {
  if (motion === 'swim' && medium === 'land') return 'An Land schwimmt dein Tier durch die Luft. Wasser findest du unter „Umgebung“.';
  if (motion === 'dive' && medium === 'land') return 'An Land taucht dein Tier durch die Luft. Wasser findest du unter „Umgebung“.';
  return '';
}

/** Button that names the current motion and opens all of them. */
export class MotionPanel {
  /** One next to the pause, one for trying out a changed skeleton. */
  private readonly toggles: HTMLElement[];
  private readonly pause: HTMLButtonElement;
  private readonly panel: HTMLElement;
  private readonly hint = document.createElement('p');

  constructor(
    find: (id: string) => HTMLElement,
    private readonly on: { choose(motion: Motion): void; pause(paused: boolean): void; toggled(): void },
  ) {
    this.toggles = [find('motions-toggle'), find('skeleton-motion')];
    this.pause = find('motion-pause') as HTMLButtonElement;
    this.panel = find('motions');
    const grid = document.createElement('div');
    grid.className = 'choices motions';
    for (const [value, text] of MOTIONS) {
      const label = document.createElement('label');
      const input = Object.assign(document.createElement('input'), { type: 'radio', name: 'motion', value });
      const name = document.createElement('span');
      name.textContent = text;
      input.addEventListener('change', () => on.choose(value));
      // Tapping the current motion ends the pause as well.
      input.addEventListener('click', () => this.paused && on.choose(value));
      label.append(input, name);
      grid.append(label);
    }
    this.hint.id = 'motions-hint';
    this.panel.replaceChildren(grid, this.hint);
    for (const toggle of this.toggles) toggle.addEventListener('click', () => this.show(!this.open));
    this.pause.addEventListener('click', () => on.pause(!this.paused));
  }

  private paused = false;

  get open(): boolean {
    return !this.panel.hidden;
  }

  show(open: boolean): void {
    if (open === this.open) return;
    this.panel.hidden = !open;
    for (const toggle of this.toggles) toggle.setAttribute('aria-expanded', String(open));
    this.on.toggled();
  }

  sync(motion: Motion, paused: boolean, medium: Medium): void {
    this.paused = paused;
    for (const toggle of this.toggles) toggle.querySelector('strong')!.textContent = MOTIONS.find(([id]) => id === motion)![1];
    this.pause.textContent = paused ? 'Weiter' : 'Pause';
    for (const input of this.panel.querySelectorAll('input')) input.checked = input.value === motion;
    this.hint.textContent = motionHint(motion, medium);
    this.hint.hidden = this.hint.textContent === '';
  }
}
