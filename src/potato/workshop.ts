import type { SpeciesId, Vec3 } from '../catalog';
import { pieceDef, type PieceDef } from './donor';
import { holeOn, naturalHole } from './holes';
import {
  EMPTY_PLAN, MAX_SCALE, MIN_SCALE, addHole, attachParts, changePart, countPieces, moveHole, needsHint, nextId, removeHole, removePart, repairPlan, startPlan, subtreeOf,
  type FreeHole, type Hole, type PotatoKind, type PotatoPart, type PotatoPlan,
} from './plan';

/**
 * What somebody does in the workshop of the potato mode, without a screen: the plan, what was done before and
 * what is held in a hand right now. Every change makes a new plan, so that going back is only a matter of keeping the old ones.
 */

/** Parts that look different on the left and on the right. */
const HANDED: readonly PotatoKind[] = ['legFront', 'legHind', 'footFront', 'footHind', 'eye', 'ear', 'wing'];
export const isHanded = (kind: PotatoKind): boolean => HANDED.includes(kind);
/** Steps that can be taken back. */
export const HISTORY = 60;
/** One step of the buttons for size and turn. */
export const SIZE_STEP = 1.12;
export const TURN_STEP = 30;

/** Where parts go: the carrying part, the hole on it, and a free hole that is used up. */
export interface Place {
  on: string;
  hole: Hole;
  turn: number;
  viaHole?: string | null;
}

/** Parts in a hand: a branch that was pulled off, or a new part out of the list. */
export interface Held {
  parts: PotatoPart[];
  /** Free holes on the branch, which travel with it. */
  holes: FreeHole[];
  /** Where the branch sat, or null for a part out of the list. */
  from: Place | null;
}

/**
 * A new part as the list hands it out. `id` is free in the given plan. Only what an animal has twice gets a twin by itself:
 * a head that lands a little beside the middle should not become two heads.
 */
export function freshPart(plan: PotatoPlan, kind: PotatoKind, species: SpeciesId, both: boolean): Held {
  const part: PotatoPart = { id: nextId(plan), kind, species, ...(both && isHanded(kind) ? { mirror: true as const } : {}) };
  return { parts: [part], holes: [], from: null };
}

/** Takes a part and everything on it out of the plan. */
export function liftPart(plan: PotatoPlan, id: string): { plan: PotatoPlan; held: Held } | null {
  const part = plan.parts.find((other) => other.id === id);
  if (!part) return null;
  const removed = removePart(plan, id);
  const ids = new Set(removed.taken.map((taken) => taken.id));
  const holes = (plan.holes ?? []).filter((hole) => ids.has(hole.on));
  const from = part.on !== undefined && part.at && part.dir ? { on: part.on, hole: { at: part.at, dir: part.dir }, turn: part.turn ?? 0 } : null;
  return { plan: removed.plan, held: { parts: removed.taken, holes, from } };
}

/**
 * Plugs what is held into a place. A part that looks different on both sides takes the form of the side it lands on;
 * with a mirrored twin the part of the plan is the one on the left.
 */
export function dropHeld(plan: PotatoPlan, held: Held, place: Place): PotatoPlan {
  const [first, ...rest] = held.parts;
  if (!first) return plan;
  if (plan.parts.length === 0) return first.kind === 'body' ? repairPlan({ parts: [{ ...first, on: undefined, at: undefined, dir: undefined, mirror: undefined, turn: undefined }, ...rest], holes: held.holes }) : plan;
  const right = isHanded(first.kind) && place.hole.at[0] < -0.02;
  const { on: _on, at: _at, dir: _dir, turn: _turn, flip: _flip, ...kept } = first;
  const placed: PotatoPart = { ...kept, ...(place.turn ? { turn: place.turn } : {}), ...(isHanded(first.kind) ? (right ? { flip: true as const } : {}) : first.flip ? { flip: true as const } : {}) };
  const without = place.viaHole ? removeHole(plan, place.viaHole) : plan;
  const attached = attachParts(without, [placed, ...rest], place.on, place.hole);
  return held.holes.length > 0 ? repairPlan({ ...attached, holes: [...(attached.holes ?? []), ...held.holes] }) : attached;
}

