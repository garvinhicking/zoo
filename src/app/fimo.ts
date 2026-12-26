import { Vector3 } from 'three';
import { strengthOf, type Clay, type ClayKind } from '../clay/clay';
import { Kneader, type Hit, type Vec } from '../clay/knead';
import type { Stage } from '../render/stage';
import type { MeshSuccess } from '../worker/meshJob';
import type { IconName } from './icons';

/** What a finger does to the clay. The order is that of the buttons. */
export const FIMO_TOOLS = [
  { id: 'pull', icon: 'clayPull', label: 'Ziehen' },
  { id: 'dent', icon: 'clayDent', label: 'Eindrücken' },
  { id: 'bulge', icon: 'clayBulge', label: 'Aufblasen' },
  { id: 'smooth', icon: 'claySmooth', label: 'Glätten' },
] as const satisfies readonly { id: ClayKind | 'smooth'; icon: IconName; label: string }[];
export type FimoTool = (typeof FIMO_TOOLS)[number]['id'];

/** Radius of the finger in metres; the animal is about as large as an elephant. */
export const FIMO_SIZES = [
  { radius: 0.28, icon: 'brushSmall', label: 'Kleiner Finger' },
  { radius: 0.42, icon: 'brushMiddle', label: 'Mittlerer Finger' },
  { radius: 0.62, icon: 'brushLarge', label: 'Großer Finger' },
] as const satisfies readonly { radius: number; icon: IconName; label: string }[];

/** A second finger within this time means the camera: nothing stays of the first one. */
const SLIP = 0.3;
/** The smoothing tool works again and again while it is held, after this many seconds each. */
const SMOOTH_PACE = 0.28;

export interface FimoHost {
  stage(): Stage;
  /** A touch has changed the clay for good; `before` is what it was. */
  changed(clay: Clay, before: Clay): void;
  /** The place for a sound; `strength` from 0 to 1. */
  squelch(strength: number): void;
  /** The animal cannot take any more clay. */
  full(): void;
}

interface Grip {
  tool: FimoTool;
  x: number;
  y: number;
  /** Where the finger went down. */
  startX: number;
  startY: number;
  seconds: number;
  /** Seconds since the tool has last done something. */
  since: number;
  before: Clay;
  hit: Hit;
  /** Place in the picture that the pulled clay left from. */
  from: Vector3;
  /** Pixels that a radius covers at the finger. */
  ring: number;
}

/** Kneads the animal on the stage with fingers: finds the skin below them, shows every change at once and reports what stays. */
export class Fimo {
  tool: FimoTool = 'pull';
  size = 1;
  private kneader: Kneader | null = null;
  private data: MeshSuccess | null = null;
  private clay: Clay = [];
  private grip: Grip | null = null;
  private readonly origin = new Vector3();
  private readonly direction = new Vector3();
  private readonly spot = new Vector3();

  constructor(private readonly host: FimoHost) {}

  get holding(): boolean {
    return this.grip !== null;
  }

  get strokes(): number {
    return this.clay.length;
  }

  /** The clay that the animal has when kneading starts, or after a new skin was made. */
  adopt(clay: Clay | undefined): void {
    this.letGo(true);
    this.clay = clay ?? [];
    this.kneader = this.data = null;
  }

  /** The kneader for the animal that is on the stage right now, with the bones where they are. */
  private ready(): Kneader | null {
    const now = this.host.stage().kneading();
    if (!now) return null;
    if (now.data !== this.data || !this.kneader) {
      this.data = now.data;
      this.kneader = new Kneader(now.data, now.data.skeleton.shaping.clay);
      // A skin that was ordered before the last stroke does not know it yet.
      if (JSON.stringify(this.kneader.clay) !== JSON.stringify(this.clay)) this.kneader.set(this.clay);
      else this.clay = this.kneader.clay;
    }
    this.kneader.pose(now.matrices);
    return this.kneader;
  }

  private pick(kneader: Kneader, x: number, y: number): Hit | null {
    this.host.stage().ray(x, y, this.origin, this.direction);
    return kneader.pick(this.origin.toArray() as Vec, this.direction.toArray() as Vec);
  }

  /** A finger comes down. False if it is beside the animal: then it turns the camera. */
  grab(x: number, y: number): boolean {
    if (this.grip) return false;
    const kneader = this.ready();
    const hit = kneader && this.pick(kneader, x, y);
    if (!kneader || !hit) return false;
    const stage = this.host.stage();
    const ring = FIMO_SIZES[this.size].radius * stage.metreAt(this.spot.set(...hit.posed).distanceTo(stage.eye));
    this.grip = { tool: this.tool, x, y, startX: x, startY: y, seconds: 0, since: 0, before: this.clay, hit, from: new Vector3(...hit.posed), ring };
    if (!this.start(kneader, hit)) this.host.full();
    this.show(false);
    return true;
  }

