import { Vector3 } from 'three';
import { advanceMotion, motionState, smooth, speedOf, type Motion } from '../animation/motion';
import { breedAnother } from '../breeding/mix';
import { blendNames } from '../breeding/names';
import { loadMix, loadPair, saveMix, savePair, type Side } from '../breeding/pair';
import { NATURAL, uniformSelection, type SpeciesId } from '../catalog';
import type { DetailLevel, RenderMode } from '../mesh/quality';
import type { Couple, Partner } from '../render/couple';
import type { Stage } from '../render/stage';
import { suggestName, type Animal } from '../save/animal';
import type { Ancestry, Relative } from '../save/ancestry';
import { MAX_NAME, cleanName, type AnimalStorage, type CurrentAnimal, type SavedAnimal } from '../save/library';
import { encodeAnimal, isSameAnimal } from '../share/animalLink';
import type { CameraRig, View } from '../view/camera';
import { coupleView } from '../view/coupleView';
import type { FairyDust } from '../view/fairyDust';
import { samplePoint } from '../view/focus';
import { inPose } from '../view/posed';
import { MeshClient, type StoppableWorker } from '../worker/meshClient';
import type { MeshSuccess } from '../worker/meshJob';
import { AnimalList } from './animalList';
import { FadingHint, HINT_TIME } from './hint';
import { setButton } from './icons';

/**
 * `pair`: both stand opposite each other. `edit`: one of them is alone on the stage and is changed like any other animal.
 * `meeting`: they walk towards each other and melt into one. `born`: the child is on the stage.
 */
type Phase = 'off' | 'pair' | 'edit' | 'meeting' | 'born';

/** Metres between both noses while they wait. */
const GAP = 1.7;
/** Seconds in which both should have met. Short legs step more quickly, so that nobody has to wait. */
const APPROACH = 1.5;
const WALKING = motionState('walk').mix;
/** Seconds in which both disappear in the dust; longer if the child is not ready yet. */
const MELTING = 1.15;
/** Whoever has not arrived after this time stands in front of something and melts all the same. */
const PATIENCE = 5;
/** Seconds for which the child leaps for joy. */
const JOY = 2.3;
/** Partner for the first visit, unless the own animal is one already. */
const FIRST_PARTNERS: readonly SpeciesId[] = ['giraffe', 'elephant'];

const element = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const pure = (species: SpeciesId): CurrentAnimal => ({ animal: { selection: uniformSelection(species), shaping: NATURAL }, name: null });

export interface BreedingHost {
  storage: AnimalStorage;
  ancestry: Ancestry;
  dust: FairyDust;
  createWorker(): StoppableWorker;
  stage(): Stage;
  rig(): CameraRig | null;
  aspect(): number;
  /** Share of the width at the right that the round buttons cover. */
  margin(): number;
  quality(): { mode: RenderMode; level: DetailLevel };
  /** The animal that is being built and, if it is up to date, its mesh. */
  current(): CurrentAnimal;
  built(): MeshSuccess | null;
  /** Puts an animal on the stage as the one that is being built. */
  present(animal: CurrentAnimal, data: MeshSuccess): void;
  /** Makes the mesh of that animal anew. */
  renew(): void;
  closePanels(): void;
  /** Lets the last picture fade away over the next one. */
  fade(): void;
  /** The view as the 2D mode allows it. */
  seen(view: View): View;
  /** Keeps an own animal that leaves the stage in "Zuletzt ersetzt". */
  keepQuietly(animal: CurrentAnimal): void;
  forget(animal: Animal): void;
  saved(): SavedAnimal[];
  freeName(name: string, animal: Animal): string;
  setName(name: string): void;
  /** Saves the animal on the stage and says what came of it. */
  save(name: string): string;
  showTree(): void;
  /** Bars, panels and the way back have changed. */
  changed(): void;
  busy(on: boolean): void;
  warn(text: string): void;
}

