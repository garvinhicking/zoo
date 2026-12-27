import { SPECIES_IDS, type SpeciesId, type Vec3 } from '../catalog/types';
import type { Clay } from '../clay/clay';
import { unit } from './math';
import { extrasOf, prunePlan, renameExtras, tidyExtras, withExtras, type PlanPose, type PlanWeights } from './posture';

/**
 * What a part of a potato creature is made from: a place on the body of a species.
 * Append only, the position is the number of the kind in a link.
 */
export const POTATO_KINDS = [
  'body', 'legFront', 'legHind', 'footFront', 'footHind', 'head', 'skull', 'mouth', 'nose', 'eye', 'ear', 'horns', 'tail', 'wing',
] as const;
export type PotatoKind = (typeof POTATO_KINDS)[number];

export const PLAN_VERSION = 1;
export const MIN_SCALE = 0.4;
export const MAX_SCALE = 2.5;
/** From this number of parts on the game warns that the creature gets coarse and slow. There is no upper limit. */
export const PART_HINT = 25;

/** Socket on a part: a point on its skin and the direction in which whatever is plugged in leaves it. */
export interface Hole {
  /**
   * Where the plug of the other part sits: metres with three decimals from the plug of this part, at size 1 and in its unmirrored form.
   * So the hole stays where it is when its part grows, moves or turns. It may lie below the skin; the ring is drawn where `dir` leaves it.
   */
  at: Vec3;
  /** Unit vector with three decimals. */
  dir: Vec3;
}

export interface PotatoPart {
  /** Stable within the plan; never reused, so that the game can follow a part through all changes. */
  id: string;
  kind: PotatoKind;
  species: SpeciesId;
  /** Size compared to the species, 1 if omitted. */
  scale?: number;
  /** Part that carries this one; only the first part of a plan has none. */
  on?: string;
  /** Hole on the carrying part. */
  at?: Vec3;
  dir?: Vec3;
  /** Whole degrees by which the part is turned in its hole. */
  turn?: number;
  /** A second, mirrored copy sits on the other side of the carrying part, together with everything that hangs on it. */
  mirror?: true;
  /** The form of the right side of the species, such as a right ear. */
  flip?: true;
  /** A leg without its foot. */
  bare?: true;
}

/** A hole in which nothing sits yet. */
export interface FreeHole extends Hole {
  id: string;
  on: string;
}

/**
 * A creature as a tree of parts. The first part is the root: a belly.
 *
 * Everything that is added about a creature later on becomes an optional field beside `parts`, with the ids of parts as
 * keys (`id~1` for a mirrored copy, as in `Piece.id`): `pose` for joints, `weights` and `kneading`, see `posture.ts`. They
 * need no new `version`, because older code drops fields that it does not know. Every change of the plan takes them along.
 * What belongs to a part that was pulled off stays until `prunePlan` or the next new part, so that a part that is plugged
 * in again has still got its bends and its clay.
 */
export interface PotatoPlan {
  version: typeof PLAN_VERSION;
  parts: PotatoPart[];
  holes?: FreeHole[];
  /** Joints that were moved in the normal mode. */
  pose?: PlanPose;
  weights?: PlanWeights;
  /** Skin that was kneaded; `part` of a stroke is `clayPart(piece id)`. */
  kneading?: Clay;
}

export const EMPTY_PLAN: PotatoPlan = { version: PLAN_VERSION, parts: [] };

const isKind = (value: unknown): value is PotatoKind => POTATO_KINDS.includes(value as PotatoKind);
const isSpecies = (value: unknown): value is SpeciesId => SPECIES_IDS.includes(value as SpeciesId);
const isLeg = (kind: PotatoKind) => kind === 'legFront' || kind === 'legHind';
const clamp = (value: number, min: number, max: number) => Math.min(max, Math.max(min, value));
const finite = (value: unknown, fallback: number): number => (typeof value === 'number' && Number.isFinite(value) ? value : fallback);

function point(value: unknown): Vec3 {
  const list = Array.isArray(value) ? value : [];
  // `+ 0` turns -0 into 0, which JSON would do anyway.
  return [0, 1, 2].map((a) => Math.round(clamp(finite(list[a], 0), -30, 30) * 1000) / 1000 + 0) as unknown as Vec3;
}

