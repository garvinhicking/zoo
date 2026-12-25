import { Vector3 } from 'three';
import { advanceMotion, initialMotion, type Motion } from '../animation/motion';
import { BenchmarkAborted, runBenchmark, type BenchmarkHost } from '../bench/run';
import { SLOT_IDS, SPECIES_IDS, catalog, uniformSelection, type Selection, type SlotId } from '../catalog';
import { CreatureField } from '../mesh/field';
import { DEFAULT_DETAIL, type DetailLevel, type RenderMode } from '../mesh/quality';
import { FlatView } from '../render/flatView';
import { Stage } from '../render/stage';
import { CameraRig, viewPosition, type Clearance, type View } from '../view/camera';
import { FairyDust } from '../view/fairyDust';
import { focusOn, overview, samplePoint, sideView } from '../view/focus';
import { isBehindBody } from '../view/occlusion';
import { GestureTracker, HIT_RADIUS, pickHotSpot, type Gesture, type HotSpot } from '../view/gestures';
import { showQrCode } from '../share/qr';
import type { MeshSuccess } from '../worker/meshJob';
import { MeshBuilder, type MeshWorker } from '../worker/meshBuilder';
import { browserName, loadMode, loadShowMarkers, saveMode, saveShowMarkers, suggestMode } from './device';
import { bindFullscreen } from './fullscreen';
import { MARKER_BONES, SLOT_LABELS } from './labels';
import { reportRows, reportText } from './report';

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const NO_OFFSET = new Vector3();
/** Keeps the marker from hiding the eye itself. */
const ABOVE_EYE = new Vector3(0, 0.24, 0);
const PAUSED_STATS = 'Pause\nkeine 3D-Bilder';
/** Milliseconds between two checks which parts are hidden behind the body. */
const OCCLUSION_INTERVAL = 200;

interface Marker {
  slot: SlotId;
  button: HTMLButtonElement;
  bones: number[];
}

interface Build {
  data: MeshSuccess;
  selection: Selection;
}

export class App {
  private selection: Selection = uniformSelection('elephant');
  private mode: RenderMode;
  private level: DetailLevel = DEFAULT_DETAIL;
  private motionChoice: Motion = 'stand';
  private motion = initialMotion();
  /** View to return to after the pause; null while everything moves. */
  private pausedFrom: View | null = null;
  private redraw = 0;
  /** The loop rests while the flat picture is shown. */
  private resting = false;
  private frames = 0;
  private readonly flat = new FlatView(element<HTMLCanvasElement>('flat'));
  private active: SlotId | null = null;

  private stage: Stage;
  private rig: CameraRig | null = null;
  private build: Build | null = null;
  private readonly builder: MeshBuilder;
  /** Selections belonging to the requests, newest last. */
  private requested: Selection = this.selection;
  private buildWaiter: { resolve(): void; reject(error: Error): void } | null = null;

  private readonly gestures = new GestureTracker();
  private readonly markers: Marker[];
  private spots: HotSpot<SlotId>[] = [];
  private lastFrame = 0;
  private frameWaiters: ((time: number) => void)[] = [];
  private benchmarkView: View | null = null;
  private benchmark: AbortController | null = null;
  private showMarkers = loadShowMarkers(localStorageOrStub());
  private readonly dust = new FairyDust(element<HTMLCanvasElement>('dust'));
  /** Part that is being exchanged; null covers the whole animal. */
  private changing: SlotId | null = null;
  private bottomInset = 0;
  private occluded = new Set<SlotId>();
  private occlusionCheck = 0;
  private clearance: Clearance = () => Infinity;
  private statsFrames = 0;
  private statsSince = 0;
  private readonly gpu: string;

