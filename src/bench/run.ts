import type { RenderMode } from '../mesh/quality';
import { ANIMAL_COUNTS, frameStats, reachesTarget, type FrameStats } from './stats';

export interface ModeResult {
  mode: RenderMode;
  /** Values for a single animal. */
  single: FrameStats;
  triangles: number;
  buildMs: number;
  /** Largest number of animals that still reached 30 frames per second, 0 if none. */
  maxAnimals: number;
}

export interface BenchmarkHost {
  /** Switches the mode at medium detail and resolves once the animal is visible. */
  prepare(mode: RenderMode): Promise<{ triangles: number; buildMs: number }>;
  setAnimalCount(count: number): void;
  /** Moves the camera along its fixed path; progress runs from 0 to 1. */
  setCameraPath(progress: number): void;
  /** Resolves with the timestamp of the next frame in milliseconds. */
  nextFrame(): Promise<number>;
  /** Restores everything the benchmark has changed. */
  restore(): void;
}

export class BenchmarkAborted extends Error {}

const WARM_UP_MS = 700;
const MEASURE_MS = 3000;

export async function runBenchmark(
  host: BenchmarkHost,
  signal: AbortSignal,
  onProgress: (mode: RenderMode, animals: number) => void = () => {},
): Promise<ModeResult[]> {
  const check = () => {
    if (signal.aborted) throw new BenchmarkAborted();
  };
  const frame = async () => {
    const time = await host.nextFrame();
    check();
    return time;
  };
  const measure = async (): Promise<FrameStats> => {
    host.setCameraPath(0);
    const warmUpStart = await frame();
    while ((await frame()) - warmUpStart < WARM_UP_MS);
    const start = await frame();
    let last = start;
    const times: number[] = [];
    while (last - start < MEASURE_MS) {
      host.setCameraPath((last - start) / MEASURE_MS);
      const now = await frame();
      times.push(now - last);
      last = now;
    }
    return frameStats(times);
  };

  try {
    check();
    const results: ModeResult[] = [];
    for (const mode of ['performance', 'highQuality'] as const) {
      host.setAnimalCount(1);
      onProgress(mode, 1);
      const { triangles, buildMs } = await host.prepare(mode);
      check();
      const single = await measure();
      let maxAnimals = reachesTarget(single) ? 1 : 0;
      for (const count of ANIMAL_COUNTS.slice(1)) {
        if (maxAnimals === 0) break;
        host.setAnimalCount(count);
        onProgress(mode, count);
        if (!reachesTarget(await measure())) break;
        maxAnimals = count;
      }
      results.push({ mode, single, triangles, buildMs, maxAnimals });
    }
    return results;
  } finally {
    host.restore();
  }
}