function direction(value: unknown): Vec3 {
  const list = Array.isArray(value) ? value : [];
  const given: Vec3 = [finite(list[0], 0), finite(list[1], 0), finite(list[2], 0)];
  // What is as long as rounding leaves a direction stays as it is, or repairing twice would change it twice.
  const [x, y, z] = Math.abs(Math.hypot(...given) - 1) < 2e-3 ? given : unit(given, [0, -1, 0]);
  // `+ 0` turns -0 into 0, which JSON would do anyway.
  return [Math.round(x * 1000) / 1000 + 0, Math.round(y * 1000) / 1000 + 0, Math.round(z * 1000) / 1000 + 0];
}

/** A hole in the precision in which plans keep it. */
export const tidyHole = ({ at, dir }: Hole): Hole => ({ at: point(at), dir: direction(dir) });

/** Problems of a plan in words, empty if it can be built as it is. */
export function checkPlan(plan: PotatoPlan): string[] {
  const problems: string[] = [];
  if (plan.version !== PLAN_VERSION) problems.push(`unknown version ${String(plan.version)}`);
  const seen = new Set<string>();
  plan.parts.forEach((part, i) => {
    if (typeof part.id !== 'string' || part.id === '' || seen.has(part.id)) problems.push(`part ${i} has no id of its own`);
    if (!isKind(part.kind)) problems.push(`part ${part.id} has the unknown kind ${String(part.kind)}`);
    if (!isSpecies(part.species)) problems.push(`part ${part.id} has the unknown species ${String(part.species)}`);
    if (i === 0) {
      if (part.kind !== 'body') problems.push('the first part is not a belly');
      if (part.on !== undefined) problems.push('the first part sits on another one');
    } else if (part.on === undefined || !seen.has(part.on)) {
      problems.push(`part ${part.id} sits on nothing that comes before it`);
    } else if (!part.at || !part.dir) {
      problems.push(`part ${part.id} has no hole`);
    }
    if (part.scale !== undefined && !(part.scale >= MIN_SCALE && part.scale <= MAX_SCALE)) problems.push(`part ${part.id} has the size ${part.scale}`);
    if (part.bare && !isLeg(part.kind)) problems.push(`part ${part.id} cannot be bare`);
    seen.add(part.id);
  });
  for (const hole of plan.holes ?? []) {
    if (seen.has(hole.id)) problems.push(`hole ${hole.id} has no id of its own`);
    if (!plan.parts.some((part) => part.id === hole.on)) problems.push(`hole ${hole.id} sits on nothing`);
    seen.add(hole.id);
  }
  return problems;
}

/**
 * Turns anything into a plan that can be built: unknown parts and whatever hangs on them
 * are dropped, numbers are limited and rounded, parents come before their children.
 * A repaired plan stays as it is when it is repaired again or goes through JSON.
 */
