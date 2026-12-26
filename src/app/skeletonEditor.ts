import { Vector3 } from 'three';
import { fittedPosture } from '../animation/fit';
import type { MotionState } from '../animation/motion';
import { PoseSolver } from '../animation/reach';
import type { Squish } from '../animation/squish';
import { tidyPose, tidyWeights, type JointId, type Pose, type Posture, type Weights } from '../catalog';
import type { Stage } from '../render/stage';
import type { Skeleton } from '../skeleton/build';
import { boneLines, handlesOf, type BoneLine, type Handle } from '../skeleton/handles';
import type { Clay } from '../clay/clay';
import { declutter, type CrowdedPoint } from '../view/declutter';
import { HIT_RADIUS } from '../view/gestures';
import { FIMO_SIZES, FIMO_TOOLS, Fimo, type FimoTool } from './fimo';
import { setButton, type IconName } from './icons';

/** Changes that can be taken back. */
const HISTORY = 60;
/** Points on the far side give way to all others. */
const FAR = 30;
/** An arrow key moves a point by this many pixels. */
const KEY_STEP = 14;
const WORDS = ['federleicht', 'sehr leicht', 'leicht', 'etwas leichter', 'normal', 'etwas schwerer', 'schwer', 'sehr schwer', 'bleischwer'];
export const weightWord = (weight: number): string => WORDS[weight + 4];
const HINT = 'Ziehe an einem Punkt. Tippe ihn an, um sein Gewicht zu ändern.';

/**
 * What a finger does to the point it takes: `off` moves the joints for good, `squishy` pulls the
 * body like rubber and lets it snap back, `fimo` kneads the skin itself for good, see fimo.ts.
 * The button goes through them in this order.
 */
export const TOUCHES = [
  { id: 'off', icon: 'rubber', label: 'Squishy', hint: HINT },
  { id: 'squishy', icon: 'rubber', label: 'Squishy', hint: 'Zieh einen Punkt weit weg und lass los!' },
  { id: 'fimo', icon: 'clay', label: 'Fimo', hint: 'Zieh, drück und knete dein Tier mit dem Finger!' },
] as const satisfies readonly { id: string; icon: IconName; label: string; hint: string }[];
export type Touch = (typeof TOUCHES)[number]['id'];
/** After this many flicks nobody needs to be shown what to do any more. */
const SHOWN_ENOUGH = 2;
/** Points that are fun to pull at, the best first. */
const INVITING = ['trunkTip', 'tailTip', 'earLeft', 'earRight', 'head', 'snout', 'wingTipLeft', 'wingTipRight', 'handFrontLeft', 'handFrontRight'];
/** A key pulls a point this many pixels away before it lets go. */
const KEY_PULL = 110;

interface Point extends CrowdedPoint {
  handle: Handle;
  button: HTMLButtonElement;
  distance: number;
}
interface Line {
  line: BoneLine;
  a: { x: number; y: number; distance: number };
  b: { x: number; y: number; distance: number };
}

export interface EditorHost {
  stage(): Stage;
  skeleton(): Skeleton | null;
  motion(): MotionState;
  /** Shows a posture; `done` keeps it. */
  show(posture: Posture, done: boolean): void;
  closed(): void;
  /** The animal shows its chosen movement for a try. */
  trying(on: boolean): void;
  /** A point has been let go and snaps back; `strength` from 0 to 1 says how far it was pulled. The place for a sound. */
  flicked?(strength: number): void;
  /** Height of the screen above the controls. */
  free(): number;
  /** The animal has other clay now, see clay/clay.ts. It is already to be seen. */
  kneaded(clay: Clay): void;
  /** A stroke of clay is done; `strength` from 0 to 1. The place for a sound. */
  squelched?(strength: number): void;
  /** The bar has other buttons now and may have another height. */
  resized(): void;
}

/** Everything that a step back brings again. */
interface Step extends Posture {
  clay: Clay;
}