  constructor(worker: MeshWorker) {
    this.gpu = Stage.gpuName();
    this.mode = loadMode(localStorageOrStub()) ?? suggestMode({ userAgent: navigator.userAgent, gpu: this.gpu });
    this.stage = new Stage(element('stage'), this.mode);
    this.builder = new MeshBuilder(worker, (data) => this.showBuild(data), (message) => this.failBuild(message));
    this.markers = SLOT_IDS.map((slot) => this.createMarker(slot));
    this.bindControls();
    this.bindGestures(element('stage'));
    this.createPartList();
    element('build').textContent = __BUILD__;
    bindFullscreen(element('fullscreen'), element('hint'));
    window.addEventListener('resize', () => {
      this.layout();
      if (!this.resting) return;
      // Rotating a device fires several events; the picture stretches until the last one.
      clearTimeout(this.redraw);
      this.redraw = window.setTimeout(() => this.resting && this.drawFlat(), 150);
    });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) this.benchmark?.abort();
    });
    this.syncControls();
    this.requestBuild();
    requestAnimationFrame((time) => this.frame(time));
  }

  /** State for the smoke test and for debugging in the browser console. */
  get debug() {
    return {
      mode: this.stage.mode,
      ready: this.build !== null && element('busy').hidden,
      triangles: this.stage.animalTriangles,
      memory: this.stage.memory,
      selection: this.build?.selection,
      active: this.active,
      motion: this.motionChoice,
      resting: this.resting,
      frames: this.frames,
      level: this.level,
      view: this.rig?.view,
      spots: this.spots,
      dust: this.dust.particles,
    };
  }

  // --- building -----------------------------------------------------------

  private requestBuild(changing: SlotId | null = null): void {
    // Several quick changes in different places cover the whole animal.
    this.changing = this.dust.covering && this.changing !== changing ? null : changing;
    this.requested = { ...this.selection };
    element('busy').hidden = false;
    // The dust shows the progress as soon as there is an animal to cover.
    element('busy').classList.toggle('spoken', this.build !== null && !this.resting);
    if (this.build && !this.benchmark && !this.resting) this.dust.cover(this.changing === null);
    this.builder.request({ selection: this.requested, mode: this.mode, level: this.level });
  }

  private showBuild(data: MeshSuccess): void {
    this.build = { data, selection: this.requested };
    element('busy').hidden = true;
    this.dust.reveal();
    this.stage.setAnimal(data, this.build.selection);
    for (const marker of this.markers) {
      const find = (name: string) => data.skeleton.bones.findIndex((b) => b.name === `${marker.slot}.${name}`);
      const found = MARKER_BONES[marker.slot].map(find).filter((i) => i >= 0);
      marker.bones = marker.slot === 'eyes' ? found : found.slice(0, 1);
    }
    const field = new CreatureField(data.skeleton, 0);
    const clearance = (this.clearance = (x, y, z) => field.distance(x, y, z));
    if (!this.rig) {
      this.layout();
      this.rig = new CameraRig(overview(data.skeleton, this.aspect()));
      this.rig.setClearance(clearance);
    } else {
      this.rig.setClearance(clearance);
      // The exchanged part may be larger or sit elsewhere.
      if (this.active) this.rig.glideTo({ ...focusOn(data.skeleton, this.active, this.aspect()), azimuth: this.rig.view.azimuth, polar: this.rig.view.polar });
    }
    if (this.resting) this.drawFlat();
    this.buildWaiter?.resolve();
    this.buildWaiter = null;
  }

  private failBuild(message: string): void {
    element('busy').hidden = true;
    this.dust.reveal();
    if (this.buildWaiter) this.buildWaiter.reject(new Error(message));
    else if (!this.build) showFailure(`Beim Berechnen des Tieres ist ein Fehler aufgetreten: ${message}`);
    this.buildWaiter = null;
    // Go back to what is still visible.
    if (this.build) this.selection = { ...this.build.selection };
    this.syncControls();
  }

  // --- state changes ------------------------------------------------------

  private setMode(mode: RenderMode): void {
    if (mode === this.stage.mode) return;
    this.mode = mode;
    this.stage.dispose();
    this.stage = new Stage(element('stage'), mode);
    // Keep the current animal visible until the new one is ready.
    if (this.build) this.stage.setAnimal(this.build.data, this.build.selection);
    this.layout();
    this.statsSince = 0;
  }

  private select(slot: SlotId | null): void {
    if (slot === this.active) return;
    this.resume();
    this.active = slot;
    this.togglePanel(null);
    this.syncControls();
    this.layout();
    if (!this.rig || !this.build) return;
    const { skeleton } = this.build.data;
    this.rig.glideTo(slot ? focusOn(skeleton, slot, this.aspect()) : overview(skeleton, this.aspect()));
  }

  // --- controls -----------------------------------------------------------

  private createMarker(slot: SlotId): Marker {
    const button = document.createElement('button');
    button.className = 'marker';
    button.setAttribute('aria-label', SLOT_LABELS[slot]);
    // Pointers are handled by the stage; this serves keyboards and screen readers.
    button.addEventListener('click', () => this.select(slot));
    element('markers').append(button);
    return { slot, button, bones: [] };
  }

  private bindControls(): void {
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=motion]')) {
      input.addEventListener('change', () => {
        if (input.value === 'pause') {
          this.pause();
          return;
        }
        this.motionChoice = input.value as Motion;
        this.resume();
      });
    }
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
    for (const id of ['settings', 'parts'] as const) element(`${id}-toggle`).addEventListener('click', () => this.togglePanel(id));
    const markersToggle = element<HTMLInputElement>('markers-toggle');
    markersToggle.checked = this.showMarkers;
    markersToggle.addEventListener('change', () => {
      this.showMarkers = markersToggle.checked;
      saveShowMarkers(localStorageOrStub(), this.showMarkers);
    });
    element<HTMLInputElement>('stats-toggle').addEventListener('change', (event) => {
      element('stats').hidden = !(event.target as HTMLInputElement).checked;
      if (this.resting) element('stats').textContent = PAUSED_STATS;
      this.statsSince = 0;
    });
    element('part-ok').addEventListener('click', () => this.select(null));
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (this.benchmark) this.benchmark.abort();
      else if (!element('settings').hidden || !element('parts').hidden) this.togglePanel(null);
      else this.select(null);
    });
    element('benchmark-start').addEventListener('click', () => void this.startBenchmark());
    element('benchmark-close').addEventListener('click', () => {
      if (this.benchmark) this.benchmark.abort();
      else {
        element('benchmark').hidden = true;
        this.blockBackground(false);
        element('settings-toggle').focus();
      }
    });
    element('benchmark-copy').addEventListener('click', () => void this.copyReport());
  }

  private togglePanel(name: 'settings' | 'parts' | null): void {
    for (const id of ['settings', 'parts']) {
      const open = id === name && element(id).hidden === true;
      element(id).hidden = !open;
      element(`${id}-toggle`).setAttribute('aria-expanded', String(open));
    }
  }

  /** Second way to every part, also for those hidden behind the body. */
  private createPartList(): void {
    element('parts').replaceChildren(
      ...SLOT_IDS.map((slot) => {
        const button = document.createElement('button');
        button.dataset.slot = slot;
        button.append(SLOT_LABELS[slot], document.createElement('small'));
        button.addEventListener('click', () => {
          if (slot === this.active) this.togglePanel(null);
          else this.select(slot);
        });
        return button;
      }),
    );
  }

  private syncPartList(): void {
    for (const button of element('parts').querySelectorAll('button')) {
      button.querySelector('small')!.textContent = catalog[this.selection[button.dataset.slot as SlotId]].label;
    }
  }

  private syncControls(): void {
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=motion]')) input.checked = input.value === (this.pausedFrom ? 'pause' : this.motionChoice);
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=mode]')) input.checked = input.value === this.mode;
    element<HTMLInputElement>('level').value = String(this.level);
    element('level-value').textContent = `${this.level} von 5`;
    for (const { slot, button } of this.markers) button.setAttribute('aria-pressed', String(slot === this.active));

    this.syncPartList();
    const slot = this.active;
    element('part').hidden = !slot;
    element('motion').hidden = slot !== null;
    if (!slot) return;
    element('part-name').textContent = SLOT_LABELS[slot];
    element('part-options').replaceChildren(
      ...SPECIES_IDS.map((species) => {
        const button = document.createElement('button');
        const name = document.createElement('strong');
        const form = document.createElement('small');
        name.textContent = catalog[species].label;
        form.textContent = catalog[species].parts[slot].traits.form;
        button.append(name, form);
        button.setAttribute('aria-pressed', String(this.selection[slot] === species));
        button.addEventListener('click', () => {
          if (this.selection[slot] === species) return;
          this.selection = { ...this.selection, [slot]: species };
          for (const other of element('part-options').children) other.setAttribute('aria-pressed', String(other === button));
          this.syncPartList();
          this.requestBuild(slot);
        });
        return button;
      }),
    );
  }

  private bindGestures(stage: HTMLElement): void {
    const apply = (gesture: Gesture | null) => {
      if (!gesture || this.benchmark || this.pausedFrom) return;
      if (gesture.kind === 'tap') {
        const slot = pickHotSpot(this.spots, gesture.x, gesture.y);
        if (slot) this.select(slot);
        else this.togglePanel(null);
      } else if (gesture.kind === 'drag') {
        this.rig?.orbit(-gesture.dx * 0.008, -gesture.dy * 0.006);
      } else {
        this.rig?.zoom(gesture.factor);
      }
    };
    stage.addEventListener('pointerdown', (e) => {
      if (e.button !== 0) return;
      stage.setPointerCapture(e.pointerId);
      this.gestures.down(e.pointerId, e.clientX, e.clientY, e.timeStamp);
    });
    stage.addEventListener('pointermove', (e) => apply(this.gestures.move(e.pointerId, e.clientX, e.clientY)));
    stage.addEventListener('pointerup', (e) => apply(this.gestures.up(e.pointerId, e.timeStamp)));
    stage.addEventListener('pointercancel', (e) => this.gestures.cancel(e.pointerId));
    stage.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        if (!this.benchmark && !this.pausedFrom) this.rig?.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.002));
      },
      { passive: false },
    );
  }

  // --- layout and frames --------------------------------------------------

  /** Height at the bottom covered by the controls that are visible right now. */
  private inset(): number {
    if (this.benchmark) return 0;
    const bar = this.active ? element('part') : element('motion');
    return window.innerHeight - bar.getBoundingClientRect().top;
  }

  private aspect(): number {
    return window.innerWidth / Math.max(1, window.innerHeight - this.bottomInset);
  }

  /** Reads the page layout, so it only runs when something has changed. */
  private layout(): void {
    this.bottomInset = this.inset();
    this.stage.resize(window.innerWidth, window.innerHeight, this.bottomInset);
  }

  /** Turns to the side, then the flat picture takes over and the loop ends. */
  private pause(): void {
    if (this.pausedFrom || !this.rig || !this.build) {
      this.syncControls();
      return;
    }
    // While the camera still moves, its destination counts, scaled to the screen format.
    const { goal } = this.rig;
    this.pausedFrom = { ...goal, distance: goal.distance / overview(this.build.data.skeleton, this.aspect()).distance };
    this.togglePanel(null);
    this.rig.glideTo(sideView(this.build.data.skeleton, this.aspect()));
  }

  private resume(): void {
    if (!this.pausedFrom || !this.rig || !this.build) return;
    const { skeleton } = this.build.data;
    // The screen may have been rotated: start where the flat picture is.
    if (this.resting) this.rig.jumpTo(sideView(skeleton, this.aspect()));
    this.rig.glideTo({ ...this.pausedFrom, distance: this.pausedFrom.distance * overview(skeleton, this.aspect()).distance });
    this.pausedFrom = null;
    element('flat').hidden = true;
    element('stage').hidden = false;
    this.syncControls();
    if (!this.resting) return;
    this.resting = false;
    clearTimeout(this.redraw);
    this.flat.release();
    this.lastFrame = performance.now();
    this.statsSince = 0;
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
    const { data, selection } = this.build;
    this.flat.draw(data, selection, sideView(data.skeleton, this.aspect()), window.innerWidth, window.innerHeight, this.bottomInset);
  }

  private frame(time: number): void {
    if (this.pausedFrom && this.rig && !this.rig.gliding && element('busy').hidden) {
      this.rest();
      return;
    }
    this.frames++;
    requestAnimationFrame((next) => this.frame(next));
    const dt = Math.min(0.1, Math.max(0, (time - this.lastFrame) / 1000));
    this.lastFrame = time;
    if (this.rig) {
      this.rig.update(dt);
      this.motion = advanceMotion(this.motion, dt, this.benchmark ? 'walk' : this.motionChoice);
      this.stage.render(this.benchmarkView ?? this.rig.view, this.motion);
      this.placeMarkers(time);
      this.dust.frame(dt, window.innerWidth, window.innerHeight, () => this.dustPoint());
      this.updateStats(time);
    }
    const waiters = this.frameWaiters;
    this.frameWaiters = [];
    for (const resolve of waiters) resolve(time);
  }

  private placeMarkers(time: number): void {
    if (this.benchmark || this.pausedFrom || !this.showMarkers) {
      element('markers').hidden = true;
      this.spots = [];
      return;
    }
    element('markers').hidden = false;
    const placed = this.markers.map(({ slot, button, bones }) => {
      const offset = slot === 'eyes' ? ABOVE_EYE : NO_OFFSET;
      let spot: ReturnType<Stage['projectBone']> = null;
      for (const bone of bones) {
        const candidate = this.stage.projectBone(bone, offset);
        if (candidate && (!spot || candidate.distance < spot.distance)) spot = candidate;
      }
      return { slot, button, spot };
    });
    if (time - this.occlusionCheck > OCCLUSION_INTERVAL) {
      this.occlusionCheck = time;
      const eye = viewPosition(this.rig!.view);
      this.occluded = new Set(placed.filter(({ slot, spot }) => spot && slot !== this.active && isBehindBody(spot.point, eye, this.clearance)).map(({ slot }) => slot));
    }
    this.spots = [];
    for (const { slot, button, spot } of placed) {
      const far = this.occluded.has(slot);
      // A point behind the body must not cover or steal the taps of a visible one.
      const covered =
        far && placed.some((other) => other.slot !== slot && other.spot && spot && !this.occluded.has(other.slot) && Math.hypot(other.spot.x - spot.x, other.spot.y - spot.y) < 2 * HIT_RADIUS);
      button.hidden = !spot || covered;
      if (!spot || covered) continue;
      button.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
      button.classList.toggle('far', far);
      this.spots.push({ id: slot, x: spot.x, y: spot.y });
    }
  }

  private dustPoint(): ReturnType<Stage['projectPoint']> {
    const { shapes } = this.build!.data.skeleton;
    const chosen = this.changing ? shapes.filter((shape) => shape.slot === this.changing) : shapes;
    return this.stage.projectPoint(samplePoint(chosen, Math.random));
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
    this.resume();
    this.syncControls();
    const controller = (this.benchmark = new AbortController());
    const before = { mode: this.mode, level: this.level };
    this.togglePanel(null);
    this.layout();
    this.showBenchmark('Test startet …', false);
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
        this.benchmarkView = { ...view, distance: view.distance * distance, azimuth: progress * Math.PI * 2 };
      },
      nextFrame: () => new Promise((resolve) => this.frameWaiters.push(resolve)),
      restore: () => {
        this.benchmarkView = null;
        this.benchmark = null;
        this.stage.setAnimalCount(1);
        const changed = this.mode !== before.mode || this.level !== before.level;
        this.setMode(before.mode);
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
    element('benchmark-close').textContent = finished ? 'Schließen' : 'Abbrechen';
  }

  /** Nothing behind the dialog may change the measurement. */
  private blockBackground(blocked: boolean): void {
    for (const id of ['stage', 'markers', 'motion', 'part', 'parts-toggle', 'settings-toggle', 'fullscreen']) element(id).inert = blocked;
  }

  private showBenchmarkMessage(status: string): void {
    element('benchmark-status').textContent = status;
    if (!this.benchmark) element('benchmark-close').textContent = 'Schließen';
  }

  private async copyReport(): Promise<void> {
    const text = element<HTMLTextAreaElement>('benchmark-text');
    try {
      await navigator.clipboard.writeText(text.value);
    } catch {
      // Not available on plain HTTP in the home network.
      text.select();
      document.execCommand('copy');
    }
    element('benchmark-copy').textContent = 'Kopiert';
    setTimeout(() => (element('benchmark-copy').textContent = 'Kopieren'), 1500);
  }
}

function localStorageOrStub(): Pick<Storage, 'getItem' | 'setItem'> {
  try {
    return window.localStorage;
  } catch {
    return { getItem: () => null, setItem: () => {} };
  }
}

export function showFailure(reason: string): void {
  element('failure').hidden = false;
  element('failure-text').textContent = `${reason} Erkannter Browser: ${browserName(navigator.userAgent)}.`;
}
