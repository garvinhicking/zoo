/** Milliseconds for which a hint stands. A problem is longer, unexpected, and may cost an animal. */
export const HINT_TIME = 5000;
export const PROBLEM_TIME = 20000;
/** What is left at least when somebody lets go of a hint. */
const REST = 1500;
const STEP = 250;
/** Must be as long as the transition of `.leaving`. */
const FADE = 600;

/** Counts down only the time in which a hint could really be read. */
export class HintTimer {
  private left = 0;
  private last = 0;
  private timer: ReturnType<typeof setInterval> | undefined;

  constructor(private readonly held: () => boolean, private readonly ended: () => void) {}

  start(time: number): void {
    this.left = time;
    this.last = performance.now();
    this.timer ??= setInterval(() => this.step(), STEP);
  }

  stop(): void {
    clearInterval(this.timer);
    this.timer = undefined;
  }

  private step(): void {
    const now = performance.now();
    // Nobody has seen anything while the page was asleep or busy.
    const passed = Math.min(now - this.last, 2 * STEP);
    this.last = now;
    if (this.held()) {
      this.left = Math.max(this.left, REST);
      return;
    }
    this.left -= passed;
    if (this.left > 0) return;
    this.stop();
    this.ended();
  }
}

/**
 * Text at the edge of the screen that disappears softly on its own. The time stands still while a
 * finger, the mouse or the keyboard is in `area`, and while something else covers it.
 */
export class FadingHint {
  private readonly timer = new HintTimer(() => this.isHeld, () => this.leave());
  private touched = false;
  private leaving: ReturnType<typeof setTimeout> | undefined;

  constructor(private readonly part: HTMLElement, private readonly area: HTMLElement, private readonly gone: () => void = () => {}) {
    area.addEventListener('pointerenter', () => {
      this.touched = true;
      if (this.leaving !== undefined) this.stay(REST);
    });
    for (const type of ['pointerleave', 'pointercancel']) area.addEventListener(type, () => (this.touched = false));
    // Whoever reaches it with the keyboard at the last moment gets it back as well.
    area.addEventListener('focusin', () => this.leaving !== undefined && this.stay(REST));
  }

  /** `spoken` is read out as a whole, however soon the hint is gone. */
  show(time: number, spoken: string): void {
    this.touched = false;
    this.part.hidden = false;
    this.stay(time);
    const region = document.getElementById('spoken')!;
    // The same words once more would not count as news.
    region.textContent = region.textContent === spoken ? `${spoken}\u00a0` : spoken;
  }

  hide(): void {
    this.timer.stop();
    clearTimeout(this.leaving);
    this.leaving = undefined;
    this.part.classList.remove('leaving');
    this.part.hidden = true;
  }

  private stay(time: number): void {
    clearTimeout(this.leaving);
    this.leaving = undefined;
    this.part.classList.remove('leaving');
    this.timer.start(time);
  }

  private leave(): void {
    this.part.classList.add('leaving');
    this.leaving = setTimeout(() => {
      this.hide();
      this.gone();
    }, FADE);
  }

  private get isHeld(): boolean {
    // After a tap a button keeps the focus without anybody being there, so only the visible focus of a keyboard counts.
    return this.touched || document.hidden || this.area.querySelector(':focus-visible') !== null || this.part.closest('[inert]') !== null || this.part.getClientRects().length === 0;
  }
}