/** Mode in which two animals have a child. */
export class Breeding {
  private phase: Phase = 'off';
  private side: Side | null = null;
  private parents: [CurrentAnimal, CurrentAnimal] = [pure('elephant'), pure('giraffe')];
  private share = 50;
  private client: MeshClient | null = null;
  /** Finished meshes and what they show. */
  private meshes = new Map<string, MeshSuccess>();
  private partners: [Partner, Partner] | null = null;
  /** Changes whenever something else shall happen, so that late meshes are ignored. */
  private session = 0;
  /** The one that is covered with dust, because another one takes its place. */
  private changing: Side | null = null;
  private clock = 0;
  private melting = 0;
  private from: [number, number] = [0, 0];
  private child: { animal: Animal; name: string; data: MeshSuccess | null } | null = null;
  private last: Animal | null = null;
  private readonly picker = new AnimalList(element('mates'), (species) => this.take(pure(species)));
  private readonly corner = new Vector3();
  /** Explains what can be done. The button beside it always stays. */
  private readonly hint = new FadingHint(element('breeding-text'), element('breeding-note'));
  private explained = '';

  constructor(private readonly host: BreedingHost) {
    const slider = element<HTMLInputElement>('breeding-share').querySelector('input')!;
    slider.addEventListener('input', () => {
      this.share = Number(slider.value);
      this.sync();
    });
    slider.addEventListener('change', () => this.store());
    for (const side of [0, 1] as const) {
      element(`mate-${side}-edit`).addEventListener('click', () => this.edit(side));
      element(`mate-${side}-swap`).addEventListener('click', () => this.togglePicker(side));
    }
    element('breeding-start').addEventListener('click', () => this.start());
    element('breeding-back').addEventListener('click', () => this.closeTop());
    element('born-again').addEventListener('click', () => void this.again());
    element('born-pair').addEventListener('click', () => this.pairAgain());
    element('born-done').addEventListener('click', () => this.finish());
    element('born-tree').addEventListener('click', () => host.showTree());
    const name = element<HTMLInputElement>('born-name');
    name.maxLength = MAX_NAME;
    name.addEventListener('change', () => this.rename());
    element('born-form').addEventListener('submit', (event) => {
      event.preventDefault();
      name.blur();
      const text = host.save(this.rename());
      name.value = host.current().name ?? name.value;
      element('born-text').textContent = text;
      host.changed();
    });
    for (const input of document.querySelectorAll<HTMLInputElement>('input[name=mix]')) {
      input.checked = input.value === loadMix(host.storage);
      input.addEventListener('change', () => saveMix(host.storage, loadMix(host.storage)));
    }
  }

  get isOpen(): boolean {
    return this.phase !== 'off';
  }

  /** Both animals are on the stage instead of the one that is being built. */
  get holdsStage(): boolean {
    return (this.phase === 'pair' || this.phase === 'meeting') && this.partners !== null;
  }

  /** Bar at the bottom that takes the place of the usual one. */
  get bar(): 'breeding' | 'born' | null {
    return this.phase === 'pair' || this.phase === 'meeting' ? 'breeding' : this.phase === 'born' ? 'born' : null;
  }

  /** Things that the back button can close, one after the other. */
  get openThings(): number {
    return this.phase === 'off' ? 0 : 1 + (this.phase === 'edit' ? 1 : 0) + (element('mates').hidden ? 0 : 1);
  }

  /** What the animal on the stage does, if this is not the choice of the player. */
  get motion(): Motion | null {
    return this.bar === 'breeding' ? 'stand' : this.phase === 'born' ? (this.clock < JOY ? 'jump' : 'stand') : null;
  }

  get debug() {
    return { phase: this.phase, ready: this.holdsStage && this.changing === null, share: this.share, side: this.side, names: this.parents.map((parent) => nameOf(parent)), species: this.parents.map(({ animal }) => animal.selection), worker: this.client !== null, meshes: this.meshes.size };
  }

  // --- opening and closing --------------------------------------------------

  open(): void {
    if (this.isOpen) return;
    const stored = loadPair(this.host.storage);
    const first = this.host.current();
    const others = [stored.animals[1], stored.animals[0]].flatMap((other) => (other && !isSameAnimal(other.animal, first.animal) ? [other] : []));
    const second = others[0] ?? FIRST_PARTNERS.map(pure).find(({ animal }) => !isSameAnimal(animal, first.animal))!;
    this.share = stored.share;
    this.parents = [first, second];
    this.show();
  }