  /** Begins a stroke at a place. False if the animal can take no more. */
  private start(kneader: Kneader, hit: Hit): boolean {
    const { grip } = this;
    if (!grip) return false;
    grip.hit = hit;
    grip.from.set(...hit.posed);
    grip.since = 0;
    if (grip.tool === 'smooth') {
      const clay = kneader.smoothed(hit, FIMO_SIZES[this.size].radius);
      if (clay !== kneader.clay) kneader.set(clay);
      return true;
    }
    if (!kneader.begin(grip.tool, hit, FIMO_SIZES[this.size].radius)) return false;
    if (grip.tool !== 'pull') kneader.press(0);
    return true;
  }

  moveTo(x: number, y: number): void {
    if (this.grip) Object.assign(this.grip, { x, y });
  }

  /** Once per picture: the stroke in hand grows with the time or follows the finger. */
  update(seconds: number): void {
    const { grip, kneader } = this;
    if (!grip || !kneader) return;
    grip.seconds += seconds;
    grip.since += seconds;
    const strayed = Math.hypot(grip.x - grip.startX, grip.y - grip.startY) > Math.max(14, grip.ring * 0.55);
    if (grip.tool === 'pull') this.pull(kneader, grip);
    else if (grip.tool === 'smooth') {
      if (grip.since >= SMOOTH_PACE || strayed) this.again(kneader, grip);
    } else if (strayed) {
      // The finger wanders: one dent after the other along its way.
      kneader.commit();
      this.again(kneader, grip);
    } else {
      kneader.press(grip.since);
    }
    this.show(false);
  }

  /** The same tool once more where the finger is now. */
  private again(kneader: Kneader, grip: Grip): void {
    const hit = this.pick(kneader, grip.x, grip.y);
    Object.assign(grip, { startX: grip.x, startY: grip.y, since: 0 });
    if (hit) this.start(kneader, hit);
  }

  private pull(kneader: Kneader, grip: Grip): void {
    const stage = this.host.stage();
    if (!kneader.holding || !stage.under(grip.x, grip.y, grip.from, false, this.spot)) return;
    kneader.drag([this.spot.x - grip.from.x, this.spot.y - grip.from.y, this.spot.z - grip.from.z]);
    const reached = kneader.reached;
    if (!reached || reached.share < 1) return;
    // A long way is made of straight pieces. The next one starts on the skin below the finger, if that is where the clay has gone.
    const { hit } = grip;
    const radius = kneader.radius;
    kneader.commit();
    const below = this.pick(kneader, grip.x, grip.y);
    const near = below && Math.hypot(below.point[0] - reached.point[0], below.point[1] - reached.point[1], below.point[2] - reached.point[2]) < 0.8 * radius;
    this.start(kneader, near ? below : { ...hit, point: reached.point, posed: this.spot.toArray() as Vec });
  }

  /** The finger is gone. With `slipped`, a touch that has only just begun leaves nothing: it was meant for the camera. */
  letGo(slipped = false): void {
    const { grip, kneader } = this;
    this.grip = null;
    if (!grip || !kneader) return;
    if (slipped && grip.seconds < SLIP) {
      kneader.cancel();
      if (kneader.clay !== grip.before) kneader.set(grip.before);
    } else {
      kneader.commit();
    }
    this.show(true);
    if (kneader.clay === this.clay) return;
    const before = this.clay;
    this.clay = kneader.clay;
    const moved = this.clay.slice(before.length).reduce((sum, stroke) => sum + strengthOf(stroke), 0);
    this.host.squelch(grip.tool === 'smooth' ? 0.2 : Math.min(1, moved / 60));
    this.host.changed(this.clay, before);
  }

  /** Other clay from outside: a step back or forth, or none at all. */
  set(clay: Clay): void {
    this.letGo(true);
    this.clay = clay;
    const kneader = this.ready();
    if (!kneader) return;
    kneader.set(clay);
    this.clay = kneader.clay;
    this.show(true);
  }

  private show(done: boolean): void {
    const dirty = this.kneader?.takeDirty();
    if (dirty && (dirty.skin || dirty.details || done)) this.host.stage().reshape(dirty.skin, dirty.details, done);
  }

  /** Ring around the finger that shows how much clay it takes. */
  draw(context: CanvasRenderingContext2D): void {
    const { grip } = this;
    if (!grip) return;
    for (const [colour, width] of [['#3b4a50', 5], ['#fffaf0', 2.4]] as const) {
      context.strokeStyle = colour;
      context.lineWidth = width;
      context.beginPath();
      context.arc(grip.x, grip.y, Math.max(10, grip.ring), 0, Math.PI * 2);
      context.stroke();
    }
  }
}
