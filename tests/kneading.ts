import type { Selection, Shaping, SlotId } from '../src/catalog';
import type { ClayKind, Clay } from '../src/clay/clay';
import { Kneader, type Hit, type Vec } from '../src/clay/knead';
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
