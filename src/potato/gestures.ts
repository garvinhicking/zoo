/**
 * Small decisions of the workshop that need no screen: when the soft skin is ordered, when a turn of the mouse wheel
 * becomes a step, which fingers are still down, and whether a finger on the list scrolls it or takes a part out.
 */

/** What `SoftTimer` needs to know in every frame. */
export interface SoftState {
  /** Parts are to grow together and there is a creature. */
  wanted: boolean;
  /** The soft skin is on the stage. */
  shown: boolean;
  /** A finger, a flight or a wheel is at work; the soft skin must not interrupt. */
  busy: boolean;
  /** The worker is still making a skin, of whatever creature. */
  working: boolean;
  /** Names the creature as it stands. */
  key: string;
}

/**
 * Decides when the soft skin is ordered: a quiet moment after the last change. It never stays away for good: whatever
 * has taken it from the stage, it is ordered again once nothing is busy, unless the skin of this very creature has failed.
 */
export class SoftTimer {
  /** Time at which the skin is ordered, 0 if no order waits. */
  private due = 0;
  /** Creature whose skin was ordered last and is still wanted. */
  private asked = '';
  private broken = '';

  constructor(private readonly quiet: number) {}

  get waiting(): boolean {
    return this.due > 0;
  }

  /** Something has changed: the skin is wanted after a quiet moment. */
  bump(now: number, wanted: boolean): void {
    this.asked = '';
    this.due = wanted ? now + this.quiet : 0;
  }

  /** The creature with plugs is shown; what was ordered is not wanted any more. */
  stop(): void {
    this.due = 0;
    this.asked = '';
  }

  /** Whether an answer of the worker is the one that is waited for. */
  awaits(key: string): boolean {
    return key !== '' && this.asked === key;
  }

  /** The skin of this creature cannot be made; asking again would fail again. */
  failed(key: string): void {
    if (this.asked === key) this.asked = '';
    this.broken = key;
  }

  /** Call in every frame. True when the skin is to be ordered now. */
  tick(now: number, state: SoftState): boolean {
    if (!state.wanted) {
      this.due = 0;
      return false;
    }
    if (state.busy) return false;
    if (this.due > 0) {
      if (now < this.due) return false;
      this.due = 0;
      if (state.key === this.broken) return false;
      this.asked = state.key;
      return true;
    }
    // Nothing waits, nothing is shown and nobody works on it: something has taken the skin away without asking for it again.
    if (!state.shown && state.key !== this.broken && !(state.working && this.asked === state.key)) this.due = now + this.quiet;
    return false;
  }
}

/** Milliseconds a mouse wheel has to rest before its turns become one step. */
export const WHEEL_REST = 260;

export interface WheelStep {
  part: string;
  factor: number;
}

/**
 * Turns of a mouse wheel on one part, which become one step once the wheel rests. Whoever does anything else first
 * takes the step with `finish`, so that it never arrives later in the middle of something else.
 */
export class WheelTurn {
  private open: (WheelStep & { until: number }) | null = null;

  get pending(): boolean {
    return this.open !== null;
  }

  /** Factor that the turns so far have given the part. */
  factorOf(part: string): number {
    return this.open?.part === part ? this.open.factor : 1;
  }

  /** Another turn; `factor` is the whole change since the first one. */
  turn(part: string, factor: number, now: number): void {
    this.open = { part, factor, until: now + WHEEL_REST };
  }

  /** The step, if the wheel has rested long enough. */
  due(now: number): WheelStep | null {
    return this.open && now >= this.open.until ? this.finish() : null;
  }

  /** The step that is still open, exactly once. */
  finish(): WheelStep | null {
    const { open } = this;
    this.open = null;
    return open ? { part: open.part, factor: open.factor } : null;
  }

  /** Forgets the turns, when the mode is left without them. */
  drop(): void {
    this.open = null;
  }
}

/** A finger that belongs to the camera. */
export interface Passing {
  x: number;
  y: number;
  time: number;
  /** It has moved or got company: no tap any more. */
  moved: boolean;
  part: string | null;
}

/** Fingers that are down without carrying anything: those of the camera and those that are ignored until they lift. */
export class Fingers {
  readonly passing = new Map<number, Passing>();
  readonly ignored = new Set<number>();

  get count(): number {
    return this.passing.size + this.ignored.size;
  }

  /** A finger lifts. Returns what it was. */
  lift(id: number): Passing | 'ignored' | null {
    if (this.ignored.delete(id)) return 'ignored';
    const passing = this.passing.get(id) ?? null;
    this.passing.delete(id);
    return passing;
  }

  /** Nobody waits for any finger any more: the mode is left, or the window has lost them. */
  letGo(): void {
    this.passing.clear();
    this.ignored.clear();
  }
}

/** Pixels a finger has to move before the list decides what it wants. */
export const PULL_SLOP = 10;
/** Degrees from the direction away from the list within which a finger takes a part out instead of scrolling. */
export const PULL_ANGLE = 65;

/**
 * What a finger on an entry of the list wants: `dx` and `dy` are its way since it came down. Children pull a part
 * straight to where it belongs, which is rarely straight out of the list, so only a way that runs nearly along the
 * list scrolls it. A mouse scrolls with its wheel and always pulls.
 */
export function pullOrScroll(dx: number, dy: number, upright: boolean, touch: boolean): 'wait' | 'pull' | 'scroll' {
  if (Math.hypot(dx, dy) < PULL_SLOP) return 'wait';
  if (!touch) return 'pull';
  const away = Math.abs(upright ? dx : dy);
  const along = Math.abs(upright ? dy : dx);
  return (Math.atan2(along, away) * 180) / Math.PI < PULL_ANGLE ? 'pull' : 'scroll';
}

/** Share of its speed that a list keeps after this many milliseconds without a finger. */
const COAST = 325;
/** Pixels per millisecond below which a list stands still. */
const STILL = 0.02;

/**
 * The swing of a list that a finger has let go: it follows where the finger was during its last tenth of a second
 * and then slows down like the lists of the browser.
 */
export class Swing {
  private readonly samples: { at: number; time: number }[] = [];
  private speed = 0;

  /** The finger is at `at` along the list. */
  track(at: number, time: number): void {
    this.samples.push({ at, time });
    while (this.samples.length > 2 && time - this.samples[0].time > 100) this.samples.shift();
  }

  /** The finger lifts. Returns whether the list moves on. */
  release(time: number): boolean {
    const first = this.samples[0];
    const last = this.samples[this.samples.length - 1];
    this.samples.length = 0;
    // A finger that rested before it lifted leaves the list where it is.
    this.speed = first && last && last.time > first.time && time - last.time < 90 ? (last.at - first.at) / (last.time - first.time) : 0;
    return Math.abs(this.speed) > STILL;
  }

  /** Pixels that the list moves on in `dt` milliseconds; 0 once it has come to rest. */
  step(dt: number): number {
    if (Math.abs(this.speed) <= STILL) return (this.speed = 0);
    const way = this.speed * COAST * (1 - Math.exp(-dt / COAST));
    this.speed *= Math.exp(-dt / COAST);
    return way;
  }

  stop(): void {
    this.speed = 0;
    this.samples.length = 0;
  }
}
