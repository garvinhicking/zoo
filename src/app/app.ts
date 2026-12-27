import { Vector3 } from 'three';
import { advanceMotion, initialMotion, motionState, type Motion } from '../animation/motion';
import { BenchmarkAborted, runBenchmark, type BenchmarkHost } from '../bench/run';
import {
  CARRIER, NATURAL, SLOT_IDS, canCarry, catalog, choicesFor, choosePart, hasTwoForms, isBare, isBodySlot, isExtraSlot, isFootSlot, isLegSlot, partAt, uniformSelection, withPosture, type Posture, type Selection, type Shaping, type Size, type SlotId, type SpeciesId, type Stance,
} from '../catalog';
import { CreatureField } from '../mesh/field';
import { DEFAULT_DETAIL, type DetailLevel, type RenderMode } from '../mesh/quality';
import { FlatView } from '../render/flatView';
import { Stage } from '../render/stage';
import type { Skeleton } from '../skeleton/build';
import { spotsOf } from '../skeleton/spots';
import { CameraRig, type Clearance, type View } from '../view/camera';
import { FairyDust } from '../view/fairyDust';
import { fromSide } from '../view/flatWindow';
import { focusOn, overview, samplePoint, sideView } from '../view/focus';
import { inPose } from '../view/posed';
import { isBehindBody } from '../view/occlusion';
import { GestureTracker, HIT_RADIUS, pickHotSpot, pushApart, type Gesture, type HotSpot } from '../view/gestures';
import { encodeAnimal, readLink } from '../share/animalLink';
import { readPotatoLink } from '../share/potatoLink';
import { decodeFamily } from '../share/familyCode';
import { GROUPS } from '../pictures/groups';
import { showQrCode } from '../share/qr';
import { suggestName, type Animal, type Lineage } from '../save/animal';
import { Ancestry, type Family } from '../save/ancestry';
import { loadCurrent, loadReceived, saveCurrent, saveReceived, type AnimalStorage, type CurrentAnimal } from '../save/library';
import { Stash } from '../save/stash';
import { loadScenery, saveScenery, type Scenery } from '../scenery/scenery';
import type { StoppableWorker } from '../render/portraits';
import type { MeshSuccess } from '../worker/meshJob';
import { MeshBuilder } from '../worker/meshBuilder';
import { AnimalList } from './animalList';
import PotatoWorker from '../potato/potato.worker?worker';
import { lossText, planOfAnimal } from '../potato/fromAnimal';
import type { PotatoPlan } from '../potato/plan';
import type { OwnPotato } from '../potato/shelf';
import { loadStanding } from '../potato/store';
import type { SkinWorker } from '../potato/skinClient';
import { Breeding } from './breeding';
import { FLAT, MARKERS, TOOLBAR, browserName, loadMode, loadMotion, saveMode, saveMotion, suggestMode } from './device';
import { copyField } from './copy';
import { FamilyTree } from './familyTree';
import { bindFullscreen } from './fullscreen';
import { FadingHint, HINT_TIME, PROBLEM_TIME } from './hint';
import { fillIcons, iconOf, placeIcon, setButton } from './icons';
import { Gallery } from './gallery';
import { MARKER_BONES, SLOT_LABELS, missingPlace, relatedTo, shortLabel, sizeLabels, titleOf } from './labels';
import { GroupedList } from './groupedList';
import { ModePanel, type GameMode, type Offer } from './modes';
import { CreatureParts } from './creatureParts';
import { animalRig, creatureRig, type EditRig } from './editRig';
import { Potato } from './potato';
import { MotionPanel } from './motionPanel';
import { chosenSymbol, faceOf, pictureOf, symbolOf } from './partPictures';
import { PictureStore } from './pictureStore';
import { reportRows, reportText } from './report';
import { SavedPanel, titleOf as nameOf } from './savedPanel';
import { SceneryPanel } from './sceneryPanel';
import { sectionsOf } from './sections';
import { SharePanel } from './sharePanel';
import { SkeletonEditor } from './skeletonEditor';
import { keptClay } from '../clay/inherit';
import { withClay, type Clay } from '../clay/clay';
import { Snapshots } from './snapshots';
import { Trail } from './trail';

/** Panels at the top right, of which at most one is open. */
const PANELS = ['settings', 'parts', 'animals', 'saved', 'scenery', 'modes'] as const;

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

/** Keeps the marker from hiding the eye itself. */
const ABOVE_EYE = new Vector3(0, 0.24, 0);
const PAUSED_STATS = 'Pause\nkeine 3D-Bilder';
/** Milliseconds between two checks which parts are hidden behind the body. */
const OCCLUSION_INTERVAL = 200;
/** Never change this: results would no longer be comparable with older ones. */
const BENCHMARK_POLAR = 1.32;
/** Hair and tongue only get their points when the camera is closer than this share of the overview, or there would be too many. */
const CLOSE = 0.7;
/** Points that give way to others. */
const givesWay = (slot: SlotId) => isFootSlot(slot) || isExtraSlot(slot);

/** Share of the idle movement that is left while somebody moves the joints. */
const EDIT_IDLE = 0.12;

const LINK_PROBLEMS = {
  large: 'Dieses Wesen hat zu viele Teile. Es lässt sich hier nicht öffnen.',
  damaged: 'Dieser Link ist unvollständig oder beschädigt. Lass ihn dir noch einmal schicken.',
  newer: 'Dieses Tier stammt aus einer neueren Version. Lade die Seite neu und öffne den Link noch einmal.',
};

interface Marker {
  slot: SlotId;
  button: HTMLButtonElement;
  bones: number[];
  /** From the bone to the marker, in the rest pose. */
  offset: Vector3;
}

export class App {
  private selection: Selection = uniformSelection('elephant');
  private shaping: Shaping = NATURAL;
  /** Name under which this animal was saved or loaded. */
  private savedName: string | null = null;
  /** Parents of this animal, which stay the same whatever is changed about it. */
  private parents: Lineage | undefined;
  private readonly ancestry = new Ancestry(localStorageOrStub());
  /** What the storage knows about the current animal, to write only changes. */
  private remembered = '';
  /** Until the first animal is visible, a restored one may still turn out to be broken. */
  private restored = false;
  /** The first animal comes from a link and has replaced the restored one. */
  private linked = false;
  private readonly saved: SavedPanel;
  private readonly gallery: Gallery;
  private readonly share: SharePanel;
  private readonly tree: FamilyTree;
  private readonly breeding: Breeding;
  private readonly potato: Potato;
  /** Points and part selection of a creature that stands in the normal mode. */
  private readonly creature: CreatureParts;
  /** The creature only walks for the try of its skeleton and stands again afterwards. */
  private creatureTrial = false;
  /** A mesh that arrived while the potato mode had the stage. */
  private heldBack: MeshSuccess | null = null;
  private readonly modes: ModePanel;
  private readonly trail: Trail;
  /** Own animals that something else has replaced. */
  private readonly stash = new Stash(localStorageOrStub());
  /** Animal that was fetched back and is not to be seen yet. */
  private fetched: CurrentAnimal | null = null;
  /** What the notice says about a link that was opened, or after an animal was fetched back. */
  private note: { kind: 'received' | 'problem' | 'swapped'; text: string } | null = null;
  /** What the notice is telling: the note, or the replaced animal as text. */
  private told: object | string | null = null;
  /** Note that has been there for its time. */
  private seenNote: object | null = null;
  private readonly hint = new FadingHint(element('notice'), element('notice'), () => this.endNotice());
  private readonly snapshots: Snapshots;
  /** Text of the shared animal opened last, to tell whether it is still unchanged. */
  private received = loadReceived(localStorageOrStub());
  /** A whole new animal may have another size, so the camera shows all of it. */
  private reframe = false;
  private mode: RenderMode;
  private level: DetailLevel = DEFAULT_DETAIL;
  private scenery: Scenery = loadScenery(localStorageOrStub());
  private motionChoice: Motion = loadMotion(localStorageOrStub());
  /** What a standing animal shows when its skeleton is tried out, until another motion is chosen. */
  private trial: Motion | null = null;
  private readonly motions: MotionPanel;
  private readonly options = new GroupedList(element('part-groups'), element('part-options'), 'x');
  private readonly animals = new AnimalList(element('animals'), (species) => {
    this.showSpecies(species);
    this.togglePanel(null);
  });
  private motion = initialMotion();
  /** The 2D mode is on: the moving animal is seen from the side in the style of the pause. */
  private flatMode = FLAT.load(localStorageOrStub());
  /** 3D view to return to after the 2D mode; its distance is relative to the view of the whole animal. */
  private before3d: View | null = null;
  /** Wish of the player for the round buttons at the top right. */
  private toolbarOpen = TOOLBAR.load(localStorageOrStub());
  /** On a narrow screen the round buttons make room for a chosen part, until somebody asks for them. */
  private toolbarPeek = false;
  /** View to return to after the pause; null while everything moves. */
  private pausedFrom: View | null = null;
  private redraw = 0;
  /** The loop rests while the flat picture is shown. */
  private resting = false;
  private looping = false;
  private frames = 0;
  private readonly flat = new FlatView(element<HTMLCanvasElement>('flat'));
  private active: SlotId | null = null;

  private stage: Stage;
  private rig: CameraRig | null = null;
  private build: { data: MeshSuccess } | null = null;
  private readonly builder: MeshBuilder;
  private buildWaiter: { resolve(): void; reject(error: Error): void } | null = null;

  private readonly editor: SkeletonEditor;
  private readonly gestures = new GestureTracker();
  private readonly markers: Marker[];
  private spots: HotSpot<SlotId>[] = [];
  private lastFrame = 0;
  private frameWaiters: ((time: number) => void)[] = [];
  private benchmarkView: View | null = null;
  private benchmark: AbortController | null = null;
  private showMarkers = MARKERS.load(localStorageOrStub());
  private readonly dust = new FairyDust(element<HTMLCanvasElement>('dust'));
  /** Part that is being exchanged; null covers the whole animal. */
  private changing: SlotId | null = null;
  private bottomInset = 0;
  /** Format of the free area for which the camera has its distance. */
  private framed = 1;
  /** Distance from which the whole animal is seen. */
  private wholeDistance = Infinity;
  private occluded = new Set<SlotId>();
  private occlusionCheck = 0;
  private clearance: Clearance = () => Infinity;
  private statsFrames = 0;
  private statsSince = 0;
  private readonly gpu: string;