  /** Goes on where a reload has interrupted. */
  resume(): void {
    const stored = loadPair(this.host.storage);
    const [first, second] = stored.animals;
    if (!stored.open || !first || !second || this.isOpen) return;
    this.share = stored.share;
    this.parents = [first, second];
    // What was changed last lies in the place of the current animal.
    if (stored.side !== null) this.parents[stored.side] = this.host.current();
    this.show();
  }

  /** Leaves the mode with the first animal, or with whatever is alone on the stage. */
  close(): void {
    const { phase, side } = this;
    if (phase === 'off') return;
    if (side !== null) this.parents[side] = this.host.current();
    const [first] = this.parents;
    const { couple } = this.host.stage();
    const data = this.meshOf(first.animal);
    if (phase === 'born' || !this.holdsStage || !couple) {
      this.end();
      return;
    }
    this.host.fade();
    this.lookAt(0);
    this.end();
    this.host.present(first, data ?? couple.data[0]);
    // Another animal, mode or level of detail was just on its way.
    if (!data) this.host.renew();
  }

  /** Something else takes the stage, for example an animal out of a link. */
  interrupt(): void {
    if (this.phase !== 'edit' && this.phase !== 'off') this.end();
  }

  /** Escape and the back button. False if there is nothing to close. */
  closeTop(): boolean {
    if (this.phase === 'off') return false;
    if (!element('mates').hidden) this.togglePicker(null);
    else if (this.phase === 'edit') this.show();
    else if (this.phase === 'meeting') this.show();
    else this.close();
    return true;
  }

  private end(): void {
    this.enter('off');
    this.session++;
    this.client?.dispose();
    this.client = null;
    this.meshes.clear();
    this.partners = null;
    this.child = this.last = null;
    this.changing = null;
    this.host.busy(false);
    this.host.dust.reveal();
    element('hearts').replaceChildren();
    this.store();
    this.host.changed();
  }

  private finish(): void {
    this.rename();
    this.close();
  }

  private enter(phase: Phase, side: Side | null = null): void {
    this.phase = phase;
    this.side = side;
    this.clock = 0;
    element('mates').hidden = true;
    element('born-text').textContent = '';
    this.sync();
  }

  private store(): void {
    const { phase, side, share, parents } = this;
    // A child is an animal like any other: after a reload it stands there on its own.
    if (savePair(this.host.storage, { open: phase !== 'off' && phase !== 'born', side, share, animals: parents }) === 'full') this.host.warn(FULL);
  }

  // --- both animals -----------------------------------------------------------

  /** Shows both, as soon as their meshes are there. */
  private show(): void {
    const { side } = this;
    if (this.phase === 'edit' && side !== null) {
      this.parents[side] = this.host.current();
      const built = this.host.built();
      if (built) this.meshes.set(this.keyOf(this.parents[side].animal), built);
    } else if (this.phase === 'off') {
      const built = this.host.built();
      if (built) this.meshes.set(this.keyOf(this.host.current().animal), built);
    }
    const alone = this.phase === 'edit' ? side : this.phase === 'off' ? 0 : null;
    this.child = this.last = null;
    this.host.dust.reveal();
    this.enter('pair');
    this.store();
    this.host.changed();
    void this.load(alone);
  }

  /** `alone` is the one that has the stage for itself until both are there. */
  private async load(alone: Side | null = null): Promise<void> {
    const session = ++this.session;
    const { host } = this;
    host.busy(true);
    try {
      const data = [await this.build(this.parents[0].animal), await this.build(this.parents[1].animal)] as const;
      if (session !== this.session) return;
      const before = this.holdsStage;
      if (!before) host.fade();
      else if (this.changing !== null) host.dust.reveal();
      this.changing = null;
      this.partners = [{ motion: motionState('stand'), away: 0 }, { motion: motionState('stand', { time: 1.7, beat: 1.7 }), away: 0 }];
      this.restage(data);
      // Only what is shown is kept.
      this.meshes = new Map(data.map((own, i) => [this.keyOf(this.parents[i].animal), own]));
      host.changed();
      const rig = host.rig();
      if (!rig) return;
      this.guard(rig);
      if (alone !== null) this.lookAt(alone, true);
      rig.glideTo(host.seen(this.whole()!));
    } catch {
      if (session !== this.session) return;
      this.changing = null;
      host.dust.reveal();
      host.warn('Eines der beiden Tiere lässt sich hier nicht darstellen. Nimm bitte ein anderes.');
    } finally {
      if (session === this.session) host.busy(false);
    }
  }

