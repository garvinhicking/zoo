import type { Selection, Shaping, SlotId } from '../src/catalog';
import type { ClayKind, Clay } from '../src/clay/clay';
import { Kneader, pullTo, startPull, type Hit, type Vec } from '../src/clay/knead';
import { partBoxes } from '../src/clay/warp';
import type { DetailLevel, RenderMode } from '../src/mesh/quality';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

/** Builds an animal like the worker does. */
export function buildAnimal(selection: Selection, shaping?: Shaping, mode: RenderMode = 'performance', level: DetailLevel = 3): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, shaping, mode, level });
  if ('error' in result) throw new Error(result.error);
  return result;
}

/**
 * One touch of a finger on the standing animal: `part` and `where` name a place in the box around a part (from -1 to 1),
 * `from` the side from which the finger comes. `hold` are seconds for a dent or a bulge, `way` metres for a pull.
 */
export interface Touch {
  kind: ClayKind | 'smooth';
  part: SlotId;
  where?: Vec;
  from?: Vec;
  radius?: number;
  hold?: number;
  way?: Vec;
}

/** A kneader that sees the animal as it was built, without any pose. */
export function kneaderFor(data: MeshSuccess): Kneader {
  const kneader = new Kneader(data, data.skeleton.shaping.clay);
  const matrices = new Float32Array(data.skeleton.bones.length * 12);
  for (let i = 0; i < data.skeleton.bones.length; i++) matrices[i * 12] = matrices[i * 12 + 5] = matrices[i * 12 + 10] = 1;
  kneader.pose(matrices);
  return kneader;
}

export function hitAt(kneader: Kneader, data: MeshSuccess, { part, where = [0, 0, 0], from = [1, 0, 0] }: Pick<Touch, 'part' | 'where' | 'from'>): Hit | null {
  const box = partBoxes(data.skeleton).get(part);
  if (!box) return null;
  const length = Math.hypot(...from);
  const direction = from.map((v) => -v / length) as Vec;
  const target = [0, 1, 2].map((a) => box.center[a] + where[a] * box.half[a]) as Vec;
  return kneader.pick(target.map((v, a) => v - direction[a] * 8) as Vec, direction);
}

/** Kneads with the given touches and returns the clay. Touches that miss the animal are counted in `missed`. */
export function knead(data: MeshSuccess, touches: readonly Touch[], kneader = kneaderFor(data)): { clay: Clay; missed: number; kneader: Kneader } {
  let missed = 0;
  for (const touch of touches) {
    const hit = hitAt(kneader, data, touch);
    if (!hit) {
      missed++;
      continue;
    }
    const radius = touch.radius ?? 0.3;
    if (touch.kind === 'smooth') {
      kneader.set(kneader.smoothed(hit, radius));
      continue;
    }
    if (!kneader.begin(touch.kind, hit, radius)) {
      missed++;
      continue;
    }
    if (touch.kind === 'pull') kneader.drag(touch.way ?? [0, 0.3, 0]);
    else kneader.press(touch.hold ?? 0.6);
    kneader.commit();
  }
  return { clay: kneader.clay, missed, kneader };
}

/**
 * One pull as a finger makes it in the game: from a place on the skin the finger goes `way` metres in small steps, seen
 * along `view`. Long ways become several strokes. False if the animal takes no more.
 */
export function pullWithFinger(kneader: Kneader, hit: Hit, way: Vec, radius: number, view: Vec, pace = 0.03): boolean {
  const pulling = startPull(kneader, hit, radius);
  if (!pulling) return false;
  const count = Math.max(1, Math.ceil(Math.hypot(...way) / pace));
  for (let i = 1; i <= count; i++) {
    const spot = hit.posed.map((v, a) => v + (way[a] * i) / count) as Vec;
    pullTo(kneader, pulling, spot, () => kneader.pick(spot.map((v, a) => v - view[a] * 8) as Vec, view));
  }
  kneader.commit();
  return true;
}

/**
 * Kneads like a child that wants to see how far it goes, until the animal is full: long pulls in all directions, often
 * again at the end of the last one, and dents and bulges in between. `next` gives numbers from 0 to 1.
 */
export function kneadWildly(data: MeshSuccess, next: () => number, touches = 400): Kneader {
  const kneader = kneaderFor(data);
  const boxes = [...partBoxes(data.skeleton).values()];
  let last: { tip: Vec; view: Vec } | null = null;
  for (let i = 0; i < touches && !kneader.full; i++) {
    const box = boxes[Math.floor(next() * boxes.length)];
    const from = [next() - 0.5, next() - 0.3, next() < 0.5 ? 1 : -1];
    const length = Math.hypot(...from);
    const view: Vec = last && next() < 0.35 ? last.view : (from.map((v) => -v / length) as Vec);
    const target = view === last?.view ? last.tip : (box.center.map((v, a) => v + (next() * 1.6 - 0.8) * box.half[a]) as Vec);
    const radius = [0.28, 0.42, 0.62][Math.floor(next() * 3)];
    const hit = kneader.pick(target.map((v, a) => v - view[a] * 8) as Vec, view);
    if (!hit) continue;
    const roll = next();
    if (roll >= 0.6) {
      if (!kneader.begin(roll < 0.8 ? 'dent' : 'bulge', hit, radius)) continue;
      kneader.press(3 * next());
      kneader.commit();
      continue;
    }
    // Away from the skin or anywhere.
    const out = next() < 0.6 ? 1.5 : 0;
    const direction = hit.normal.map((n) => n * out + next() - 0.5);
    const far = (0.2 + next() * 2.3) / Math.hypot(...direction);
    const way = direction.map((v) => v * far) as Vec;
    pullWithFinger(kneader, hit, way, radius, view, 0.04);
    last = { tip: hit.posed.map((v, a) => v + way[a] * Math.min(1, 1.2 / Math.hypot(...way))) as Vec, view };
  }
  return kneader;
}
