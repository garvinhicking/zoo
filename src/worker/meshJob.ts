import type { Selection, Shaping } from '../catalog';
import { kneadAll, sweepsOf, unkneadedOf, type Unkneaded } from '../clay/warp';
import { paintBody, type Paint } from '../mesh/colors';
import { buildDetails, type DetailMesh } from '../mesh/details';
import { growHair } from '../mesh/hair';
import { PERFORMANCE_TRIANGLE_LIMIT, cellSize, type DetailLevel, type RenderMode } from '../mesh/quality';
import { meshCreature, type CreatureMesh } from '../mesh/surfaceNets';
import { buildTissue, type Tissue } from '../mesh/tissue';
import { buildSkeleton, type Skeleton } from '../skeleton/build';

export interface MeshRequest {
  id: number;
  selection: Selection;
  shaping?: Shaping;
  mode: RenderMode;
  level: DetailLevel;
  /** Coarse picture that is replaced soon; shown even when newer requests wait. */
  preview?: boolean;
}

export interface MeshSuccess {
  id: number;
  skeleton: Skeleton;
  mesh: CreatureMesh;
  tissue: Tissue;
  paint: Paint;
  details: DetailMesh;
  /** Only for a kneaded animal: skin and details as they were built, see clay/warp.ts. */
  unkneaded?: Unkneaded;
  preview: boolean;
  /** Time spent on building the animal in milliseconds. */
  duration: number;
}

export type MeshResponse = MeshSuccess | { id: number; error: string };

export function runMeshJob(request: MeshRequest): MeshResponse {
  const start = performance.now();
  try {
    const skeleton = buildSkeleton(request.selection, request.shaping);
    const cell = cellSize(request.mode, request.level);
    const mesh = meshCreature(skeleton, cell);
    const tissue = buildTissue(skeleton, mesh, cell);
    const high = request.mode === 'highQuality';
    const details = buildDetails(skeleton, mesh, high ? 20 : 8, cell, (triangles) =>
      growHair(skeleton, mesh, tissue, cell, {
        density: high ? 1.45 : 1, corners: high ? 5 : 3,
        budget: high ? Infinity : PERFORMANCE_TRIANGLE_LIMIT - mesh.indices.length / 3 - triangles,
      }));
    // The hair has dyed the skin at its roots.
    const paint = paintBody(mesh, skeleton.surfaces, skeleton.pitch);
    // Clay comes last: it moves what is finished, so that colours, hair and eyes travel with the skin.
    const sweeps = sweepsOf(skeleton, skeleton.shaping.clay ?? []);
    const unkneaded = sweeps.length > 0 ? unkneadedOf({ mesh, details }) : undefined;
    if (unkneaded) kneadAll({ mesh, details }, unkneaded, sweeps);
    return { id: request.id, preview: request.preview === true, skeleton, mesh, tissue, paint, details, ...(unkneaded && { unkneaded }), duration: performance.now() - start };
  } catch (error) {
    return { id: request.id, error: error instanceof Error ? error.message : String(error) };
  }
}
