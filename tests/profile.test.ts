import { describe, expect, test } from 'vitest';
import { drawProfile, type Profile } from '../src/render/profile';
import { runMeshJob } from '../src/worker/meshJob';
import { SAMPLES } from './helpers';

const SCALE = 60;

/** Connected runs of the animal along one pixel row. */
function runs({ width, pixels }: Profile, y: number): number {
  let count = 0;
  let inside = false;
  for (let x = 0; x < width; x++) {
    const filled = pixels[(y * width + x) * 4 + 3] > 0;
    if (filled && !inside) count++;
    inside = filled;
  }
  return count;
}

describe.each(SAMPLES)('%s', (_name, selection) => {
  const result = runMeshJob({ id: 1, selection, mode: 'performance', level: 3 });
  if ('error' in result) throw new Error(result.error);
  const profile = drawProfile(result, selection, SCALE);
  const { width, height, pixels, front, top } = profile;

  test('shows a whole animal in profile', () => {
    expect(width / SCALE).toBeGreaterThan(3.8);
    expect(width / SCALE).toBeLessThan(7);
    expect(height / SCALE).toBeGreaterThan(3);
    expect(height / SCALE).toBeLessThan(3.8);
    // The torso is filled without holes.
    for (const [z, y] of [[-0.8, 2], [0, 2], [0.7, 2.1], [1.8, 2.7]]) {
      const at = Math.round((top - y) * SCALE) * width + Math.round((front - z) * SCALE);
      expect(pixels[at * 4 + 3]).toBe(255);
    }
    expect(pixels[3]).toBe(0);
  });

  test('uses few flat colours and an outline', () => {
    const colors = new Map<number, number>();
    let filled = 0;
    for (let i = 0; i < pixels.length; i += 4) {
      if (pixels[i + 3] === 0) continue;
      filled++;
      const key = (pixels[i] << 16) | (pixels[i + 1] << 8) | pixels[i + 2];
      colors.set(key, (colors.get(key) ?? 0) + 1);
    }
    expect(colors.size).toBeLessThan(45);
    const ranked = [...colors.values()].sort((a, b) => b - a);
    expect(ranked.slice(0, 8).reduce((a, b) => a + b, 0) / filled).toBeGreaterThan(0.93);
    expect(colors.get((58 << 16) | (48 << 8) | 44)! / filled).toBeGreaterThan(0.03);
  });

  test('all four legs are visible side by side', () => {
    const row = Math.round((top - 0.45) * SCALE);
    // A trunk may hang down in front of the legs.
    expect(runs(profile, row)).toBeGreaterThanOrEqual(4);
  });
});

test('the picture is the same every time', () => {
  const [, selection] = SAMPLES[0];
  const result = runMeshJob({ id: 1, selection, mode: 'performance', level: 1 });
  if ('error' in result) throw new Error(result.error);
  expect(drawProfile(result, selection, 30).pixels).toEqual(drawProfile(result, selection, 30).pixels);
});
