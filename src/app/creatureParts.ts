import { Vector3 } from 'three';
import { SPECIES_IDS, catalog, type SpeciesId } from '../catalog';
import { GROUPS } from '../pictures/groups';
import { KIND_LABELS, pieceDef } from '../potato/donor';
import { MAX_SCALE, MIN_SCALE, changePart, removePart, subtreeOf, type PotatoKind, type PotatoPart, type PotatoPlan } from '../potato/plan';
import { extrasOf, keptKneading, withExtras } from '../potato/posture';
import { toWorld, type Piece } from '../potato/skeleton';
import type { Stage } from '../render/stage';
import { fitDistance, type CameraRig, type View } from '../view/camera';
import { declutter, type CrowdedPoint } from '../view/declutter';
import type { HotSpot } from '../view/gestures';
import type { GroupedList } from './groupedList';
import { setButton } from './icons';
import { chosenSymbol, faceOf, symbolOf } from './partPictures';
import type { Potato } from './potato';
import { potatoPicture } from './potatoPictures';
import { sectionsOf } from './sections';

/** Kinds that every species has; asking for the others builds their animals. */
const ALWAYS: readonly PotatoKind[] = ['body', 'head', 'skull', 'mouth', 'nose', 'eye', 'ear'];

export interface CreaturePartsHost {
  potato: Potato;
  stage(): Stage;
  rig(): CameraRig | null;
  aspect(): number;
  /** A view as the current look of the game shows it. */
  seen(view: View): View;
  /** The list of the part selection of animals; it shows the species of a part of the creature as well. */
  options: GroupedList;
  element(id: string): HTMLElement;
  /** Whether points are wanted at all right now. */
  shows(): boolean;
  /** Bars have appeared or gone. */
  changed(): void;
  say(text: string): void;
}

interface Point extends CrowdedPoint {
  piece: Piece;
  button: HTMLButtonElement;
  bone: number;
  offset: [number, number, number];
  distance: number;
}

/**
 * The parts of a creature that stands in the normal mode of the game: a point at every built piece, and the part selection
 * of the animals for the one that is chosen. An animal has fixed places with one part each; a creature has as many parts as
 * somebody has plugged in, so its points come from its plan and a mirrored part has one at each of its copies.
 */
export class CreatureParts {
  /** Id of the chosen part of the plan. */
  active: string | null = null;
  /** The chosen part was taken off and can still be put back. */
  private gone = false;
  /** Places of the shown points, for the finger. */
  spots: HotSpot<string>[] = [];
  private points: Point[] = [];
  private order = new Uint16Array(0);
  private readonly offered = new Map<PotatoKind, SpeciesId[]>();
  /** Size before the slider was moved, while it is moved. */
  private sizing: number | null = null;

  constructor(private readonly host: CreaturePartsHost) {}

  private get plan(): PotatoPlan {
    return this.host.potato.plan;
  }

  private get part(): PotatoPart | undefined {
    return this.plan.parts.find((part) => part.id === this.active);
  }

  get debug() {
    return { active: this.active, gone: this.gone, points: this.points.filter((point) => point.shown).map(({ piece, x, y }) => ({ id: piece.id, part: piece.part.id, kind: piece.def.kind, x, y })), all: this.points.length };
  }

  /** The creature has another skin or other bones, or is gone: the points are made anew. */
  rebuilt(): void {
    for (const { button } of this.points) button.remove();
    const shown = this.host.potato.isStanding ? this.host.potato.shown : null;
    const { bones, pieces } = shown?.build.skeleton ?? { bones: [], pieces: [] };
    this.points = pieces.map((piece) => {
      // The bone that is nearest to the middle of the piece carries its point.
      const centre = toWorld(piece, piece.def.center);
      const own = [...new Set([piece.core, ...piece.bones])].filter((bone) => bones[bone].name.startsWith(`${piece.id}:`));
      let [bone, nearest] = [piece.core, Infinity];
      for (const candidate of own) {
        const away = Math.hypot(...centre.map((value, a) => value - bones[candidate].rest[a]));
        if (away < nearest) [bone, nearest] = [candidate, away];
      }
      const button = document.createElement('button');
      button.className = 'marker';
      button.hidden = true;
      button.setAttribute('aria-label', `${KIND_LABELS[piece.def.kind]} ${catalog[piece.def.species].label}`);
      // Pointers are handled by the stage; this serves keyboards and screen readers.
      button.addEventListener('click', () => this.select(piece.part.id));
      this.host.element('markers').append(button);
      return { piece, button, bone, offset: centre.map((value, a) => value - bones[bone].rest[a]) as [number, number, number], x: 0, y: 0, distance: 0, rank: Infinity, shown: false };
    });
    this.order = Uint16Array.from(this.points, (_, i) => i);
    if (this.active && !this.gone && !this.part) this.select(null);
    else if (this.active) this.sync();
  }

