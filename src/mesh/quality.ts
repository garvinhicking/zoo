export type RenderMode = 'performance' | 'highQuality';
export type DetailLevel = 1 | 2 | 3 | 4 | 5;
export const DETAIL_LEVELS: readonly DetailLevel[] = [1, 2, 3, 4, 5];
export const DEFAULT_DETAIL: DetailLevel = 3;

/** Triangle budget of a whole animal in performance mode, including eyes, tusks and nails. */
export const PERFORMANCE_TRIANGLE_LIMIT = 15_000;

/** Grid spacing in metres, finer around the muzzle; the triangle count grows with its inverse square. */
const CELL_SIZES: Record<RenderMode, readonly [number, number, number, number, number]> = {
  performance: [0.17, 0.153, 0.139, 0.13, 0.1225],
  highQuality: [0.058, 0.048, 0.04, 0.033, 0.0285],
};

export function cellSize(mode: RenderMode, level: DetailLevel): number {
  return CELL_SIZES[mode][level - 1];
}