  /** Puts both on the stage at their places. Also needed for a new stage. False if there is no couple. */
  restage(data = this.host.stage().couple?.data): boolean {
    const { partners } = this;
    const own = data ?? (partners && this.pairData());
    if (!partners || !own || !(this.phase === 'pair' || this.phase === 'meeting')) return false;
    const stage = this.host.stage();
    const waiting = this.phase === 'pair';
    // The distance depends on both bodies, which only the couple knows.
    if (waiting) partners.forEach((partner) => (partner.away = 4));
    stage.setCouple(own, partners);
    if (waiting) {
      partners.forEach((partner, i) => (partner.away = GAP / 2 + stage.couple!.front(i)));
      stage.setCouple(own, partners);
    }
    return true;
  }

  private pairData(): readonly [MeshSuccess, MeshSuccess] | null {
    const [a, b] = this.parents.map(({ animal }) => this.meshOf(animal));
    return a && b ? [a, b] : null;
  }

  /** Another mode or level of detail: both are made anew, and until then the old ones stay. */
  rebuild(): void {
    if (this.phase === 'pair') void this.load();
  }

  private keyOf(animal: Animal): string {
    const { mode, level } = this.host.quality();
    return `${mode} ${level} ${encodeAnimal(animal)}`;
  }

  private meshOf(animal: Animal): MeshSuccess | undefined {
    return this.meshes.get(this.keyOf(animal));
  }

  private async build(animal: Animal): Promise<MeshSuccess> {
    const key = this.keyOf(animal);
    const before = this.meshes.get(key);
    if (before) return before;
    const { mode, level } = this.host.quality();
    const data = await (this.client ??= new MeshClient(this.host.createWorker)).build(animal, mode, level);
    this.meshes.set(key, data);
    return data;
  }

  /** View of both, for the camera and for the surroundings of the 2D mode. Null while there is only one animal. */
  whole(): View | null {
    const couple = this.holdsStage ? this.host.stage().couple : null;
    return couple && coupleView([couple.bounds(0), couple.bounds(1)], this.host.aspect(), this.host.margin());
  }

  /** The screen has got another format. */
  resized(): void {
    const whole = this.whole();
    if (whole && this.phase === 'pair') this.host.rig()?.glideTo(this.host.seen(whole));
  }

  /** The camera stays out of both animals. */
  private guard(rig: CameraRig): void {
    const couple = this.host.stage().couple!;
    const boxes = [couple.bounds(0), couple.bounds(1)];
    rig.setClearance((x, y, z) => Math.min(...boxes.map(({ min, max }) => {
      const away = [Math.max(min.x - x, x - max.x), Math.max(min.y - y, y - max.y), Math.max(min.z - z, z - max.z)];
      return Math.max(...away) < 0 ? -1 : Math.hypot(...away.map((value) => Math.max(0, value)));
    })));
  }

  /** Moves the camera along when an animal goes from its place in the couple to the middle, or `back`, so that it stays where it is on the screen. */
  private lookAt(side: Side, back = false): void {
    const rig = this.host.rig();
    if (!rig || !this.partners) return;
    const { away } = this.partners[side];
    const { target, ...view } = rig.view;
    if (side === 0) rig.jumpTo({ ...view, azimuth: view.azimuth + Math.PI, target: new Vector3(-target.x, target.y, away - target.z) });
    else rig.jumpTo({ ...view, target: target.clone().setZ(target.z + (back ? -away : away)) });
    if (this.host.stage().isFlat) rig.jumpTo(this.host.seen(rig.view));
  }

