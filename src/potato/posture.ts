import { tidyClay, type Clay } from '../clay/clay';
import type { PotatoPart, PotatoPlan } from './plan';

/**
 * What a creature has got in the normal mode of the game, beside its parts: joints that were moved (`pose`), weights of
 * its parts and kneaded skin. Everything belongs to one built piece and is named by its id as in `Piece.id`: the id of the
 * part, and `~` with the path of mirrored copies behind it. So it follows its part wherever that is plugged in, grows with
 * it and goes when it goes.
 *
 * All values are small whole numbers, as for animals: the same in memory, in a text and in a link.
 */

/** Joints of a piece: `<piece>:<joint>`. A joint is a bone of the donor, such as `tail.seg2`, or one of `WAYS`. */
export type PlanPose = Readonly<Record<string, readonly [number, number, number]>>;
/** Weights by piece, from -4 to 4 without 0. */
export type PlanWeights = Readonly<Record<string, number>>;

/** Joints that are a way instead of a turn: where a carrying foot stands, in percent of the length of its leg, and where the whole body is, in centimetres. */
export const STEP = 'step';
export const SHIFT = 'shift';
export const WAYS: readonly string[] = [STEP, SHIFT];

/** Largest turn of one joint around one axis, in degrees. Bones in a row add up, so a tail still curls. */
export const MOST_TURN = 80;
/** A foot never goes further from its place than this share of its leg, and is lifted at most this far, in percent. */
export const MOST_STEP = 45;
export const MOST_LIFT = 60;
/** Centimetres by which a body can be shifted. */
export const MOST_SHIFT = 60;
export const MOST_WEIGHT = 4;
/** More entries than these are not kept: 500 pieces with a few joints each. */
const MAX_JOINTS = 2000;

const PIECE = /^[0-9a-z]{1,8}(~[01]{1,24})?$/;
const JOINT = /^[A-Za-z][A-Za-z0-9.]{0,31}$/;

export const jointKey = (piece: string, joint: string): string => `${piece}:${joint}`;
export const pieceOfJoint = (key: string): string => key.slice(0, key.indexOf(':'));
export const nameOfJoint = (key: string): string => key.slice(key.indexOf(':') + 1);

/** The value of one axis of a joint within what any body can do. */
export function clampPlanJoint(key: string, axis: number, value: number): number {
  const joint = nameOfJoint(key);
  const most = joint === STEP ? (axis === 1 ? MOST_LIFT : MOST_STEP) : joint === SHIFT ? MOST_SHIFT : MOST_TURN;
  const least = joint === STEP && axis === 1 ? 0 : -most;
  return Math.min(most, Math.max(least, value));
}

/** A pose as it is kept: whole numbers within the limits, nothing natural. Undefined if nothing is left. Never throws. */
export function tidyPlanPose(value: unknown): PlanPose | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const pose: Record<string, [number, number, number]> = {};
  let count = 0;
  for (const [key, given] of Object.entries(value as Record<string, unknown>)) {
    if (count >= MAX_JOINTS) break;
    const at = key.indexOf(':');
    if (at < 1 || !PIECE.test(key.slice(0, at)) || !JOINT.test(key.slice(at + 1)) || !Array.isArray(given) || given.length !== 3) continue;
    const turn = given.map((v, axis) => (typeof v === 'number' && Number.isFinite(v) ? Math.round(clampPlanJoint(key, axis, v)) + 0 : 0)) as [number, number, number];
    if (turn.every((v) => v === 0)) continue;
    pose[key] = turn;
    count++;
  }
  return count > 0 ? pose : undefined;
}

export function tidyPlanWeights(value: unknown): PlanWeights | undefined {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return undefined;
  const weights: Record<string, number> = {};
  let count = 0;
  for (const [key, given] of Object.entries(value as Record<string, unknown>)) {
    if (count >= MAX_JOINTS || !PIECE.test(key) || typeof given !== 'number' || !Number.isFinite(given)) continue;
    const weight = Math.round(Math.min(MOST_WEIGHT, Math.max(-MOST_WEIGHT, given)));
    if (weight === 0) continue;
    weights[key] = weight;
    count++;
  }
  return count > 0 ? weights : undefined;
}

/** Name under which the clay of a piece is kept, see `ClayStroke.part`: letters, digits and dots only. */
export const clayPart = (piece: string): string => `p${piece.replace('~', '.')}`;
export const pieceOfClay = (part: string): string | null => (/^p[0-9a-z]{1,8}(\.[01]{1,24})?$/.test(part) ? part.slice(1).replace('.', '~') : null);

export function tidyKneading(value: unknown): Clay | undefined {
  const clay = tidyClay(value)?.filter(({ part }) => pieceOfClay(part) !== null);
  return clay && clay.length > 0 ? clay : undefined;
}

export interface PlanExtras {
  pose?: PlanPose;
  weights?: PlanWeights;
  kneading?: Clay;
}

/** Pose, weights and clay of anything, tidied; only what is there. */
export function tidyExtras(source: unknown): PlanExtras {
  const { pose, weights, kneading } = (source ?? {}) as Record<string, unknown>;
  const tidy: PlanExtras = {};
  const [p, w, k] = [tidyPlanPose(pose), tidyPlanWeights(weights), tidyKneading(kneading)];
  if (p) tidy.pose = p;
  if (w) tidy.weights = w;
  if (k) tidy.kneading = k;
  return tidy;
}