export function repairPlan(given: unknown): PotatoPlan {
  const source = (given ?? {}) as { parts?: unknown; holes?: unknown };
  const raw = (Array.isArray(source.parts) ? source.parts : []).filter((p): p is Record<string, unknown> => typeof p === 'object' && p !== null);
  const used = new Set<string>();
  const fresh = () => {
    let n = used.size;
    while (used.has(n.toString(36))) n++;
    return n.toString(36);
  };
  const named = raw.map((part) => {
    const id = typeof part.id === 'string' && /^[0-9a-z]{1,8}$/.test(part.id) && !used.has(part.id) ? part.id : fresh();
    used.add(id);
    return { part, id };
  });
  const parts: PotatoPart[] = [];
  const placed = new Set<string>();
  const rootAt = named.findIndex(({ part }) => part.kind === 'body' && isSpecies(part.species) && part.on === undefined);
  const root = named[rootAt >= 0 ? rootAt : named.findIndex(({ part }) => part.kind === 'body' && isSpecies(part.species))];
  if (!root) return { version: PLAN_VERSION, parts: [] };
  const tidy = ({ part, id }: (typeof named)[number], isRoot: boolean): PotatoPart => {
    const kind = part.kind as PotatoKind;
    const size = Math.round(clamp(finite(part.scale, 1), MIN_SCALE, MAX_SCALE) * 100) / 100;
    const turn = ((Math.round(finite(part.turn, 0)) % 360) + 360) % 360;
    return {
      id, kind, species: part.species as SpeciesId,
      ...(size !== 1 ? { scale: size } : {}),
      ...(isRoot ? {} : { on: part.on as string, at: point(part.at), dir: direction(part.dir) }),
      ...(!isRoot && turn !== 0 ? { turn } : {}),
      ...(!isRoot && part.mirror === true ? { mirror: true as const } : {}),
      ...(part.flip === true ? { flip: true as const } : {}),
      ...(part.bare === true && isLeg(kind) ? { bare: true as const } : {}),
    };
  };
  parts.push(tidy(root, true));
  placed.add(root.id);
  // Children follow their parents in the given order; whatever never finds its parent is left out.
  for (let found = true; found; ) {
    found = false;
    for (const entry of named) {
      const { part, id } = entry;
      if (placed.has(id) || !isKind(part.kind) || !isSpecies(part.species) || typeof part.on !== 'string' || !placed.has(part.on)) continue;
      parts.push(tidy(entry, false));
      placed.add(id);
      found = true;
    }
  }
  const holes: FreeHole[] = [];
  for (const hole of (Array.isArray(source.holes) ? source.holes : []) as Record<string, unknown>[]) {
    if (typeof hole !== 'object' || hole === null || typeof hole.on !== 'string' || !placed.has(hole.on)) continue;
    const id = typeof hole.id === 'string' && /^[0-9a-z]{1,8}$/.test(hole.id) && !used.has(hole.id) ? hole.id : fresh();
    used.add(id);
    holes.push({ id, on: hole.on, at: point(hole.at), dir: direction(hole.dir) });
  }
  return { version: PLAN_VERSION, parts, ...(holes.length > 0 ? { holes } : {}), ...tidyExtras(source) };
}

export const planToJson = (plan: PotatoPlan): string => JSON.stringify(plan);
export const planFromJson = (text: string): PotatoPlan => {
  try {
    return repairPlan(JSON.parse(text));
  } catch {
    return { version: PLAN_VERSION, parts: [] };
  }
};

/** An id that the plan has never used, as short as possible. */
export function nextId(plan: PotatoPlan, taken: readonly string[] = []): string {
  const used = new Set([...plan.parts.map((part) => part.id), ...(plan.holes ?? []).map((hole) => hole.id), ...taken]);
  let n = used.size;
  while (used.has(n.toString(36))) n++;
  return n.toString(36);
}

/** The part and everything that hangs on it, parents first: what comes along when it is pulled off. */
export function subtreeOf(plan: PotatoPlan, id: string): PotatoPart[] {
  const ids = new Set([id]);
  return plan.parts.filter((part) => {
    if (part.id !== id && !(part.on !== undefined && ids.has(part.on))) return false;
    ids.add(part.id);
    return true;
  });
}

/** Whether a mirrored part gets its copy: in the middle of its carrier both would sit in the same place, so there is only one. */
export const mirrorsApart = (part: Pick<PotatoPart, 'mirror' | 'at' | 'dir'>): boolean =>
  part.mirror === true && part.at !== undefined && part.dir !== undefined && (Math.abs(part.at[0]) > 0.02 || Math.abs(part.dir[0]) > 0.05);

/** Number of parts that are built, mirrored copies included. */
export function countPieces(plan: PotatoPlan): number {
  const copies = new Map<string, number>();
  let count = 0;
  for (const part of plan.parts) {
    const own = (part.on === undefined ? 1 : copies.get(part.on) ?? 0) * (mirrorsApart(part) ? 2 : 1);
    copies.set(part.id, own);
    count += own;
  }
  return count;
}

/** Whether the game should warn that the creature gets coarse. */
export const needsHint = (plan: PotatoPlan): boolean => countPieces(plan) >= PART_HINT;

/** The first part of every creature. */
export function startPlan(species: SpeciesId, scale = 1): PotatoPlan {
  return repairPlan({ parts: [{ id: '0', kind: 'body', species, scale }] });
}

