import type { Vec3 } from '../catalog/types';
import { pieceDef, type PieceDef } from './donor';
import { arc, axisAngle, dot, inverse, multiply, unit, type Quat } from './math';
import { mirrorsApart, repairPlan, type Hole, type PotatoPart, type PotatoPlan } from './plan';
import { extrasOf, extrasText, prunePlan, renameExtras } from './posture';

/**
 * The precision in which creatures travel in links: a plan that `compactPlan` has rounded once stays as it is ever after,
 * so that a creature that is handed on again and again never changes. Nobody can see the difference to the plan before.
 */

/** Metres between two places of a hole. */
export const PLACE_STEP = 0.005;
/** Steps from the middle of the unfolded octahedron to its edge: directions are less than half a degree off. */
export const DIRECTION_STEPS = 255;
/** Directions in the middle plane, from 0 to one less than this: a third of a degree each. */
export const PLANE_STEPS = 1024;
/** Whole degrees by which rounding has to twist a part before its turn makes up for it. */
const TWIST = 1.5;

const wrap = (degrees: number) => ((degrees % 360) + 360) % 360;
const near = (value: number) => Math.round(value * 1000) / 1000 + 0;

/** In the middle of its carrier: hole and direction lie in the plane that divides left from right. */
export const isCentred = ({ at, dir }: Hole): boolean => at[0] === 0 && dir[0] === 0;

