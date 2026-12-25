import type { Selection, Shaping } from '../catalog';
import { bodyColors } from '../mesh/colors';
import { buildDetails, type DetailMesh } from '../mesh/details';
import { cellSize, type DetailLevel, type RenderMode } from '../mesh/quality';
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
  /** Linear RGB per vertex of the body mesh. */
  colors: Float32Array;
  details: DetailMesh;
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
    const colors = bodyColors(mesh);
    const details = buildDetails(skeleton, mesh, request.mode === 'highQuality' ? 20 : 8, cell);
    return { id: request.id, preview: request.preview === true, skeleton, mesh, tissue, colors, details, duration: performance.now() - start };
  } catch (error) {
    return { id: request.id, error: error instanceof Error ? error.message : String(error) };
  }
}
