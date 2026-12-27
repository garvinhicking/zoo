import { KNEAD_STEPS, knead } from '../clay/sound';
import { Quaternion, Vector3 } from 'three';
import { motionState, type Motion, type MotionState } from '../animation/motion';
import { SPECIES_IDS, catalog, type SpeciesId, type Vec3 } from '../catalog';
import type { DetailLevel, RenderMode } from '../mesh/quality';
import { GROUPS } from '../pictures/groups';
import { KIND_LABELS, clearPieceCache, pieceDef } from '../potato/donor';
import { Fingers, SoftTimer, WheelTurn } from '../potato/gestures';
import { uprightTurn } from '../potato/holes';
import { axisAngle, mirrorX } from '../potato/math';
import { MAX_SCALE, MIN_SCALE, PART_HINT, mirrorsApart, type Hole, type PotatoKind, type PotatoPlan } from '../potato/plan';
import { bestSnap, holeFor, partAt, pick, piecesOf, type Ray, type Snap } from '../potato/query';
import { PotatoPerformer } from '../potato/performer';
import { PotatoActor, guestOf, potatoGeometry } from '../potato/render';
import { PotatoShelf, isSamePlan, type OwnPotato } from '../potato/shelf';
import { seat, toWorld, type Piece } from '../potato/skeleton';
import { buildPotato, type Joint, type PotatoBuild } from '../potato/skin';
import { SkinClient, type SkinWorker } from '../potato/skinClient';
import { adoptSkin } from '../potato/skinJob';
import { loadJoint, loadOpen, loadSound, loadStanding, loadWorkshop, saveJoint, saveOpen, saveSound, saveWorkshop } from '../potato/store';
import { prunePlan, tidyKneading, tidyPlanPose, tidyPlanWeights, withExtras } from '../potato/posture';
import type { Clay } from '../clay/clay';
import { SIZE_STEP, TURN_STEP, Workshop, heldPlan, isHanded, landsRight, resized, turned, type Held } from '../potato/workshop';
import type { CreatureGeometry } from '../render/creature';
import type { Stage } from '../render/stage';
import { fitDistance, type CameraRig, type View } from '../view/camera';
import type { FairyDust } from '../view/fairyDust';
import { FadingHint, HINT_TIME, PROBLEM_TIME } from './hint';
import { iconOf, setButton, type IconName } from './icons';
import { faceOf } from './partPictures';
import { PotatoList, type Pull } from './potatoList';
import { potatoPicture, potatoPictureNow } from './potatoPictures';
import { PotatoSound } from './potatoSound';
import { sectionsOf } from './sections';
import './potato.css';

/** What the potato mode needs from the game around it. */
export interface PotatoHost {
  storage: Pick<Storage, 'getItem' | 'setItem'>;
  dust: FairyDust;
  createWorker(): SkinWorker;
  stage(): Stage;
  rig(): CameraRig | null;
  aspect(): number;
  quality(): { mode: RenderMode; level: DetailLevel };
  /** Closes whatever else is open and empties the stage. */
  enter(): void;
  /** Puts the animal of the game back onto the stage. */
  restore(): void;
  /** The creature leaves the meadow of the workshop for the chosen surroundings and the 2D mode, or comes back. */
  outdoors(on: boolean): void;
  /** A view as the current look of the game shows it. */
  seen(view: View): View;
  /** Whether the list of own animals keeps exactly this creature. */
  isSaved(plan: PotatoPlan): boolean;
  /** Whether the game can show anything yet. */
  isReady(): boolean;
  calm(): boolean;
  /** Bars have appeared or gone: the page measures itself again. */
  changed(): void;
  /** The last picture disappears softly instead of at once. */
  fade(): void;
  /** The creature has left the workshop for the normal mode of the game; `fresh` if it was not there a moment ago. */
  stood?(fresh: boolean): void;
  /** The creature has another skin or other bones: whoever shows points at it reads them again. */
  rebuilt?(): void;
  /** The creature is about to leave the normal mode: whatever is open at it closes while it is still there. */
  leaving?(): void;
  /** Whether the animal of the game can go into the workshop right now. */
  offers?(): boolean;
  /** Puts the animal of the game onto the workbench as a creature. */
  bench?(): void;
}

/** Kinds in the order of their tabs: what a creature needs first comes first. */
const ORDER: readonly PotatoKind[] = ['body', 'head', 'legFront', 'legHind', 'tail', 'wing', 'ear', 'eye', 'nose', 'mouth', 'horns', 'skull', 'footFront', 'footHind'];
/** Every species has these; the others are asked, which builds their animal. */
const ALWAYS: readonly PotatoKind[] = ['body', 'head', 'skull', 'mouth', 'nose', 'eye', 'ear'];
/** Short names for the tabs; the pictures say the rest. */
const TAB_LABELS: Record<PotatoKind, string> = { ...KIND_LABELS, head: 'Kopf', skull: 'Schädel', legFront: 'Bein vorn', legHind: 'Bein hinten', footFront: 'Fuß vorn', footHind: 'Fuß hinten' };
/** Milliseconds without a change after which the soft skin is ordered. */
const SOFT_AFTER = 450;
/** Pixels a finger may move before a tap becomes a pull. */
const SLOP = 9;
const TAP_MILLISECONDS = 700;
/** Pixels by which a part stands above a finger, so that the finger does not cover its plug. */
const ABOVE_FINGER = 46;
/** Pixels around a finger in which the skin is still found. */
const FORGIVING = 40;
/** Metres by which a part that would snap in stands out of its hole. */
const PULLED_OUT = 0.16;
/** Radius in pixels in which a free hole is caught by a finger. */
const HOLE_REACH = 28;
/** Radius in pixels in which a part in a hand is drawn into a free hole. */
const HOLE_CATCH = 48;
const NEARLY_NOTHING = 1e-4;
/** Milliseconds after a finger has come down within which a second one turns a pull into a pinch. */
const PINCH_WITHIN = 280;
/** Pixels a part may have been pulled when a second finger that comes a little later still means a pinch. */
const PINCH_DRIFT = 36;
/** Pixels around the ring of the chosen part in which two fingers still mean that part. */
const PINCH_NEAR = 44;
/** Share by which one notch of a mouse wheel changes a size. */
const WHEEL_STEP = 0.0008;
/** Metres beside the middle of a carrier of size 1 within which single parts are moved into the middle. */
const MIDDLE = 0.24;

interface Shown {
  build: PotatoBuild;
  geometry: CreatureGeometry;
  actor: PotatoActor;
}

interface Pose {
  position: Vector3;
  quaternion: Quaternion;
  size: number;
}

/** A part between list and creature. */
interface Hand {
  held: Held;
  kind: PotatoKind;
  size: number;
  touch: boolean;
  x: number;
  y: number;
  /** Pieces of the creature that are in the hand and therefore hidden. */
  except: number[];
  /** Whether the part shows the form of the right side. */
  flipped: boolean;
  shown: Shown | null;
  twin: Shown | null;
  snap: Snap | null;
  /** Where plug and ring of the mirrored copy would be. */
  twinAt: Vec3 | null;
  overList: boolean;
  /** Where the part sat before it was pulled off. */
  home: Pose | null;
  /** Id of the part that was pulled off, and when its finger came down: a second finger soon after means a pinch. */
  lifted: string | null;
  since: number;
  fromX: number;
  fromY: number;
  pose: Pose;
  /** The pose has been set once, so the next ones glide. */
  placed: boolean;
}

interface Flight {
  shown: Shown | null;
  twin: Shown | null;
  from: Pose;
  to: Pose;
  time: number;
  seconds: number;
  done(): void;
}

interface Press {
  id: number;
  x: number;
  y: number;
  time: number;
  touch: boolean;
  part: string | null;
  hole: string | null;
  holing: boolean;
}

interface Pinch {
  a: number;
  b: number;
  part: string;
  spread: number;
  angle: number;
  factor: number;
  degrees: number;
}

/** A button with a drawing of the game. `text` is what stands next to it, where there is room. */
const button = (id: string, label: string, icon: IconName | SVGSVGElement, text = label): HTMLButtonElement => {
  const element = document.createElement('button');
  element.id = id;
  if (typeof icon === 'string') setButton(element, icon, text);
  else {
    element.classList.add('labelled');
    element.append(icon, Object.assign(document.createElement('span'), { textContent: text }));
  }
  element.title = label;
  element.setAttribute('aria-label', label);
  return element;
};
const box = (id: string, className = ''): HTMLDivElement => Object.assign(document.createElement('div'), { id, className });
const quat = (q: readonly [number, number, number, number]) => new Quaternion(q[0], q[1], q[2], q[3]);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * The workshop of the potato mode: a list of parts, a creature on the stage, and fingers that carry parts between them.
 * What is built lives in `Workshop`; this class shows it and turns touches into its steps.
 */
export class Potato {
  private readonly ws: Workshop;
  private readonly sound = new PotatoSound();
  private readonly skin: SkinClient;
  private readonly list: PotatoList;
  private joint: Joint;
  private open = false;
  private trying = false;
  /**
   * The creature stands in the normal mode of the game and is edited there like an animal. It moves as while it is tried
   * out, so `trying` is set as well; only the bars of the workshop are gone.
   */
  private standing = false;
  /** The actor whose posture the camera has been fitted to in the normal mode. */
  private risen: PotatoActor | null = null;
  /** The grown skin is live and was kneaded by hand; the one with plugs below it does not know that clay yet. */
  private mainStale = false;
  /** Clay of the plan for which the grown skin was ordered. */
  private softClay = '';
  private readonly performer = new PotatoPerformer();
  private readonly shelf: PotatoShelf;
  /** The actor that the stage knows as its guest. */
  private guest: PotatoActor | null = null;

  /** The creature with plugs, which is always there, and the grown one once it has arrived. */
  private main: Shown | null = null;
  private soft: Shown | null = null;
  private shownKey = '';
  private readonly softly = new SoftTimer(SOFT_AFTER);
  private clock = 0;
  /** Metres by which the creature is lifted so that nothing is below the ground while it is built. */
  private lift = 0;

  private hand: Hand | null = null;
  private flights: Flight[] = [];
  private press: Press | null = null;
  private pinch: Pinch | null = null;
  /** Fingers that move the camera or are waited for until they lift. */
  private readonly fingersDown = new Fingers();
  private get ignored(): Set<number> {
    return this.fingersDown.ignored;
  }
  private get passing(): Fingers['passing'] {
    return this.fingersDown.passing;
  }
  private readonly quiet = new WeakSet<Event>();
  private holing = false;
  /** A hole on its way: where its ring is, and where the finger is, which stands below it. */
  private holeDrag: { id: string | null; x: number; y: number; fx: number; fy: number; ready: boolean; away: boolean } | null = null;
  /** Distance that the mode itself has last given the camera; as long as it is still there, nobody has zoomed. */
  private framed = 0;
  private fullTold = false;
  private readonly wheel = new WheelTurn();
  private spark: { at: Vector3; until: number } | null = null;
  private warming = 0;
  private readonly offered = new Map<PotatoKind, SpeciesId[]>();
  private times = { build: 0, soft: 0, snap: 0, lift: 0 };

  private readonly panel = box('potato');
  private readonly tools = box('potato-tools');
  private readonly partTools = box('potato-part');
  private readonly tryBar = box('potato-try');
  private readonly glow = box('potato-glow');
  private readonly invite = box('potato-invite');
  private readonly note = box('potato-note');
  private readonly hint = new FadingHint(this.note, this.note);
  private readonly status = box('potato-status');
  private readonly rings: HTMLElement[] = [];
  private readonly stageElement: HTMLElement;
  private readonly v = new Vector3();
  private readonly w = new Vector3();