/** Mode in which people pull at the joints of an animal and give weights to its parts. */
export class SkeletonEditor {
  isOpen = false;
  isTrying = false;
  private pose: Pose = {};
  private weights: Weights = {};
  private history: Step[] = [];
  /** Steps that were taken back and can be done again. */
  private undone: Step[] = [];
  private clay: Clay = [];
  private readonly fimo: Fimo;
  private points: Point[] = [];
  private order = new Uint8Array(0);
  private lines: Line[] = [];
  private chosen: string | null = null;
  private solver: PoseSolver | null = null;
  /** Finger that pulls right now, and where the handle was compared to it. */
  private drag: { handle: Handle; before: Posture; x: number; y: number; dx: number; dy: number; moved: boolean; start: Vector3 } | null = null;
  /** What a finger does to a point, see `TOUCHES`. It lasts until the page is left. */
  private touch: Touch = 'off';
  /** Finger that pulls at the rubber body right now. */
  private pull: { handle: Handle; node: number; x: number; y: number; dx: number; dy: number; moved: boolean; through: Vector3 } | null = null;
  private stretching = false;
  /** Body that was pulled last, as long as it has not come to rest. */
  private rubber: Squish | null = null;
  private flicks = 0;
  private readonly home = new Vector3();
  /** State before the weight slider was touched. */
  private weighing: Posture | null = null;
  private readonly right = new Vector3();
  private readonly up = new Vector3();
  private readonly wanted = new Vector3();
  private readonly context: CanvasRenderingContext2D | null;

  constructor(private readonly find: (id: string) => HTMLElement, private readonly host: EditorHost) {
    this.context = this.canvas.getContext('2d');
    this.fimo = new Fimo({
      stage: () => host.stage(),
      changed: (clay, before) => {
        this.clay = clay;
        this.remember({ ...this.posture, clay: before });
        host.kneaded(clay);
        this.sync();
      },
      squelch: (strength) => host.squelched?.(strength),
      full: () => this.say('Mehr Knete passt nicht an dein Tier. Mach erst etwas glatt.'),
    });
    find('fimo-redo').addEventListener('click', () => this.redo());
    find('fimo-flat').addEventListener('click', () => this.knead([]));
    find('fimo-tools').append(...FIMO_TOOLS.map(({ id, icon, label }) => {
      const button = document.createElement('button');
      button.dataset.tool = id;
      setButton(button, icon, label);
      button.addEventListener('click', () => {
        this.fimo.tool = id;
        this.sync();
      });
      return button;
    }));
    find('fimo-size').addEventListener('click', () => {
      this.fimo.size = (this.fimo.size + 1) % FIMO_SIZES.length;
      this.sync();
    });
    find('skeleton-ok').addEventListener('click', () => this.close());
    find('skeleton-undo').addEventListener('click', () => this.undo());
    find('skeleton-reset').addEventListener('click', () => this.resetPoint());
    find('skeleton-clear').addEventListener('click', () => this.change({}, {}));
    find('skeleton-try').addEventListener('click', () => this.try(!this.isTrying));
    find('skeleton-touch').addEventListener('click', () => this.setTouch(TOUCHES[(TOUCHES.findIndex(({ id }) => id === this.touch) + 1) % TOUCHES.length].id));
    const slider = this.slider;
    slider.addEventListener('input', () => this.weigh(Number(slider.value), false));
    slider.addEventListener('change', () => this.weigh(Number(slider.value), true));
  }

  private get canvas(): HTMLCanvasElement {
    return this.find('bones') as HTMLCanvasElement;
  }
  private get slider(): HTMLInputElement {
    return this.find('skeleton-weight').querySelector('input')!;
  }

  get dragging(): boolean {
    return this.drag !== null || this.fimo.holding;
  }

  /** Whether fingers knead the skin instead of moving points. */
  get kneading(): boolean {
    return this.isOpen && !this.isTrying && this.touch === 'fimo';
  }

