import { Vector3 } from 'three';
import { advanceMotion, initialMotion, type Motion } from '../animation/motion';
import { BenchmarkAborted, runBenchmark, type BenchmarkHost } from '../bench/run';
import { SLOT_IDS, SPECIES_IDS, catalog, uniformSelection, type Selection, type SlotId } from '../catalog';
import { CreatureField } from '../mesh/field';
import { DEFAULT_DETAIL, type DetailLevel, type RenderMode } from '../mesh/quality';
import { Stage } from '../render/stage';
import { CameraRig, type View } from '../view/camera';
import { focusOn, overview } from '../view/focus';
import { GestureTracker, HIT_RADIUS, pickHotSpot, type Gesture, type HotSpot } from '../view/gestures';
import { showQrCode } from '../share/qr';
import type { MeshSuccess } from '../worker/meshJob';
import { MeshBuilder, type MeshWorker } from '../worker/meshBuilder';
import { browserName, loadMode, saveMode, suggestMode } from './device';
import { MARKER_BONES, SLOT_LABELS } from './labels';
import { reportRows, reportText } from './report';

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;

const NO_OFFSET = new Vector3();
/** Keeps the marker from hiding the eye itself. */
const ABOVE_EYE = new Vector3(0, 0.24, 0);
const TWINS: Partial<Record<SlotId, SlotId>> = {
  legFrontLeft: 'legFrontRight',
  legFrontRight: 'legFrontLeft',
  legHindLeft: 'legHindRight',
  legHindRight: 'legHindLeft',
  earLeft: 'earRight',
  earRight: 'earLeft',
};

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
    window.addEventListener('resize', () => this.layout());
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
      level: this.level,
      view: this.rig?.view,
      spots: this.spots,
    };
  }

  // --- building -----------------------------------------------------------

  private requestBuild(): void {
    this.requested = { ...this.selection };
    element('busy').hidden = false;
    this.builder.request({ selection: this.requested, mode: this.mode, level: this.level });
  }

  private showBuild(data: MeshSuccess): void {
    this.build = { data, selection: this.requested };
    element('busy').hidden = true;
    this.stage.setAnimal(data, this.build.selection);
    for (const marker of this.markers) {
      const find = (name: string) => data.skeleton.bones.findIndex((b) => b.name === `${marker.slot}.${name}`);
      const found = MARKER_BONES[marker.slot].map(find).filter((i) => i >= 0);
      marker.bones = marker.slot === 'eyes' ? found : found.slice(0, 1);
    }
    const field = new CreatureField(data.skeleton, 0);
    const clearance = (x: number, y: number, z: number) => field.distance(x, y, z);
    if (!this.rig) {
      this.rig = new CameraRig(overview(data.skeleton, this.aspect()));
      this.rig.setClearance(clearance);
    } else {
      this.rig.setClearance(clearance);
      // The exchanged part may be larger or sit elsewhere.
      if (this.active) this.rig.glideTo({ ...focusOn(data.skeleton, this.active, this.aspect()), azimuth: this.rig.view.azimuth, polar: this.rig.view.polar });
    }
    this.buildWaiter?.resolve();
    this.buildWaiter = null;
  }

  private failBuild(message: string): void {
    element('busy').hidden = true;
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
    this.active = slot;
    this.toggleSettings(false);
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
      input.addEventListener('change', () => (this.motionChoice = input.value as Motion));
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
    element('settings-toggle').addEventListener('click', () => this.toggleSettings(element('settings').hidden === true));
    element<HTMLInputElement>('stats-toggle').addEventListener('change', (event) => {
      element('stats').hidden = !(event.target as HTMLInputElement).checked;
      this.statsSince = 0;
    });
    element('part-ok').addEventListener('click', () => this.select(null));
    document.addEventListener('keydown', (event) => {
      if (event.key !== 'Escape') return;
      if (this.benchmark) this.benchmark.abort();
      else if (!element('settings').hidden) this.toggleSettings(false);
      else this.select(null);
    });
    element('benchmark-start').addEventListener('click', () => void this.startBenchmark());
    element('benchmark-close').addEventListener('click', () => {
      if (this.benchmark) this.benchmark.abort();
      else element('benchmark').hidden = true;
    });
    element('benchmark-copy').addEventListener('click', () => void this.copyReport());
  }

  private toggleSettings(open: boolean): void {
    element('settings').hidden = !open;
    element('settings-toggle').setAttribute('aria-expanded', String(open));
  }

  private syncControls(): void {
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=motion]')) input.checked = input.value === this.motionChoice;
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=mode]')) input.checked = input.value === this.mode;
    element<HTMLInputElement>('level').value = String(this.level);
    element('level-value').textContent = `${this.level} von 5`;
    for (const { slot, button } of this.markers) button.setAttribute('aria-pressed', String(slot === this.active));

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
          this.requestBuild();
        });
        return button;
      }),
    );
  }

  private bindGestures(stage: HTMLElement): void {
    const apply = (gesture: Gesture | null) => {
      if (!gesture || this.benchmark) return;
      if (gesture.kind === 'tap') {
        const slot = pickHotSpot(this.spots, gesture.x, gesture.y);
        if (slot) this.select(slot);
        else this.toggleSettings(false);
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
        if (!this.benchmark) this.rig?.zoom(Math.exp(Math.max(-60, Math.min(60, e.deltaY)) * 0.002));
      },
      { passive: false },
    );
  }

  // --- layout and frames --------------------------------------------------

  /** Height at the bottom covered by the controls that are visible right now. */
  private inset(): number {
    if (this.benchmarkView) return 0;
    const bar = this.active ? element('part') : element('motion');
    return window.innerHeight - bar.getBoundingClientRect().top;
  }

  private aspect(): number {
    return window.innerWidth / Math.max(1, window.innerHeight - this.inset());
  }

  private layout(): void {
    this.stage.resize(window.innerWidth, window.innerHeight, this.inset());
  }

  private frame(time: number): void {
    requestAnimationFrame((next) => this.frame(next));
    const dt = Math.min(0.1, Math.max(0, (time - this.lastFrame) / 1000));
    this.lastFrame = time;
    if (this.rig) {
      this.rig.update(dt);
      this.motion = advanceMotion(this.motion, dt, this.benchmark ? 'walk' : this.motionChoice);
      this.layout();
      this.stage.render(this.benchmarkView ?? this.rig.view, this.motion);
      this.placeMarkers();
      this.updateStats(time);
    }
    const waiters = this.frameWaiters;
    this.frameWaiters = [];
    for (const resolve of waiters) resolve(time);
  }

  private placeMarkers(): void {
    const placed = this.markers.map(({ slot, button, bones }) => {
      const offset = slot === 'eyes' ? ABOVE_EYE : NO_OFFSET;
      const candidates = bones.map((bone) => this.stage.projectBone(bone, offset)).filter((p) => p !== null);
      return { slot, button, spot: candidates.sort((a, b) => a.distance - b.distance)[0] };
    });
    this.spots = [];
    for (const { slot, button, spot } of placed) {
      const twin = placed.find((other) => other.slot === TWINS[slot])?.spot;
      const far = Boolean(spot && twin && spot.distance > twin.distance + 0.1);
      // A point on the far side must not cover or steal the taps of a nearer one.
      const covered =
        far && slot !== this.active &&
        placed.some((other) => other.slot !== slot && other.spot && Math.hypot(other.spot.x - spot.x, other.spot.y - spot.y) < 2 * HIT_RADIUS && other.spot.distance < spot.distance);
      button.hidden = !spot || covered || this.benchmark !== null;
      if (button.hidden) continue;
      button.style.transform = `translate(${spot.x.toFixed(1)}px, ${spot.y.toFixed(1)}px)`;
      button.classList.toggle('far', far);
      this.spots.push({ id: slot, x: spot.x, y: spot.y });
    }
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
    const controller = (this.benchmark = new AbortController());
    const before = { mode: this.mode, level: this.level };
    this.toggleSettings(false);
    this.showBenchmark('Test startet …', false);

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
      const device = `${browserName(navigator.userAgent)}, ${this.gpu}, ${window.innerWidth} x ${window.innerHeight}, Faktor ${window.devicePixelRatio}`;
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
    element('benchmark-result').hidden = element('benchmark-copy').hidden = !finished;
    this.showBenchmarkMessage(status);
    element('benchmark-close').textContent = finished ? 'Schließen' : 'Abbrechen';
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