  constructor(private readonly host: PotatoHost) {
    this.ws = new Workshop(loadWorkshop(host.storage));
    this.shelf = new PotatoShelf(host.storage);
    this.joint = loadJoint(host.storage);
    this.sound.on = loadSound(host.storage);
    this.skin = new SkinClient(host.createWorker, (answer) => this.adopt(answer), () => this.softly.failed(this.shownKey));
    this.stageElement = document.getElementById('stage')!;
    this.createControls();
    this.list = new PotatoList(this.panel, {
      label: (kind) => TAB_LABELS[kind as PotatoKind],
      face: (kind) => potatoPictureNow(kind as PotatoKind, this.speciesOf(kind as PotatoKind)[0]),
      sections: (kind) => sectionsOf(this.speciesOf(kind as PotatoKind), (id) => catalog[id].group, GROUPS).map(({ group, items }) => ({
        group: { label: group, face: () => faceOf(group) },
        items: items.map((id) => ({ id, name: catalog[id].label })),
      })),
      picture: (kind, entry) => potatoPicture(kind as PotatoKind, entry as SpeciesId),
      pick: (kind, entry) => this.addByTap(kind as PotatoKind, entry as SpeciesId),
      grab: (kind, entry, x, y, touch) => this.grabNew(kind as PotatoKind, entry as SpeciesId, x, y, touch),
    });
    this.bindPointers();
  }

  // --- what the game asks -----------------------------------------------------

  /** Wakes the loudspeaker for the skeleton, which snaps like rubber; its first sound would come too late otherwise. */
  wake(): void {
    this.sound.unlock();
  }

  /** `strength` from 0 to 1: how far the rubber was pulled. */
  boing(strength: number): void {
    this.sound.unlock();
    this.sound.play('boing', 0.5 + 1.9 * strength);
  }

  /** `strength` from 0 to 1: how much clay a stroke has moved. */
  squelch(strength: number): void {
    const step = Math.round(Math.min(1, Math.max(0, strength)) * KNEAD_STEPS);
    this.sound.unlock();
    this.sound.playOwn(`knead${step}`, () => knead(step / KNEAD_STEPS));
  }

  get isOpen(): boolean {
    return this.open;
  }

  get isTrying(): boolean {
    return this.open && this.trying;
  }

  get isStanding(): boolean {
    return this.open && this.standing;
  }

  // --- the creature in the normal mode of the game -----------------------------

  /** The plan as it is built right now. */
  get plan(): PotatoPlan {
    return this.ws.plan;
  }

  get canUndo(): boolean {
    return this.ws.canUndo;
  }

  /** What is shown right now: the grown skin if it is there, else the one with plugs. */
  get shown(): { build: PotatoBuild; actor: PotatoActor } | null {
    return this.live;
  }

  /** Takes the creature of the workshop over into the normal mode: it stands in the chosen surroundings with the bars of an animal. */
  stand(): void {
    if (this.ws.settled.parts.length === 0 || (this.open && this.standing)) return;
    const fresh = !this.open || !this.standing;
    this.standing = true;
    if (!this.open) this.enter();
    else if (!this.trying) this.setTrying(true);
    else {
      this.sync();
      this.reframe('force');
    }
    saveOpen(this.host.storage, true, true);
    document.body.classList.add('potato-standing');
    this.sync();
    this.host.stood?.(fresh);
    this.host.changed();
  }

  /** The game around has changed: the way into the workshop for its animal appears or goes. */
  offer(): void {
    if (!this.open && this.tryBar.hidden === (this.host.offers?.() === true)) this.sync();
  }

  /** Back to building, with everything that was changed outside. */
  toWorkshop(): void {
    if (!this.open || !this.standing) return;
    this.host.leaving?.();
    this.standing = false;
    this.performer.resting = false;
    document.body.classList.remove('potato-standing');
    saveOpen(this.host.storage, true, false);
    if (this.mainStale) this.renew();
    this.setTrying(false);
    this.host.changed();
  }

  /** A changed plan as a step that can be taken back, also in the workshop. */
  change(plan: PotatoPlan, text: string): void {
    if (!this.open) return;
    this.ws.commit(prunePlan(plan));
    this.changed(text);
  }

  undo(): void {
    if (this.open) this.step(this.ws.undo(), 'Zurückgenommen');
  }

  /** Other joints and weights. They need no new skin, so this may happen in every picture; `done` keeps them. */
  pose({ pose, weights }: Pick<PotatoPlan, 'pose' | 'weights'>, done: boolean): void {
    if (!this.open) return;
    for (const shown of [this.main, this.soft]) {
      if (!shown) continue;
      if (JSON.stringify(shown.actor.poser.weights ?? {}) !== JSON.stringify(weights ?? {})) shown.actor.reweigh(weights, pose);
      else shown.actor.poser.setPosture(pose);
    }
    if (!done) return;
    this.ws.commit(prunePlan(withExtras(this.ws.plan, { pose: tidyPlanPose(pose), weights: tidyPlanWeights(weights), kneading: this.ws.plan.kneading })));
    saveWorkshop(this.host.storage, this.ws.memory);
    this.sync();
  }

  /** The skin that is shown has been kneaded by hand already; this keeps the clay. */
  kneaded(clay: Clay): void {
    if (!this.open) return;
    const { plan } = this.ws;
    this.ws.commit(prunePlan(withExtras(plan, { pose: plan.pose, weights: plan.weights, kneading: tidyKneading(clay) })));
    saveWorkshop(this.host.storage, this.ws.memory);
    this.shownKey = this.keyOf(this.ws.plan);
    if (this.soft) this.mainStale = true;
    // A grown skin that is on its way does not know this clay; it is ordered again.
    else this.bump();
    // The skeleton of what is shown tells the next kneader which clay the skin has.
    for (const shown of [this.main, this.soft]) if (shown) shown.build.skeleton.plan = this.ws.plan;
    this.sync();
  }

  /** The creature stands still, as an animal does while one of its parts is chosen. */
  set resting(on: boolean) {
    this.performer.resting = on;
  }

  /** Builds everything anew, whatever is shown. */
  private renew(): void {
    this.mainStale = false;
    this.shownKey = '';
    this.show();
  }

  /** Skins only differ by what is built and kneaded; joints and weights move the same skin. */
  private keyOf(plan: PotatoPlan): string {
    const { mode, level } = this.host.quality();
    return `${mode}${level}${JSON.stringify(withExtras(plan, { kneading: plan.kneading }))}`;
  }

  // --- names, lists and what comes from somebody else ---------------------------

  /** The creature on the workbench; null while the mode is closed or nothing stands there. */
  get current(): OwnPotato | null {
    const plan = this.ws.settled;
    return this.open && plan.parts.length > 0 ? { plan, name: this.ws.name } : null;
  }

  setName(name: string | null): void {
    this.ws.name = name;
    saveWorkshop(this.host.storage, this.ws.memory);
  }

  /** Creatures that were replaced, overwritten or deleted and are neither saved nor on the workbench, the newest first. */
  get kept(): OwnPotato[] {
    const own = this.ws.settled;
    return this.shelf.list().filter(({ plan }) => !isSamePlan(plan, own) && !this.host.isSaved(plan));
  }

  /** Keeps a creature that has left the list of own animals. */
  keep(own: OwnPotato): void {
    if (!isSamePlan(own.plan, this.ws.settled) && !this.host.isSaved(own.plan)) this.shelf.keep(own);
  }

  /** Puts a creature onto the workbench and opens the workshop. The one that lies there is kept, and one step back brings it back as well. */
  take({ plan, name }: OwnPotato, text: string, outside = false): void {
    this.finishWheel();
    this.land();
    this.dropHand();
    if (this.trying && !this.standing) this.setTrying(false);
    const before = { plan: this.ws.settled, name: this.ws.name };
    const replaces = before.plan.parts.length > 0 && !isSamePlan(before.plan, plan);
    if (replaces && !this.host.isSaved(before.plan)) this.shelf.keep(before);
    this.shelf.drop(plan);
    this.ws.load(plan, name);
    const kept = saveWorkshop(this.host.storage, this.ws.memory);
    // It opens where the game is: in the normal mode it stands there, in the workshop it lies on the bench.
    const stands = outside || this.isStanding;
    saveOpen(this.host.storage, true, stands);
    if (!this.open) {
      // Before the first animal is there, `resume` opens the mode.
      if (this.host.isReady()) stands ? this.stand() : this.enter();
    } else {
      this.changed(text);
      this.reframe('force');
    }
    this.tell(`${text}${replaces ? ' Dein Wesen von vorhin kommt mit „Rückgängig“ wieder.' : ''}${kept ? '' : ' Dein Gerät kann es sich nicht merken, es bleibt nur bis zum Schließen.'}`);
  }

  setMotion(motion: Motion): void {
    this.performer.motion = motion;
    this.performer.paused = false;
  }

  get motion(): Motion {
    return this.performer.motion;
  }

  get paused(): boolean {
    return this.performer.paused;
  }

  set paused(on: boolean) {
    this.performer.paused = on;
  }

  /** The stage draws in another style: the same skins get other materials. */
  relook(): void {
    if (!this.open) return;
    const again = (shown: Shown | null): Shown | null => {
      if (!shown) return null;
      this.free(shown);
      return this.make(shown.build);
    };
    this.main = again(this.main);
    this.soft = again(this.soft);
    if (this.main) this.main.actor.group.visible = this.soft === null;
    this.introduce();
  }

  /** Tells the stage which creature it shows, for water, shadow and the flat look. */
  private introduce(): void {
    const actor = this.isTrying ? this.live?.actor ?? null : null;
    if (actor === this.guest) return;
    this.guest = actor;
    this.host.stage().setGuest(actor && guestOf(actor, this.performer.follow));
  }

  /** Things that the back button closes one after the other. */
  get openThings(): number {
    // A creature in the normal mode is nothing that a step back closes.
    if (this.standing) return 0;
    return this.open ? 1 + (this.trying ? 1 : 0) + (!this.trying && this.ws.selected ? 1 : 0) : 0;
  }

  /** Room that the bars of the mode cover at the bottom and at the left of the picture. */
  get insets(): { bottom: number; left: number } | null {
    // While it is tried out, the creature has the same bars as an animal.
    if (!this.open || this.trying) return null;
    const bar = this.panel.getBoundingClientRect();
    // On a low screen the list stands at the side.
    const side = bar.height > window.innerHeight * 0.8;
    return side ? { bottom: 0, left: bar.right } : { bottom: Math.max(0, window.innerHeight - bar.top), left: 0 };
  }

  /** The motion of the creature while it is tried out, for the ground that passes below it. */
  get motionState(): MotionState | null {
    return this.open ? this.performer.state : null;
  }