  /** Whether a finger holds the rubber body. */
  get pulling(): boolean {
    return this.pull !== null;
  }

  get debug() {
    return {
      open: this.isOpen, chosen: this.chosen, trying: this.isTrying, steps: this.history.length, undone: this.undone.length,
      tool: this.fimo.tool, size: this.fimo.size, strokes: this.clay.length, kneading: this.fimo.holding,
      touch: this.touch, pulling: this.pulling, swinging: this.rubber !== null, flicks: this.flicks, strain: this.rubber?.strain ?? 0,
      points: this.points.filter((p) => p.shown).map(({ handle, x, y }) => ({ id: handle.id, label: handle.label, x, y })),
    };
  }

  open(): void {
    const skeleton = this.host.skeleton();
    if (!skeleton || this.isOpen) return;
    this.isOpen = true;
    this.isTrying = false;
    this.history = [];
    this.undone = [];
    this.chosen = null;
    this.clay = skeleton.shaping.clay ?? [];
    this.adopt(skeleton);
    this.find('skeleton').hidden = false;
    this.canvas.hidden = this.find('handles').hidden = false;
    this.sync();
  }

  /** The animal has got a new skin, or is another one. */
  adopt(skeleton: Skeleton): void {
    if (!this.isOpen) return;
    this.release();
    this.fimo.adopt(this.clay);
    // What people see is what they go on with, not what another body once could do.
    const fitted = fittedPosture(skeleton);
    this.pose = { ...skeleton.shaping.pose, ...fitted.pose };
    this.weights = { ...skeleton.shaping.weights };
    this.solver = null;
    this.lines = boneLines(skeleton).map((line) => ({ line, a: { x: 0, y: 0, distance: 0 }, b: { x: 0, y: 0, distance: 0 } }));
    // Far bones are drawn first; their order hardly changes.
    this.points = handlesOf(skeleton).map((handle) => ({ handle, button: this.createButton(handle), x: 0, y: 0, distance: 0, rank: handle.rank, shown: false }));
    this.order = Uint8Array.from(this.points, (_, i) => i);
    this.find('handles').replaceChildren(...this.points.map(({ button }) => button));
    if (!this.points.some(({ handle }) => handle.id === this.chosen)) this.chosen = null;
  }

  close(): void {
    if (!this.isOpen) return;
    this.release();
    this.calmDown(true);
    this.isOpen = this.isTrying = false;
    this.solver = null;
    document.body.classList.remove('kneading');
    this.find('skeleton').hidden = this.canvas.hidden = this.find('handles').hidden = true;
    this.find('handles').replaceChildren();
    this.points = [];
    this.lines = [];
    this.canvas.width = this.canvas.height = 0;
    this.host.closed();
  }

  // --- pulling ----------------------------------------------------------------

  /** Takes hold of the point below a finger. False if there is none. */
  grab(x: number, y: number): boolean {
    if (!this.isOpen || this.isTrying || this.drag || this.pull) return false;
    if (this.touch === 'fimo') return this.fimo.grab(x, y);
    let best: Point | null = null;
    let nearest = HIT_RADIUS;
    for (const point of this.points) {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (point.shown && distance <= nearest) [best, nearest] = [point, distance];
    }
    if (!best) return false;
    if (this.touch === 'squishy') return this.stretch(best, x, y);
    this.take(best, x, y);
    return true;
  }

  // --- rubber -----------------------------------------------------------------

  setTouch(touch: Touch): void {
    if (touch === this.touch) return;
    this.release();
    this.touch = touch;
    // Whatever still swings comes to rest at once, so that joints can be moved again.
    if (touch !== 'squishy') this.calmDown(false);
    if (touch === 'fimo') this.chosen = null;
    this.sync();
    this.host.resized();
  }