  /** A tap on one of both. */
  tap(x: number, y: number): boolean {
    if (!this.holdsStage) return false;
    if (!element('mates').hidden) this.togglePicker(null);
    else if (this.phase === 'pair') {
      const side = this.sideAt(x, y);
      if (side === null) return false;
      this.edit(side);
    }
    return true;
  }

  private sideAt(x: number, y: number): Side | null {
    const stage = this.host.stage();
    let found: Side | null = null;
    let nearest = Infinity;
    for (const side of [0, 1] as const) {
      const { min, max } = stage.couple!.bounds(side);
      let [left, right, top, bottom] = [Infinity, -Infinity, Infinity, -Infinity];
      for (let i = 0; i < 8; i++) {
        const at = stage.projectWorld(this.corner.set(i & 1 ? max.x : min.x, i & 2 ? max.y : min.y, i & 4 ? max.z : min.z));
        if (!at) return null;
        [left, right, top, bottom] = [Math.min(left, at.x), Math.max(right, at.x), Math.min(top, at.y), Math.max(bottom, at.y)];
      }
      const distance = Math.hypot(x - (left + right) / 2, y - (top + bottom) / 2);
      if (x >= left && x <= right && y >= top && y <= bottom && distance < nearest) [found, nearest] = [side, distance];
    }
    return found;
  }

  /** One of both alone, with everything that can be done with an animal. */
  private edit(side: Side): void {
    const parent = this.parents[side];
    const data = this.meshOf(parent.animal);
    if (this.phase !== 'pair' || !this.partners || this.changing !== null || !data) return;
    this.session++;
    this.host.fade();
    this.lookAt(side);
    this.partners = null;
    this.enter('edit', side);
    this.store();
    this.host.present(parent, data);
    this.host.changed();
  }

  // --- choosing another animal ---------------------------------------------

  closePicker(): void {
    if (!element('mates').hidden) this.togglePicker(null);
  }

  private togglePicker(side: Side | null): void {
    const panel = element('mates');
    const open = side !== null && this.phase === 'pair' && (panel.hidden || panel.dataset.side !== String(side));
    if (open) this.host.closePanels();
    panel.hidden = !open;
    if (open) {
      panel.dataset.side = String(side);
      panel.setAttribute('aria-label', `Tier ${side + 1} aussuchen`);
      this.picker.show(this.host.saved().flatMap(({ name, animal, parents }) => (animal ? [{
        name, head: animal.selection.head,
        choose: () => this.take({ animal: { selection: animal.selection, shaping: animal.shaping }, name, ...(parents && { parents }) }),
      }] : [])));
      this.picker.focus();
    }
    this.host.changed();
  }

  private take(chosen: CurrentAnimal): void {
    const side = Number(element('mates').dataset.side) as Side;
    this.togglePicker(null);
    this.host.keepQuietly(this.parents[side]);
    this.parents[side] = chosen;
    this.sync();
    this.store();
    if (this.partners && !this.meshOf(chosen.animal)) {
      this.changing = side;
      this.host.dust.cover('animal');
    }
    void this.load();
  }

  // --- the child ----------------------------------------------------------------

  private start(): void {
    const { host, partners } = this;
    if (this.phase !== 'pair' || !this.holdsStage || !partners || this.changing !== null) return;
    this.enter('meeting');
    this.melting = 0;
    this.conceive();
    // Closer to where they will meet.
    const couple = host.stage().couple!;
    const [a, b] = [couple.bounds(0), couple.bounds(1)];
    [a.min.z, a.max.z] = [a.min.z - GAP / 2, a.max.z - GAP / 2];
    [b.min.z, b.max.z] = [b.min.z + GAP / 2, b.max.z + GAP / 2];
    host.rig()?.glideTo(host.seen(coupleView([a, b], host.aspect(), host.margin())));
    host.changed();
  }