  get debug() {
    const { ws, main, soft, hand } = this;
    return {
      open: this.open, trying: this.trying, own: this.standing, bent: Object.keys(ws.plan.pose ?? {}).length, weighed: Object.keys(ws.plan.weights ?? {}).length, strokes: ws.plan.kneading?.length ?? 0, motion: this.motion, paused: this.paused, joint: this.joint, name: ws.name, kept: this.shelf.list().length, state: { ground: this.performer.state.ground, time: this.performer.state.time }, parts: ws.plan.parts.length, pieces: ws.pieces, holes: ws.plan.holes?.length ?? 0,
      selected: ws.selected, both: ws.both, held: hand ? hand.held.parts[0].id : null, snap: hand?.snap ? hand.snap.on : null, via: hand?.snap?.viaHole ?? null, overList: hand?.overList ?? false,
      shown: soft ? 'soft' : main ? 'plugged' : 'none', waiting: this.softly.waiting || this.skin.busy, triangles: (soft ?? main)?.build.triangles ?? 0,
      canUndo: ws.canUndo, canRedo: ws.canRedo, sounds: [...this.sound.played], audio: this.sound.state, times: { ...this.times }, flights: this.flights.length,
      kind: this.list.kind, pictures: this.list.shownPictures.length, plan: ws.plan, lift: this.lift,
      standing: this.live ? { lift: this.live.actor.poser.stand.lift, lying: this.live.actor.poser.stand.lying, tipped: this.live.actor.poser.stand.tipped, legs: this.live.actor.poser.legs.filter((leg) => leg.carries).length } : null,
      /** Places on the screen, for tests that pull with a finger. */
      pinching: this.pinch?.part ?? null, fingers: this.fingersDown.count + (this.press ? 1 : 0),
      screen: (id: string) => this.screenOf(id),
      under: (x: number, y: number) => this.partUnder(x, y),
      choose: (id: string | null) => this.select(id),
      holeScreen: () => (main?.build.skeleton.holes ?? []).map((hole) => ({ id: hole.id, ...this.project(hole.at) })),
    };
  }

  /** Called once the game has shown its first animal: goes on where a reload has interrupted. */
  resume(): void {
    if (!loadOpen(this.host.storage)) return;
    if (loadStanding(this.host.storage) && this.ws.settled.parts.length > 0) this.stand();
    else this.enter();
  }

  enter(): void {
    if (this.open) return;
    this.host.enter();
    this.open = true;
    this.letGo();
    this.trying = false;
    // The workshop stands on the plain meadow, in 3D.
    this.host.outdoors(false);
    this.performer.forget();
    saveOpen(this.host.storage, true, this.standing);
    document.body.classList.add('potato');
    this.shownKey = '';
    this.show();
    this.layout = '';
    this.sync();
    this.list.reveal();
    const rig = this.host.rig();
    rig?.setClearance(() => Infinity);
    const fit = this.fit();
    this.framed = fit.distance;
    rig?.glideTo({ ...fit, azimuth: 0.7, polar: 1.32 });
    this.warm();
    if (this.standing) this.setTrying(true);
  }

  close(): void {
    if (!this.open) return;
    if (this.standing) this.host.leaving?.();
    this.finishWheel();
    this.land();
    this.dropHand();
    this.open = false;
    const outside = this.trying;
    this.trying = this.standing = this.mainStale = false;
    this.risen = null;
    this.performer.resting = false;
    this.performer.forget();
    this.introduce();
    if (outside) this.host.outdoors(false);
    this.holing = false;
    window.clearTimeout(this.warming);
    saveOpen(this.host.storage, false);
    document.body.classList.remove('potato', 'potato-trying', 'potato-standing', 'potato-side', 'potato-narrow');
    this.unshow();
    this.skin.dispose();
    clearPieceCache();
    this.host.restore();
    this.layout = '';
    this.sync();
    document.body.style.removeProperty('--potato-bottom');
    document.body.style.removeProperty('--potato-left');
  }

  /** What Escape and the back button do. False if nothing of the mode was open. */
  closeTop(): boolean {
    if (!this.open || this.standing) return false;
    if (this.trying) this.setTrying(false);
    else if (this.ws.selected) this.select(null);
    else this.close();
    return true;
  }

  /** The stage is a new one: everything is shown again with its materials. */
  restage(): boolean {
    if (!this.open) return false;
    this.land();
    this.dropHand();
    this.unshow();
    this.guest = null;
    this.show();
    this.introduce();
    return true;
  }

  resized(): void {
    if (!this.open) return;
    this.sync();
    this.list.reveal();
  }

  /** View that shows the whole creature. */
  whole(): View | null {
    return this.open ? this.fit() : null;
  }

  /** The camera follows a creature that flies or hops. */
  seen(view: View): View {
    if (!this.isTrying) return view;
    const room = this.live?.actor.poser.figure.room ?? 1;
    return { ...view, distance: view.distance * room, target: this.w.copy(view.target).add(this.performer.follow) };
  }

  /** Where dust appears: at the hole in which a part has just snapped. */
  dustPoint(): { x: number; y: number; metre: number } | null {
    return this.spark ? this.host.stage().projectWorld(this.v.copy(this.spark.at)) : null;
  }

  frame(dt: number): void {
    if (!this.open) return;
    this.clock += dt * 1000;
    const { hand } = this;
    if (this.spark && this.clock > this.spark.until) {
      this.spark = null;
      this.host.dust.reveal();
    }
    const step = this.wheel.due(performance.now());
    if (step && !this.hand) this.commitTweak(step.part, step.factor, 0);
    // Whatever has taken the soft skin away: once all hands are off, it is ordered again.
    if (this.softly.tick(this.clock, { wanted: this.joint === 'soft' && this.main !== null, shown: this.soft !== null, busy: this.busy, working: this.skin.busy, key: this.shownKey })) this.orderSoft();
    const { live, performer } = this;
    if (this.trying) {
      performer.advance(dt, live?.actor ?? null);
      this.introduce();
      if (live) {
        // In the skeleton mode the creature breathes less, and holds its breath while a finger pulls.
        const stage = this.host.stage();
        const { poser } = live.actor;
        const idle = this.standing ? stage.idle : 1;
        if (!stage.held && poser.ease !== idle) poser.ease = Math.abs(idle - poser.ease) < 0.004 ? idle : poser.ease + (idle - poser.ease) * 0.12;
        performer.show(live.actor, stage.terrain, this.lift);
        if (this.standing && performer.rising >= 1 && this.risen !== live.actor && !performer.resting) {
          // Now it is known how it really stands, which may be higher than it was built.
          this.risen = live.actor;
          this.reframe('follow');
        }
      }
    } else if (live) {
      live.actor.poser.frozen = true;
      live.actor.group.position.y = this.lift;
      live.actor.update(performer.state);
    }
    if (hand) this.carry(hand, dt);
    this.fly(dt);
    this.drawRings();
  }

  // --- controls ---------------------------------------------------------------

  private createControls(): void {
    const { panel, tools, partTools, tryBar, glow, invite, note, status } = this;
    panel.setAttribute('role', 'region');
    panel.setAttribute('aria-label', 'Teile zum Bauen');
    tools.setAttribute('role', 'group');
    tools.setAttribute('aria-label', 'Werkzeuge');
    tools.append(
      button('potato-undo', 'Rückgängig', 'undo'),
      button('potato-redo', 'Nochmal', 'redo'),
      button('potato-hole', 'Loch setzen', 'hole'),
      button('potato-both', 'Beide Seiten', 'bothSides'),
      button('potato-next', 'Nächstes Teil wählen', 'next'),
      button('potato-clear', 'Neu anfangen', 'startOver'),
      button('potato-go', 'Ausprobieren', 'tryOut', 'Los!'),
      button('potato-take', 'Übernehmen: im normalen Modus weitermachen', 'takeOver', 'Über\u00adnehmen'),
    );
    partTools.setAttribute('role', 'group');
    partTools.setAttribute('aria-label', 'Gewähltes Teil');
    partTools.append(
      button('potato-smaller', 'Kleiner', 'smaller'),
      button('potato-larger', 'Größer', 'larger'),
      button('potato-left', 'Nach links drehen', 'turnLeft'),
      button('potato-right', 'Nach rechts drehen', 'turnRight'),
      button('potato-away', 'Weglegen', 'remove'),
    );
    tryBar.append(button('potato-build', 'Weiterbauen', 'wrench', 'Bauen'), button('potato-adopt', 'Übernehmen: im normalen Modus weitermachen', 'takeOver', 'Über\u00adnehmen'));
    glow.setAttribute('aria-hidden', 'true');
    invite.innerHTML = '<span class="spot"></span><span class="arrow"></span><strong>Zieh einen Bauch hierher!</strong>';
    // The same build as the hints of the game: it is read out by `#spoken` and goes softly on its own.
    const close = document.createElement('button');
    close.setAttribute('aria-label', 'Hinweis schließen');
    close.append(iconOf('close'));
    close.addEventListener('click', () => this.hint.hide());
    note.append(document.createElement('p'), close);
    note.hidden = true;
    status.setAttribute('role', 'status');
    status.setAttribute('aria-live', 'polite');
    for (const element of [panel, tools, partTools, tryBar, glow, invite]) element.hidden = true;
    const anchor = document.getElementById('motion') ?? this.stageElement;
    anchor.before(glow, invite, panel, tools, partTools, note, status);
    // The bar with motions and pause is that of the animals; only the way back to building is new.
    anchor.prepend(tryBar);

    const on = (id: string, act: () => void) => document.getElementById(id)!.addEventListener('click', () => {
      if (!this.open) return;
      this.sound.unlock();
      this.finishWheel();
      this.land();
      act();
    });
    on('potato-undo', () => this.step(this.ws.undo(), 'Zurückgenommen'));
    on('potato-redo', () => this.step(this.ws.redo(), 'Wiederhergestellt'));
    on('potato-both', () => {
      const part = this.ws.plan.parts.find((other) => other.id === this.ws.selected);
      if (part?.on !== undefined && this.ws.twinned(part.on)) {
        // Its carrier stands on both sides, and so does everything on it.
        this.say('Das Teil ist schon auf beiden Seiten.');
        return;
      }
      this.ws.setBoth(part && part.on !== undefined ? part.mirror !== true : !this.ws.both);
      this.changed(this.ws.both ? 'Beide Seiten an' : 'Beide Seiten aus');
    });
    on('potato-next', () => this.selectNext());
    on('potato-clear', () => {
      this.ws.clear();
      this.changed('Alles weggeräumt. Mit Zurück kommt es wieder.');
    });
    on('potato-go', () => this.setTrying(true));
    on('potato-build', () => (this.standing ? this.toWorkshop() : this.setTrying(false)));
    // The same button takes an animal along while the workshop is closed.
    document.getElementById('potato-build')!.addEventListener('click', () => {
      if (this.open || !this.host.offers?.()) return;
      this.sound.unlock();
      this.host.bench?.();
    });
    on('potato-take', () => this.stand());
    on('potato-adopt', () => this.stand());
    on('potato-smaller', () => this.tweak(1 / SIZE_STEP, 0));
    on('potato-larger', () => this.tweak(SIZE_STEP, 0));
    on('potato-left', () => this.tweak(1, -TURN_STEP));
    on('potato-right', () => this.tweak(1, TURN_STEP));
    on('potato-away', () => {
      const id = this.ws.selected;
      if (!id) return;
      const root = this.ws.plan.parts[0]?.id === id;
      if (root) this.ws.clear();
      else this.ws.remove(id);
      this.sound.play('smack', 1);
      this.changed('Weggelegt');
    });
    this.bindHoleButton(document.getElementById('potato-hole')!);

    // The settings of the game get the two choices of the mode.
    const settings = document.getElementById('settings');
    const fieldset = document.createElement('fieldset');
    fieldset.id = 'potato-settings';
    fieldset.innerHTML = `<legend>Kartoffel: Verbindungen</legend><div class="segments">
      <label><input type="radio" name="potato-joint" value="soft" /><span>Verwachsen</span></label>
      <label><input type="radio" name="potato-joint" value="plugged" /><span>Gesteckt</span></label></div>
      <label class="check"><input id="potato-sound" type="checkbox" /> Töne</label>`;
    (settings?.querySelector('.slider') ?? settings?.lastElementChild)?.before(fieldset);
    for (const input of fieldset.querySelectorAll<HTMLInputElement>('[name=potato-joint]')) {
      input.checked = input.value === this.joint;
      input.addEventListener('change', () => input.checked && this.setJoint(input.value as Joint));
    }
    const sound = fieldset.querySelector<HTMLInputElement>('#potato-sound')!;
    sound.checked = this.sound.on;
    sound.addEventListener('change', () => {
      this.sound.on = sound.checked;
      saveSound(this.host.storage, sound.checked);
      if (sound.checked) {
        this.sound.unlock();
        this.sound.play('plop', 1);
      }
    });
    window.addEventListener('keydown', (event) => {
      if (!this.open || this.trying || !(event.ctrlKey || event.metaKey) || event.altKey) return;
      const key = event.key.toLowerCase();
      if (key !== 'z' && key !== 'y') return;
      if ((event.target as HTMLElement | null)?.closest?.('input, textarea')) return;
      event.preventDefault();
      this.finishWheel();
      // A part in a hand goes back first; the step before it is what is taken back.
      if (this.hand) this.release(this.hand.x, this.hand.y, true);
      this.land();
      if (key === 'y' || event.shiftKey) this.step(this.ws.redo(), 'Wiederhergestellt');
      else this.step(this.ws.undo(), 'Zurückgenommen');
    });
  }