  /** Takes hold of the rubber body at a point, even while it swings. */
  private stretch(point: Point, x: number, y: number): boolean {
    const squish = this.host.stage().squish;
    if (!squish) return false;
    const node = squish.pointOf(point.handle);
    if (node < 0) return false;
    squish.grab(node);
    this.rubber = squish;
    this.chosen = point.handle.id;
    this.pull = { handle: point.handle, node, x, y, dx: point.x - x, dy: point.y - y, moved: false, through: squish.where(node, new Vector3()) };
    this.sync();
    return true;
  }

  /** Brings the rubber body home: softly within a moment, or `atOnce`. */
  private calmDown(atOnce: boolean): void {
    this.pull = null;
    this.stretching = false;
    if (atOnce) this.rubber?.stop();
    else this.rubber?.hurry();
    if (atOnce) this.rubber = null;
  }

  /** The held point of the rubber body goes to where the finger is. */
  private reach(atOnce = false): void {
    const { pull, rubber, wanted } = this;
    this.stretching = false;
    if (!pull || !rubber) return;
    if (this.host.stage().under(pull.x + pull.dx, pull.y + pull.dy, pull.through, false, wanted)) rubber.pullTo(wanted, atOnce);
  }

  private letGo(): void {
    const { pull, rubber } = this;
    this.pull = null;
    if (!pull || !rubber) return;
    if (this.stretching) this.reach();
    const strength = rubber.release();
    if (pull.moved && strength > 0.03) {
      this.flicks++;
      this.host.flicked?.(strength);
    }
    this.sync();
  }

  private take(point: Point, x: number, y: number): void {
    const stage = this.host.stage();
    const skeleton = this.host.skeleton()!;
    this.chosen = point.handle.id;
    this.solver ??= new PoseSolver(skeleton, this.weights);
    stage.held = true;
    const start = this.solver.grab(point.handle, this.pose, this.host.motion(), stage.terrain, stage.ease).clone();
    this.drag = { handle: point.handle, before: this.posture, x, y, dx: point.x - x, dy: point.y - y, moved: false, start };
    this.sync();
  }

  /** The finger has moved; the joints follow with the next frame. */
  moveTo(x: number, y: number): void {
    this.fimo.moveTo(x, y);
    const { pull } = this;
    if (pull && (pull.moved || Math.hypot(x - pull.x, y - pull.y) >= 4)) {
      Object.assign(pull, { x, y, moved: true });
      this.stretching = true;
    }
    if (!this.drag) return;
    if (!this.drag.moved && Math.hypot(x - this.drag.x, y - this.drag.y) < 4) return;
    Object.assign(this.drag, { x, y, moved: true });
    this.pending = true;
  }
  private pending = false;

  /** The finger is gone. `slipped` says that it was taken away by a second finger or by the browser. */
  release(slipped = false): void {
    this.fimo.letGo(slipped);
    this.letGo();
    const { drag } = this;
    if (!drag) return;
    for (let i = 0; i < 8 && this.pending; i++) this.follow();
    this.pending = false;
    this.drag = null;
    this.host.stage().held = false;
    if (drag.moved) this.keep(drag.before);
    this.sync();
  }

  private follow(): void {
    const { drag, solver, right, up, wanted } = this;
    this.pending = false;
    if (!drag || !solver) return;
    const stage = this.host.stage();
    stage.axes(right, up);
    // Seen from high above, a foot moves over the ground instead of upwards.
    const flat = drag.handle.foot !== null && up.y < 0.55;
    // A turning joint also comes closer or goes away, a foot stays as far as it was.
    if (!stage.under(drag.x + drag.dx, drag.y + drag.dy, drag.handle.foot ? drag.start : solver.position, flat, wanted)) return;
    if (flat) {
      right.set(1, 0, 0);
      up.set(0, 0, 1);
    }
    this.pose = solver.pull(wanted, right, up, this.host.motion());
    // A quick finger is ahead of the joints: they catch up within the next frames.
    this.pending = solver.approaching;
    this.host.show(this.posture, false);
  }