  /** The mode is left: nothing stays chosen. */
  close(): void {
    this.active = null;
    this.gone = false;
    this.sizing = null;
    this.rebuilt();
    this.spots = [];
  }

  /** Chooses a part, or none: the camera comes close and the creature stands still. */
  select(id: string | null): void {
    const { potato } = this.host;
    if (id !== null && (!potato.isStanding || !this.plan.parts.some((part) => part.id === id))) return;
    if (id === this.active && !this.gone) return;
    this.settle();
    this.active = id;
    this.gone = false;
    potato.resting = id !== null;
    // The host shows the bar and fills it through `sync`; the list can only find its place once it is to be seen.
    this.host.changed();
    if (id !== null) this.host.options.reveal();
    this.look();
  }

  /** Brings the camera to the chosen part, or back to the whole creature. */
  private look(): void {
    const rig = this.host.rig();
    const whole = this.host.potato.whole();
    if (!rig || !whole) return;
    const point = this.points.find(({ piece }) => piece.part.id === this.active);
    const { azimuth, polar } = rig.goal;
    if (!point || this.gone) return rig.glideTo(this.host.seen({ ...whole, azimuth, polar }));
    const { poser } = this.host.potato.shown!.actor;
    const { piece } = point;
    // Where the part will stand once the creature has come to rest; its place in the plan is near enough.
    const target = new Vector3(...point.offset).add(new Vector3(...this.host.potato.shown!.build.skeleton.bones[point.bone].rest));
    target.y += poser.stand.lift;
    const radius = Math.max(0.45, piece.def.reach * piece.scale * 1.25);
    rig.glideTo(this.host.seen({ target, distance: Math.min(whole.distance, fitDistance(radius, this.host.aspect())), azimuth, polar }));
  }

  // --- the bar of the chosen part ---------------------------------------------

  /** Fills the part selection for the chosen part. The bar itself is that of the animals. */
  sync(): void {
    const { element } = this.host;
    for (const { piece, button } of this.points) button.setAttribute('aria-pressed', String(piece.part.id === this.active));
    const part = this.part;
    if (!this.active || (!part && !this.gone)) return;
    const size = element('size-length');
    const input = size.querySelector('input')!;
    for (const id of ['part-stance', 'size-width']) element(id).hidden = true;
    element('part-related').replaceChildren();
    if (!part) {
      // Taken off: only the way back is left.
      size.hidden = element('part-reset').hidden = true;
      element('part-remove').hidden = false;
      setButton(element('part-remove'), 'puzzle', 'Einsetzen');
      this.host.options.choose(null);
      return;
    }
    element('part-name').textContent = KIND_LABELS[part.kind];
    const scale = this.sizing !== null ? Number(input.value) / 100 : part.scale ?? 1;
    size.hidden = false;
    Object.assign(input, { min: String(MIN_SCALE * 100), max: String(MAX_SCALE * 100) });
    size.querySelector('span')!.textContent = 'Größe';
    size.querySelector('output')!.textContent = `${Math.round(scale * 100)} %`;
    input.value = String(Math.round(scale * 100));
    element('part-reset').hidden = scale === 1;
    element('part-remove').hidden = part.on === undefined;
    setButton(element('part-remove'), 'thumbDown', 'Entfernen');
    const name = `creature ${part.kind}`;
    const fresh = !this.host.options.holds(name);
    if (fresh) this.host.options.fill(name, this.choices(part.kind), false);
    this.host.options.choose(part.species, catalog[part.species].label, () => chosenSymbol(part.species));
    if (fresh) this.host.options.reveal();
  }

  private speciesOf(kind: PotatoKind): SpeciesId[] {
    let list = this.offered.get(kind);
    if (!list) this.offered.set(kind, (list = ALWAYS.includes(kind) ? [...SPECIES_IDS] : SPECIES_IDS.filter((id) => pieceDef(kind, id) !== null)));
    return list;
  }