  private setJoint(joint: Joint): void {
    this.joint = joint;
    saveJoint(this.host.storage, joint);
    if (!this.open) return;
    this.harden();
    this.bump();
  }

  private say(text: string): void {
    this.status.textContent = text;
  }

  private sync(): void {
    const { ws, open, trying } = this;
    const empty = ws.plan.parts.length === 0;
    this.panel.hidden = !open || trying;
    this.tools.hidden = !open || trying;
    const offered = !open && this.host.offers?.() === true;
    this.tryBar.hidden = open ? !trying : !offered;
    this.glow.hidden = !open || trying;
    this.invite.hidden = !open || trying || this.ws.settled.parts.length > 0;
    this.partTools.hidden = !open || trying || !ws.selected;
    if (!open) this.hint.hide();
    document.body.classList.toggle('potato-trying', open && trying);
    document.body.classList.toggle('potato-standing', open && this.standing);
    const [build, adopt] = [document.getElementById('potato-build')!, document.getElementById('potato-adopt')!];
    adopt.hidden = this.standing || !open;
    const way = this.standing || !open ? 'Werkstatt' : 'Bauen';
    const title = !open ? 'In die Werkstatt: dein Tier als Wesen weiterbauen' : this.standing ? 'Zurück in die Werkstatt' : 'Weiterbauen';
    if (build.querySelector('span')!.textContent !== way || build.title !== title) {
      build.querySelector('span')!.textContent = way;
      build.title = title;
      build.setAttribute('aria-label', title);
    }
    if (!open) {
      if (this.layout !== 'closed') {
        this.layout = 'closed';
        this.host.changed();
      }
      return;
    }
    const set = (id: string, disabled: boolean) => ((document.getElementById(id) as HTMLButtonElement).disabled = disabled);
    set('potato-undo', !ws.canUndo);
    set('potato-redo', !ws.canRedo);
    set('potato-clear', empty);
    set('potato-go', empty);
    set('potato-take', empty);
    set('potato-hole', empty);
    set('potato-next', empty);
    document.getElementById('potato-both')!.setAttribute('aria-pressed', String(this.bothShown));
    document.getElementById('potato-hole')!.setAttribute('aria-pressed', String(this.holing));
    const part = ws.plan.parts.find((other) => other.id === ws.selected);
    if (part) {
      const root = part.on === undefined;
      const size = part.scale ?? 1;
      set('potato-smaller', size <= MIN_SCALE + 1e-6);
      set('potato-larger', size >= MAX_SCALE - 1e-6);
      set('potato-left', root);
      set('potato-right', root);
      this.partTools.setAttribute('aria-label', `Gewählt: ${this.nameOf(part.id)}`);
    }
    this.list.setKinds(empty ? ['body'] : ORDER.filter((kind) => this.speciesOf(kind).length > 0));
    // Read after the bars have their places.
    const insets = this.insets ?? { bottom: 0, left: 0 };
    document.body.classList.toggle('potato-side', insets.left > 0);
    // Both rows of tools only fit beside each other on a wide picture.
    document.body.classList.toggle('potato-narrow', window.innerWidth - insets.left < 640);
    document.body.style.setProperty('--potato-bottom', `${Math.round(insets.bottom)}px`);
    document.body.style.setProperty('--potato-left', `${Math.round(insets.left)}px`);
    const layout = `${this.openThings} ${Math.round(insets.bottom)} ${Math.round(insets.left)}`;
    if (layout !== this.layout) {
      this.layout = layout;
      this.host.changed();
    }
  }
  private layout = '';

  /** The switch shows what holds for the chosen part, or for the next new one. */
  private get bothShown(): boolean {
    const part = this.ws.plan.parts.find((other) => other.id === this.ws.selected);
    return part && part.on !== undefined ? this.ws.twinned(part.id) : this.ws.both;
  }

  private nameOf(id: string): string {
    const part = this.ws.plan.parts.find((other) => other.id === id);
    return part ? `${KIND_LABELS[part.kind]} ${catalog[part.species].label}` : '';
  }

  /** Species that have such a part. Asking builds their animals, which `warm` does bit by bit beforehand. */
  private speciesOf(kind: PotatoKind): SpeciesId[] {
    let list = this.offered.get(kind);
    if (!list) {
      list = ALWAYS.includes(kind) ? [...SPECIES_IDS] : SPECIES_IDS.filter((id) => pieceDef(kind, id) !== null);
      this.offered.set(kind, list);
    }
    return list;
  }

  /** Builds the animals whose parts the list offers, a few at a time, before anybody asks for them. */
  private warm(): void {
    let next = 0;
    const some = () => {
      if (!this.open) return;
      const until = performance.now() + 6;
      while (next < SPECIES_IDS.length && performance.now() < until) {
        for (const kind of ORDER) if (!ALWAYS.includes(kind)) pieceDef(kind, SPECIES_IDS[next], false);
        next++;
      }
      if (next < SPECIES_IDS.length) this.warming = window.setTimeout(some, 30);
    };
    this.warming = window.setTimeout(some, 200);
  }

  // --- showing ----------------------------------------------------------------

  /** The creature that is visible. */
  private get live(): Shown | null {
    return this.soft ?? this.main;
  }

  /** Something is going on with fingers that the soft skin must not interrupt. */
  private get busy(): boolean {
    return this.hand !== null || this.pinch !== null || this.press !== null || this.holeDrag !== null || this.flights.length > 0 || this.wheel.pending;
  }

  private make(build: PotatoBuild): Shown {
    const { scene, materials, shadows, look } = this.host.stage().workbench(build.skeleton.surfaces);
    const geometry = potatoGeometry(build, look);
    const actor = new PotatoActor(build, geometry, materials, shadows);
    actor.poser.frozen = true;
    scene.add(actor.group);
    return { build, geometry, actor };
  }

  private free(shown: Shown | null): void {
    shown?.actor.dispose();
    shown?.geometry.dispose();
  }

  private unshow(): void {
    this.free(this.main);
    this.free(this.soft);
    this.main = this.soft = null;
    this.shownKey = '';
    this.softly.stop();
    this.skin.forget();
  }

  /** Shows the plan as it is now: with plugs at once, grown together a moment later. */
  private show(): void {
    if (!this.open) return;
    const { plan } = this.ws;
    const { mode, level } = this.host.quality();
    const key = this.keyOf(plan);
    if (key === this.shownKey) {
      this.main?.actor.settle();
      // The same skin with other joints or weights.
      for (const shown of [this.main, this.soft]) {
        if (!shown) continue;
        shown.build.skeleton.plan = plan;
        if (JSON.stringify(shown.actor.poser.weights ?? {}) !== JSON.stringify(plan.weights ?? {})) shown.actor.reweigh(plan.weights, plan.pose);
        else shown.actor.poser.setPosture(plan.pose);
      }
      // Nothing has changed; if a part in a hand has taken the soft skin away, `frame` orders it again.
      return;
    }
    this.unshow();
    this.shownKey = key;
    this.mainStale = false;
    if (plan.parts.length === 0) {
      this.lift = 0;
      this.host.rebuilt?.();
      return;
    }
    const started = performance.now();
    this.main = this.make(buildPotato({ plan, joint: 'plugged', mode, level }));
    this.times.build = performance.now() - started;
    this.lift = this.liftOf(this.main.build);
    this.bump();
    this.introduce();
    this.host.rebuilt?.();
  }

  /** The soft skin is wanted once nothing has changed for a moment. */
  private bump(): void {
    this.skin.forget();
    this.softly.bump(this.clock, this.joint === 'soft' && this.main !== null);
  }

  private orderSoft(): void {
    const { mode, level } = this.host.quality();
    this.softStarted = performance.now();
    this.softClay = JSON.stringify(this.ws.plan.kneading ?? []);
    this.skin.request({ plan: this.ws.plan, joint: 'soft', mode, level });
  }
  private softStarted = 0;

  private adopt(answer: Parameters<typeof adoptSkin>[1]): void {
    if (!this.open || !this.main || !this.softly.awaits(this.shownKey) || this.joint !== 'soft') return;
    if (this.busy) {
      // Somebody is building again; the skin comes once they have finished.
      this.bump();
      return;
    }
    if (this.softClay !== JSON.stringify(this.ws.plan.kneading ?? [])) {
      // Kneaded while the skin grew: it is ordered again with the clay of now.
      this.bump();
      return;
    }
    const build = adoptSkin(this.ws.plan, answer);
    if (!build) return this.softly.failed(this.shownKey);
    this.times.soft = performance.now() - this.softStarted;
    this.host.fade();
    this.free(this.soft);
    this.soft = this.make(build);
    this.soft.actor.poser.frozen = !this.trying;
    this.main.actor.group.visible = false;
    this.mainStale = false;
    this.introduce();
    this.host.rebuilt?.();
  }

  /** Back to the creature with plugs, which reacts at once. */
  private harden(): void {
    if (this.mainStale) return this.renew();
    if (this.soft) {
      this.free(this.soft);
      this.soft = null;
    }
    if (this.main) this.main.actor.group.visible = true;
    this.softly.stop();
    this.skin.forget();
    this.introduce();
    this.host.rebuilt?.();
  }

  private liftOf(build: PotatoBuild): number {
    let low = Infinity;
    for (const piece of build.skeleton.pieces) low = Math.min(low, this.centreOf(piece, this.v).y - piece.def.reach * piece.scale * 0.8);
    return Number.isFinite(low) ? Math.max(0, 0.03 - low) : 0;
  }

  private centreOf(piece: Piece, out: Vector3): Vector3 {
    const { def } = piece;
    return out.set(def.center[0] - def.plug[0], def.center[1] - def.plug[1], def.center[2] - def.plug[2]).multiplyScalar(piece.scale).applyQuaternion(quat(piece.turn)).add(this.w.set(...piece.origin));
  }

  /** Box around everything of a piece that can be seen, in the built creature. */
  private boxOf(piece: Piece, min: Vector3, max: Vector3): void {
    const grow = (p: Vec3, radius: number) => {
      const at = toWorld(piece, p);
      min.min(this.v.set(at[0] - radius, at[1] - radius, at[2] - radius));
      max.max(this.v.set(at[0] + radius, at[1] + radius, at[2] + radius));
    };
    for (const shape of piece.def.view.shapes) {
      const radius = Math.max(...shape.radii) * piece.scale;
      if (shape.kind === 'capsule') {
        grow(shape.from, radius);
        grow(shape.to, radius);
      } else grow(shape.center, radius);
    }
    for (const p of piece.def.outline) grow(p, 0.02);
    if (piece.def.view.shapes.length === 0 && piece.def.outline.length === 0) grow(piece.def.center, piece.def.reach * piece.scale * 0.6);
  }