  /** Moves a point with the arrow keys. */
  private nudge(point: Point, key: string): boolean {
    const way = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[key];
    if (!way || this.drag || this.pull || this.isTrying) return false;
    if (this.touch === 'squishy') {
      // A key pulls the point away and lets it go at once.
      if (!this.stretch(point, point.x, point.y)) return false;
      Object.assign(this.pull!, { x: point.x + way[0] * KEY_PULL, y: point.y + way[1] * KEY_PULL, moved: true });
      this.reach(true);
      this.letGo();
      return true;
    }
    this.take(point, point.x, point.y);
    this.moveTo(point.x + way[0] * KEY_STEP, point.y + way[1] * KEY_STEP);
    this.release();
    return true;
  }

  // --- changes ------------------------------------------------------------------

  private get posture(): Posture {
    return { pose: this.pose, weights: this.weights };
  }

  /** Remembers what was before, if anything is different now. */
  private keep(before: Posture): void {
    const text = ({ pose, weights }: Posture) => JSON.stringify([tidyPose(pose) ?? 0, tidyWeights(weights) ?? 0]);
    if (text(before) !== text(this.posture)) this.remember({ ...before, clay: this.clay });
    this.host.show(this.posture, true);
  }

  /** A step that can be taken back. Whatever was taken back before is gone for good. */
  private remember(step: Step): void {
    this.history.push(step);
    if (this.history.length > HISTORY) this.history.shift();
    this.undone = [];
  }

  private change(pose: Pose, weights: Weights): void {
    const before = this.posture;
    this.pose = pose;
    this.setWeights(weights);
    this.keep(before);
    this.sync();
  }

  /** The solver knows the weights, so it has to be made anew. */
  private setWeights(weights: Weights): void {
    this.weights = weights;
    this.solver = null;
  }

  private undo(): void {
    this.go(this.history, this.undone);
  }

  private redo(): void {
    this.go(this.undone, this.history);
  }

  /** Takes the last step of one pile and puts what is now on the other. */
  private go(from: Step[], to: Step[]): void {
    this.release();
    const step = from.pop();
    if (!step) return;
    to.push({ ...this.posture, clay: this.clay });
    this.pose = step.pose ?? {};
    this.setWeights(step.weights ?? {});
    this.host.show(this.posture, true);
    if (step.clay !== this.clay) this.setClay(step.clay);
    this.sync();
  }

  private setClay(clay: Clay): void {
    this.clay = clay;
    this.fimo.set(clay);
    this.host.kneaded(clay);
  }

  /** Other clay for the whole animal, as a step that can be taken back. */
  private knead(clay: Clay): void {
    this.release();
    if (clay.length === 0 && this.clay.length === 0) return;
    this.remember({ ...this.posture, clay: this.clay });
    this.setClay(clay);
    this.host.squelched?.(0.6);
    this.sync();
  }

  /** A word for people who cannot see why nothing happens. */
  private say(text: string): void {
    this.find('skeleton-hint').textContent = text;
  }

  private resetPoint(): void {
    const handle = this.current;
    if (!handle) return;
    const pose = { ...this.pose };
    for (const joint of handle.joints) delete pose[joint as JointId];
    const { [handle.slot]: _weight, ...weights } = this.weights;
    this.change(pose, weights);
  }

  private weigh(weight: number, done: boolean): void {
    const handle = this.current;
    if (!handle) return;
    this.weighing ??= this.posture;
    this.setWeights({ ...this.weights, [handle.slot]: weight });
    if (done) {
      this.keep(this.weighing);
      this.weighing = null;
    } else {
      this.host.show(this.posture, false);
    }
    this.sync();
  }

  private try(on: boolean): void {
    this.release();
    this.calmDown(true);
    this.isTrying = on;
    this.host.resized();
    this.canvas.hidden = this.find('handles').hidden = on;
    this.host.trying(on);
    this.sync();
  }

