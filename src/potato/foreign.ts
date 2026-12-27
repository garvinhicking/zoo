import { SPECIES_IDS, type SpeciesId, type Vec3 } from '../catalog/types';
import { pieceDef } from './donor';
import { prunePlan } from './posture';
import { PLAN_VERSION, POTATO_KINDS, countPieces, repairPlan, type PotatoKind, type PotatoPlan } from './plan';

/** Built parts, mirrored copies included, that a creature from somebody else may have. More would hold up a tablet for a long time. */
export const MAX_PIECES = 500;
/** Parts on top of each other. */
export const MAX_DEPTH = 100;
const MAX_HOLES = 200;

export type PlanProblem = 'damaged' | 'newer' | 'large';
export type ReadPlan = { ok: true; plan: PotatoPlan; replaced: boolean } | { ok: false; problem: PlanProblem };

/** Species that stand in where nothing better is known; every one has such a part. */
const STANDS_IN: Partial<Record<PotatoKind, SpeciesId>> = { wing: 'eagle', horns: 'cow' };

const isRecord = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null && !Array.isArray(value);
const isSpecies = (value: unknown): value is SpeciesId => (SPECIES_IDS as readonly unknown[]).includes(value);
const isKind = (value: unknown): value is PotatoKind => (POTATO_KINDS as readonly unknown[]).includes(value);

/** Steps from a part to the belly. Infinite if they never get there. */
function deepest(parents: ReadonlyMap<string, string | undefined>): number {
  const depth = new Map<string, number>();
  let most = 0;
  for (const start of parents.keys()) {
    const way: string[] = [];
    const open = new Set<string>();
    let id: string | undefined = start;
    while (id !== undefined && !depth.has(id)) {
      if (open.has(id) || !parents.has(id)) return Infinity;
      open.add(id);
      way.push(id);
      id = parents.get(id);
    }
    let from = id === undefined ? -1 : depth.get(id)!;
    for (const one of way.reverse()) depth.set(one, ++from);
    most = Math.max(most, from);
  }
  return most;
}

/**
 * Reads a plan that somebody else has made. Whatever does not hang together is refused as a whole; species and kinds of
 * parts that this version does not know are replaced or left out, numbers are limited, everything unknown is dropped. Never throws.
 */
export function readPlan(data: unknown): ReadPlan {
  const failed = (problem: PlanProblem): ReadPlan => ({ ok: false, problem });
  if (!isRecord(data)) return failed('damaged');
  if (typeof data.version === 'number' && data.version > PLAN_VERSION) return failed('newer');
  const { parts, holes = [] } = data;
  if (!Array.isArray(parts) || parts.length === 0 || !parts.every(isRecord) || !Array.isArray(holes) || !holes.every(isRecord)) return failed('damaged');
  if (parts.length > MAX_PIECES || holes.length > MAX_HOLES) return failed('large');
  const parents = new Map<string, string | undefined>();
  for (const [i, { id, on }] of parts.entries()) {
    if (typeof id !== 'string' || !/^[0-9a-z]{1,8}$/.test(id) || parents.has(id) || (i === 0 ? on !== undefined : typeof on !== 'string')) return failed('damaged');
    parents.set(id, on as string | undefined);
  }
  const depth = deepest(parents);
  if (depth === Infinity) return failed('damaged');
  if (depth > MAX_DEPTH) return failed('large');
  if (isKind(parts[0].kind) && parts[0].kind !== 'body') return failed('damaged');
  // Only things that a newer version knows.
  if (!parts.some((part) => isSpecies(part.species)) || !isKind(parts[0].kind)) return failed('newer');

  let replaced = false;
  const count = new Map<SpeciesId, number>();
  for (const { species } of parts) if (isSpecies(species)) count.set(species, (count.get(species) ?? 0) + 1);
  const common = [...count].sort((a, b) => b[1] - a[1]).map(([species]) => species);
  const suited = parts.map((part) => {
    const { kind, species } = part;
    if (!isKind(kind)) {
      replaced = true;
      return part;
    }
    if (isSpecies(species) && pieceDef(kind, species)) return part;
    replaced = true;
    return { ...part, species: [...common, STANDS_IN[kind] ?? 'dog'].find((other) => pieceDef(kind, other)) };
  });
  const { pose, weights, kneading } = data;
  const plan = repairPlan({ parts: suited, holes, pose, weights, kneading });
  if (countPieces(plan) > MAX_PIECES) return failed('large');
  // No hole hangs in the air far away from the part that carries it.
  const carriers = new Map(plan.parts.map((part) => [part.id, part]));
  const within = (on: string, at: Vec3): Vec3 => {
    const { kind, species, flip, bare } = carriers.get(on)!;
    const def = pieceDef(kind, species, flip === true, bare === true);
    if (!def) return at;
    const middle = def.center.map((value, a) => value - def.plug[a]);
    const away = Math.hypot(...at.map((value, a) => value - middle[a]));
    const most = def.reach + 0.5;
    return away <= most ? at : (at.map((value, a) => middle[a] + ((value - middle[a]) * most) / away) as unknown as Vec3);
  };
  const near = <T extends { on?: string; at?: Vec3 }>(one: T): T => (one.on !== undefined && one.at ? { ...one, at: within(one.on, one.at) } : one);
  return { ok: true, plan: prunePlan(repairPlan({ ...plan, parts: plan.parts.map(near), holes: plan.holes?.map(near) })), replaced };
}

/** A creature out of the storage of this browser: quick, because whole lists are read again and again. Null if nothing can be built from it. */
export function readOwnPlan(data: unknown): PotatoPlan | null {
  if (!isRecord(data) || (typeof data.version === 'number' && data.version > PLAN_VERSION)) return null;
  const plan = repairPlan(data);
  // Copies of copies could be more than any memory holds.
  return plan.parts.length > 0 && countPieces(plan) <= 4 * MAX_PIECES ? plan : null;
}