  /** Decides what the child looks like and has its mesh made. */
  private conceive(): Promise<boolean> {
    const session = ++this.session;
    const [a, b] = this.parents;
    const animal = breedAnother(a.animal, b.animal, this.share / 100, this.last);
    const child = (this.child = { animal, name: this.host.freeName(blendNames(nameOf(a), nameOf(b)), animal), data: null as MeshSuccess | null });
    return this.build(animal).then((data) => {
      child.data = data;
      return session === this.session;
    }, () => {
      if (session !== this.session) return false;
      this.host.warn('Dieses Junge lässt sich hier nicht darstellen. Versuche es noch einmal.');
      this.host.dust.reveal();
      if (this.phase === 'meeting') this.show();
      return false;
    });
  }

  /** Runs before every picture. */
  frame(dt: number): void {
    this.clock += dt;
    const { partners, phase } = this;
    const couple = this.host.stage().couple;
    if (!partners || !couple || !(phase === 'pair' || phase === 'meeting')) return;
    let apart = false;
    partners.forEach((partner, i) => {
      const { motion } = partner;
      const { stride, tempo } = couple.stride(i);
      const left = partner.away - couple.front(i);
      // Standing still takes some time, and meanwhile the animal goes on.
      const haste = phase === 'pair' ? 1 : Math.min(3, Math.max(1, GAP / 2 / (speedOf(WALKING, stride) * tempo * APPROACH)));
      const walking = phase === 'meeting' && (this.melting > 0 || left > speedOf(motion.mix, stride) * tempo * 0.4);
      const before = motion.ground;
      motion.apart = this.host.stage().isFlat ? 1 : 0;
      advanceMotion(motion, dt * haste, walking ? 'walk' : 'stand', stride, tempo);
      if (phase === 'pair') return;
      if (this.melting === 0) partner.away -= motion.ground - before;
      if (left > 0.12) apart = true;
    });
    if (phase === 'pair') return;
    if (this.melting === 0) {
      if (apart && this.clock < PATIENCE) return;
      this.from = [partners[0].away, partners[1].away];
      this.host.dust.cover('couple');
      this.hearts();
    }
    this.melting += dt;
    const share = smooth(Math.min(1, this.melting / MELTING));
    partners.forEach((partner, i) => (partner.away = this.from[i] * (1 - 0.75 * share)));
    if (this.melting >= MELTING && this.child?.data) this.bear();
  }

  /** The child takes the place of its parents. */
  private bear(): void {
    const { host, child } = this;
    if (!child?.data) return;
    const relatives = this.parents.map((parent): Relative => ({ name: nameOf(parent), animal: parent.animal, parents: host.ancestry.family(parent.parents) }));
    const parents = host.ancestry.add([relatives[0], relatives[1]]);
    const problem = host.ancestry.keep(parents);
    if (this.phase === 'meeting') for (const parent of this.parents) host.keepQuietly(parent);
    const { animal, name, data } = child;
    this.last = animal;
    this.partners = null;
    this.enter('born');
    this.store();
    host.present({ animal, name, parents }, data);
    element<HTMLInputElement>('born-name').value = name;
    if (problem) host.warn(problem === 'full' ? FULL : 'Der Stammbaum lässt sich hier nicht speichern. Er bleibt, bis du die Seite schließt.');
    // Neither the parents nor older children are needed for the next one.
    this.meshes.clear();
    this.meshes.set(this.keyOf(animal), data);
    host.changed();
  }

  /** Another child of the same parents. */
  private async again(): Promise<void> {
    const { host, last } = this;
    if (this.phase !== 'born' || !last || element<HTMLButtonElement>('born-again').disabled) return;
    const before = host.current();
    element<HTMLButtonElement>('born-again').disabled = true;
    host.dust.cover('animal');
    const ready = await this.conceive();
    element<HTMLButtonElement>('born-again').disabled = false;
    if (!ready || this.phase !== 'born') return;
    // Of all brothers and sisters that nobody has saved, only the last one is kept.
    if (this.sibling) host.forget(this.sibling);
    host.keepQuietly(before);
    this.sibling = before.animal;
    this.bear();
  }
  private sibling: Animal | null = null;

  /** The child becomes the first parent. */
  private pairAgain(): void {
    if (this.phase !== 'born') return;
    this.rename();
    this.parents = [this.host.current(), this.parents[1]];
    this.sibling = null;
    const built = this.host.built();
    if (built) this.meshes.set(this.keyOf(this.parents[0].animal), built);
    this.phase = 'off';
    this.show();
  }