/** Whether the form of the other side is the one to show for a place, before anything is dropped. */
export const landsRight = (kind: PotatoKind, hole: Hole): boolean => isHanded(kind) && hole.at[0] < -0.02;

export function resized(plan: PotatoPlan, id: string, factor: number): PotatoPlan {
  const part = plan.parts.find((other) => other.id === id);
  if (!part) return plan;
  return changePart(plan, id, { scale: Math.min(MAX_SCALE, Math.max(MIN_SCALE, (part.scale ?? 1) * factor)) });
}

export function turned(plan: PotatoPlan, id: string, degrees: number): PotatoPlan {
  const part = plan.parts.find((other) => other.id === id);
  if (!part || part.on === undefined) return plan;
  return changePart(plan, id, { turn: (part.turn ?? 0) + degrees });
}

export function mirrored(plan: PotatoPlan, id: string, on: boolean): PotatoPlan {
  const part = plan.parts.find((other) => other.id === id);
  if (!part || part.on === undefined) return plan;
  return repairPlan({ ...plan, parts: plan.parts.map((other) => (other.id === id ? { ...other, mirror: on ? true : undefined } : other)) });
}

/** Directions in which a part that is only tapped looks for a place on its carrier, in halves of the carrier's size. */
const SPOTS: Record<'down' | 'front' | 'up' | 'back' | 'side', [Vec3, Vec3][]> = {
  down: [[[0.55, -0.4, 0.55], [0.2, -1, 0]], [[0.55, -0.4, -0.55], [0.2, -1, 0]], [[0.55, -0.4, 0], [0.2, -1, 0]], [[0, -0.6, 0], [0, -1, 0]]],
  front: [[[0, 0.25, 0.8], [0, 0.25, 1]], [[0.5, 0.3, 0.7], [0.4, 0.3, 1]], [[0, -0.2, 0.9], [0, -0.2, 1]], [[0, 0.7, 0.5], [0, 1, 0.5]]],
  up: [[[0.3, 0.8, 0.3], [0.3, 1, 0]], [[0.3, 0.8, -0.3], [0.3, 1, 0]], [[0, 0.9, 0], [0, 1, 0]], [[0.4, 0.7, 0], [0.5, 1, 0]]],
  back: [[[0, 0.1, -0.9], [0, 0.15, -1]], [[0, 0.6, -0.7], [0, 0.7, -1]], [[0.4, 0, -0.8], [0.4, 0, -1]], [[0, -0.3, -0.8], [0, -0.3, -1]]],
  side: [[[0.8, 0.4, 0.2], [1, 0.35, 0]], [[0.8, 0.4, -0.4], [1, 0.35, 0]], [[0.8, 0, 0], [1, 0, 0]], [[0.7, 0.7, 0], [1, 0.8, 0]]],
};
const SPOT_OF: Record<PotatoKind, keyof typeof SPOTS> = {
  body: 'back', legFront: 'down', legHind: 'down', footFront: 'down', footHind: 'down', head: 'front', skull: 'front', mouth: 'front', nose: 'front', eye: 'front', ear: 'up', horns: 'up', tail: 'back', wing: 'side',
};

const distance = (a: Vec3, b: Vec3) => Math.hypot(a[0] - b[0], a[1] - b[1], a[2] - b[2]);

/**
 * A place for a part that somebody only taps or chooses with the keyboard: a free hole on the carrier, the place
 * where the species of the carrier has such a part, or the first free one of a few sensible spots. Null if the carrier cannot carry anything.
 */