  private fit(): View {
    const goal = this.host.rig()?.goal;
    const [azimuth, polar] = [goal?.azimuth ?? 0.7, goal?.polar ?? 1.32];
    const build = this.main?.build;
    if (!build) return { target: new Vector3(0, 0.9, 0), distance: fitDistance(1.6, this.host.aspect()), azimuth, polar };
    const min = new Vector3(Infinity, Infinity, Infinity);
    const max = new Vector3(-Infinity, -Infinity, -Infinity);
    for (const piece of build.skeleton.pieces) this.boxOf(piece, min, max);
    const lift = this.trying ? this.live?.actor.poser.stand.lift ?? 0 : this.lift;
    min.y += lift;
    max.y += lift;
    // In the normal mode joints may be bent and legs of very different length let it rear up: what counts is where its bones are.
    const poser = this.standing ? this.live?.actor.poser : null;
    if (poser && this.performer.rising >= 1) {
      for (const piece of this.live!.build.skeleton.pieces) {
        const radius = piece.def.reach * piece.scale * 0.4;
        for (const bone of [piece.core, ...piece.bones]) {
          const at = poser.worldPosition[bone];
          if (!at) continue;
          min.min(this.v.set(at.x - radius, Math.max(0, at.y - radius), at.z - radius));
          max.max(this.v.set(at.x + radius, at.y + radius, at.z + radius));
        }
      }
    }
    const target = min.clone().add(max).multiplyScalar(0.5);
    // The corners of the box are empty, so the ball may be smaller than the box; while building there is room for the next part.
    const radius = Math.max(0.7, (min.distanceTo(max) / 2) * (this.trying ? 0.9 : 0.96));
    return { target, distance: fitDistance(radius, this.host.aspect()), azimuth, polar };
  }

  /**
   * After a change the camera follows the creature calmly: it steps back when the creature has grown out of the picture
   * and comes closer again when it has become much smaller. Whoever has zoomed by hand keeps that view as long as
   * most of the creature is in the picture. `only` leaves the camera alone unless the creature has left the picture.
   */
  private reframe(how: 'follow' | 'force' | 'only' = 'follow'): void {
    const rig = this.host.rig();
    if (!rig) return;
    const fit = this.fit();
    const { goal } = rig;
    const own = this.framed > 0 && Math.abs(goal.distance - this.framed) < this.framed * 0.03;
    const ratio = fit.distance / goal.distance;
    const aside = fit.target.distanceTo(goal.target) / goal.distance;
    const far = ratio > 1.3 || aside > 0.3;
    const move = how === 'force' || far || (how === 'follow' && own && (ratio > 1.1 || ratio < 0.72 || aside > 0.16));
    if (!move) return;
    // Out of the picture after a zoom by hand: only as far back as needed.
    const distance = how === 'force' || own ? fit.distance : Math.max(fit.distance, goal.distance);
    if (how === 'force' || own) this.framed = distance;
    rig.glideTo(this.trying ? this.host.seen({ ...fit, distance }) : { ...fit, distance });
  }

  /** A step of the workshop is done: show, remember, tell. */
  private changed(text = '', hint = false, frame: 'follow' | 'only' = 'follow'): void {
    if (!this.open) return;
    this.show();
    const kept = saveWorkshop(this.host.storage, this.ws.memory);
    this.sync();
    if (text) this.say(text);
    if (hint) this.warn();
    else if (!kept && !this.fullTold) {
      // Once is enough: nobody can do anything about it while building.
      this.fullTold = true;
      this.tell('Dein Gerät kann sich gerade nichts merken. Bau ruhig weiter! Nur nach dem Schließen ist dein Wesen dann weg.', PROBLEM_TIME);
    }
    this.reframe(frame);
  }

  private step(done: boolean, text: string): void {
    if (!done) return;
    this.changed(text);
  }

  private warn(): void {
    this.tell(`Wow, schon ${PART_HINT} Teile! Dein Wesen wird jetzt etwas gröber gezeichnet. Du kannst trotzdem weiterbauen.`);
  }

  /** A friendly note that goes away by itself, by the rules of all hints. */
  private tell(text: string, time = HINT_TIME): void {
    this.note.querySelector('p')!.textContent = text;
    this.hint.show(time, text);
  }

  private select(id: string | null): void {
    this.ws.selected = id;
    this.sync();
    if (id) this.say(`Gewählt: ${this.nameOf(id)}`);
  }

  private selectNext(): void {
    const { parts } = this.ws.plan;
    if (parts.length === 0) return;
    const index = parts.findIndex((part) => part.id === this.ws.selected);
    this.select(parts[(index + 1) % parts.length].id);
  }

  private sparkle(at: Vec3): void {
    this.spark = { at: new Vector3(at[0], at[1] + this.lift, at[2]), until: this.clock + 180 };
    this.host.dust.cover('part');
  }

  // --- geometry ---------------------------------------------------------------

  /** Line of sight below a place on the screen, in the coordinates in which the creature was built. */
  private ray(x: number, y: number): Ray | null {
    const stage = this.host.stage();
    const rig = this.host.rig();
    if (!rig) return null;
    const { eye } = stage;
    const point = stage.under(x, y, rig.view.target, false, this.v);
    if (!point) return null;
    return { from: [eye.x, eye.y - this.lift, eye.z], dir: [point.x - eye.x, point.y - eye.y, point.z - eye.z] };
  }

  /** Point below a place on the screen, as far away as the creature. */
  private pointAt(x: number, y: number, out: Vector3): Vector3 | null {
    const rig = this.host.rig();
    const through = this.w.copy(rig?.view.target ?? this.w.set(0, 0.9, 0));
    return rig ? this.host.stage().under(x, y, through, false, out) : null;
  }

  private project(at: Vec3): { x: number; y: number; metre: number } | null {
    return this.host.stage().projectWorld(this.v.set(at[0], at[1] + this.lift, at[2]));
  }

  private screenOf(id: string): { x: number; y: number } | null {
    const piece = this.main?.build.skeleton.pieces.find((other) => other.part.id === id);
    if (!piece) return null;
    const centre = this.centreOf(piece, new Vector3());
    return this.project([centre.x, centre.y, centre.z]);
  }

  /** Where a part goes if it is let go now. Looks around the finger if there is nothing right below it. */
  private findSnap(hand: Hand, x: number, y: number): Snap | null {
    const build = this.main?.build;
    const def = pieceDef(hand.kind, hand.held.parts[0].species);
    if (!build || !def) return null;
    // A hole whose ring is near the finger is meant, whatever lies behind it.
    let near: Snap | null = null;
    let nearest = HOLE_CATCH;
    for (const hole of build.skeleton.holes) {
      const free = build.skeleton.plan.holes?.find((other) => other.id === hole.id);
      const at = this.project(hole.at);
      const off = at ? Math.hypot(at.x - x, at.y - y) : Infinity;
      if (!free || off >= nearest || hand.except.includes(hole.piece)) continue;
      const ray = this.ray(at!.x, at!.y);
      const front = ray && pick(build, ray, { except: hand.except, details: false });
      const away = Math.hypot(hole.at[0] - (ray?.from[0] ?? 0), hole.at[1] - (ray?.from[1] ?? 0), hole.at[2] - (ray?.from[2] ?? 0));
      // Not a hole on the far side or behind another part.
      if (front && front.distance < away - 0.2) continue;
      const piece = build.skeleton.pieces[hole.piece];
      nearest = off;
      near = { on: piece.part.id, hole: { at: free.at, dir: free.dir }, turn: uprightTurn(piece, hole.dir, def), viaHole: hole.id, at: hole.at, dir: hole.dir, piece: piece.index };
    }
    if (near) return near;
    for (const [dx, dy] of AROUND) {
      const ray = this.ray(x + dx * FORGIVING, y + dy * FORGIVING);
      const snap = ray && bestSnap(build, ray, def, hand.size, hand.except);
      if (snap) return this.centred(build, hand, snap);
    }
    return null;
  }

  /**
   * What an animal has once belongs in the middle: a head or a tail that lands a hand's breadth beside it is moved there,
   * if its carrier stands in the middle itself.
   */
  private centred(build: PotatoBuild, hand: Hand, snap: Snap): Snap {
    const carrier = build.skeleton.pieces[snap.piece];
    const { at, dir } = snap.hole;
    const reach = MIDDLE * carrier.scale;
    if (isHanded(hand.kind) || snap.viaHole || carrier.mirrored || Math.abs(carrier.origin[0]) > 0.02 || Math.abs(at[0]) > reach || Math.abs(at[0]) < 1e-6) return snap;
    const flat = Math.hypot(dir[1], dir[2]);
    if (flat < 0.5) return snap;
    return { ...snap, hole: { at: [0, at[1], at[2]], dir: [0, dir[1] / flat, dir[2] / flat] }, at: [carrier.origin[0], snap.at[1], snap.at[2]], dir: [0, snap.dir[1], snap.dir[2]] };
  }

  /**
   * Turn and place of a part in a hole of the creature, and where its ring lies: for the part itself, for its mirrored copy
   * on the same carrier, or for the copy that appears on the twin of a carrier which stands on both sides.
   */
  private seatOf(hand: Hand, snap: Snap, copy: 'own' | 'mirror' | 'twin', shown: Shown): (Pose & { at: Vec3 }) | null {
    const pieces = this.main?.build.skeleton.pieces;
    const own = pieces?.[snap.piece];
    const parent = copy === 'twin' ? pieces?.find((piece) => piece.part.id === snap.on && piece.index !== snap.piece) : own;
    const first = shown.build.skeleton.pieces[0];
    if (!parent || !first) return null;
    const mirrored = copy === 'mirror';
    const carried: Hole = parent.mirrored ? { at: mirrorX(snap.hole.at), dir: mirrorX(snap.hole.dir) } : snap.hole;
    const hole = mirrored ? { at: mirrorX(carried.at), dir: mirrorX(carried.dir) } : carried;
    const seated = seat(parent, first.def, hole, snap.turn, mirrored ? !parent.mirrored : parent.mirrored);
    return { ...this.poseFor(first, seated.turn, seated.origin, hand.size), at: seated.at };
  }

  /** Where the group of a fragment has to be so that its first piece has the given turn and plug. */
  private poseFor(first: Piece, turn: readonly [number, number, number, number], origin: Vec3, size: number): Pose {
    const quaternion = quat(turn).multiply(quat(first.turn).invert());
    const position = new Vector3(...origin).sub(new Vector3(...first.origin).applyQuaternion(quaternion));
    position.y += this.lift;
    return { position, quaternion, size };
  }

  // --- hands ------------------------------------------------------------------

  private fragment(held: Held, flipped: boolean): Shown | null {
    try {
      const { mode, level } = this.host.quality();
      return this.make(buildPotato({ plan: heldPlan(held, flipped), joint: 'plugged', mode, level, fragment: true }));
    } catch {
      return null;
    }
  }

