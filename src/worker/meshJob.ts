import type { Selection } from '../catalog';
import { cellSize, type DetailLevel, type RenderMode } from '../mesh/quality';
import { meshCreature, type CreatureMesh } from '../mesh/surfaceNets';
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
  /** Time spent on building the animal in milliseconds. */
  duration: number;
}

export type MeshResponse = MeshSuccess | { id: number; error: string };

export function runMeshJob(request: MeshRequest): MeshResponse {
  const start = performance.now();
  try {
    const skeleton = buildSkeleton(request.selection);
    const mesh = meshCreature(skeleton, cellSize(request.mode, request.level));
    return { id: request.id, skeleton, mesh, duration: performance.now() - start };
  } catch (error) {
    return { id: request.id, error: error instanceof Error ? error.message : String(error) };
  }
}