  /** The same part of every species that has one, in the groups of the animals. */
  private choices(kind: PotatoKind) {
    return sectionsOf(this.speciesOf(kind), (species) => catalog[species].group, GROUPS).map(({ group, items }) => ({
      group: { label: group, face: () => faceOf(group) },
      items: items.map((species) => {
        const button = document.createElement('button');
        const [animal, box] = [document.createElement('span'), document.createElement('span')];
        const name = document.createElement('strong');
        const form = document.createElement('small');
        name.textContent = catalog[species].label;
        form.textContent = KIND_LABELS[kind];
        animal.className = 'animal';
        box.className = 'box';
        animal.append(symbolOf(species), name);
        box.append(potatoPicture(kind, species), form);
        button.append(animal, box);
        button.addEventListener('click', () => {
          if (button.getAttribute('aria-pressed') !== 'true') this.exchange(species);
        });
        return { id: species, element: button };
      }),
    }));
  }

  /** The chosen part becomes the same part of another species. Its copy on the other side follows, and whatever hangs on it stays. */
  private exchange(species: SpeciesId): void {
    const part = this.part;
    if (!part || !pieceDef(part.kind, species)) return;
    const before = this.plan;
    const changed = changePart(before, part.id, { species });
    const clay = keptKneading(before, changed);
    const smooth = (clay?.length ?? 0) < (before.kneading?.length ?? 0);
    this.host.potato.change(withExtras(changed, { ...extrasOf(changed), kneading: clay }), `${KIND_LABELS[part.kind]} von ${catalog[species].label}`);
    if (smooth) this.host.say('Das neue Teil ist noch glatt. In der Werkstatt bringt „Rückgängig“ das geknetete zurück.');
    this.sync();
    this.look();
  }

  /** The slider moves: the part is shown in its new size at once, and built when the finger lets go. */
  resize(percent: number, done: boolean): void {
    const part = this.part;
    if (!part) return;
    const before = part.scale ?? 1;
    this.sizing ??= before;
    const wanted = Math.min(MAX_SCALE, Math.max(MIN_SCALE, percent / 100));
    const { shown } = this.host.potato;
    if (!done) {
      for (const piece of shown?.build.skeleton.pieces ?? []) if (piece.part.id === part.id) shown!.actor.adjust(piece.index, wanted / before);
      return this.sync();
    }
    this.sizing = null;
    if (wanted !== before) this.host.potato.change(changePart(this.plan, part.id, { scale: wanted }), `${Math.round(wanted * 100)} Prozent`);
    else shown?.actor.settle();
    this.sync();
  }

  /** A size that was only shown is taken back. */
  private settle(): void {
    if (this.sizing === null) return;
    this.sizing = null;
    this.host.potato.shown?.actor.settle();
  }

  reset(): void {
    const part = this.part;
    if (!part) return;
    this.settle();
    this.host.potato.change(changePart(this.plan, part.id, { scale: 1 }), 'Normale Größe');
    this.sync();
  }

  /** Takes the chosen part off with everything that hangs on it, or puts it back. */
  remove(): void {
    const { potato } = this.host;
    if (this.gone) {
      potato.undo();
      this.gone = false;
      this.host.say('Wieder eingesetzt');
      this.sync();
      return this.look();
    }
    const part = this.part;
    if (!part || part.on === undefined) return;
    this.settle();
    const along = subtreeOf(this.plan, part.id).length - 1;
    // Set first: the new skin asks at once whether the chosen part is still there.
    this.gone = true;
    potato.change(removePart(this.plan, part.id).plan, 'Entfernt');
    this.host.say(along > 0 ? `Entfernt, zusammen mit ${along === 1 ? 'dem Teil' : `den ${along} Teilen`} daran. „Einsetzen“ bringt alles zurück.` : 'Entfernt. „Einsetzen“ bringt es zurück.');
    this.sync();
    this.look();
  }

  // --- points -------------------------------------------------------------------

  /** Once per picture, after the creature is drawn: every point goes to its piece, and those that would lie on top of each other give way. */
  frame(): void {
    const { host, points } = this;
    this.spots = [];
    const visible = host.potato.isStanding && host.shows();
    if (!visible) {
      for (const point of points) if (!point.button.hidden) point.button.hidden = true;
      return;
    }
    const stage = host.stage();
    const free = window.innerHeight;
    for (const point of points) {
      const inside = stage.locate(point.bone, point.offset, point) && point.x > 0 && point.x < window.innerWidth && point.y > 0 && point.y < free;
      // The chosen one stays, then whatever is nearest to the viewer.
      point.rank = !inside ? Infinity : point.piece.part.id === this.active ? -1 : point.distance;
    }
    declutter(points, this.order);
    for (const { button, x, y, shown, piece } of points) {
      if (button.hidden === shown) button.hidden = !shown;
      if (!shown) continue;
      button.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px)`;
      this.spots.push({ id: piece.part.id, x, y });
    }
  }
}