  private startHand(held: Held, x: number, y: number, touch: boolean, except: number[], home: Pose | null): Hand {
    const [first] = held.parts;
    const hand: Hand = {
      held, kind: first.kind, size: first.scale ?? 1, touch, x, y, except, flipped: isHanded(first.kind) ? false : first.flip === true, shown: null, twin: null,
      snap: null, twinAt: null, overList: false, home, pose: { position: new Vector3(), quaternion: new Quaternion(), size: 1 }, placed: false, lifted: null, since: 0, fromX: x, fromY: y,
    };
    hand.shown = this.fragment(held, hand.flipped);
    this.hand = hand;
    this.sync();
    return hand;
  }

  /** A new part comes out of the list. */
  private grabNew(kind: PotatoKind, species: SpeciesId, x: number, y: number, touch: boolean): Pull | null {
    if (!this.open || this.trying || this.hand || this.pinch || this.holeDrag) return null;
    this.sound.unlock();
    this.finishWheel();
    this.land();
    this.harden();
    const hand = this.startHand(this.ws.take(kind, species), x, y, touch, [], null);
    return {
      move: (px, py) => {
        if (this.hand === hand) [hand.x, hand.y] = [px, py];
      },
      drop: (px, py) => this.hand === hand && this.release(px, py),
      cancel: () => this.hand === hand && this.release(hand.x, hand.y, true),
    };
  }

  /** A part is pulled off the creature, with everything on it. */
  private startLift(id: string, x: number, y: number, touch: boolean, since: number, fromX = x, fromY = y): void {
    const main = this.main;
    if (!main) return;
    const started = performance.now();
    this.harden();
    const except = piecesOf(main.build.skeleton, id);
    const own = main.build.skeleton.pieces.filter((piece) => piece.part.id === id);
    const held = this.ws.lift(id);
    if (!held || own.length === 0) return;
    for (const piece of own) main.actor.adjust(piece.index, NEARLY_NOTHING);
    const hand = this.startHand(held, x, y, touch, except, null);
    hand.lifted = id;
    hand.since = since;
    [hand.fromX, hand.fromY] = [fromX, fromY];
    const first = hand.shown?.build.skeleton.pieces[0];
    if (first) hand.home = this.poseFor(first, own[0].turn, own[0].origin, 1);
    if (hand.home) {
      hand.pose.position.copy(hand.home.position);
      hand.pose.quaternion.copy(hand.home.quaternion);
      hand.placed = true;
    }
    this.sound.play('smack', hand.size);
    this.say(`${this.nameOf(id) || 'Teil'} abgenommen`);
    this.times.lift = performance.now() - started;
  }

  /** Moves the part in a hand to where the finger is, or into the hole that would take it. */
  private carry(hand: Hand, dt: number): void {
    const started = performance.now();
    const fy = hand.y - (hand.touch ? ABOVE_FINGER : 0);
    hand.overList = this.list.covers(hand.x, hand.y);
    this.list.setTarget(hand.overList);
    hand.snap = hand.overList || this.ws.plan.parts.length === 0 ? null : this.findSnap(hand, hand.x, fy);
    const first = hand.held.parts[0];
    hand.twinAt = null;
    const target: Pose = { position: new Vector3(), quaternion: new Quaternion(), size: hand.overList ? 0.6 : 1 };
    let twinPose: Pose | null = null;
    if (hand.snap) {
      const parent = this.main!.build.skeleton.pieces[hand.snap.piece];
      const flipped = isHanded(hand.kind) ? landsRight(hand.kind, hand.snap.hole) !== parent.mirrored : (first.flip === true) !== parent.mirrored;
      if (flipped !== hand.flipped) {
        // The other side has another form.
        this.free(hand.shown);
        hand.flipped = flipped;
        hand.shown = this.fragment(hand.held, flipped);
      }
      const seated = hand.shown && this.seatOf(hand, hand.snap, 'own', hand.shown);
      if (seated) {
        const out = this.v.set(...hand.snap.dir).multiplyScalar(PULLED_OUT);
        target.position.copy(seated.position).add(out);
        target.quaternion.copy(seated.quaternion);
      }
      // A carrier on both sides gets the part on both; else the part brings its own copy, unless it lands in the middle.
      const copy = this.ws.twinned(hand.snap.on) ? 'twin' : first.mirror && mirrorsApart({ mirror: true, at: hand.snap.hole.at, dir: hand.snap.hole.dir }) ? 'mirror' : null;
      if (copy) {
        hand.twin ??= this.fragment(hand.held, !hand.flipped);
        if (hand.twin && hand.twin.build.skeleton.pieces[0]?.def.flipped === hand.flipped) {
          this.free(hand.twin);
          hand.twin = this.fragment(hand.held, !hand.flipped);
        }
        const twin = hand.twin && this.seatOf(hand, hand.snap, copy, hand.twin);
        twinPose = twin;
        hand.twinAt = twin ? twin.at : null;
      }
    } else {
      const point = this.pointAt(hand.x, fy, this.v);
      const origin = hand.shown?.build.skeleton.pieces[0]?.origin ?? [0, 0, 0];
      if (point) target.position.copy(point).sub(this.w.set(...origin));
      else target.position.copy(hand.pose.position);
    }
    const k = hand.placed ? 1 - Math.exp(-dt * 26) : 1;
    hand.placed = true;
    hand.pose.position.lerp(target.position, k);
    hand.pose.quaternion.slerp(target.quaternion, k);
    hand.pose.size += (target.size - hand.pose.size) * k;
    this.place(hand.shown, hand.pose);
    if (hand.twin) {
      hand.twin.actor.group.visible = twinPose !== null;
      if (twinPose) {
        // Carriers stand in the middle or have a copy of their own: the mirror is the plane through the first belly.
        twinPose.position.add(this.v.set(-hand.snap!.dir[0], hand.snap!.dir[1], hand.snap!.dir[2]).multiplyScalar(PULLED_OUT));
        this.place(hand.twin, twinPose);
      }
    }
    this.times.snap = performance.now() - started;
  }

  private place(shown: Shown | null, pose: Pose): void {
    if (!shown) return;
    const { group } = shown.actor;
    group.position.copy(pose.position);
    group.quaternion.copy(pose.quaternion);
    group.scale.setScalar(pose.size);
    shown.actor.update(STILL);
  }

  /** The finger lets go. */
  private release(x: number, y: number, cancelled = false): void {
    const { hand, ws } = this;
    if (!hand) return;
    [hand.x, hand.y] = [x, y];
    this.carry(hand, 0);
    this.hand = null;
    this.list.setTarget(false);
    const { held, shown, twin } = hand;
    const first = held.parts[0];
    const name = `${KIND_LABELS[first.kind]} ${catalog[first.species].label}`;
    const from = { position: hand.pose.position.clone(), quaternion: hand.pose.quaternion.clone(), size: hand.pose.size };
    const fly = (to: Pose, seconds: number, done: () => void) => this.flights.push({ shown, twin, from, to, time: 0, seconds, done });
    const toList = (done: () => void) => {
      const middle = this.list.middle;
      const point = this.pointAt(middle.x, middle.y, new Vector3()) ?? from.position;
      fly({ position: point.clone(), quaternion: from.quaternion, size: 0.05 }, 0.22, done);
    };
    if (!cancelled && hand.overList) {
      ws.putAway();
      toList(() => this.changed(`${name} weggelegt`));
    } else if (!cancelled && ws.plan.parts.length === 0 && first.kind === 'body') {
      const hint = ws.drop({ on: '', hole: { at: [0, 0, 0], dir: [0, 1, 0] }, turn: 0 });
      const to = { position: new Vector3(0, shown ? this.liftOf(shown.build) : from.position.y, 0), quaternion: new Quaternion(), size: 1 };
      fly(to, 0.16, () => {
        this.changed(`${name} steht da. Jetzt kommen die anderen Teile.`, hint);
        this.sound.play('plop', hand.size);
        const root = this.main?.build.skeleton.pieces[0];
        if (root) this.sparkle(root.origin);
        this.reframe('force');
      });
    } else if (!cancelled && hand.snap) {
      const { snap } = hand;
      const seated = shown && this.seatOf(hand, snap, 'own', shown);
      const hint = ws.drop({ on: snap.on, hole: snap.hole, turn: snap.turn, viaHole: snap.viaHole });
      fly(seated ?? from, 0.11, () => {
        this.changed(`${name} angesteckt`, hint);
        this.sound.play('plop', hand.size);
        this.sparkle(snap.at);
      });
    } else if (held.from && hand.home) {
      ws.putBack();
      fly(hand.home, 0.24, () => this.changed());
      this.say(`${name} ist wieder an seinem Platz`);
    } else {
      ws.putBack();
      toList(() => this.changed());
      this.say(`${name} ist wieder in der Liste`);
    }
    this.sync();
  }

  private fly(dt: number): void {
    if (this.flights.length === 0) return;
    for (const flight of [...this.flights]) {
      flight.time += dt;
      const t = Math.min(1, flight.time / flight.seconds);
      const eased = t * t * (3 - 2 * t);
      const pose: Pose = {
        position: this.v.copy(flight.from.position).lerp(flight.to.position, eased).clone(),
        quaternion: flight.from.quaternion.clone().slerp(flight.to.quaternion, eased),
        size: flight.from.size + (flight.to.size - flight.from.size) * eased,
      };
      this.place(flight.shown, pose);
      if (flight.twin) flight.twin.actor.group.visible = false;
      if (t >= 1) this.finish(flight);
    }
  }

  private finish(flight: Flight): void {
    this.flights = this.flights.filter((other) => other !== flight);
    this.free(flight.shown);
    this.free(flight.twin);
    flight.done();
  }

  /** Everything that still flies arrives at once, before something new begins. */
  private land(): void {
    for (const flight of [...this.flights]) this.finish(flight);
  }

  /** Forgets a part in a hand without any show, when the mode is left. */
  private dropHand(): void {
    const { hand } = this;
    this.letGo();
    if (!hand) return;
    this.hand = null;
    this.free(hand.shown);
    this.free(hand.twin);
    this.ws.putBack();
    this.list.setTarget(false);
  }

  /** No finger does anything any more: what was begun is forgotten. */
  private letGo(): void {
    if (this.pinch || this.wheel.pending) this.main?.actor.settle();
    this.wheel.drop();
    this.press = null;
    this.pinch = null;
    this.holeDrag = null;
    this.pointerOfDrag = null;
    this.fingersDown.letGo();
    this.fingers.clear();
    this.list.setTarget(false);
  }

  private addByTap(kind: PotatoKind, species: SpeciesId): void {
    if (!this.open || this.trying || this.hand || this.pinch || this.holeDrag) return;
    this.sound.unlock();
    this.finishWheel();
    this.land();
    const added = this.ws.add(kind, species);
    if (!added) return;
    this.changed(`${KIND_LABELS[kind]} ${catalog[species].label} angesteckt`, added.hint);
    this.sound.play('plop', 1);
    const piece = this.main?.build.skeleton.pieces.find((other) => other.part.id === added.id);
    if (piece) this.sparkle(piece.joint?.at ?? piece.origin);
  }

  // --- size and turn ----------------------------------------------------------

  private tweak(factor: number, degrees: number): void {
    const id = this.ws.selected;
    if (!id) return;
    const plan = turned(resized(this.ws.plan, id, factor), id, degrees);
    this.ws.commit(plan);
    this.changed(factor > 1 ? 'Größer' : factor < 1 ? 'Kleiner' : 'Gedreht', false, 'only');
  }

