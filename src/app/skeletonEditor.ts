import { Vector3 } from 'three';
import { fittedPosture } from '../animation/fit';
import type { MotionState } from '../animation/motion';
import { PoseSolver } from '../animation/reach';
import { tidyPose, tidyWeights, type JointId, type Pose, type Posture, type Weights } from '../catalog';
import type { Stage } from '../render/stage';
import type { Skeleton } from '../skeleton/build';
import { boneLines, handlesOf, type BoneLine, type Handle } from '../skeleton/handles';
import { declutter, type CrowdedPoint } from '../view/declutter';
import { HIT_RADIUS } from '../view/gestures';
import { setButton } from './icons';

/** Changes that can be taken back. */
const HISTORY = 60;
/** Points on the far side give way to all others. */
const FAR = 30;
/** An arrow key moves a point by this many pixels. */
const KEY_STEP = 14;
const WORDS = ['federleicht', 'sehr leicht', 'leicht', 'etwas leichter', 'normal', 'etwas schwerer', 'schwer', 'sehr schwer', 'bleischwer'];
export const weightWord = (weight: number): string => WORDS[weight + 4];
const HINT = 'Ziehe an einem Punkt. Tippe ihn an, um sein Gewicht zu ändern.';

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
  /** Height of the screen above the controls. */
  free(): number;
}

/** Mode in which people pull at the joints of an animal and give weights to its parts. */
export class SkeletonEditor {
  isOpen = false;
  isTrying = false;
  private pose: Pose = {};
  private weights: Weights = {};
  private history: Posture[] = [];
  private points: Point[] = [];
  private order = new Uint8Array(0);
  private lines: Line[] = [];
  private chosen: string | null = null;
  private solver: PoseSolver | null = null;
  /** Finger that pulls right now, and where the handle was compared to it. */
  private drag: { handle: Handle; before: Posture; x: number; y: number; dx: number; dy: number; moved: boolean; start: Vector3 } | null = null;
  /** State before the weight slider was touched. */
  private weighing: Posture | null = null;
  private readonly right = new Vector3();
  private readonly up = new Vector3();
  private readonly wanted = new Vector3();
  private readonly context: CanvasRenderingContext2D | null;

  constructor(private readonly find: (id: string) => HTMLElement, private readonly host: EditorHost) {
    this.context = this.canvas.getContext('2d');
    find('skeleton-ok').addEventListener('click', () => this.close());
    find('skeleton-undo').addEventListener('click', () => this.undo());
    find('skeleton-reset').addEventListener('click', () => this.resetPoint());
    find('skeleton-clear').addEventListener('click', () => this.change({}, {}));
    find('skeleton-try').addEventListener('click', () => this.try(!this.isTrying));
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
    return this.drag !== null;
  }

  get debug() {
    return {
      open: this.isOpen, chosen: this.chosen, trying: this.isTrying, steps: this.history.length,
      points: this.points.filter((p) => p.shown).map(({ handle, x, y }) => ({ id: handle.id, label: handle.label, x, y })),
    };
  }

  open(): void {
    const skeleton = this.host.skeleton();
    if (!skeleton || this.isOpen) return;
    this.isOpen = true;
    this.isTrying = false;
    this.history = [];
    this.chosen = null;
    this.adopt(skeleton);
    this.find('skeleton').hidden = false;
    this.canvas.hidden = this.find('handles').hidden = false;
    this.sync();
  }

  /** The animal has got a new skin, or is another one. */
  adopt(skeleton: Skeleton): void {
    if (!this.isOpen) return;
    this.release();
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
    this.isOpen = this.isTrying = false;
    this.solver = null;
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
    if (!this.isOpen || this.isTrying || this.drag) return false;
    let best: Point | null = null;
    let nearest = HIT_RADIUS;
    for (const point of this.points) {
      const distance = Math.hypot(point.x - x, point.y - y);
      if (point.shown && distance <= nearest) [best, nearest] = [point, distance];
    }
    if (!best) return false;
    this.take(best, x, y);
    return true;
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
    if (!this.drag) return;
    if (!this.drag.moved && Math.hypot(x - this.drag.x, y - this.drag.y) < 4) return;
    Object.assign(this.drag, { x, y, moved: true });
    this.pending = true;
  }
  private pending = false;

  release(): void {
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
    if (!way || this.drag || this.isTrying) return false;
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
    if (text(before) !== text(this.posture)) {
      this.history.push(before);
      if (this.history.length > HISTORY) this.history.shift();
    }
    this.host.show(this.posture, true);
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
    const last = this.history.pop();
    if (!last) return;
    this.pose = last.pose ?? {};
    this.setWeights(last.weights ?? {});
    this.host.show(this.posture, true);
    this.sync();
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
    this.isTrying = on;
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
    this.find('skeleton-hint').textContent = HINT;
    this.find('skeleton-hint').hidden = handle !== null || this.isTrying;
    this.find('skeleton-motion').hidden = !this.isTrying;
    this.find('skeleton-weight').hidden = !handle || this.isTrying;
    this.find('skeleton-weight').querySelector('output')!.textContent = weightWord(weight);
    this.slider.value = String(weight);
    this.slider.setAttribute('aria-valuetext', weightWord(weight));
    const button = (id: string) => this.find(id) as HTMLButtonElement;
    const [pose, weights] = [tidyPose(this.pose), tidyWeights(this.weights)];
    for (const id of ['skeleton-undo', 'skeleton-clear', 'skeleton-reset']) button(id).hidden = this.isTrying;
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

  /** Before the animal is drawn: joints follow the finger. */
  update(): void {
    if (this.isOpen && this.pending) this.follow();
  }

  /** After the animal is drawn: bones and points on top of it. */
  draw(): void {
    if (!this.isOpen || this.isTrying) return;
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
    if (!drag) declutter(points, this.order);
    for (const { button, x, y, shown, handle } of points) {
      if (button.hidden === shown) button.hidden = !shown;
      if (!shown) continue;
      button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      button.classList.toggle('far', handle.side === -viewer);
    }
    this.drawBones(stage, viewer);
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