export function autoPlace(plan: PotatoPlan, kind: PotatoKind, species: SpeciesId, carrier: string | null): Place | null {
  const target = plan.parts.find((part) => part.id === carrier) ?? plan.parts[0];
  if (!target) return null;
  const def = pieceDef(target.kind, target.species, target.flip === true, target.bare === true);
  const own = pieceDef(kind, species);
  if (!def || !own || def.view.shapes.length === 0) return target === plan.parts[0] ? null : autoPlace(plan, kind, species, plan.parts[0].id);
  const free = (plan.holes ?? []).find((hole) => hole.on === target.id);
  if (free) return { on: target.id, hole: { at: free.at, dir: free.dir }, turn: 0, viaHole: free.id };
  const taken = plan.parts.filter((part) => part.on === target.id && part.at);
  const isFree = (hole: Hole) => taken.every((part) => distance(part.at!, hole.at) > 0.12 && distance(part.at!, [-hole.at[0], hole.at[1], hole.at[2]]) > 0.12);
  const natural = naturalHole(def, kind);
  const candidates = [...(natural ? [natural] : []), ...SPOTS[SPOT_OF[kind]].map(([from, dir]) => holeOn(def, from, dir, own.sink))];
  const hole = candidates.find(isFree) ?? candidates[candidates.length - 1];
  return { on: target.id, hole, turn: 0, viaHole: null };
}

/** What the game keeps between visits. */
export interface WorkshopMemory {
  plan: PotatoPlan;
  /** New parts get a twin on the other side. */
  both: boolean;
  /** The hint about many parts has been shown for this creature. */
  hinted: boolean;
}

export class Workshop {
  plan: PotatoPlan;
  both: boolean;
  hinted: boolean;
  /** Part that sizes, turns and the switch for both sides apply to. */
  selected: string | null = null;
  held: Held | null = null;
  private past: PotatoPlan[] = [];
  private future: PotatoPlan[] = [];
  /** Plan before a change that is not finished yet, such as a pinch or a part in a hand. */
  private base: PotatoPlan | null = null;

  constructor(memory: Partial<WorkshopMemory> = {}) {
    this.plan = repairPlan(memory.plan ?? EMPTY_PLAN);
    this.both = memory.both !== false;
    this.hinted = memory.hinted === true && needsHint(this.plan);
  }

  get memory(): WorkshopMemory {
    return { plan: this.settled, both: this.both, hinted: this.hinted };
  }

  /** The plan without anything that is still in a hand. */
  get settled(): PotatoPlan {
    return this.base ?? this.plan;
  }

  get isEmpty(): boolean {
    return this.plan.parts.length === 0 && !this.held;
  }

  get pieces(): number {
    return countPieces(this.plan);
  }

  get canUndo(): boolean {
    return this.past.length > 0;
  }

  get canRedo(): boolean {
    return this.future.length > 0;
  }

  /** Shows a plan that is not final yet. */
  preview(plan: PotatoPlan): void {
    this.base ??= this.plan;
    this.plan = plan;
  }

  /** Makes the shown plan, or the given one, a step that can be taken back. True if the hint about many parts is due now. */
  commit(plan: PotatoPlan = this.plan): boolean {
    const before = this.base ?? this.plan;
    this.base = null;
    this.held = null;
    this.plan = plan;
    if (JSON.stringify(before) === JSON.stringify(plan)) return false;
    this.past.push(before);
    if (this.past.length > HISTORY) this.past.shift();
    this.future = [];
    this.keepSelection();
    if (!needsHint(plan)) this.hinted = false;
    if (this.hinted || !needsHint(plan) || needsHint(before)) return false;
    this.hinted = true;
    return true;
  }

  /** Forgets a change that was only shown. */
  cancel(): void {
    if (this.base) this.plan = this.base;
    this.base = null;
    this.held = null;
  }

  undo(): boolean {
    this.cancel();
    const plan = this.past.pop();
    if (!plan) return false;
    this.future.push(this.plan);
    this.plan = plan;
    this.keepSelection();
    return true;
  }

  redo(): boolean {
    this.cancel();
    const plan = this.future.pop();
    if (!plan) return false;
    this.past.push(this.plan);
    this.plan = plan;
    this.keepSelection();
    return true;
  }

  private keepSelection(): void {
    if (this.selected && !this.plan.parts.some((part) => part.id === this.selected)) this.selected = null;
    // A creature that is small again is told anew when it grows.
    if (!needsHint(this.plan)) this.hinted = false;
  }

  // --- hands ----------------------------------------------------------------