  /** Shows a size and a turn that are not final yet, without building anything. */
  private preview(id: string, factor: number, degrees: number): void {
    const main = this.main;
    if (!main) return;
    const { pieces } = main.build.skeleton;
    for (const piece of pieces) {
      if (piece.part.id === id) {
        const twist = piece.joint && degrees !== 0 ? quat(axisAngle(piece.joint.dir, ((degrees * Math.PI) / 180) * (piece.mirrored ? -1 : 1))) : null;
        main.actor.adjust(piece.index, factor, twist);
      } else if (pieces[piece.parent]?.part.id === id) {
        // What sits on it moves along but keeps its own size.
        main.actor.adjust(piece.index, 1 / factor);
      }
    }
  }

  private roomFor(id: string, factor: number): number {
    const size = this.ws.plan.parts.find((part) => part.id === id)?.scale ?? 1;
    return clamp(size * factor, MIN_SCALE, MAX_SCALE) / size;
  }

  private commitTweak(id: string, factor: number, degrees: number): void {
    const turn = Math.round(degrees / 15) * 15;
    if (Math.abs(factor - 1) < 0.02 && turn === 0) {
      this.main?.actor.settle();
      this.show();
      return;
    }
    this.ws.commit(turned(resized(this.ws.plan, id, factor), id, turn));
    // The camera stands still while sizes change, unless the creature leaves the picture.
    this.changed(factor > 1.02 ? 'Größer' : factor < 0.98 ? 'Kleiner' : 'Gedreht', false, 'only');
  }

  /** A turn of the wheel that still waits for its end becomes a step now, before anything else happens. */
  private finishWheel(): void {
    const step = this.wheel.finish();
    if (!step) return;
    if (this.open && !this.hand) this.commitTweak(step.part, step.factor, 0);
    else this.main?.actor.settle();
  }

  /** Sign of a turn on the screen for a turn around the plug of a part. */
  private turnSign(id: string): number {
    const piece = this.main?.build.skeleton.pieces.find((other) => other.part.id === id);
    if (!piece?.joint) return 0;
    const { eye } = this.host.stage();
    const towards = this.v.set(eye.x - piece.joint.at[0], eye.y - this.lift - piece.joint.at[1], eye.z - piece.joint.at[2]);
    return towards.dot(this.w.set(...piece.joint.dir)) > 0 ? -1 : 1;
  }

  // --- holes ------------------------------------------------------------------

  private bindHoleButton(hole: HTMLElement): void {
    let start: { id: number; x: number; y: number } | null = null;
    let tapped = -Infinity;
    const toggle = () => {
      this.sound.unlock();
      this.holing = !this.holing;
      this.sync();
      this.say(this.holing ? 'Tippe auf dein Wesen, dort entsteht ein Loch.' : '');
    };
    const end = (event: PointerEvent, dropped: boolean) => {
      if (start?.id !== event.pointerId) return;
      start = null;
      if (this.holeDrag) return this.endHole(dropped);
      // The tap counts here already: right after a pull the browser sometimes sends no click for the next touch.
      if (!dropped || event.type !== 'pointerup' || hole.hasAttribute('disabled')) return;
      tapped = event.timeStamp;
      toggle();
    };
    hole.addEventListener('pointerdown', (event) => {
      // A click that never came after a pull must not swallow the next one.
      this.swallowClick = false;
      if (event.button !== 0 || start || !this.open || this.hand || this.pinch || this.holeDrag) return;
      start = { id: event.pointerId, x: event.clientX, y: event.clientY };
      // From the first moment on, so that a quick hand does not lose the button before the pull has begun.
      try {
        hole.setPointerCapture(event.pointerId);
      } catch {
        // Its end arrives anyway.
      }
    });
    hole.addEventListener('pointermove', (event) => {
      if (start?.id !== event.pointerId) return;
      // A mouse whose button was let go somewhere else pulls nothing.
      if (event.pointerType === 'mouse' && (event.buttons & 1) === 0) return end(event, false);
      if (!this.holeDrag) {
        if (Math.hypot(event.clientX - start.x, event.clientY - start.y) < SLOP) return;
        this.land();
        this.harden();
        this.holing = false;
        this.holeDrag = { id: null, x: event.clientX, y: event.clientY, fx: event.clientX, fy: event.clientY, ready: false, away: false };
        this.swallowClick = true;
        this.sync();
      }
      this.moveHole(event.clientX, event.clientY, event.pointerType !== 'mouse');
    });
    hole.addEventListener('pointerup', (event) => end(event, true));
    hole.addEventListener('pointercancel', (event) => end(event, false));
    hole.addEventListener('lostpointercapture', (event) => end(event, false));
    hole.addEventListener('click', (event) => {
      if (this.swallowClick) {
        this.swallowClick = false;
        return;
      }
      // The click of a tap that has counted already; one of the keyboard has no such tap before it.
      if (event.timeStamp - tapped < 700) return void (tapped = -Infinity);
      toggle();
    });
    hole.addEventListener('keydown', (event) => {
      // Without a finger the hole appears where the next part would go.
      if (event.key !== 'Enter' && event.key !== ' ') return;
      event.preventDefault();
      const build = this.main?.build;
      const target = build?.skeleton.pieces.find((piece) => piece.part.id === (this.ws.selected ?? this.ws.plan.parts[0]?.id));
      if (!build || !target) return;
      const centre = this.centreOf(target, new Vector3());
      const hit = pick(build, { from: [centre.x + 3, centre.y + 2, centre.z + 3], dir: [-3, -2, -3] }, { details: false });
      if (!hit) return;
      const { on, hole: made } = holeFor(build, hit);
      this.ws.placeHole(on, made);
      this.changed('Loch gesetzt');
    });
  }
  private swallowClick = false;

  private moveHole(x: number, y: number, touch: boolean): void {
    const drag = this.holeDrag;
    if (!drag) return;
    [drag.x, drag.y, drag.fx, drag.fy] = [x, touch ? y - ABOVE_FINGER : y, x, y];
    // A hole that is there already goes away over the list, like a part.
    drag.away = drag.id !== null && this.list.covers(x, y);
    drag.ready = !drag.away && this.skinAt(drag.x, drag.y) !== null;
    this.list.setTarget(drag.away);
  }

  private skinAt(x: number, y: number) {
    const build = this.main?.build;
    if (!build) return null;
    for (const [dx, dy] of AROUND) {
      const ray = this.ray(x + dx * FORGIVING * 0.6, y + dy * FORGIVING * 0.6);
      const hit = ray && pick(build, ray, { details: false });
      if (hit) return hit;
    }
    return null;
  }

  private endHole(dropped: boolean): void {
    const drag = this.holeDrag;
    const build = this.main?.build;
    this.holeDrag = null;
    this.list.setTarget(false);
    const hit = drag && build && dropped && !drag.away ? this.skinAt(drag.x, drag.y) : null;
    if (drag?.id && dropped && drag.away) {
      this.ws.dropHole(drag.id);
      this.sound.play('smack', 0.5);
      this.changed('Loch entfernt', false, 'only');
    } else if (drag && build && hit) {
      const { on, hole } = holeFor(build, hit);
      if (drag.id) this.ws.shiftHole(drag.id, on, hole);
      else this.ws.placeHole(on, hole);
      this.sound.play('plop', 0.5);
      this.changed(drag.id ? 'Loch versetzt' : 'Loch gesetzt', false, 'only');
    } else {
      // Let go in the air: everything is as before, the soft skin included.
      this.show();
      this.sync();
    }
  }

  private holeNear(x: number, y: number): string | null {
    let best: string | null = null;
    let nearest = HOLE_REACH;
    for (const hole of this.main?.build.skeleton.holes ?? []) {
      const at = this.project(hole.at);
      const distance = at ? Math.hypot(at.x - x, at.y - y) : Infinity;
      if (distance < nearest) [best, nearest] = [hole.id, distance];
    }
    return best;
  }

  // --- fingers ----------------------------------------------------------------

  private bindPointers(): void {
    const stage = this.stageElement;
    const mine = (event: PointerEvent) => this.open && !this.trying && !this.quiet.has(event);
    const swallow = (event: Event) => {
      event.stopImmediatePropagation();
      event.preventDefault();
    };
    window.addEventListener('pointerdown', (event) => {
      // Whatever is touched next, a turn of the wheel is finished first.
      if (this.open && !this.quiet.has(event)) this.finishWheel();
      if (!mine(event) || event.button !== 0 || !stage.contains(event.target as Node)) return;
      this.sound.unlock();
      this.land();
      const { clientX: x, clientY: y, pointerId: id } = event;
      const touch = event.pointerType !== 'mouse';
      const { hand } = this;
      const early = hand ? event.timeStamp - hand.since : Infinity;
      // Soon after the first finger, or a little later while the part has hardly left its place.
      if (hand?.lifted && touch && this.pointerOfDrag !== null && (early < PINCH_WITHIN || (early < PINCH_WITHIN * 2.5 && Math.hypot(hand.x - hand.fromX, hand.y - hand.fromY) < PINCH_DRIFT))) {
        // The first finger has slipped a little before the second one came: both mean the size, nothing is torn off.
        const first = this.pointerOfDrag;
        const part = hand.lifted;
        this.hand = null;
        this.free(hand.shown);
        this.free(hand.twin);
        this.ws.putBack();
        this.list.setTarget(false);
        this.main?.actor.settle();
        this.pointerOfDrag = null;
        this.beginPinch(first, id, part, hand, { x, y });
        return swallow(event);
      }
      if (this.hand || this.holeDrag || this.pinch) {
        // A part is on its way already; another finger changes nothing.
        this.ignored.add(id);
        return swallow(event);
      }
      if (this.press) {
        const part = this.press.holing || this.press.hole ? null : this.pinchTarget(this.press, { x, y }, this.press.part);
        if (part) {
          // A second finger on a part: both change its size and turn it.
          this.beginPinch(this.press.id, id, part, this.press, { x, y });
          this.press = null;
        } else this.ignored.add(id);
        return swallow(event);
      }
      if (this.passing.size === 1) {
        const [[first, held]] = [...this.passing];
        const part = held.moved ? null : this.pinchTarget(held, { x, y }, held.part);
        if (part) {
          // Two fingers on a part: the camera lets go of the first one and stands still.
          const cancel = new PointerEvent('pointercancel', { pointerId: first, bubbles: true });
          this.quiet.add(cancel);
          stage.dispatchEvent(cancel);
          this.passing.delete(first);
          this.beginPinch(first, id, part, held, { x, y });
          return swallow(event);
        }
      }
      if (this.passing.size > 0) {
        this.passing.set(id, { x, y, time: event.timeStamp, moved: true, part: null });
        for (const other of this.passing.values()) other.moved = true;
        return;
      }
      const hole = this.holing ? null : this.holeNear(x, y);
      const part = hole ? null : this.partUnder(x, y);
      const root = this.ws.plan.parts[0]?.id;
      if (this.holing || hole || (part && part !== root)) {
        this.press = { id, x, y, time: event.timeStamp, touch, part: this.holing ? null : part, hole, holing: this.holing };
        try {
          stage.setPointerCapture(id);
        } catch {
          // Its end arrives anyway.
        }
        return swallow(event);
      }
      // The belly and the free room belong to the camera.
      this.passing.set(id, { x, y, time: event.timeStamp, moved: false, part });
    }, true);
    window.addEventListener('pointermove', (event) => {
      if (!this.open || this.quiet.has(event)) return;
      const { clientX: x, clientY: y, pointerId: id } = event;
      const { press, pinch, hand } = this;
      if (pinch && (id === pinch.a || id === pinch.b)) {
        this.movePinch(id, x, y);
        return swallow(event);
      }
      if (this.ignored.has(id)) return swallow(event);
      if (press?.id === id) {
        swallow(event);
        if (Math.hypot(x - press.x, y - press.y) < SLOP) return;
        this.press = null;
        if (press.hole) {
          this.harden();
          this.holeDrag = { id: press.hole, x, y, fx: x, fy: y, ready: false, away: false };
          this.pointerOfDrag = id;
        } else if (press.part) {
          this.startLift(press.part, x, y, press.touch, press.time, press.x, press.y);
          this.pointerOfDrag = id;
        } else this.ignored.add(id);
        return;
      }
      if (this.pointerOfDrag === id) {
        if (hand) [hand.x, hand.y] = [x, y];
        else if (this.holeDrag) this.moveHole(x, y, event.pointerType !== 'mouse');
        return swallow(event);
      }
      const passing = this.passing.get(id);
      if (passing && Math.hypot(x - passing.x, y - passing.y) >= SLOP) passing.moved = true;
    }, true);
    const end = (event: PointerEvent, cancelled: boolean) => {
      if (this.quiet.has(event)) return;
      const { clientX: x, clientY: y, pointerId: id } = event;
      if (!this.open) {
        // A finger that was still down when the mode was left is not waited for.
        this.fingersDown.lift(id);
        return;
      }
      const { press, pinch } = this;
      if (pinch && (id === pinch.a || id === pinch.b)) {
        this.endPinch(cancelled);
        // The finger that stays does nothing any more.
        this.ignored.add(id === pinch.a ? pinch.b : pinch.a);
        return swallow(event);
      }
      if (this.ignored.delete(id)) return swallow(event);
      if (press?.id === id) {
        this.press = null;
        swallow(event);
        if (cancelled || event.timeStamp - press.time > TAP_MILLISECONDS) return;
        if (press.holing) this.tapHole(press.x, press.y);
        else if (press.part) this.select(this.ws.selected === press.part ? null : press.part);
        return;
      }
      if (this.pointerOfDrag === id) {
        this.pointerOfDrag = null;
        swallow(event);
        if (this.hand) this.release(x, y, cancelled);
        else if (this.holeDrag) this.endHole(!cancelled);
        return;
      }
      const passing = this.passing.get(id);
      if (!passing) return;
      this.passing.delete(id);
      if (cancelled || passing.moved || this.passing.size > 0 || event.timeStamp - passing.time > TAP_MILLISECONDS || this.trying) return;
      // A tap on the belly chooses it, one beside the creature lets go of the choice.
      this.select(passing.part && this.ws.selected !== passing.part ? passing.part : null);
    };
    window.addEventListener('pointerup', (event) => end(event, false), true);
    window.addEventListener('pointercancel', (event) => end(event, true), true);
    window.addEventListener('wheel', (event) => {
      if (!this.open || this.trying || !stage.contains(event.target as Node)) return;
      const id = this.ws.selected;
      if (!id || this.partUnder(event.clientX, event.clientY) !== id) return;
      // The wheel on the chosen part changes its size, everywhere else it moves the camera.
      event.stopImmediatePropagation();
      event.preventDefault();
      this.harden();
      if (this.wheel.pending && this.wheel.factorOf(id) === 1) this.finishWheel();
      const notches = event.deltaMode === 1 ? event.deltaY * 33 : event.deltaY;
      const factor = this.roomFor(id, this.wheel.factorOf(id) * Math.exp(-clamp(notches, -300, 300) * WHEEL_STEP));
      // The step is taken in `frame` once the wheel rests, or by whatever happens before that.
      this.wheel.turn(id, factor, performance.now());
      this.preview(id, factor, 0);
    }, { capture: true, passive: false });
    // A window that loses the fingers gets no end for them.
    window.addEventListener('blur', () => {
      if (!this.open) return;
      this.finishWheel();
      if (this.pinch) this.endPinch(true);
      if (this.hand) this.release(this.hand.x, this.hand.y, true);
      if (this.holeDrag) this.endHole(false);
      this.letGo();
    });
  }
  private pointerOfDrag: number | null = null;