  private rename(): string {
    const input = element<HTMLInputElement>('born-name');
    const current = this.host.current();
    const name = cleanName(input.value) || current.name || 'Junges';
    input.value = name;
    if (name !== current.name) this.host.setName(name);
    return name;
  }

  /** Little hearts rise where both have met. */
  private hearts(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const stage = this.host.stage();
    const boxes = [stage.couple!.bounds(0), stage.couple!.bounds(1)];
    const at = stage.projectWorld(new Vector3(0, Math.max(boxes[0].max.y, boxes[1].max.y) * 0.72, 0));
    if (!at) return;
    element('hearts').replaceChildren(...Array.from({ length: 7 }, (_, i) => {
      const heart = document.createElement('i');
      heart.style.cssText = `left:${(at.x + (i - 3) * 26).toFixed(0)}px;top:${at.y.toFixed(0)}px;--drift:${((i - 3) * 16).toFixed(0)}px;--size:${22 + ((i * 7) % 5) * 6}px;animation-delay:${((i * 5) % 7) * 0.12}s`;
      return heart;
    }));
    setTimeout(() => element('hearts').replaceChildren(), 3200);
  }

  /** Point for the dust while both are on the stage; undefined for the single animal. */
  dustPoint(): ReturnType<Stage['projectWorld']> | undefined {
    const stage = this.host.stage();
    const couple: Couple | null = this.holdsStage ? stage.couple : null;
    if (!couple) return undefined;
    const side = this.changing ?? (Math.random() < 0.5 ? 0 : 1);
    const { shapes, frames } = inPose(couple.data[side].skeleton);
    return stage.projectWorld(couple.attach(side, samplePoint(shapes, Math.random, frames)));
  }

  // --- controls -----------------------------------------------------------------

  private explain(text: string): void {
    if (text === this.explained) return;
    this.explained = text;
    element('breeding-text').textContent = text;
    if (text) this.hint.show(HINT_TIME, text);
    else this.hint.hide();
  }

  private sync(): void {
    const { phase, bar, share, side } = this;
    element('breeding').hidden = bar !== 'breeding';
    element('born').hidden = bar !== 'born';
    element('breeding').inert = phase === 'meeting';
    document.body.classList.toggle('breeding', bar !== null);
    document.body.classList.toggle('meeting', phase === 'meeting');
    element('breeding-note').hidden = !(phase === 'pair' || phase === 'edit' || phase === 'meeting');
    this.explain(element('breeding-note').hidden ? '' : phase === 'edit' ? `Du baust an Tier ${side! + 1}.` : phase === 'meeting' ? 'Gleich ist es so weit …' : 'Tippe ein Tier an, um es umzubauen.');
    if (phase === 'edit') setButton(element('breeding-back'), 'couple', 'Zurück zum Paar');
    else setButton(element('breeding-back'), 'close', phase === 'meeting' ? 'Abbrechen' : 'Beenden');
    this.parents.forEach((parent, i) => {
      element(`mate-${i}-edit`).querySelector('strong')!.textContent = nameOf(parent);
      element(`mate-${i}-edit`).setAttribute('aria-label', `Tier ${i + 1}, ${nameOf(parent)}, umbauen`);
    });
    const row = element('breeding-share');
    const input = row.querySelector('input')!;
    input.value = String(share);
    input.setAttribute('aria-valuetext', `${100 - share} % ${nameOf(this.parents[0])}, ${share} % ${nameOf(this.parents[1])}`);
    const [first, second] = row.querySelectorAll('output');
    first.textContent = `${100 - share} %`;
    second.textContent = `${share} %`;
  }
}

const FULL = 'Der Speicher des Browsers ist voll. Was neu ist, bleibt nur, bis du die Seite schließt. Lösche ein Tier in „Meine Tiere“.';

/** What an animal is called in the family tree of its children. */
const nameOf = ({ animal, name }: CurrentAnimal): string => name ?? suggestName(animal, () => false);
