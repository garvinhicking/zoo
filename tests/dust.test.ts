import { expect, test } from 'vitest';
import { uniformSelection } from '../src/catalog';
import { buildSkeleton } from '../src/skeleton/build';
import { DustParticles } from '../src/view/dustParticles';
import { samplePoint } from '../src/view/focus';
import { loadShowMarkers, saveShowMarkers } from '../src/app/device';

const DT = 1 / 60;
const source = () => ({ x: 100, y: 100, metre: 200 });

function sequence(): () => number {
  let i = 0;
  return () => (i = (i + 0.618034) % 1);
}

test('dust appears at once, keeps covering and stays limited', () => {
  const dust = new DustParticles(sequence(), false);
  dust.cover(false);
  dust.update(DT, source);
  expect(dust.list.length).toBeGreaterThan(20);
  let fewest = Infinity;
  for (let t = 0; t < 5; t += DT) {
    dust.update(DT, source);
    fewest = Math.min(fewest, dust.list.filter((p) => p.kind === 'glow').length);
    expect(dust.list.length).toBeLessThanOrEqual(150);
  }
  expect(fewest).toBeGreaterThan(5);
});

test('dust dissolves within two seconds after the part is ready', () => {
  const dust = new DustParticles(sequence(), false);
  dust.cover(true);
  for (let t = 0; t < 1; t += DT) dust.update(DT, source);
  dust.reveal();
  for (let t = 0; t < 2; t += DT) dust.update(DT, source);
  expect(dust.list).toHaveLength(0);
});

test('reduced motion only glows', () => {
  const dust = new DustParticles(sequence(), true);
  dust.cover(false);
  for (let t = 0; t < 1; t += DT) dust.update(DT, source);
  dust.reveal();
  dust.update(DT, source);
  expect(dust.list.length).toBeGreaterThan(0);
  expect(dust.list.every((p) => p.kind === 'glow' && p.vx === 0 && p.vy === 0)).toBe(true);
});

test('dust hugs the changed part', () => {
  const shapes = buildSkeleton(uniformSelection('elephant')).shapes.filter((s) => s.slot === 'tail');
  const random = sequence();
  for (let i = 0; i < 200; i++) {
    const p = samplePoint(shapes, random);
    expect(p.z).toBeLessThan(-1.4);
    expect(p.y).toBeGreaterThan(0.9);
  }
});

test('hidden markers are remembered', () => {
  const data = new Map<string, string>();
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  expect(loadShowMarkers(storage)).toBe(true);
  saveShowMarkers(storage, false);
  expect(loadShowMarkers(storage)).toBe(false);
});