  private partUnder(x: number, y: number): string | null {
    const build = this.main?.build;
    const ray = build && this.ray(x, y);
    return build && ray ? partAt(build, ray) : null;
  }

  private tapHole(x: number, y: number): void {
    const build = this.main?.build;
    const hit = this.skinAt(x, y);
    this.holing = false;
    if (build && hit) {
      const { on, hole } = holeFor(build, hit);
      this.ws.placeHole(on, hole);
      this.sound.play('plop', 0.5);
      this.changed('Loch gesetzt');
    } else this.sync();
  }

  private readonly fingers = new Map<number, { x: number; y: number }>();

  /**
   * The part that two fingers mean: the chosen one if they are near it, else what lies between them, else what one of
   * them touches. Thin legs and tails pass between two fingers, so the middle counts more than the tips.
   */
  private pinchTarget(first: { x: number; y: number }, second: { x: number; y: number }, touched: string | null): string | null {
    const [x, y] = [(first.x + second.x) / 2, (first.y + second.y) / 2];
    const chosen = this.ws.selected;
    for (const piece of this.main?.build.skeleton.pieces ?? []) {
      if (piece.part.id !== chosen) continue;
      const centre = this.centreOf(piece, new Vector3());
      const at = this.project([centre.x, centre.y, centre.z]);
      const ring = at ? clamp(piece.def.reach * piece.scale * 1.5 * at.metre, 44, 320) / 2 : 0;
      if (at && Math.hypot(at.x - x, at.y - y) < ring + PINCH_NEAR) return chosen;
    }
    return this.partUnder(x, y) ?? touched ?? this.partUnder(second.x, second.y);
  }

  private beginPinch(a: number, b: number, part: string, first: { x: number; y: number }, second: { x: number; y: number }): void {
    this.harden();
    this.ws.selected = part;
    this.fingers.clear();
    this.fingers.set(a, { x: first.x, y: first.y });
    this.fingers.set(b, { x: second.x, y: second.y });
    this.pinch = { a, b, part, spread: Math.max(1, Math.hypot(first.x - second.x, first.y - second.y)), angle: Math.atan2(second.y - first.y, second.x - first.x), factor: 1, degrees: 0 };
    this.sync();
  }

  private movePinch(id: number, x: number, y: number): void {
    const { pinch } = this;
    if (!pinch) return;
    this.fingers.set(id, { x, y });
    const [p, q] = [this.fingers.get(pinch.a)!, this.fingers.get(pinch.b)!];
    pinch.factor = this.roomFor(pinch.part, Math.hypot(p.x - q.x, p.y - q.y) / pinch.spread);
    let turn = ((Math.atan2(q.y - p.y, q.x - p.x) - pinch.angle) * 180) / Math.PI;
    turn = ((((turn + 180) % 360) + 360) % 360) - 180;
    // Fingers that only spread never keep quite the same direction.
    const free = Math.abs(turn) < 12 ? 0 : turn - Math.sign(turn) * 12;
    pinch.degrees = free * this.turnSign(pinch.part);
    this.preview(pinch.part, pinch.factor, pinch.degrees);
  }

  private endPinch(cancelled: boolean): void {
    const { pinch } = this;
    this.pinch = null;
    if (!pinch) return;
    if (cancelled) {
      this.main?.actor.settle();
      this.show();
    } else this.commitTweak(pinch.part, pinch.factor, pinch.degrees);
  }

  // --- trying out -------------------------------------------------------------

  private setTrying(on: boolean): void {
    if (on === this.trying || (on && this.ws.plan.parts.length === 0)) return;
    this.finishWheel();
    this.land();
    this.dropHand();
    this.main?.actor.settle();
    this.trying = on;
    this.holing = false;
    if (on) this.performer.begin(this.host.calm());
    else this.performer.end();
    this.hint.hide();
    this.sync();
    this.host.outdoors(on);
    this.introduce();
    this.reframe('force');
    // The 2D mode has left the camera at the side.
    const goal = on ? undefined : this.host.rig()?.goal;
    if (goal && Math.abs(goal.polar - Math.PI / 2) < 1e-6) this.host.rig()!.glideTo({ ...goal, azimuth: 0.7, polar: 1.32 });
    this.say(on ? (this.standing ? 'Dein Wesen ist jetzt im normalen Modus.' : 'Dein Wesen steht auf.') : 'Weiterbauen');
    if (!this.standing) (document.getElementById(on ? 'potato-build' : 'potato-go') as HTMLElement | null)?.focus({ preventScroll: true });
    if (!on) this.list.reveal();
  }

  // --- rings ------------------------------------------------------------------

  private ring(index: number): HTMLElement {
    let ring = this.rings[index];
    if (!ring) {
      ring = document.createElement('span');
      this.rings[index] = ring;
      this.glow.append(ring);
    }
    return ring;
  }

  /** Lights up holes, plugs and what is chosen, as rings above the picture. */
  private drawRings(): void {
    let used = 0;
    const draw = (kind: string, at: { x: number; y: number } | null, size: number) => {
      if (!at) return;
      const ring = this.ring(used++);
      ring.className = kind;
      ring.style.transform = `translate(${at.x.toFixed(1)}px, ${at.y.toFixed(1)}px)`;
      ring.style.setProperty('--size', `${Math.round(size)}px`);
      ring.hidden = false;
    };
    const { hand, main } = this;
    if (!this.trying && main) {
      const sized = (radius: number, at: { metre: number } | null) => clamp(2 * radius * (at?.metre ?? 0), 30, 110);
      for (const hole of main.build.skeleton.holes) {
        if (this.holeDrag?.id === hole.id) continue;
        const at = this.project(hole.at);
        draw(hand?.snap?.viaHole === hole.id ? 'socket ready' : hand ? 'socket open' : 'socket', at, sized(0.085, at));
      }
      if (hand?.snap) {
        const at = this.project(hand.snap.at);
        if (!hand.snap.viaHole) draw('socket ready', at, sized(hand.size * 0.12, at));
        if (hand.twinAt) {
          const twin = this.project(hand.twinAt);
          draw('socket twin', twin, sized(hand.size * 0.12, twin));
        }
      }
      const chosen = this.busy ? null : main.build.skeleton.pieces.filter((piece) => piece.part.id === this.ws.selected);
      for (const piece of chosen ?? []) {
        const centre = this.centreOf(piece, new Vector3());
        const at = this.project([centre.x, centre.y, centre.z]);
        draw('chosen', at, clamp(piece.def.reach * piece.scale * 1.5 * (at?.metre ?? 0), 44, 320));
      }
    }
    if (this.hand?.shown && !this.hand.overList) {
      // The plug of the part in the hand.
      const { position, quaternion } = this.hand.pose;
      const first = this.hand.shown.build.skeleton.pieces[0];
      const plug = this.v.set(...first.origin).applyQuaternion(quaternion).add(position);
      const at = this.host.stage().projectWorld(plug);
      draw(this.hand.snap ? 'plug ready' : 'plug', at, clamp(2 * first.def.radius * first.scale * (at?.metre ?? 0), 24, 90));
    }
    if (this.holeDrag && !this.holeDrag.away) draw(this.holeDrag.ready ? 'socket free ready' : 'socket free', this.holeDrag, 44);
    for (let i = used; i < this.rings.length; i++) this.rings[i].hidden = true;
    this.invite.classList.toggle('ready', this.hand !== null && !this.hand.overList);
  }
}

const STILL = motionState('stand');
/** Places around a finger that are tried one after the other, in shares of the forgiving radius. */
const AROUND: readonly (readonly [number, number])[] = [[0, 0], [0, 0.5], [0.5, 0], [-0.5, 0], [0, -0.5], [0, 1], [0.7, 0.7], [-0.7, 0.7], [1, 0], [-1, 0], [0.7, -0.7], [-0.7, -0.7], [0, -1]];
