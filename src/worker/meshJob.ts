import type { Selection } from '../catalog';
import { bodyColors } from '../mesh/colors';
import { buildDetails, type DetailMesh } from '../mesh/details';
import { cellSize, type DetailLevel, type RenderMode } from '../mesh/quality';
import { meshCreature, type CreatureMesh } from '../mesh/surfaceNets';
import { buildTissue, type Tissue } from '../mesh/tissue';
import { buildSkeleton, type Skeleton } from '../skeleton/build';

export interface MeshRequest {
  id: number;
  selection: Selection;
  mode: RenderMode;
  level: DetailLevel;
}

export interface MeshSuccess {
  id: number;
  skeleton: Skeleton;
  mesh: CreatureMesh;
  tissue: Tissue;
  /** Linear RGB per vertex of the body mesh. */
  colors: Float32Array;
  details: DetailMesh;
  /** Time spent on building the animal in milliseconds. */
  duration: number;
}

export type MeshResponse = MeshSuccess | { id: number; error: string };

export function runMeshJob(request: MeshRequest): MeshResponse {
  const start = performance.now();
  try {
    const skeleton = buildSkeleton(request.selection);
    const cell = cellSize(request.mode, request.level);
    const mesh = meshCreature(skeleton, cell);
    const tissue = buildTissue(skeleton, request.selection, mesh, cell);
    const colors = bodyColors(mesh);
    const details = buildDetails(skeleton, mesh, request.mode === 'highQuality' ? 20 : 8, cell);
    return { id: request.id, skeleton, mesh, tissue, colors, details, duration: performance.now() - start };
  } catch (error) {
    return { id: request.id, error: error instanceof Error ? error.message : String(error) };
  }
}