  // --- picture --------------------------------------------------------------------

  private get current(): Handle | null {
    return this.points.find(({ handle }) => handle.id === this.chosen)?.handle ?? null;
  }

  private createButton(handle: Handle): HTMLButtonElement {
    const button = document.createElement('button');
    button.className = 'handle';
    button.setAttribute('aria-label', handle.label);
    // Fingers are handled by the stage; this serves keyboards and screen readers.
    button.addEventListener('click', () => {
      this.chosen = handle.id;
      this.sync();
    });
    button.addEventListener('keydown', (event) => {
      const point = this.points.find((p) => p.handle === handle);
      if (point && this.nudge(point, event.key)) event.preventDefault();
    });
    return button;
  }

  private sync(): void {
    const handle = this.current;
    const weight = handle ? this.weights[handle.slot] ?? 0 : 0;
    this.find('skeleton-name').textContent = this.isTrying ? 'Ausprobieren' : handle?.label ?? 'Skelett bearbeiten';
    const button = (id: string) => this.find(id) as HTMLButtonElement;
    const [pose, weights] = [tidyPose(this.pose), tidyWeights(this.weights)];
    const touch = TOUCHES.find(({ id }) => id === this.touch)!;
    const kneading = this.kneading;
    document.body.classList.toggle('kneading', kneading);
    this.find('skeleton').dataset.touch = this.touch;
    this.find('skeleton-hint').textContent = touch.hint;
    this.find('fimo-tools').hidden = this.find('fimo-size').hidden = button('fimo-redo').hidden = button('fimo-flat').hidden = !kneading;
    for (const tool of this.find('fimo-tools').querySelectorAll<HTMLElement>('button')) tool.setAttribute('aria-pressed', String(tool.dataset.tool === (this.fimo.tool satisfies FimoTool)));
    const size = FIMO_SIZES[this.fimo.size];
    setButton(button('fimo-size'), size.icon, size.label);
    button('fimo-redo').disabled = this.undone.length === 0;
    button('fimo-flat').disabled = this.clay.length === 0;
    const way = button('skeleton-touch');
    way.hidden = this.isTrying;
    way.setAttribute('aria-pressed', String(this.touch !== 'off'));
    way.dataset.touch = this.touch;
    setButton(way, touch.icon, touch.label);
    this.find('skeleton-name').hidden = kneading;
    this.find('skeleton-hint').hidden = (handle !== null && !kneading) || this.isTrying;
    this.find('skeleton-motion').hidden = !this.isTrying;
    this.find('skeleton-weight').hidden = !handle || this.isTrying || kneading;
    this.find('skeleton-weight').querySelector('output')!.textContent = weightWord(weight);
    this.slider.value = String(weight);
    this.slider.setAttribute('aria-valuetext', weightWord(weight));
    button('skeleton-undo').hidden = this.isTrying;
    for (const id of ['skeleton-clear', 'skeleton-reset']) button(id).hidden = this.isTrying || kneading;
    button('skeleton-undo').disabled = this.history.length === 0;
    button('skeleton-clear').disabled = !pose && !weights;
    button('skeleton-reset').disabled = !handle || !(handle.joints.some((joint) => pose?.[joint]) || weights?.[handle.slot]);
    button('skeleton-try').setAttribute('aria-pressed', String(this.isTrying));
    if (this.isTrying) setButton(button('skeleton-try'), 'wrench', 'Weiter bear\u00adbeiten');
    else setButton(button('skeleton-try'), 'tryOut', 'Auspro\u00adbieren');
    for (const { handle: own, button: point } of this.points) {
      point.setAttribute('aria-pressed', String(own.id === this.chosen));
      const heavy = this.weights[own.slot] ?? 0;
      point.dataset.weight = heavy > 0 ? 'heavy' : heavy < 0 ? 'light' : '';
      point.style.setProperty('--size', `${24 + 2.5 * heavy}px`);
    }
  }

