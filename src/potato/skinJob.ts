import type { DetailLevel, RenderMode } from '../mesh/quality';
import type { PotatoPlan } from './plan';
import { buildPotatoSkeleton } from './skeleton';
import { buildPotato, type Joint, type PotatoBuild } from './skin';

/** A skin that is made away from the page, so that the picture never stops while it grows. */
export interface SkinRequest {
  id: number;
  plan: PotatoPlan;
  joint: Joint;
  mode: RenderMode;
  level: DetailLevel;
}

type Parts = Pick<PotatoBuild, 'mesh' | 'tissue' | 'paint' | 'details' | 'owners' | 'detailOwners' | 'unkneaded'>;

export interface SkinSuccess {
  id: number;
  parts: Parts;
  /** Where the bones rest: the skin decides around which point a lid turns. */
  rests: Float32Array;
  facts: Pick<PotatoBuild, 'joint' | 'cell' | 'segments' | 'triangles' | 'duration'>;
  /** Everything that travels without being copied. */
  arrays: (Float32Array | Uint32Array | Uint16Array | Uint8Array)[];
}

export type SkinAnswer = SkinSuccess | { id: number; error: string };

/** Runs in the worker. The skeleton stays there: its parts point at whole animals, which are quicker to build again than to send. */
export function runSkinJob({ id, plan, joint, mode, level }: SkinRequest): SkinAnswer {
  try {
    const build = buildPotato({ plan, joint, mode, level });
    const { mesh, tissue, paint, details, owners, detailOwners, cell, segments, triangles, duration } = build;
    const rests = new Float32Array(build.skeleton.bones.flatMap((bone) => bone.rest));
    const { unkneaded } = build;
    const parts: Parts = { mesh, tissue, paint, details, owners, detailOwners, ...(unkneaded && { unkneaded }) };
    const arrays = [...Object.values(mesh), ...Object.values(tissue), ...Object.values(paint), ...Object.values(details), ...Object.values(unkneaded ?? {}), owners, detailOwners, rests].filter((value) => ArrayBuffer.isView(value)) as SkinSuccess['arrays'];
    return { id, parts, rests, facts: { joint, cell, segments, triangles, duration }, arrays: [...new Set(arrays)] };
  } catch (error) {
    return { id, error: error instanceof Error ? error.message : String(error) };
  }
}

/** Puts the answer of the worker and the skeleton of the page together to what the stage draws. Null if they do not belong together. */
export function adoptSkin(plan: PotatoPlan, answer: SkinSuccess): PotatoBuild | null {
  const skeleton = buildPotatoSkeleton(plan);
  if (answer.rests.length !== skeleton.bones.length * 3) return null;
  skeleton.bones.forEach((bone, i) => (bone.rest = [answer.rests[i * 3], answer.rests[i * 3 + 1], answer.rests[i * 3 + 2]]));
  return { skeleton, ...answer.parts, ...answer.facts };
}