export const extrasOf = ({ pose, weights, kneading }: PlanExtras): PlanExtras => ({ ...(pose && { pose }), ...(weights && { weights }), ...(kneading && { kneading }) });
export const hasExtras = (plan: PlanExtras): boolean => Boolean(plan.pose || plan.weights || plan.kneading);

/** The plan with other extras; whatever is missing or empty leaves no trace. */
export function withExtras<P extends PotatoPlan>(plan: P, extras: PlanExtras): P {
  const { pose: _pose, weights: _weights, kneading: _kneading, ...rest } = plan;
  const pose = extras.pose && Object.keys(extras.pose).length > 0 ? extras.pose : undefined;
  const weights = extras.weights && Object.keys(extras.weights).length > 0 ? extras.weights : undefined;
  const kneading = extras.kneading && extras.kneading.length > 0 ? extras.kneading : undefined;
  return { ...rest, ...(pose && { pose }), ...(weights && { weights }), ...(kneading && { kneading }) } as P;
}

/** Mirrors only count where both copies do not sit in the same place; the same rule as `mirrorsApart`, which this file cannot import. */
const apart = (part: Pick<PotatoPart, 'mirror' | 'at' | 'dir'>): boolean =>
  part.mirror === true && part.at !== undefined && part.dir !== undefined && (Math.abs(part.at[0]) > 0.02 || Math.abs(part.dir[0]) > 0.05);

/** Ids of all pieces that the plan builds, as `buildPotatoSkeleton` names them. */
export function pieceIds(plan: Pick<PotatoPlan, 'parts'>): Set<string> {
  const twins = new Map<string, string[]>();
  const ids = new Set<string>();
  plan.parts.forEach((part, i) => {
    const own: string[] = [];
    for (const twin of i === 0 ? [''] : twins.get(part.on ?? '') ?? []) {
      if (i > 0 && apart(part)) own.push(`${twin}0`, `${twin}1`);
      else own.push(twin);
    }
    // A copy tells its children only what its own name tells: nothing, as long as no mirror image is on the way.
    twins.set(part.id, own.map((twin) => (twin.includes('1') ? twin : '')));
    for (const twin of own) ids.add(part.id + (twin.includes('1') ? `~${twin}` : ''));
  });
  return ids;
}

/** Drops whatever belongs to pieces that are gone. Parts that are only held in a hand keep theirs until the step is done. */
export function prunePlan<P extends PotatoPlan>(plan: P): P {
  if (!hasExtras(plan)) return plan;
  const ids = pieceIds(plan);
  const keep = <T>(record: Readonly<Record<string, T>> | undefined, pieceOf: (key: string) => string) =>
    record && Object.fromEntries(Object.entries(record).filter(([key]) => ids.has(pieceOf(key))));
  return withExtras(plan, {
    pose: keep(plan.pose, pieceOfJoint), weights: keep(plan.weights, (key) => key),
    kneading: plan.kneading?.filter(({ part }) => ids.has(pieceOfClay(part) ?? '')),
  });
}

/** Extras under the new ids of their parts; `names` maps old ids of parts to new ones. */
export function renameExtras(extras: PlanExtras, names: ReadonlyMap<string, string>): PlanExtras {
  const renamed = (piece: string): string | null => {
    const [id, twin] = piece.split('~');
    const name = names.get(id);
    return name === undefined ? null : twin ? `${name}~${twin}` : name;
  };
  const pose: Record<string, readonly [number, number, number]> = {};
  for (const [key, value] of Object.entries(extras.pose ?? {})) {
    const piece = renamed(pieceOfJoint(key));
    if (piece !== null) pose[jointKey(piece, nameOfJoint(key))] = value;
  }
  const weights: Record<string, number> = {};
  for (const [key, value] of Object.entries(extras.weights ?? {})) {
    const piece = renamed(key);
    if (piece !== null) weights[piece] = value;
  }
  const kneading = (extras.kneading ?? []).flatMap((stroke) => {
    const piece = renamed(pieceOfClay(stroke.part) ?? '');
    return piece === null ? [] : [{ ...stroke, part: clayPart(piece) }];
  });
  return extrasOf({ ...(Object.keys(pose).length > 0 && { pose }), ...(Object.keys(weights).length > 0 && { weights }), ...(kneading.length > 0 && { kneading }) });
}

/** What a part looks like before anybody kneads it. */
const formOf = (part: PotatoPart | undefined): string => (part ? `${part.kind}|${part.species}|${part.flip ? 1 : 0}|${part.bare ? 1 : 0}` : '');

/** The clay of `before` that still fits in `after`: a part of another species or kind is smooth again, all others keep theirs. */
export function keptKneading(before: PotatoPlan, after: PotatoPlan): Clay | undefined {
  const forms = (plan: PotatoPlan) => new Map(plan.parts.map((part) => [part.id, formOf(part)]));
  const [was, is] = [forms(before), forms(after)];
  const clay = (before.kneading ?? []).filter(({ part }) => {
    const id = (pieceOfClay(part) ?? '').split('~')[0];
    return !is.has(id) || was.get(id) === is.get(id);
  });
  return clay.length > 0 ? clay : undefined;
}

/** Canonical text of the extras, for comparing two plans. */
export function extrasText({ pose, weights, kneading }: PlanExtras): string {
  const sorted = <T>(record: Readonly<Record<string, T>> | undefined) => Object.entries(record ?? {}).sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  return JSON.stringify([sorted(pose), sorted(weights), kneading ?? []]);
}