  /** Takes a new part out of the list. */
  take(kind: PotatoKind, species: SpeciesId): Held {
    this.cancel();
    return (this.held = freshPart(this.plan, kind, species, this.both));
  }

  /** Pulls a part off; the plan is shown without it until it is dropped somewhere. */
  lift(id: string): Held | null {
    this.cancel();
    const lifted = liftPart(this.plan, id);
    if (!lifted) return null;
    this.preview(lifted.plan);
    if (this.selected && lifted.held.parts.some((part) => part.id === this.selected) && this.selected !== id) this.selected = null;
    return (this.held = lifted.held);
  }

  /** Plugs what is held into a place and chooses it. True if the hint about many parts is due. */
  drop(place: Place): boolean {
    const { held } = this;
    if (!held) return false;
    const plan = dropHeld(this.plan, held, place);
    this.selected = held.parts[0].id;
    return this.commit(plan);
  }

  /** Puts what is held back into the list. A part that was pulled off is gone then, which can be taken back. */
  putAway(): void {
    const id = this.held?.parts[0].id;
    if (this.held?.from || (this.held && this.base && this.base.parts[0]?.id === id)) this.commit();
    else this.cancel();
    if (this.selected === id) this.selected = null;
  }

  /** Lets go in the air: everything is as before. */
  putBack(): void {
    this.cancel();
  }

  // --- changes without a hand -----------------------------------------------

  /** Adds a part where it suits, for a tap or the keyboard. Returns its id. */
  add(kind: PotatoKind, species: SpeciesId): { id: string; hint: boolean } | null {
    this.cancel();
    if (this.plan.parts.length === 0) {
      if (kind !== 'body') return null;
      const hint = this.commit(startPlan(species));
      this.selected = this.plan.parts[0].id;
      return { id: this.selected, hint };
    }
    const carrier = this.selected;
    const place = autoPlace(this.plan, kind, species, carrier);
    if (!place) return null;
    this.held = freshPart(this.plan, kind, species, this.both);
    const { id } = this.held.parts[0];
    const hint = this.drop(place);
    // The next part goes onto the same carrier, not onto the one that was just added.
    this.selected = carrier && this.plan.parts.some((part) => part.id === carrier) ? carrier : id;
    return { id, hint };
  }

  remove(id: string): void {
    if (this.lift(id)) this.commit();
    this.cancel();
  }

  clear(): void {
    this.cancel();
    this.selected = null;
    this.commit(EMPTY_PLAN);
  }

  setBoth(on: boolean): void {
    this.both = on;
    const part = this.plan.parts.find((other) => other.id === this.selected);
    if (part && part.on !== undefined) this.commit(mirrored(this.plan, part.id, on));
  }

  placeHole(on: string, hole: Hole): string {
    const added = addHole(this.settled, on, hole);
    this.commit(added.plan);
    return added.id;
  }

  shiftHole(id: string, on: string, hole: Hole): void {
    this.commit(moveHole(this.settled, id, on, hole));
  }

  dropHole(id: string): void {
    this.commit(removeHole(this.settled, id));
  }
}

/** The definition of the first part in a hand, in the form of the side it is on. */
export function heldDef(held: Held, right = false): PieceDef | null {
  const [first] = held.parts;
  return first ? pieceDef(first.kind, first.species, isHanded(first.kind) ? right : first.flip === true, first.bare === true) : null;
}

/** Ids of everything in a hand. */
export const heldIds = (held: Held): string[] => held.parts.map((part) => part.id);
/** The plan of what is in a hand, to be built on its own. */
export const heldPlan = (held: Held, right = false): PotatoPlan => {
  const [first, ...rest] = held.parts;
  const { on: _on, at: _at, dir: _dir, turn: _turn, mirror: _mirror, flip: _flip, ...kept } = first;
  const flip = isHanded(first.kind) ? right : first.flip === true;
  return { version: 1, parts: [{ ...kept, ...(flip ? { flip: true as const } : {}) }, ...rest], ...(held.holes.length > 0 ? { holes: held.holes } : {}) };
};
export { subtreeOf };