/** Plugs a part into a hole of `on` and returns the new plan and the id of the part. */
export function addPart(plan: PotatoPlan, part: Omit<PotatoPart, 'id' | 'on' | 'at' | 'dir'>, on: string, hole: Hole): { plan: PotatoPlan; id: string } {
  // Ids are used again: nothing of a part that is gone may stick to the new one.
  const tidy = prunePlan(plan);
  const id = nextId(tidy);
  return { id, plan: repairPlan({ ...tidy, parts: [...tidy.parts, { ...part, id, on, ...tidyHole(hole) }] }) };
}

/** Pulls a part off. `taken` is what came along, ready for `attachParts`; free holes on it are lost. */
export function removePart(plan: PotatoPlan, id: string): { plan: PotatoPlan; taken: PotatoPart[] } {
  const taken = subtreeOf(plan, id);
  const gone = new Set(taken.map((part) => part.id));
  if (plan.parts[0]?.id === id) return { plan: { version: PLAN_VERSION, parts: [] }, taken };
  const holes = (plan.holes ?? []).filter((hole) => !gone.has(hole.on));
  return { taken, plan: { version: PLAN_VERSION, parts: plan.parts.filter((part) => !gone.has(part.id)), ...(holes.length > 0 ? { holes } : {}), ...extrasOf(plan) } };
}

/** Plugs parts that were pulled off into another hole. Their ids stay, unless the plan has got them again meanwhile. */
export function attachParts(plan: PotatoPlan, taken: readonly PotatoPart[], on: string, hole: Hole): PotatoPlan {
  if (taken.length === 0) return plan;
  const names = new Map<string, string>();
  const used: string[] = [];
  for (const part of taken) {
    const free = !plan.parts.some((other) => other.id === part.id) && !(plan.holes ?? []).some((other) => other.id === part.id) && !used.includes(part.id);
    const id = free ? part.id : nextId(plan, used);
    names.set(part.id, id);
    used.push(id);
  }
  const [first, ...rest] = taken;
  // Whatever belongs to a part that had to get another name goes along with it.
  const moved = [...names].some(([from, to]) => from !== to);
  const others = new Map(plan.parts.filter((part) => !names.has(part.id)).map((part) => [part.id, part.id]));
  const extras = moved ? renameExtras(extrasOf(plan), new Map([...others, ...names])) : extrasOf(plan);
  return repairPlan({
    ...withExtras(plan, extras),
    parts: [...plan.parts, { ...first, id: names.get(first.id), on, ...tidyHole(hole) }, ...rest.map((part) => ({ ...part, id: names.get(part.id), on: names.get(part.on ?? '') }))],
  });
}

/** Moves a part with everything on it to another hole. A part cannot move onto itself or its own branch. */
export function movePart(plan: PotatoPlan, id: string, on: string, hole: Hole): PotatoPlan {
  if (subtreeOf(plan, id).some((part) => part.id === on) || !plan.parts.some((part) => part.id === on)) return plan;
  const removed = removePart(plan, id);
  // Free holes on the branch travel with it.
  const kept = (plan.holes ?? []).filter((free) => removed.taken.some((part) => part.id === free.on));
  return repairPlan({ ...attachParts(removed.plan, removed.taken, on, hole), holes: [...(removed.plan.holes ?? []), ...kept] });
}

/** Changes size, turn, mirroring and the like of one part. */
export function changePart(plan: PotatoPlan, id: string, change: Partial<Pick<PotatoPart, 'scale' | 'turn' | 'mirror' | 'flip' | 'bare' | 'species' | 'at' | 'dir'>>): PotatoPlan {
  return repairPlan({ ...plan, parts: plan.parts.map((part) => (part.id === id ? { ...part, ...change } : part)) });
}

export function addHole(plan: PotatoPlan, on: string, hole: Hole): { plan: PotatoPlan; id: string } {
  const id = nextId(plan);
  return { id, plan: repairPlan({ ...plan, holes: [...(plan.holes ?? []), { id, on, ...tidyHole(hole) }] }) };
}

export function moveHole(plan: PotatoPlan, id: string, on: string, hole: Hole): PotatoPlan {
  return repairPlan({ ...plan, holes: (plan.holes ?? []).map((free) => (free.id === id ? { id, on, ...tidyHole(hole) } : free)) });
}

export function removeHole(plan: PotatoPlan, id: string): PotatoPlan {
  return repairPlan({ ...plan, holes: (plan.holes ?? []).filter((free) => free.id !== id) });
}
