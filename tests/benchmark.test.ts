import { expect, test } from 'vitest';
import { BenchmarkAborted, runBenchmark, type BenchmarkHost } from '../src/bench/run';
import { frameStats, reachesTarget } from '../src/bench/stats';
import type { RenderMode } from '../src/mesh/quality';

test('statistics on fixed frame times', () => {
  const steady60 = Array(120).fill(1000 / 60);
  expect(frameStats(steady60).averageFps).toBeCloseTo(60);
  expect(frameStats(Array(240).fill(1000 / 120)).averageFps).toBeCloseTo(120);
  expect(frameStats([])).toEqual({ averageFps: 0, p95: 0 });

  // Ten stutters in a hundred frames have to show up in the percentile.
  const stutter = [...Array(90).fill(10), ...Array(10).fill(50)];
  expect(frameStats(stutter).p95).toBe(50);
  expect(frameStats(stutter).averageFps).toBeCloseTo(1000 / 14);
  expect(frameStats([...Array(96).fill(10), ...Array(4).fill(50)]).p95).toBe(10);
});

test('a 30 Hz display with jitter still reaches the target', () => {
  expect(reachesTarget({ averageFps: 29.8, p95: 34 })).toBe(true);
  expect(reachesTarget({ averageFps: 28, p95: 40 })).toBe(false);
});

/** Simulated device: frames take `cost` per animal but never less than the display interval. */
function fakeHost(refresh: number, cost: Record<RenderMode, number>, onFrame?: (n: number) => void) {
  let now = 0;
  let count = 1;
  let mode: RenderMode = 'performance';
  let frames = 0;
  const log: string[] = [];
  const host: BenchmarkHost = {
    prepare: async (m) => {
      mode = m;
      log.push(m);
      return { triangles: m === 'performance' ? 7000 : 70000, buildMs: 100 };
    },
    setAnimalCount: (n) => void (count = n),
    setCameraPath: () => {},
    nextFrame: async () => {
      onFrame?.(++frames);
      now += Math.max(1000 / refresh, cost[mode] * count);
      return now;
    },
    restore: () => void log.push('restore'),
  };
  return { host, log };
}

test.each([60, 120])('finds the limit of each mode on a %i Hz display', async (refresh) => {
  const { host, log } = fakeHost(refresh, { performance: 2, highQuality: 7 });
  const [performance, highQuality] = await runBenchmark(host, new AbortController().signal);
  expect(performance).toMatchObject({ mode: 'performance', triangles: 7000, buildMs: 100, maxAnimals: 16 });
  expect(highQuality).toMatchObject({ mode: 'highQuality', maxAnimals: 4 });
  expect(performance.single.averageFps).toBeCloseTo(refresh, 0);
  expect(log).toEqual(['performance', 'highQuality', 'restore']);
});

test('a device that is too slow for one animal reports zero', async () => {
  const { host } = fakeHost(60, { performance: 20, highQuality: 90 });
  const results = await runBenchmark(host, new AbortController().signal);
  expect(results.map((r) => r.maxAnimals)).toEqual([1, 0]);
});

test('aborting gives no result and restores the previous state', async () => {
  const controller = new AbortController();
  const { host, log } = fakeHost(60, { performance: 2, highQuality: 7 }, (n) => n === 100 && controller.abort());
  await expect(runBenchmark(host, controller.signal)).rejects.toBeInstanceOf(BenchmarkAborted);
  expect(log).toEqual(['performance', 'restore']);
});