/** A direction as two whole numbers from -255 to 255: the sphere unfolded to a square, straight up in the middle, straight down in the corners. */
export function toSquare([x, y, z]: Vec3): [number, number] {
  const sum = Math.abs(x) + Math.abs(y) + Math.abs(z) || 1;
  let [u, v] = [x / sum, z / sum];
  if (y < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
  let [a, b] = [Math.round(u * DIRECTION_STEPS), Math.round(v * DIRECTION_STEPS)];
  // Two places on the edge mean the same direction; only one of them is used.
  if (Math.abs(a) === DIRECTION_STEPS) b = Math.abs(b);
  if (Math.abs(b) === DIRECTION_STEPS) a = Math.abs(a);
  return [a + 0, b + 0];
}

export function fromSquare(a: number, b: number): Vec3 {
  let [u, v] = [a / DIRECTION_STEPS, b / DIRECTION_STEPS];
  const y = 1 - Math.abs(u) - Math.abs(v);
  if (y < 0) [u, v] = [(1 - Math.abs(v)) * (u < 0 ? -1 : 1), (1 - Math.abs(u)) * (v < 0 ? -1 : 1)];
  const length = Math.hypot(u, y, v) || 1;
  return [near(u / length), near(y / length), near(v / length)];
}

/** A direction in the middle plane as one number: 0 is up, a quarter of all steps is ahead. */
export const toPlane = ([, y, z]: Vec3): number => (Math.round((Math.atan2(z, y) / (2 * Math.PI)) * PLANE_STEPS) + PLANE_STEPS) % PLANE_STEPS;
export function fromPlane(step: number): Vec3 {
  const angle = (step / PLANE_STEPS) * 2 * Math.PI;
  return [0, near(Math.cos(angle)), near(Math.sin(angle))];
}

const placed = (steps: number) => near(steps * PLACE_STEP);

/** Turn of a part against its carrier, as `seat` works it out. */
function turnOf({ axis, hinge }: PieceDef, given: Vec3, degrees: number): Quat {
  const dir = unit(given);
  return multiply(axisAngle(dir, (degrees * Math.PI) / 180), arc(axis, dir, hinge));
}

function compactPart(part: PotatoPart): PotatoPart {
  if (!part.at || !part.dir) return part;
  const apart = mirrorsApart(part);
  let at = part.at.map((value) => placed(Math.round(value / PLACE_STEP))) as unknown as Vec3;
  const middle = isCentred(part as Hole);
  let dir = middle ? fromPlane(toPlane(part.dir)) : fromSquare(...toSquare(part.dir));
  if (!middle && at[0] === 0 && dir[0] === 0) dir = fromPlane(toPlane(dir));
  const result: PotatoPart = { ...part, at, dir };
  if (part.mirror && mirrorsApart(result) !== apart) {
    // Rounding must neither swallow the copy on the other side nor make one.
    if (apart) result.at = at = [Math.sign(part.at[0] || part.dir[0] || 1) * (0.02 + PLACE_STEP), at[1], at[2]];
    else delete result.mirror;
  }
  const def = pieceDef(part.kind, part.species, part.flip === true, part.bare === true);
  if (!def) return result;
  // A part that is plugged in nearly against its natural direction, such as a leg on a back, would spin around by a hair's breadth.
  const before = turnOf(def, part.dir, part.turn ?? 0);
  const rest = multiply(before, inverse(turnOf(def, dir, 0)));
  const wanted = (2 * Math.atan2(dot([rest[0], rest[1], rest[2]], dir), rest[3]) * 180) / Math.PI;
  if (Math.abs(wrap(wanted - (part.turn ?? 0) + 180) - 180) >= TWIST) result.turn = Math.round(wrap(wanted)) % 360;
  return result;
}

/** The plan as a link carries it: rounded, with ids in the order of its parts. Done twice it is the same as done once. */
export function compactPlan(given: PotatoPlan): PotatoPlan {
  const plan = prunePlan(given);
  const names = new Map(plan.parts.map((part, i) => [part.id, i.toString(36)]));
  const rename = (id: string | undefined) => (id === undefined ? undefined : names.get(id));
  const holes = (plan.holes ?? []).map((hole, i) => ({ ...compactPart({ ...hole, kind: 'body', species: 'elephant' }), id: (plan.parts.length + i).toString(36), on: rename(hole.on) }));
  return repairPlan({ parts: plan.parts.map((part) => ({ ...compactPart(part), id: rename(part.id), on: rename(part.on) })), holes, ...renameExtras(extrasOf(plan), names) });
}

/**
 * Whether two plans build the same creature, however their parts are called: one of them may have travelled through a link,
 * so places and directions may differ by what `compactPlan` rounds away.
 */
export function isSamePlan(a: PotatoPlan, b: PotatoPlan): boolean {
  const [ah, bh] = [a.holes ?? [], b.holes ?? []];
  if (a.parts.length !== b.parts.length || ah.length !== bh.length) return false;
  const [an, bn] = [a, b].map(({ parts }) => new Map(parts.map(({ id }, i) => [id, i])));
  const near3 = (p: Vec3 | undefined, q: Vec3 | undefined, by: number) => (p && q ? p.every((value, i) => Math.abs(value - q[i]) <= by) : p === q);
  const sits = (p: { on?: string; at?: Vec3; dir?: Vec3 }, q: { on?: string; at?: Vec3; dir?: Vec3 }) => an.get(p.on ?? '') === bn.get(q.on ?? '') && near3(p.at, q.at, 0.006) && near3(p.dir, q.dir, 0.009);
  let turned = false;
  for (let i = 0; i < a.parts.length; i++) {
    const [p, q] = [a.parts[i], b.parts[i]];
    for (const key of ['kind', 'species', 'scale', 'flip', 'bare'] as const) if (p[key] !== q[key]) return false;
    if (mirrorsApart(p) !== mirrorsApart(q) || !sits(p, q)) return false;
    turned ||= p.turn !== q.turn;
  }
  if (!ah.every((hole, i) => sits(hole, bh[i]))) return false;
  const extras = (plan: PotatoPlan) => extrasText(renameExtras(extrasOf(prunePlan(plan)), new Map(plan.parts.map(({ id }, i) => [id, i.toString(36)]))));
  if (extras(a) !== extras(b)) return false;
  if (!turned) return true;
  // Rounding makes up for a twist now and then, see `compactPart`.
  const turns = ({ parts }: PotatoPlan) => compactPlan({ version: 1, parts }).parts.map(({ turn }) => turn ?? 0).join();
  return turns(a) === turns(b);
}