  /** Before the animal is drawn: joints follow the finger, and the rubber body lives on by `seconds`. */
  update(seconds = 0): void {
    if (!this.isOpen) return;
    if (this.pending) this.follow();
    this.fimo.update(seconds);
    const { rubber } = this;
    if (!rubber) return;
    // Another look or another skin has made a new body; the old one is gone.
    if (rubber !== this.host.stage().squish) return this.calmDown(true);
    if (this.stretching) this.reach();
    rubber.calm = this.host.motion().calm;
    rubber.tick(seconds);
    if (!rubber.active && !this.pull) this.rubber = null;
  }

  /** After the animal is drawn: bones and points on top of it. */
  draw(): void {
    if (!this.isOpen || this.isTrying) return;
    if (this.touch === 'fimo') return this.drawClay();
    const stage = this.host.stage();
    const { points, chosen, drag } = this;
    const viewer = Math.sign(stage.eye.x) || 1;
    const free = this.host.free();
    for (const point of points) {
      const { handle } = point;
      const visible = stage.locate(handle.bone, handle.offset, point) && point.x > 0 && point.x < window.innerWidth && point.y > 0 && point.y < free;
      const own = handle.id === chosen;
      point.rank = !visible ? Infinity : own ? -1 : handle.rank + (handle.side === -viewer ? FAR : 0);
    }
    // Points neither come nor go below a pulling finger.
    if (!drag && !this.pull) declutter(points, this.order);
    for (const { button, x, y, shown, handle } of points) {
      if (button.hidden === shown) button.hidden = !shown;
      if (!shown) continue;
      button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      button.classList.toggle('far', handle.side === -viewer);
    }
    this.drawBones(stage, viewer);
    if (this.touch === 'squishy') this.drawRubber(stage);
  }

  /** While the skin is kneaded, bones and points are out of the way; only the finger shows its size. */
  private drawClay(): void {
    const { canvas, context } = this;
    for (const { button } of this.points) if (!button.hidden) button.hidden = true;
    if (!context) return;
    const density = Math.min(1.5, window.devicePixelRatio || 1);
    const [width, height] = [Math.round(window.innerWidth * density), Math.round(window.innerHeight * density)];
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    else context.clearRect(0, 0, width, height);
    context.setTransform(density, 0, 0, density, 0, 0);
    this.fimo.draw(context);
  }

  /** Shows what to do with rubber: arrows away from a point, and the way back while somebody pulls. */
  private drawRubber(stage: Stage): void {
    const { context, pull, rubber, points } = this;
    if (!context) return;
    if (pull && rubber) {
      const at = points.find(({ handle }) => handle === pull.handle);
      const from = stage.projectWorld(rubber.homeOf(pull.node, this.home));
      if (at && from && Math.hypot(at.x - from.x, at.y - from.y) > 30) wayBack(context, from.x, from.y, at.x, at.y);
      return;
    }
    if (rubber || this.flicks >= SHOWN_ENOUGH) return;
    const shown = points.filter((p) => p.shown);
    const point = shown.find(({ handle }) => handle.id === this.chosen) ?? INVITING.flatMap((id) => shown.filter(({ handle }) => handle.id === id))[0] ?? shown[0];
    if (point) invitation(context, point.x, point.y, this.host.motion().calm ? 0.5 : (performance.now() / 1000) % 1.4 / 1.4);
  }