  constructor(createWorker: () => StoppableWorker) {
    fillIcons(document);
    this.gpu = Stage.gpuName();
    this.mode = loadMode(localStorageOrStub()) ?? suggestMode({ userAgent: navigator.userAgent, gpu: this.gpu });
    this.stage = new Stage(element('stage'), this.mode);
    this.stage.setScenery(this.scenery);
    this.stage.setFlat(this.flatMode);
    this.builder = new MeshBuilder(createWorker(), (data) => this.showBuild(data), (message) => this.failBuild(message));
    this.trail = new Trail({
      count: () => this.openThings,
      closeTop: () => this.closeTop(),
      galleryOpen: () => this.gallery.isOpen,
      showGallery: (open) => (open ? this.gallery.open() : this.gallery.close()),
      readAddress: () => this.openLink(),
    }, window);
    this.markers = SLOT_IDS.map((slot) => this.createMarker(slot));
    this.breeding = this.createBreeding(createWorker);
    this.potato = this.createPotato();
    this.creature = new CreatureParts({
      potato: this.potato,
      stage: () => this.stage,
      rig: () => this.rig,
      aspect: () => this.aspect(),
      seen: (view) => this.seen(view),
      options: this.options,
      element,
      shows: () => !this.benchmark && !this.editor.isOpen && !this.potato.paused && this.showMarkers,
      changed: () => {
        this.togglePanel(null);
        this.syncControls();
        this.layout();
        this.trail.changed();
      },
      say: (text) => this.say(text),
    });
    this.snapshots = new Snapshots(createWorker, new PictureStore(__BUILD__), () => new PotatoWorker() as unknown as SkinWorker);
    this.modes = new ModePanel(element('modes'), (mode) => this.chooseMode(mode));
    this.bindControls();
    this.bindShapeControls();
    this.bindGestures(element('stage'));
    this.createPartList();
    element('animals-all').addEventListener('click', () => this.gallery.open());
    const { potato } = this;
    this.saved = new SavedPanel(localStorageOrStub(), {
      potato: {
        get isOpen() { return potato.isOpen; },
        get current() { return potato.current; },
        get kept() { return potato.kept; },
        setName: (name) => potato.setName(name),
        keep: (own) => potato.keep(own),
        show: (own) => this.takePotato(own, own.name ? `„${own.name}“ ist da.` : 'Dein Wesen ist wieder da.'),
        share: ({ plan, name }) => this.share.openPotato(plan, name),
        picture: (plan) => this.snapshots.ofPotato(plan),
      },
      current: () => this.current,
      show: (animal, name, parents) => {
        this.keepOwn(animal);
        this.showAnimal(animal, name, parents);
      },
      secure: (parents) => this.ancestry.keep(parents),
      showTree: () => this.showTree(),
      kept: () => this.stash.list(),
      fetch: (animal) => this.fetchBack(animal),
      removed: (animal) => this.keepQuietly(animal),
      setName: (name) => {
        this.savedName = name;
        this.remember();
      },
      share: (animal, name, parents) => this.share.open(animal, name, this.ancestry.family(parents)),
      close: () => this.togglePanel(null),
      picture: (animal) => this.snapshots.of(animal),
    });
    this.share = new SharePanel((open) => this.blockBackground(open), (text) => {
      this.togglePanel(null);
      this.receive(text.animal, text.name, text.family, text.replaced);
    }, (own, replaced) => this.receivePotato(own, replaced));
    this.tree = new FamilyTree({
      createWorker,
      toggled: (open) => this.coverBy(open, null),
      choose: ({ animal, name, parents }) => {
        const own = { selection: animal!.selection, shaping: animal!.shaping };
        this.keepOwn(own);
        this.showAnimal(own, name, parents ? this.ancestry.add(parents) : undefined);
      },
    });
    this.motions = new MotionPanel(element, {
      choose: (motion) => this.chooseMotion(motion),
      pause: (paused) => {
        if (!this.potato.isTrying) return paused ? this.pause() : this.resume();
        // The creature holds still in the middle of its movement; the picture stays the same and can be turned.
        this.potato.paused = paused;
        this.syncMotion();
      },
      toggled: () => {
        if (this.motions.open) this.togglePanel(null, true);
        this.trail.changed();
        this.layout();
        if (this.resting) this.drawFlat();
      },
    });
    this.editor = new SkeletonEditor(element, {
      stage: () => this.stage,
      rig: () => this.editRig(),
      motion: () => this.potato.motionState ?? this.motion,
      show: (posture, done) => (this.potato.isStanding ? this.potato.pose(posture as unknown as Pick<PotatoPlan, 'pose' | 'weights'>, done) : this.showPosture(posture, done)),
      closed: () => this.leaveSkeleton(),
      trying: (on) => {
        this.stage.idle = on ? 1 : EDIT_IDLE;
        if (this.potato.isStanding) this.tryCreature(on);
        else this.trial = on && this.motionChoice === 'stand' ? 'walk' : null;
        this.motions.show(false);
        this.syncMotion();
        this.layout();
      },
      free: () => window.innerHeight - this.bottomInset,
      flicked: (strength) => this.potato.boing(strength),
      kneaded: (clay) => (this.potato.isStanding ? this.potato.kneaded(clay) : this.showClay(clay)),
      squelched: (strength) => this.potato.squelch(strength),
      resized: () => this.layout(),
    });
    element('skeleton-toggle').addEventListener('click', () => {
      this.potato.wake();
      this.enterSkeleton();
    });
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)');
    this.motion.calm = calm.matches;
    calm.addEventListener?.('change', () => (this.motion.calm = calm.matches));
    new SceneryPanel(element('scenery'), this.scenery, (scenery) => this.setScenery(scenery));
    this.gallery = new Gallery({
      createWorker,
      quality: () => ({ mode: this.mode, level: this.level }),
      toggled: (open) => this.coverBy(open, 'animals-toggle'),
      choose: (species) => this.showSpecies(species),
    });
    this.restoreAnimal();
    element('build').textContent = __BUILD__;
    bindFullscreen(element('fullscreen'), element('hint'));
    element('flat').addEventListener('click', () => this.togglePanel(null));
    window.addEventListener('resize', () => {
      this.layout();
      this.breeding.resized();
      this.potato.resized();
      if (!this.resting) return;
      // Rotating a device fires several events; the picture stretches until the last one.
      clearTimeout(this.redraw);
      this.redraw = window.setTimeout(() => this.resting && this.drawFlat(), 150);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.benchmark?.abort();
    });
    if (!this.openLink()) {
      this.syncControls();
      this.requestBuild();
    }
    this.startLoop();
    this.trail.begin();
  }

  /** State for the smoke test and for debugging in the browser console. */
  get debug() {
    return {
      mode: this.stage.mode,
      ready: this.build !== null && element('busy').hidden,
      triangles: this.stage.animalTriangles,
      memory: this.stage.memory,
      drawn: this.stage.drawn,
      selection: this.build?.data.skeleton.selection,
      shaping: this.build?.data.skeleton.shaping,
      active: this.active,
      motion: this.motionChoice,
      resting: this.resting,
      flat: { on: this.flatMode, shown: this.stage.isFlat },
      frames: this.frames,
      level: this.level,
      scenery: this.scenery,
      view: this.rig?.view,
      spots: this.spots,
      dust: this.dust.particles,
      gallery: this.gallery.debug,
      skeleton: this.editor.debug,
      breeding: this.breeding.debug,
      potato: this.potato.debug,
      creature: this.creature.debug,
      tree: this.tree.debug,
      pictures: { parts: this.options.shownPictures, animals: this.animals.shownPictures },
      name: this.savedName,
      parents: this.parents,
      snapshots: this.snapshots.debug,
    };
  }

  // --- building -----------------------------------------------------------

  private requestBuild(changing: SlotId | null = null, dust = true): void {
    if (this.breeding.holdsStage) {
      this.breeding.rebuild();
      return;
    }
    // The creature of the potato mode follows the quality as well; the animal waits behind it.
    if (this.potato.isOpen) this.potato.restage();
    // Several quick changes in different places cover the whole animal.
    this.changing = this.dust.covering && this.changing !== changing ? null : changing;
    element('busy').hidden = false;
    // The dust shows the progress as soon as there is an animal to cover.
    element('busy').classList.toggle('spoken', this.build !== null && !this.resting);
    if (dust && this.build && !this.benchmark && !this.resting && !this.potato.isOpen) this.dust.cover(this.changing === null ? 'animal' : 'part');
    this.builder.request({ selection: this.selection, shaping: this.shaping, mode: this.mode, level: this.level });
  }

  /** Coarse but quick picture while a slider moves. */
  private requestPreview(): void {
    this.builder.request({ selection: this.selection, shaping: this.shaping, mode: 'performance', level: 1, preview: true });
  }

  private showBuild(data: MeshSuccess): void {
    // Ordered before two animals took the stage.
    if (this.breeding.holdsStage) return;
    if (this.potato.isOpen) {
      // It is shown once the mode is left.
      if (!data.preview) {
        this.heldBack = data;
        element('busy').hidden = true;
      }
      return;
    }
    const first = this.build === null;
    this.build = { data };
    if (!data.preview) {
      element('busy').hidden = true;
      this.fetched = null;
      this.remember();
    }
    this.dust.reveal();
    // Joints may have moved while the skin was made. They do not change it.
    const { pose, weights } = this.shaping;
    if (!data.preview) data.skeleton.shaping = withPosture(data.skeleton.shaping, { pose, weights });
    this.stage.setAnimal(data);
    this.editor.adopt();
    const spots = spotsOf(data.skeleton);
    for (const marker of this.markers) {
      const { slot } = marker;
      const spot = spots[slot];
      if (spot) marker.offset.set(...spot.offset);
      if (spot || !MARKER_BONES[slot]) {
        // Fins and missing legs have no feet, and without a mouth there is no beard.
        marker.bones = spot ? [spot.bone] : [];
        continue;
      }
      const find = (name: string) => data.skeleton.bones.findIndex((b) => b.name === `${slot}.${name}` || (isBodySlot(slot) && b.name === name));
      const found = MARKER_BONES[slot]!.map(find).filter((i) => i >= 0);
      marker.bones = slot === 'eyes' ? found : found.slice(0, 1);
    }
    this.measureBody();
    const { clearance } = this;
    const shown = inPose(data.skeleton);
    if (!this.rig) {
      this.layout();
      this.rig = new CameraRig(this.seen(overview(shown, this.aspect())));
      this.rig.setFree(this.flatMode);
      this.rig.setClearance(clearance);
      this.rig.setFloor((x, z) => this.stage.floorAt(x, z));
    } else {
      this.rig.setClearance(clearance);
      // The exchanged part may be larger or sit elsewhere.
      if (this.active && !data.preview) this.rig.glideTo({ ...this.viewOf(shown, this.active), azimuth: this.rig.view.azimuth, polar: this.rig.view.polar });
    }
    if (this.reframe && !data.preview) {
      this.reframe = false;
      // While pausing, the camera stays at the side and the flat picture fits the animal itself.
      if (!this.active && !this.pausedFrom) this.rig.glideTo({ ...overview(shown, this.aspect()), azimuth: this.rig.goal.azimuth, polar: this.rig.goal.polar });
    }
    this.measureWhole();
    if (this.resting) this.drawFlat();
    this.buildWaiter?.resolve();
    this.buildWaiter = null;
    // A reload has interrupted the breeding mode. An animal out of a link comes first.
    if (first && !this.linked) {
      this.breeding.resume();
      this.potato.resume();
    }
    if (first) this.potato.offer();
  }

  /** View of everything that is on the stage: one animal, or two in the breeding mode. */
  private whole(): View {
    return this.potato.whole() ?? this.breeding.whole() ?? overview(inPose(this.build!.data.skeleton), this.aspect());
  }

  /** Remembers how the whole animal is seen. */
  private measureWhole(): void {
    const whole = this.whole();
    this.wholeDistance = whole.distance;
    this.stage.setWhole(whole);
  }

  /** Finds out where the body is now, for camera, hidden points and dust. */
  private measureBody(): void {
    const field = new CreatureField(inPose(this.build!.data.skeleton), 0);
    this.clearance = (x, y, z) => field.distance(x, y, z);
    this.rig?.setClearance(this.clearance);
  }

  // --- ways to play ---------------------------------------------------------

  private chooseMode(mode: GameMode): void {
    this.togglePanel(null);
    const { isStanding } = this.potato;
    // A creature that was taken over stands in the normal mode already.
    if (mode === 'build' && isStanding) return;
    if (isStanding) this.leaveCreature();
    if (mode !== 'potato') this.potato.close();
    if (mode === 'breed' && isStanding) this.say('Wesen aus der Werkstatt können noch keine Jungen bekommen. Dein letztes Tier macht mit, dein Wesen wartet in der Werkstatt.');
    if (mode === 'potato') {
      if (isStanding) this.potato.toWorkshop();
      else if (this.build && !this.benchmark) this.potato.enter();
    } else if (mode === 'breed' && !this.breeding.isOpen) {
      this.select(null);
      this.resume();
      // Whatever the animal was doing, now it stands still at its place.
      Object.assign(this.motion, motionState('stand', { time: this.motion.time, beat: this.motion.beat, ground: this.motion.ground, calm: this.motion.calm, apart: this.motion.apart }));
      this.breeding.open();
    } else if (mode === 'build') {
      this.breeding.close();
    }
  }

  private syncMode(): void {
    this.modes.sync(this.potato.isOpen && !this.potato.isStanding ? 'potato' : this.breeding.isOpen ? 'breed' : 'build');
  }

  private createPotato(): Potato {
    return new Potato({
      storage: localStorageOrStub(), dust: this.dust,
      createWorker: () => new PotatoWorker() as unknown as SkinWorker,
      stage: () => this.stage,
      rig: () => this.rig,
      aspect: () => this.aspect(),
      quality: () => ({ mode: this.mode, level: this.level }),
      stood: (fresh) => this.stoodCreature(fresh),
      leaving: () => this.leaveCreature(),
      rebuilt: () => {
        this.creature.rebuilt();
        if (this.potato.isStanding) this.editor.adopt();
      },
      enter: () => {
        this.togglePanel(null);
        this.breeding.close();
        this.select(null);
        this.resume();
        this.dust.clear();
        this.stage.clear();
      },
      outdoors: (on) => {
        this.togglePanel(null);
        this.stage.setScenery(on ? this.scenery : null);
        if (!on) this.switchLook();
        this.syncMotion();
      },
      seen: (view) => this.seen(view),
      isSaved: (plan) => this.saved.holdsPotato(plan),
      isReady: () => this.build !== null,
      offers: () => this.build !== null && !this.benchmark && !this.breeding.isOpen && !this.editor.isOpen,
      bench: () => this.benchAnimal(),
      calm: () => this.motion.calm,
      restore: () => {
        this.creature.close();
        this.stage.idle = 1;
        this.stage.setScenery(this.scenery);
        const data = this.heldBack ?? this.build?.data;
        this.heldBack = null;
        if (!data) return;
        this.reframe = true;
        this.showBuild(data);
      },
      changed: () => {
        this.syncMode();
        this.syncControls();
        this.layout();
        this.trail.changed();
      },
      fade: () => this.fadeOut(),
    });
  }

  private createBreeding(createWorker: () => StoppableWorker): Breeding {
    return new Breeding({
      createWorker, storage: localStorageOrStub(), ancestry: this.ancestry, dust: this.dust,
      stage: () => this.stage,
      rig: () => this.rig,
      aspect: () => this.aspect(),
      margin: () => (document.body.classList.contains('folded') ? 0 : 1 - element('toolbar').offsetLeft / window.innerWidth),
      quality: () => ({ mode: this.mode, level: this.level }),
      current: () => this.current,
      built: () => (this.build && element('busy').hidden && !this.build.data.preview ? this.build.data : null),
      present: (animal, data) => this.present(animal, data),
      renew: () => this.requestBuild(),
      closePanels: () => this.togglePanel(null),
      fade: () => this.fadeOut(),
      seen: (view) => this.seen(view),
      keepQuietly: (animal) => this.keepQuietly(animal),
      forget: (animal) => this.stash.drop(animal),
      saved: () => this.saved.list(),
      freeName: (name, animal) => this.saved.freeName(name, animal),
      setName: (name) => {
        this.savedName = name;
        this.remember();
      },
      save: (name) => this.saved.saveAs(name),
      showTree: () => this.showTree(),
      changed: () => {
        this.syncMode();
        this.syncControls();
        this.layout();
        this.trail.changed();
      },
      busy: (on) => {
        element('busy').hidden = !on;
        element('busy').classList.toggle('spoken', this.dust.covering);
      },
      warn: (text) => {
        this.note = { kind: 'problem', text };
        this.syncNotice();
      },
    });
  }

  /** Puts an animal on the stage whose mesh is there already. */
  private present({ animal: { selection, shaping }, name, parents }: CurrentAnimal, data: MeshSuccess): void {
    Object.assign(this, { selection, shaping, savedName: name, parents });
    this.reframe = false;
    this.syncControls();
    this.showBuild(data);
    this.layout();
    this.rig?.glideTo(this.seen(this.whole()));
  }

  private showTree(): void {
    const { animal, name, parents } = this.current;
    this.tree.open({ animal, name: name ?? suggestName(animal, () => false), parents: this.ancestry.family(parents) });
  }

  // --- skeleton -----------------------------------------------------------

  private enterSkeleton(): void {
    if (!this.build || !this.rig || this.editor.isOpen) return;
    this.creature.select(null);
    this.select(null);
    this.resume();
    this.togglePanel(null);
    const standing = this.potato.isStanding;
    if (standing) this.potato.paused = false;
    this.editor.open();
    if (!this.editor.isOpen) return;
    this.stage.idle = EDIT_IDLE;
    this.potato.resting = standing;
    this.syncControls();
    this.layout();
    const whole = standing && this.potato.whole();
    if (whole) return this.rig.glideTo(this.seen({ ...whole, distance: whole.distance * (this.aspect() < 1 ? 1 : 0.9), azimuth: 1.12, polar: 1.36 }));
    const view = overview(inPose(this.build.data.skeleton), this.aspect());
    const room = this.build.data.skeleton.stance === 2 ? 1.06 : this.aspect() < 1 ? 1 : 0.86;
    this.rig.glideTo(this.seen({ ...view, distance: view.distance * room, azimuth: 1.12, polar: 1.36 }));
  }

  private leaveSkeleton(): void {
    this.stage.idle = 1;
    this.stage.held = false;
    this.trial = null;
    this.motions.show(false);
    this.trail.changed();
    this.tryCreature(false);
    this.potato.resting = false;
    this.syncControls();
    this.layout();
    const whole = this.potato.whole();
    if (this.rig && this.build) this.rig.glideTo(this.seen({ ...(whole ?? overview(inPose(this.build.data.skeleton), this.aspect())), azimuth: this.rig.goal.azimuth, polar: this.rig.goal.polar }));
  }

  /** What the skeleton mode works on: the animal, or the creature that stands in its place. */
  private editRig(): EditRig | null {
    if (this.potato.isOpen) {
      const shown = this.potato.isStanding ? this.potato.shown : null;
      return shown && creatureRig(shown.build.skeleton, shown.actor.poser);
    }
    return this.build ? animalRig(this.build.data.skeleton) : null;
  }

  /** A creature that only stands shows how it walks while its skeleton is tried out. */
  private tryCreature(on: boolean): void {
    const { potato } = this;
    if (!potato.isStanding) return void (this.creatureTrial = false);
    potato.resting = this.editor.isOpen && !on;
    if (on && potato.motion === 'stand') {
      potato.setMotion('walk');
      this.creatureTrial = true;
    } else if (!on && this.creatureTrial) {
      potato.setMotion('stand');
      this.creatureTrial = false;
    }
  }

  // --- a creature of the workshop in the normal mode ----------------------------

  /** The creature has taken the place of the animal, which stays within reach. */
  private stoodCreature(fresh: boolean): void {
    this.creature.rebuilt();
    if (!fresh) return;
    const { animal } = this.current;
    // A natural or saved animal is one tap away anyway.
    if ((this.parents || !isNatural(animal)) && !this.saved.holds(animal)) {
      this.stash.keep(this.current, true);
      this.say('Dein Wesen steht jetzt hier. Dein Tier von vorhin wartet im Menü „Modus“ unter „Zurückholen“.');
    }
    this.syncNotice();
  }

  /** The animal goes into the workshop as a creature of single parts. It stays the animal of the game, so nothing is lost. */
  private benchAnimal(): void {
    const { plan, lost } = planOfAnimal(this.current.animal);
    this.potato.take({ plan, name: null }, `Dein Tier liegt jetzt in der Werkstatt. Auf der Wiese bleibt es, wie es ist.${lost.length > 0 ? ` ${lossText(lost)}` : ''}`);
  }

  /** Everything that only belongs to the creature in the normal mode closes before it goes. */
  private leaveCreature(): void {
    this.editor.close();
    this.creature.select(null);
  }

  /** A creature from the list, a link or a text opens where the game is: in the normal mode it stands there, in the workshop it lies on the bench. */
  private takePotato(own: OwnPotato, text: string): void {
    const outside = !this.potato.isOpen || this.potato.isStanding;
    if (this.potato.isStanding) this.leaveCreature();
    this.breeding.close();
    this.potato.take(own, text, outside);
  }

  /** A short word in the notice of the game. */
  private say(text: string): void {
    this.note = { kind: 'swapped', text };
    this.syncNotice();
  }

  /** Bones move without a new skin, so this may happen in every frame. */
  private showPosture({ pose, weights }: Posture, done: boolean): void {
    if (!this.build) return;
    this.shaping = done ? withPosture(this.shaping, { pose, weights }) : { ...this.shaping, pose, weights };
    this.stage.setPosture(this.shaping);
    if (!done) return;
    this.stage.settlePosture();
    this.measureBody();
    this.measureWhole();
    this.remember();
  }

  /** The skin has been kneaded on the stage already; this keeps what was done. */
  private showClay(clay: Clay): void {
    if (!this.build) return;
    this.shaping = withClay(this.shaping, clay);
    this.stage.setPosture(this.shaping);
    this.remember();
  }

  private failBuild(message: string): void {
    if (this.breeding.holdsStage) return;
    if (!this.build && this.restored) {
      // A shared animal has failed: the own one may still work. An own one that fails is kept for another try.
      const own = this.linked ? this.stash.list()[0] : undefined;
      const { linked } = this;
      if (own) this.stash.drop(own.animal);
      if (!this.linked) this.keepOwn({ selection: uniformSelection('elephant'), shaping: NATURAL });
      this.linked = false;
      this.restored = own !== undefined;
      this.showAnimal(own?.animal ?? { selection: uniformSelection('elephant'), shaping: NATURAL }, own?.name ?? null, own?.parents);
      if (linked) this.note = { kind: 'problem', text: 'Das geteilte Tier lässt sich hier nicht darstellen.' };
      this.syncNotice();
      return;
    }
    element('busy').hidden = true;
    this.dust.reveal();
    if (this.buildWaiter) this.buildWaiter.reject(new Error(message));
    else if (!this.build) showFailure(`Beim Berechnen des Tieres ist ein Fehler aufgetreten: ${message}`);
    this.buildWaiter = null;
    // Go back to what is still visible.
    if (this.build) {
      this.selection = this.build.data.skeleton.selection;
      this.shaping = this.build.data.skeleton.shaping;
      // The name may belong to the animal that failed.
      this.savedName = null;
      this.parents = undefined;
      this.remember();
      this.stash.drop({ selection: this.selection, shaping: this.shaping });
      if (this.fetched) this.stash.keep(this.fetched);
      this.fetched = null;
      this.syncNotice();
    }
    this.syncControls();
  }

  /** Continues with the animal of the last visit. */
  private restoreAnimal(): void {
    const last = loadCurrent(localStorageOrStub());
    if (last) {
      ({ selection: this.selection, shaping: this.shaping } = last.animal);
      this.savedName = last.name;
      this.parents = last.parents;
      this.restored = true;
      // The page was left before the animal was replaced. Behind a creature that was taken over, it waits to be fetched back.
      if (!loadStanding(localStorageOrStub())) this.stash.drop(last.animal);
    }
    this.remembered = this.fingerprint({ selection: this.selection, shaping: this.shaping });
    this.syncNotice();
  }

  /** Takes an animal out of the address, if there is one, and keeps the own one. */
  private openLink(): boolean {
    const potato = readPotatoLink(location.hash);
    const link = readLink(location.hash);
    if (!link) return false;
    // Otherwise a reload would bring back the animal as it was sent.
    history.replaceState(history.state, '', location.pathname + location.search);
    this.benchmark?.abort();
    this.share.close();
    this.togglePanel(null);
    if (potato?.ok) {
      this.receivePotato(potato, potato.replaced);
      return false;
    }
    if (!link.ok) {
      this.note = { kind: 'problem', text: LINK_PROBLEMS[potato?.problem ?? link.problem] };
      this.syncNotice();
      return false;
    }
    const { selection, shaping, replaced } = link.animal;
    this.receive({ selection, shaping }, link.name, decodeFamily(link.family), replaced.length > 0);
    return true;
  }

  /** Opens the workshop with a creature that somebody has sent. */
  private receivePotato({ plan, name: sent }: OwnPotato, replaced: boolean): void {
    const name = sent && this.saved.freePotatoName(sent, plan);
    this.togglePanel(null);
    this.takePotato({ plan, name }, `${name ? `„${name}“` : 'Das geteilte Wesen'} ist da.${replaced ? ' Einige Teile sind hier unbekannt und wurden ersetzt.' : ''}`);
  }

  /** Shows an animal that somebody has sent as a link or as text, and keeps the own one. */
  private receive(animal: Animal, sent: string | null, family: Family | null, replaced: boolean): void {
    const name = sent && this.saved.freeName(sent, animal);
    this.keepOwn(animal);
    this.received = encodeAnimal(animal);
    saveReceived(localStorageOrStub(), this.received);
    const parents = family ? this.ancestry.add(family) : undefined;
    this.ancestry.keep(parents);
    // Written at once, because the link is gone from the address when somebody reloads too early.
    const problem = saveCurrent(localStorageOrStub(), { animal, name, parents });
    if (!this.build) this.restored = this.linked = true;
    this.showAnimal(animal, name, parents);
    this.remembered = this.fingerprint(animal);
    this.note = { kind: 'received', text: `${name ? `„${name}“` : 'Das geteilte Tier'} ist da.${family ? ' Seine Eltern sind auch dabei.' : ''}${replaced ? ' Einige Teile sind hier unbekannt und wurden ersetzt.' : ''}${problem === 'full' ? ' Der Speicher ist voll, es bleibt nur bis zum Neuladen.' : ''}` };
    this.syncNotice();
  }

  /** Only an animal that could be built is kept, so that a broken one cannot spoil every start. */
  private remember(): void {
    if (!this.build) return;
    const { selection, shaping } = this.build.data.skeleton;
    const fingerprint = this.fingerprint({ selection, shaping });
    if (fingerprint === this.remembered) return;
    this.remembered = fingerprint;
    saveCurrent(localStorageOrStub(), { animal: { selection, shaping }, name: this.savedName, parents: this.parents });
  }

  private fingerprint(animal: Animal): string {
    return JSON.stringify([animal, this.savedName, this.parents]);
  }

  private get current(): CurrentAnimal {
    return { animal: { selection: this.selection, shaping: this.shaping }, name: this.savedName, ...(this.parents && { parents: this.parents }) };
  }

  // --- state changes ------------------------------------------------------

  private setMode(mode: RenderMode): void {
    if (mode === this.stage.mode) return;
    this.mode = mode;
    const wasFlat = this.stage.isFlat;
    this.stage.dispose();
    this.stage = new Stage(element('stage'), mode);
    this.stage.showTongue = this.active === 'tongue';
    this.stage.idle = this.editor.isOpen && !this.editor.isTrying ? EDIT_IDLE : 1;
    // Every measurement uses the same plain meadow.
    if (!this.benchmark) this.stage.setScenery(this.potato.isOpen && !this.potato.isTrying ? null : this.scenery);
    this.stage.setFlat(this.wantsFlat && wasFlat);
    // Keep the current animal visible until the new one is ready.
    if (!this.potato.restage() && !this.breeding.restage() && this.build) this.stage.setAnimal(this.build.data);
    this.layout();
    this.statsSince = 0;
  }

  private setScenery(scenery: Scenery): void {
    this.scenery = scenery;
    saveScenery(localStorageOrStub(), scenery);
    if (!this.potato.isOpen || this.potato.isTrying) this.stage.setScenery(scenery);
    this.syncMotion();
    // Some places offer fewer choices, so the panel changes its height.
    this.layout();
    if (!this.resting) return;
    // A colour picker reports many colours while it is dragged.
    clearTimeout(this.redraw);
    this.redraw = window.setTimeout(() => this.resting && this.drawFlat(), 60);
  }

  private chooseMotion(motion: Motion): void {
    if (this.potato.isTrying) {
      this.potato.setMotion(motion);
      return this.syncMotion();
    }
    this.motionChoice = motion;
    this.trial = null;
    saveMotion(localStorageOrStub(), motion);
    this.resume();
    this.syncMotion();
  }

  /** What the animal does right now: it holds still while one of its parts is being changed. */
  private get currentMotion(): Motion {
    if (this.benchmark) return 'walk';
    if (this.breeding.motion) return this.breeding.motion;
    if (this.editor.isOpen) return this.editor.isTrying ? this.trial ?? this.motionChoice : 'stand';
    return this.active ? 'stand' : this.motionChoice;
  }

  private select(slot: SlotId | null): void {
    this.editor.close();
    if (slot === this.active) return;
    this.resume();
    this.active = slot;
    this.toolbarPeek = false;
    this.syncToolbar();
    this.stage.showTongue = slot === 'tongue';
    this.togglePanel(null);
    this.syncControls();
    this.layout();
    if (!this.rig || !this.build) return;
    this.rig.glideTo(this.seen(this.viewOf(inPose(this.build.data.skeleton), slot)));
  }

  /** The 2D mode sees everything from the side. */
  private seen(view: View): View {
    return this.flatMode ? fromSide(view) : view;
  }

  /** Close view of a part. Where nothing is, the whole animal is shown. */
  private viewOf(skeleton: Skeleton, slot: SlotId | null): View {
    const exists = slot && (skeleton.frames[slot] || (isExtraSlot(slot) && canCarry(slot, skeleton.selection, skeleton.shaping)));
    return exists ? focusOn(skeleton, slot, this.aspect()) : overview(skeleton, this.aspect());
  }

  // --- controls -----------------------------------------------------------

  private createMarker(slot: SlotId): Marker {
    const button = document.createElement('button');
    button.className = 'marker';
    button.setAttribute('aria-label', SLOT_LABELS[slot]);
    // Pointers are handled by the stage; this serves keyboards and screen readers.
    button.addEventListener('click', () => this.select(slot));
    element('markers').append(button);
    return { slot, button, bones: [], offset: slot === 'eyes' ? ABOVE_EYE : new Vector3() };
  }

  private bindControls(): void {
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=mode]')) {
      input.addEventListener('change', () => {
        this.setMode(input.value as RenderMode);
        saveMode(localStorageOrStub(), this.mode);
        this.requestBuild();
      });
    }
    const level = element<HTMLInputElement>('level');
    level.addEventListener('input', () => (element('level-value').textContent = `${level.value} von 5`));
    level.addEventListener('change', () => {
      this.level = Number(level.value) as DetailLevel;
      this.requestBuild();
    });
    for (const id of PANELS) element(`${id}-toggle`).addEventListener('click', () => this.togglePanel(id));
    element('flat-toggle').addEventListener('click', () => this.setFlatMode(!this.flatMode));
    this.syncFlatMode();
    element('toolbar-toggle').addEventListener('click', () => this.toggleToolbar());
    this.syncToolbar();
    const markersToggle = element('markers-toggle');
    markersToggle.setAttribute('aria-pressed', String(this.showMarkers));
    markersToggle.addEventListener('click', () => {
      this.showMarkers = !this.showMarkers;
      markersToggle.setAttribute('aria-pressed', String(this.showMarkers));
      MARKERS.save(localStorageOrStub(), this.showMarkers);
    });
    element<HTMLInputElement>('stats-toggle').addEventListener('change', (event) => {
      element('stats').hidden = !(event.target as HTMLInputElement).checked;
      if (this.resting) element('stats').textContent = PAUSED_STATS;
      this.statsSince = 0;
    });
    element('notice-save').addEventListener('click', () => this.offerSaving());
    element('notice-undo').addEventListener('click', () => {
      const [own] = this.stash.list();
      if (own) this.fetchBack(own);
    });
    element('notice-close').addEventListener('click', () => {
      if (this.note?.kind !== 'problem') this.stash.dismiss();
      this.note = null;
      this.syncNotice();
    });
    element('part-ok').addEventListener('click', () => (this.creature.active ? this.creature.select(null) : this.select(null)));
    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') this.closeTop();
    });
    element('benchmark-start').addEventListener('click', () => void this.startBenchmark());
    element('benchmark-close').addEventListener('click', () => this.closeBenchmark());
    element('benchmark-copy').addEventListener('click', () => void this.copyReport());
  }

  private get panelOpen(): boolean {
    return this.motions.open || PANELS.some((id) => !element(id).hidden);
  }

  /** Things that lie on top of each other right now, for the back button of the browser. */
  private get openThings(): number {
    const { active, editor, gallery, share, tree, panelOpen } = this;
    return this.potato.openThings + this.breeding.openThings + [active !== null || this.creature.active !== null || editor.isOpen, gallery.isOpen, tree.isOpen, panelOpen, share.isOpen, !element('benchmark').hidden].filter(Boolean).length;
  }

  /** What the Escape key and the back button do. */
  private closeTop(): void {
    if (this.share.isOpen) this.share.close();
    else if (!element('benchmark').hidden) this.closeBenchmark();
    else if (this.gallery.isOpen) this.gallery.close();
    else if (this.tree.isOpen) this.tree.close();
    else if (this.panelOpen) this.togglePanel(null);
    else if (this.editor.isOpen) this.editor.close();
    else if (this.creature.active) this.creature.select(null);
    else if (this.active) this.select(null);
    else if (!this.potato.closeTop()) this.breeding.closeTop();
  }

  private togglePanel(name: (typeof PANELS)[number] | null, keepMotions = false): void {
    if (name) this.breeding.closePicker();
    if (!keepMotions) this.motions.show(false);
    const wasOpen = !element('scenery').hidden;
    for (const id of PANELS) {
      const open = id === name && element(id).hidden === true;
      element(id).hidden = !open;
      element(`${id}-toggle`).setAttribute('aria-expanded', String(open));
      if (open && id === 'saved') this.saved.open();
      if (open && id === 'modes') {
        this.modes.offer(this.offers());
        element('toolbar').classList.remove('waiting');
      }
      if (open && id === 'animals') this.animals.show();
    }
    if (wasOpen === element('scenery').hidden) {
      this.layout();
      if (this.resting) this.drawFlat();
    }
    this.trail.changed();
  }

  /** Second way to every part, also for those hidden behind the body or removed. */
  private createPartList(): void {
    element('parts').replaceChildren(
      ...SLOT_IDS.flatMap((slot) => {
        const button = document.createElement('button');
        button.dataset.slot = slot;
        button.append(SLOT_LABELS[slot], document.createElement('small'));
        button.addEventListener('click', () => {
          if (slot === this.active) this.togglePanel(null);
          else this.select(slot);
        });
        if (slot !== 'hairHead') return [button];
        return [Object.assign(document.createElement('h3'), { textContent: 'Haare und Zunge' }), button];
      }),
    );
  }

  /** Shows a natural animal. An own one that is not saved can be fetched back. */
  private showSpecies(species: SpeciesId): void {
    const animal: Animal = { selection: uniformSelection(species), shaping: NATURAL };
    this.keepOwn(animal);
    this.showAnimal(animal, null);
  }

  /** Offers to fetch the animal on the stage back, unless it is easy to get anyway. */
  private keepOwn(next: Animal): void {
    const { animal } = this.current;
    const text = encodeAnimal(animal);
    if ((!this.parents && isNatural(animal)) || text === encodeAnimal(next) || this.saved.holds(animal)) return;
    // An animal that somebody else has sent must not take the place of the own one.
    this.stash.keep(this.current, text === this.received && this.stash.announced);
    this.syncNotice();
  }

  /** Keeps an own animal without a word about it. */
  private keepQuietly(own: CurrentAnimal): void {
    if ((own.parents || !isNatural(own.animal)) && !this.saved.holds(own.animal)) this.stash.keep(own, true);
  }

  /** Brings a replaced animal back. The one on the stage takes its place, so that nothing gets lost. */
  private fetchBack(wanted: CurrentAnimal): void {
    // Written at once: until the animal is built, it would be nowhere if somebody reloads.
    saveCurrent(localStorageOrStub(), wanted);
    this.stash.dismiss();
    this.stash.drop(wanted.animal);
    this.keepOwn(wanted.animal);
    const kept = this.stash.announced;
    this.showAnimal(wanted.animal, wanted.name, wanted.parents);
    this.remembered = this.fingerprint(wanted.animal);
    this.fetched = wanted;
    if (kept) this.note = { kind: 'swapped', text: 'Getauscht. Das andere Tier ist noch da.' };
    this.syncNotice();
  }

  private syncNotice(): void {
    const { note, stash } = this;
    const { announced } = stash;
    const news = note ? (note === this.seenNote ? null : note) : stash.fresh ? encodeAnimal(stash.list()[0].animal) : null;
    if (!news) {
      this.told = null;
      this.hint.hide();
      return;
    }
    element('notice').dataset.kind = note?.kind ?? 'replaced';
    element('notice-text').textContent = note?.text ?? 'Dein Tier wurde ersetzt.';
    element('notice-save').hidden = note?.kind !== 'received';
    element('notice-undo').hidden = !announced || note?.kind === 'problem';
    // The same news once more does not begin anew.
    if (news === this.told) return;
    this.told = news;
    element('toolbar').classList.remove('waiting');
    const later = [note?.kind === 'received' && 'Speichern', announced && note?.kind !== 'problem' && 'Zurückholen'].filter(Boolean).join(' und ');
    this.hint.show(note?.kind === 'problem' ? PROBLEM_TIME : HINT_TIME, `${element('notice-text').textContent}${later ? ` ${later} geht auch später im Menü „Modus“.` : ''}`);
  }

  /** The notice has faded away. What it has offered now stands in the menu of the modes, and a point leads there. */
  private endNotice(): void {
    if (this.note) this.seenNote = this.note;
    if (this.note?.kind !== 'problem') this.stash.mute();
    this.told = null;
    element('toolbar').classList.toggle('waiting', this.offers().length > 0);
  }

  private offerSaving(): void {
    this.potato.close();
    this.note = null;
    this.syncNotice();
    this.togglePanel(null);
    this.togglePanel('saved');
  }

  /** Everything that a notice may have offered and that can still be done. */
  private offers(): Offer[] {
    const { note } = this;
    const { animal, name } = this.current;
    const [lost] = this.saved.missing();
    const offers: Offer[] = [];
    if (lost) offers.push({ id: 'fetch', label: `„${nameOf(lost)}“ zurückholen`, about: 'Das Tier von vorhin. Das jetzige bleibt auch erhalten.', picture: this.snapshots.of(lost.animal), run: () => {
      this.togglePanel(null);
      this.fetchBack(lost);
    } });
    if (!this.breeding.bar && encodeAnimal(animal) === this.received && !this.saved.holds(animal)) offers.push({ id: 'save', label: `${name ? `„${name}“` : 'Dieses Tier'} speichern`, about: 'Das Tier, das du bekommen hast', picture: this.snapshots.of(animal), run: () => this.offerSaving() });
    if (note?.kind === 'problem') offers.push({ id: 'problem', label: 'Hinweis noch einmal zeigen', about: note.text, picture: iconOf('warning'), run: () => {
      this.togglePanel(null);
      this.seenNote = null;
      this.syncNotice();
    } });
    return offers;
  }

  /** The hidden main view rests completely while the overview renders. */
  private coverBy(open: boolean, opener: string | null): void {
    if (open) this.editor.close();
    this.blockBackground(open);
    if (open) {
      this.benchmark?.abort();
      this.togglePanel(null);
      return;
    }
    if (!this.resting) this.startLoop();
    if (opener) element(opener).focus();
  }

  /** Replaces the whole animal. */
  private showAnimal({ selection, shaping }: Animal, name: string | null, parents?: Lineage): void {
    // An animal that is fetched, loaded or received wants to be seen: the workshop makes room and keeps its creature.
    this.potato.close();
    this.breeding.interrupt();
    this.selection = selection;
    this.shaping = shaping;
    this.savedName = name;
    this.parents = parents;
    this.note = null;
    this.syncNotice();
    this.select(null);
    this.resume();
    this.syncControls();
    this.reframe = true;
    this.requestBuild();
  }

  private syncPartList(): void {
    for (const button of element('parts').querySelectorAll<HTMLButtonElement>('button[data-slot]')) {
      const slot = button.dataset.slot as SlotId;
      const missing = !canCarry(slot, this.selection, this.shaping);
      button.disabled = missing;
      button.querySelector('small')!.textContent = missing ? missingPlace(slot, this.shaping.removed) : this.isBare(slot) ? 'keine' : this.shaping.removed.includes(slot) ? 'entfernt' : catalog[this.selection[slot]].label;
    }
  }

  /** Whether the chosen species has no hair or tongue at this place. */
  private isBare(slot: SlotId): boolean {
    return isExtraSlot(slot) && isBare(partAt(slot, this.selection, this.shaping));
  }

  /** Short ways to the hair, brows or tongue next to a part and back; a plus sign marks what is still missing. */
  private syncRelated(slot: SlotId): void {
    element('part-related').replaceChildren(
      ...relatedTo(slot).filter((other) => canCarry(other, this.selection, this.shaping)).map((other) => {
        const button = document.createElement('button');
        const missing = this.isBare(other) || this.shaping.removed.includes(other);
        const icon = placeIcon(other);
        if (icon) setButton(button, icon, shortLabel(other, slot));
        else button.textContent = shortLabel(other, slot);
        button.classList.toggle('missing', missing);
        button.setAttribute('aria-label', (missing ? '+ ' : '') + SLOT_LABELS[other]);
        button.addEventListener('click', () => this.select(other));
        return button;
      }),
    );
  }

  // --- shape of a single part ----------------------------------------------

  private sizeOf(slot: SlotId): Size {
    return this.shaping.sizes[slot] ?? { length: 1, width: 1 };
  }

  private bindShapeControls(): void {
    for (const key of ['length', 'width'] as const) {
      const input = element(`size-${key}`).querySelector('input')!;
      const change = () => {
        if (!this.active) return;
        const size = { ...this.sizeOf(this.active), [key]: Number(input.value) / 100 };
        this.shaping = { ...this.shaping, sizes: { ...this.shaping.sizes, [this.active]: size } };
        this.syncShape(this.active);
      };
      input.addEventListener('input', () => {
        if (this.creature.active) return this.creature.resize(Number(input.value), false);
        change();
        this.requestPreview();
      });
      input.addEventListener('change', () => {
        if (this.creature.active) return this.creature.resize(Number(input.value), true);
        change();
        this.requestBuild(this.active, false);
      });
    }
    element('part-reset').addEventListener('click', () => {
      if (this.creature.active) return this.creature.reset();
      if (!this.active) return;
      const { [this.active]: _old, ...sizes } = this.shaping.sizes;
      this.shaping = { ...this.shaping, sizes };
      this.syncShape(this.active);
      this.requestBuild(this.active);
    });
    element('part-stance').addEventListener('click', () => {
      this.shaping = { ...this.shaping, stance: this.stance() === 2 ? 4 : 2 };
      if (this.active) this.syncShape(this.active);
      this.requestBuild();
    });
    element('part-remove').addEventListener('click', () => {
      if (this.creature.active) this.creature.remove();
      else if (this.active) this.setRemoved(this.active, !this.shaping.removed.includes(this.active));
    });
  }

  private stance(): Stance {
    return this.shaping.stance ?? catalog[this.selection.rump].stance;
  }

  private setRemoved(slot: SlotId, removed: boolean): void {
    const others = this.shaping.removed.filter((other) => other !== slot);
    this.shaping = { ...this.shaping, removed: removed ? [...others, slot] : others };
    this.syncControls();
    this.requestBuild(slot);
  }

  private syncShape(slot: SlotId): void {
    const labels = sizeLabels(slot);
    const size = this.sizeOf(slot);
    const bare = this.isBare(slot);
    const removed = this.shaping.removed.includes(slot) || bare;
    for (const key of ['length', 'width'] as const) {
      const row = element(`size-${key}`);
      row.hidden = labels[key] === null || removed;
      // A creature has other limits for its one slider.
      Object.assign(row.querySelector('input')!, { min: '50', max: '170' });
      row.querySelector('span')!.textContent = labels[key];
      row.querySelector('output')!.textContent = `${Math.round(size[key] * 100)} %`;
      row.querySelector('input')!.value = String(Math.round(size[key] * 100));
    }
    element('part-reset').hidden = removed || (size.length === 1 && size.width === 1);
    element('part-stance').hidden = !(isLegSlot(slot) || isFootSlot(slot)) || removed;
    if (this.stance() === 2) setButton(element('part-stance'), 'fourLegs', 'Auf 4 Beine stellen');
    else setButton(element('part-stance'), 'twoLegs', 'Auf 2 Beine stellen');
    element('part-remove').hidden = isBodySlot(slot) || bare;
    if (removed) setButton(element('part-remove'), 'puzzle', 'Einsetzen');
    else setButton(element('part-remove'), 'thumbDown', 'Entfernen');
  }

  private syncMotion(): void {
    if (this.potato.isTrying) this.motions.sync(this.potato.motion, this.potato.paused, this.stage.terrain.medium);
    else this.motions.sync(this.trial ?? this.motionChoice, this.pausedFrom !== null, this.stage.terrain.medium);
  }

  private syncControls(): void {
    this.syncMotion();
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=mode]')) input.checked = input.value === this.mode;
    element<HTMLInputElement>('level').value = String(this.level);
    element('level-value').textContent = `${this.level} von 5`;
    for (const { slot, button } of this.markers) button.setAttribute('aria-pressed', String(slot === this.active));

    this.syncPartList();
    const slot = this.active;
    const opened = element('part').hidden === true;
    const piece = this.creature.active;
    element('part').hidden = !slot && !piece;
    this.potato.offer();
    element('motion').hidden = slot !== null || piece !== null || this.editor.isOpen || this.breeding.bar !== null || (this.potato.isOpen && !this.potato.isTrying);
    document.body.classList.toggle('editing', this.editor.isOpen);
    document.body.classList.toggle('choosing', slot !== null || piece !== null);
    if (piece) return this.creature.sync();
    if (!slot) return;
    element('part-name').textContent = titleOf(slot);
    this.syncShape(slot);
    this.syncRelated(slot);
    this.syncOptions(slot, opened);
  }

  /** The list stays as it is while another species is chosen, so that it keeps its place and nothing flickers. */
  private syncOptions(slot: SlotId, opened: boolean): void {
    const fresh = !this.options.holds(slot);
    if (fresh) this.options.fill(slot, this.createChoices(slot), false);
    const species = this.selection[slot];
    const swapped = isFootSlot(slot) && (this.shaping.swapped ?? []).includes(slot);
    const none = this.shaping.removed.includes(slot) || this.isBare(slot);
    this.options.choose(none ? null : choiceId(species, swapped), catalog[species].label, () => chosenSymbol(species));
    if (fresh || opened) this.options.reveal();
  }

  private createChoices(slot: SlotId) {
    // Hands and feet of a species are both offered at every leg.
    return sectionsOf(choicesFor(slot), (species) => catalog[species].group, GROUPS).map(({ group, items }) => ({
      group: { label: group, face: () => faceOf(group) },
      items: items.flatMap((species) => (isFootSlot(slot) && hasTwoForms(species) ? [false, true] : [false]).map((swapped) => {
        const id = choiceId(species, swapped);
        const button = document.createElement('button');
        const [animal, box] = [document.createElement('span'), document.createElement('span')];
        const name = document.createElement('strong');
        const form = document.createElement('small');
        name.textContent = catalog[species].label;
        form.textContent = partAt(slot, uniformSelection(species), { ...NATURAL, swapped: isFootSlot(slot) && swapped ? [slot] : [] }).traits.form;
        animal.className = 'animal';
        box.className = 'box';
        animal.append(symbolOf(species), name);
        box.append(pictureOf(slot, species, swapped), form);
        button.append(animal, box);
        button.addEventListener('click', () => {
          if (button.getAttribute('aria-pressed') === 'true') return;
          const before = { selection: this.selection, shaping: this.shaping };
          const after = choosePart(before, slot, species, swapped);
          const clay = keptClay(before, after);
          if ((clay?.length ?? 0) < (before.shaping.clay?.length ?? 0)) {
            // What was kneaded into the old part does not fit the new one. The kneaded animal stays within reach.
            this.stash.keep(this.current);
            this.note = { kind: 'swapped', text: 'Das neue Körperteil ist noch glatt. Dein geknetetes Tier ist noch da.' };
            this.syncNotice();
          }
          this.selection = after.selection;
          this.shaping = withClay(after.shaping, clay);
          // Choosing a species also brings a removed part back.
          this.setRemoved(slot, false);
        });
        return { id, element: button };
      })),
    }));
  }

  private bindGestures(stage: HTMLElement): void {
    const apply = (gesture: Gesture | null) => {
      if (!gesture || this.benchmark || this.pausedFrom) return;
      if (gesture.kind === 'tap') {
        const slot = pickHotSpot(this.spots, gesture.x, gesture.y);
        const piece = this.potato.isStanding && !this.editor.isOpen ? pickHotSpot(this.creature.spots, gesture.x, gesture.y) : null;
        if (piece) this.creature.select(piece);
        else if (slot) this.select(slot);
        else if (this.panelOpen || !this.breeding.tap(gesture.x, gesture.y)) this.togglePanel(null);
      } else if (gesture.kind === 'drag') {
        if (!this.wantsFlat) this.rig?.orbit(-gesture.dx * 0.008, -gesture.dy * 0.006);
      } else {
        this.zoom(gesture.factor);
      }
    };
    /** Finger that holds a point of the skeleton. */
    let holding: { id: number; x: number; y: number } | null = null;
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      stage.setPointerCapture(e.pointerId);
      if (holding) {
        // With a second finger both turn to the camera.
        this.editor.release(true);
        this.gestures.down(holding.id, holding.x, holding.y, e.timeStamp);
        holding = null;
      } else if (this.gestures.idle && this.editor.grab(e.clientX, e.clientY)) {
        holding = { id: e.pointerId, x: e.clientX, y: e.clientY };
        return;
      }
      this.gestures.down(e.pointerId, e.clientX, e.clientY, e.timeStamp);
    });
    stage.addEventListener('pointermove', (e) => {
      if (holding?.id !== e.pointerId) return apply(this.gestures.move(e.pointerId, e.clientX, e.clientY));
      Object.assign(holding, { x: e.clientX, y: e.clientY });
      this.editor.moveTo(e.clientX, e.clientY);
    });
    const letGo = (id: number, slipped = false) => {
      if (holding?.id !== id) return false;
      holding = null;
      this.editor.release(slipped);
      return true;
    };
    /** Last tap of a finger on the picture. */
    let tapped = { x: 0, y: 0, time: -Infinity };
    stage.addEventListener('pointerup', (e) => {
      if (letGo(e.pointerId)) return;
      const gesture = this.gestures.up(e.pointerId, e.timeStamp);
      if (gesture?.kind === 'tap' && e.pointerType !== 'mouse') tapped = { x: e.clientX, y: e.clientY, time: e.timeStamp };
      apply(gesture);
    });
    // After the tap of a finger the browser sends a click to whatever lies there by then. A bar that the tap has just
    // opened must not take it for a press on one of its buttons.
    window.addEventListener('click', (e) => {
      if (e.timeStamp - tapped.time > 700 || Math.hypot(e.clientX - tapped.x, e.clientY - tapped.y) > 12 || stage.contains(e.target as Node)) return;
      e.stopPropagation();
      e.preventDefault();
    }, true);
    stage.addEventListener('pointercancel', (e) => letGo(e.pointerId, true) || this.gestures.cancel(e.pointerId));
    stage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (!this.benchmark && !this.pausedFrom) this.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.002));
      },
      { passive: false },
    );
  }

  private zoom(factor: number): void {
    // While the camera still turns to the side, a pinch would stop it halfway.
    if (this.wantsFlat && !this.stage.isFlat) return;
    this.rig?.zoom(factor);
  }

  // --- 2D mode and toolbar -------------------------------------------------

  /** Measurements always show the 3D picture. */
  private get wantsFlat(): boolean {
    return this.flatMode && !this.benchmark && (!this.potato.isOpen || this.potato.isTrying);
  }

  private setFlatMode(on: boolean): void {
    if (on === this.flatMode) return;
    this.flatMode = on;
    FLAT.save(localStorageOrStub(), on);
    this.syncFlatMode();
    if (!this.rig || !this.build) return;
    const skeleton = inPose(this.build.data.skeleton);
    const whole = this.whole();
    const back = this.before3d;
    if (on) {
      // A close view of a part or of the skeleton belongs to what is open, not to what comes afterwards.
      const { goal } = this.rig;
      this.before3d = this.pausedFrom ?? (this.active || this.editor.isOpen ? null : { ...goal, distance: goal.distance / whole.distance });
    } else {
      this.before3d = null;
    }
    if (this.pausedFrom) {
      // The picture of the pause stays; only what follows is another.
      this.pausedFrom = on ? fromSide({ ...whole, distance: 1 }) : back ?? { ...whole, distance: 1 };
      return;
    }
    if (on) {
      this.rig.glideTo(fromSide(this.active ? this.viewOf(skeleton, this.active) : whole));
      return;
    }
    this.switchLook(true);
    this.rig.glideTo(this.active ? this.viewOf(skeleton, this.active) : back ? { ...back, target: whole.target, distance: back.distance * whole.distance } : whole);
  }

  private syncFlatMode(): void {
    const button = element('flat-toggle');
    button.setAttribute('aria-pressed', String(this.flatMode));
    button.querySelector('span')!.textContent = this.flatMode ? '2D an' : '2D aus';
  }

  /** Changes between the two looks while the camera stands at the side, where both show the same. */
  private switchLook(fade = false): void {
    if (this.wantsFlat === this.stage.isFlat) return;
    if (fade) this.fadeOut();
    this.stage.setFlat(this.wantsFlat);
    this.rig?.setFree(this.wantsFlat);
    this.potato.relook();
  }

  /** The last picture stays on top for a moment and disappears softly. */
  private fadeOut(): void {
    const { canvas } = this.stage;
    const last = document.createElement('canvas');
    [last.width, last.height] = [canvas.width, canvas.height];
    last.className = 'fading';
    // The browser only holds a frame until the next pause.
    this.stage.render(this.rig!.view, this.motion);
    last.getContext('2d')?.drawImage(canvas, 0, 0);
    element('stage').append(last);
    setTimeout(() => {
      last.remove();
      last.width = last.height = 0;
    }, 450);
  }

  private get toolbarGivesWay(): boolean {
    return this.active !== null && window.matchMedia('(max-width: 480px)').matches;
  }

  private toggleToolbar(): void {
    if (this.toolbarGivesWay) {
      this.toolbarPeek = !this.toolbarPeek;
    } else {
      this.toolbarOpen = !this.toolbarOpen;
      TOOLBAR.save(localStorageOrStub(), this.toolbarOpen);
    }
    this.syncToolbar();
    if (document.body.classList.contains('folded') && PANELS.some((id) => !element(id).hidden)) this.togglePanel(null);
    this.layout();
  }

  private syncToolbar(): void {
    const open = this.toolbarGivesWay ? this.toolbarPeek : this.toolbarOpen;
    element('toolbar-toggle').setAttribute('aria-expanded', String(open));
    document.body.classList.toggle('folded', !open);
    if (!open) element('hint').hidden = true;
  }

  // --- layout and frames --------------------------------------------------

  /** Height at the bottom covered by the controls that are visible right now. */
  private inset(): number {
    if (this.benchmark) return 0;
    const workshop = this.potato.insets;
    if (workshop) return workshop.bottom;
    const above = (id: string) => window.innerHeight - element(id).getBoundingClientRect().top;
    // The motions stand above the bar of the skeleton, however high it is.
    if (this.editor.isOpen) document.body.style.setProperty('--bar', `${above('skeleton')}px`);
    const bar = above(this.motions.open ? 'motions' : this.breeding.bar && !this.active ? this.breeding.bar : this.editor.isOpen ? 'skeleton' : this.active || this.creature.active ? 'part' : 'motion');
    // On an upright screen the surroundings lie at the bottom as well.
    const scenery = element('scenery').hidden ? 0 : above('scenery');
    return scenery < window.innerHeight * 0.7 ? Math.max(bar, scenery) : bar;
  }

  private aspect(): number {
    return Math.max(1, window.innerWidth - (this.potato.insets?.left ?? 0)) / Math.max(1, window.innerHeight - this.bottomInset);
  }

  /** Reads the page layout, so it only runs when something has changed. */
  private layout(): void {
    this.syncToolbar();
    this.bottomInset = this.inset();
    const aspect = this.aspect();
    this.rig?.refit(this.framed, aspect);
    this.framed = aspect;
    this.stage.resize(window.innerWidth, window.innerHeight, this.bottomInset, this.potato.insets?.left ?? 0);
    if (this.build) this.measureWhole();
  }

  /** Turns to the side, then the flat picture takes over and the loop ends. */
  private pause(): void {
    if (this.pausedFrom || !this.rig || !this.build) {
      this.syncControls();
      return;
    }
    // While the camera still moves, its destination counts, scaled to the screen format.
    const { goal } = this.rig;
    this.pausedFrom = { ...goal, distance: goal.distance / overview(inPose(this.build.data.skeleton), this.aspect()).distance };
    this.togglePanel(null);
    this.syncControls();
    this.rig.glideTo(sideView(inPose(this.build.data.skeleton), this.aspect()));
  }

  private resume(): void {
    if (!this.pausedFrom || !this.rig || !this.build) return;
    const skeleton = inPose(this.build.data.skeleton);
    // The screen may have been rotated: start where the flat picture is.
    if (this.resting) {
      this.rig.jumpTo(sideView(skeleton, this.aspect()));
      this.switchLook();
    }
    this.rig.glideTo({ ...this.pausedFrom, distance: this.pausedFrom.distance * overview(skeleton, this.aspect()).distance });
    this.pausedFrom = null;
    element('flat').hidden = true;
    element('stage').hidden = false;
    this.syncControls();
    if (!this.resting) return;
    this.resting = false;
    clearTimeout(this.redraw);
    this.flat.release();
    this.startLoop();
  }

  private startLoop(): void {
    this.lastFrame = performance.now();
    this.statsSince = 0;
    if (this.looping) return;
    this.looping = true;
    requestAnimationFrame((time) => this.frame(time));
  }

  private rest(): void {
    this.resting = true;
    this.drawFlat();
    element('flat').hidden = false;
    element('markers').hidden = true;
    this.spots = [];
    this.dust.clear();
    element('stats').textContent = PAUSED_STATS;
    // The 3D picture stays below until the flat one has faded in.
    setTimeout(() => (element('stage').hidden = this.resting), 500);
  }

  private drawFlat(): void {
    if (!this.build) return;
    const { data } = this.build;
    const screen = { width: window.innerWidth, height: window.innerHeight, inset: this.bottomInset };
    this.flat.draw(data, this.scenery, sideView(inPose(data.skeleton), this.aspect()), screen, this.motion, this.motionChoice);
  }

  private frame(time: number): void {
    if (this.gallery.isOpen || this.tree.isOpen) {
      this.looping = false;
      return;
    }
    if (this.pausedFrom && this.rig && !this.rig.gliding && element('busy').hidden) {
      this.looping = false;
      this.rest();
      return;
    }
    this.frames++;
    requestAnimationFrame((next) => this.frame(next));
    const dt = Math.min(0.1, Math.max(0, (time - this.lastFrame) / 1000));
    this.lastFrame = time;
    if (this.rig) {
      if (!this.rig.gliding || !this.wantsFlat) this.switchLook(true);
      this.rig.update(dt);
      this.motion.apart = this.spreadLegs(dt);
      this.editor.update(dt);
      // While a finger pulls at a joint, a standing animal holds its breath.
      const still = this.editor.dragging && this.motion.progress >= 1;
      this.motion = advanceMotion(this.motion, still ? 0 : dt, this.currentMotion, this.stage.stride, this.stage.tempo);
      this.breeding.frame(dt);
      this.potato.frame(dt);
      this.stage.render(this.benchmarkView ?? this.potato.seen(this.rig.view), this.potato.motionState ?? this.motion);
      this.placeMarkers(time);
      this.editor.draw();
      this.dust.frame(dt, window.innerWidth, window.innerHeight, () => (this.potato.isOpen ? this.potato.dustPoint() : this.breeding.dustPoint() ?? this.dustPoint()));
      this.updateStats(time);
    }
    const waiters = this.frameWaiters;
    this.frameWaiters = [];
    for (const resolve of waiters) resolve(time);
  }

  /** Seen flat from the side, a standing animal puts its far legs beside the near ones, as in the pause. */
  private spreadLegs(dt: number): number {
    const before = this.motion.apart ?? 0;
    return this.wantsFlat ? Math.min(1, before + dt * 1.4) : this.benchmark ? 0 : Math.max(0, before - dt * 1.4);
  }

  private placeMarkers(time: number): void {
    if (this.potato.isStanding) {
      // Its points come from its plan; those of the animal behind it rest.
      for (const { button } of this.markers) if (!button.hidden) button.hidden = true;
      element('markers').hidden = false;
      this.spots = [];
      return this.creature.frame();
    }
    if (this.benchmark || this.pausedFrom || this.editor.isOpen || this.breeding.bar || this.potato.isOpen || !this.showMarkers) {
      element('markers').hidden = true;
      this.spots = [];
      return;
    }
    element('markers').hidden = false;
    const close = this.active !== null || (this.rig !== null && this.rig.view.distance < CLOSE * this.wholeDistance);
    const placed = this.markers.map(({ slot, button, bones, offset }) => {
      let spot: ReturnType<Stage['projectBone']> = null;
      for (const bone of close || !isExtraSlot(slot) ? bones : []) {
        const candidate = this.stage.projectBone(bone, offset);
        if (candidate && (!spot || candidate.distance < spot.distance)) spot = candidate;
      }
      return { slot, button, spot };
    });

    if (time - this.occlusionCheck > OCCLUSION_INTERVAL) {
      this.occlusionCheck = time;
      // The shape of the body is only known for its rest pose.
      const eye = this.stage.detach(this.stage.eye.clone());
      this.occluded = new Set(placed.filter(({ slot, spot }) => spot && slot !== this.active && isBehindBody(this.stage.detach(spot.point.clone()), eye, this.clearance)).map(({ slot }) => slot));
    }
    this.spots = [];
    const shown: typeof placed = [];
    for (const entry of placed) {
      const { slot, button, spot } = entry;
      const far = this.occluded.has(slot);
      // A point behind the body must not cover or steal the taps of a visible one.
      const covered =
        far && placed.some((other) => other.slot !== slot && (givesWay(slot) || !givesWay(other.slot)) && other.spot && spot && !this.occluded.has(other.slot) && Math.hypot(other.spot.x - spot.x, other.spot.y - spot.y) < 2 * HIT_RADIUS);
      button.hidden = !spot || covered;
      if (spot && !covered) shown.push(entry);
    }
    // The chosen point stays where it is.
    const pick = (moving: boolean) => shown.flatMap(({ slot, spot }) => (spot && (givesWay(slot) && slot !== this.active) === moving ? [{ id: slot, x: spot.x, y: spot.y }] : []));
    const [moving, others] = [pick(true), pick(false)];
    pushApart(moving, others);
    this.spots = [...others, ...moving];
    for (const { slot, button } of shown) {
      const spot = this.spots.find(({ id }) => id === slot)!;
      button.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
      button.classList.toggle('far', this.occluded.has(slot));
    }
  }

  private dustPoint(): ReturnType<Stage['projectPoint']> {
    const { shapes, frames } = inPose(this.build!.data.skeleton);
    const chosen = this.changing ? shapes.filter((shape) => shape.part === (isExtraSlot(this.changing!) ? CARRIER[this.changing!] : this.changing)) : shapes;
    // A part that is just coming back has no shape yet.
    return this.stage.projectPoint(samplePoint(chosen.length > 0 ? chosen : shapes, Math.random, frames));
  }

  private updateStats(time: number): void {
    if (element('stats').hidden) return;
    if (this.statsSince === 0) {
      this.statsSince = time;
      this.statsFrames = 0;
      return;
    }
    this.statsFrames++;
    const elapsed = time - this.statsSince;
    if (elapsed < 500) return;
    const fps = Math.round((this.statsFrames * 1000) / elapsed);
    const triangles = this.stage.animalTriangles.toLocaleString('de');
    element('stats').textContent = `${fps} FPS\n${triangles} Dreiecke\nUmbau ${Math.round(this.build!.data.duration)} ms`;
    this.statsSince = time;
    this.statsFrames = 0;
  }

  // --- benchmark ----------------------------------------------------------

  private async startBenchmark(): Promise<void> {
    if (this.benchmark || !this.build) return;
    this.editor.close();
    this.breeding.close();
    this.potato.close();
    this.resume();
    this.syncControls();
    const controller = (this.benchmark = new AbortController());
    const before = { mode: this.mode, level: this.level };
    this.togglePanel(null);
    this.layout();
    this.showBenchmark('Test startet …', false);
    this.switchLook();
    this.stage.setScenery(null);
    element('benchmark-close').focus();

    let distance = 1;
    const host: BenchmarkHost = {
      prepare: async (mode) => {
        this.setMode(mode);
        this.level = DEFAULT_DETAIL;
        const ready = new Promise<void>((resolve, reject) => (this.buildWaiter = { resolve, reject }));
        this.requestBuild();
        await ready;
        return { triangles: this.stage.animalTriangles, buildMs: this.build!.data.duration };
      },
      setAnimalCount: (count) => {
        this.stage.setAnimalCount(count);
        distance = 1 + 0.55 * (Math.sqrt(count) - 1);
      },
      setCameraPath: (progress) => {
        const view = overview(this.build!.data.skeleton, window.innerWidth / window.innerHeight);
        this.benchmarkView = { ...view, distance: view.distance * distance, azimuth: progress * Math.PI * 2, polar: BENCHMARK_POLAR };
      },
      nextFrame: () => new Promise((resolve) => this.frameWaiters.push(resolve)),
      restore: () => {
        this.benchmarkView = null;
        this.benchmark = null;
        this.stage.setAnimalCount(1);
        const changed = this.mode !== before.mode || this.level !== before.level;
        this.setMode(before.mode);
        this.stage.setScenery(this.scenery);
        this.switchLook();
        this.level = before.level;
        this.syncControls();
        this.layout();
        if (changed) this.requestBuild();
      },
    };

    try {
      const results = await runBenchmark(host, controller.signal, (mode, animals) => {
        const name = mode === 'performance' ? 'Performance' : 'High Quality';
        element('benchmark-status').textContent = `${name}: ${animals === 1 ? '1 Tier' : `${animals} Tiere`} …`;
      });
      this.showBenchmark('Fertig.', true);
      const body = element('benchmark-result').querySelector('tbody')!;
      body.replaceChildren(
        ...reportRows(results).map(([label, ...values]) => {
          const row = document.createElement('tr');
          const head = document.createElement('th');
          head.textContent = label;
          row.append(head, ...values.map((value) => Object.assign(document.createElement('td'), { textContent: value })));
          return row;
        }),
      );
      const device = `${__BUILD__}\n${browserName(navigator.userAgent)}, ${this.gpu}, ${window.innerWidth} x ${window.innerHeight}, Faktor ${window.devicePixelRatio}`;
      const text = reportText(results, device);
      element<HTMLTextAreaElement>('benchmark-text').value = text;
      await showQrCode(element('benchmark-qr'), text).catch(console.warn);
    } catch (error) {
      this.showBenchmarkMessage(
        error instanceof BenchmarkAborted
          ? 'Der Test wurde unterbrochen und nicht gewertet.'
          : `Der Test ist fehlgeschlagen: ${error instanceof Error ? error.message : error}`,
      );
    }
  }

  private showBenchmark(status: string, finished: boolean): void {
    element('benchmark').hidden = false;
    this.blockBackground(true);
    element('benchmark-result').hidden = element('benchmark-copy').hidden = !finished;
    this.showBenchmarkMessage(status);
    setButton(element('benchmark-close'), 'close', finished ? 'Schließen' : 'Abbrechen');
  }

  /** Nothing behind the dialog may change the measurement. */
  private blockBackground(blocked: boolean): void {
    this.trail.changed();
    for (const id of ['stage', 'markers', 'motion', 'motions', 'part', 'skeleton', 'handles', 'toolbar', 'saved', 'notice', 'breeding', 'born', 'breeding-note', 'mates', 'potato', 'potato-tools', 'potato-part', 'potato-try']) element(id).inert = blocked;
  }

  private closeBenchmark(): void {
    if (this.benchmark) {
      this.benchmark.abort();
      return;
    }
    element('benchmark').hidden = true;
    this.blockBackground(false);
    element('settings-toggle').focus();
  }

  private showBenchmarkMessage(status: string): void {
    element('benchmark-status').textContent = status;
    if (!this.benchmark) setButton(element('benchmark-close'), 'close', 'Schließen');
  }

  private async copyReport(): Promise<void> {
    const text = element<HTMLTextAreaElement>('benchmark-text');
    setButton(element('benchmark-copy'), 'copy', (await copyField(text)) ? 'Kopiert' : 'Text ist markiert');
    setTimeout(() => setButton(element('benchmark-copy'), 'copy', 'Kopieren'), 1500);
  }
}

/** Hands and feet of a species are two choices. */
const choiceId = (species: SpeciesId, swapped: boolean) => (swapped ? `${species}:other` : species);

function isNatural({ selection, shaping }: Animal): boolean {
  return new Set(Object.values(selection)).size === 1 && shaping.removed.length === 0 && Object.keys(shaping.sizes).length === 0 && shaping.stance === undefined && !shaping.swapped && !shaping.pose && !shaping.weights && !shaping.clay;
}

function localStorageOrStub(): AnimalStorage {
  try {
    return window.localStorage;
  } catch {
    const refuse = () => {
      throw new Error('Storage is blocked');
    };
    return { getItem: refuse, setItem: refuse };
  }
}

export function showFailure(reason: string): void {
  element('failure').hidden = false;
  element('failure-text').textContent = `${reason} Erkannter Browser: ${browserName(navigator.userAgent)}.`;
}