  private drawBones(stage: Stage, viewer: number): void {
    const { canvas, context, lines } = this;
    if (!context) return;
    const density = Math.min(1.5, window.devicePixelRatio || 1);
    const [width, height] = [Math.round(window.innerWidth * density), Math.round(window.innerHeight * density)];
    if (canvas.width !== width || canvas.height !== height) Object.assign(canvas, { width, height });
    else context.clearRect(0, 0, width, height);
    context.setTransform(density, 0, 0, density, 0, 0);
    context.lineCap = 'round';
    for (const entry of lines) {
      stage.locate(entry.line.from.bone, entry.line.from.offset, entry.a);
      stage.locate(entry.line.to.bone, entry.line.to.offset, entry.b);
    }
    for (let side = 0; side < 3; side++) {
      // First the far side, then the middle, then the near side.
      const wanted = side === 0 ? -viewer : side === 1 ? 0 : viewer;
      context.globalAlpha = side === 0 ? 0.42 : 1;
      for (const { line, a, b } of lines) {
        if (line.side !== wanted) continue;
        const thick = Math.max(3, Math.min(16, stage.metreAt((a.distance + b.distance) / 2) * 0.075)) * line.width;
        bone(context, a.x, a.y, b.x, b.y, thick);
      }
    }
    context.globalAlpha = 1;
  }
}

/** Cartoon bone: a slim shaft with a thicker knob at both ends. */
function bone(context: CanvasRenderingContext2D, ax: number, ay: number, bx: number, by: number, thick: number): void {
  for (let pass = 0; pass < 2; pass++) {
    const edge = pass === 0 ? 2.6 : 0;
    context.strokeStyle = context.fillStyle = pass === 0 ? '#3b4a50' : '#fffaf0';
    context.lineWidth = thick * 0.62 + edge;
    context.beginPath();
    context.moveTo(ax, ay);
    context.lineTo(bx, by);
    context.stroke();
    context.beginPath();
    context.arc(ax, ay, thick * 0.55 + edge / 2, 0, Math.PI * 2);
    context.moveTo(bx + thick * 0.55 + edge / 2, by);
    context.arc(bx, by, thick * 0.55 + edge / 2, 0, Math.PI * 2);
    context.fill();
  }
}

/** Dashed line with a dark edge, so that it shows on any ground. */
function dashed(context: CanvasRenderingContext2D, draw: () => void, dashes: number[]): void {
  context.setLineDash(dashes);
  for (const [colour, width] of [['#3b4a50', 6.5], ['#fffaf0', 3.2]] as const) {
    context.strokeStyle = colour;
    context.lineWidth = width;
    context.beginPath();
    draw();
    context.stroke();
  }
  context.setLineDash([]);
}

/** Four arrows that leave a point and grow: pull here. `beat` runs from 0 to 1. */
function invitation(context: CanvasRenderingContext2D, x: number, y: number, beat: number): void {
  const reach = 24 + 26 * (0.5 - 0.5 * Math.cos(beat * Math.PI * 2));
  context.lineJoin = 'round';
  for (let i = 0; i < 4; i++) {
    const angle = Math.PI / 4 + (i * Math.PI) / 2;
    const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
    const [ex, ey] = [x + cos * (22 + reach), y + sin * (22 + reach)];
    dashed(context, () => {
      context.moveTo(x + cos * 22, y + sin * 22);
      context.lineTo(ex, ey);
    }, [7, 6]);
    dashed(context, () => {
      context.moveTo(ex - 10 * Math.cos(angle - 0.6), ey - 10 * Math.sin(angle - 0.6));
      context.lineTo(ex, ey);
      context.lineTo(ex - 10 * Math.cos(angle + 0.6), ey - 10 * Math.sin(angle + 0.6));
    }, []);
  }
}

/** The way on which a pulled point will snap back to its place. */
function wayBack(context: CanvasRenderingContext2D, fromX: number, fromY: number, toX: number, toY: number): void {
  const far = Math.hypot(toX - fromX, toY - fromY);
  const [cos, sin] = [(toX - fromX) / far, (toY - fromY) / far];
  context.globalAlpha = 0.8;
  dashed(context, () => {
    context.moveTo(toX - cos * 20, toY - sin * 20);
    context.lineTo(fromX, fromY);
  }, [3, 9]);
  dashed(context, () => context.arc(fromX, fromY, 7, 0, Math.PI * 2), []);
  context.globalAlpha = 1;
}
