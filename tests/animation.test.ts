import { describe, expect, test } from 'vitest';
import { catalog, uniformSelection } from '../src/catalog';
import { DUTY, WALK_SPEED, footStep } from '../src/animation/gait';
import { advanceMotion, initialMotion, type Motion } from '../src/animation/motion';
import { Poser, blinkAt } from '../src/animation/poser';
import { LEG_SLOTS, buildSkeleton } from '../src/skeleton/build';
import { SAMPLES, elephantWith } from './helpers';

const DT = 1 / 60;

describe.each(SAMPLES)('%s', (_name, selection) => {
  const skeleton = buildSkeleton(selection);

  test('feet stay in place while standing', () => {
    const poser = new Poser(skeleton, selection);
    let state = initialMotion();
    let worst = 0;
    for (let i = 0; i < 600; i++) {
      poser.update((state = advanceMotion(state, DT, 'stand')));
      for (const slot of LEG_SLOTS) {
        const [x, y, z] = skeleton.legs[slot].contact;
        worst = Math.max(worst, poser.contactPoint(slot).distanceTo({ x, y, z }));
      }
    }
    expect(worst).toBeLessThan(0.002);
  });

  test('carrying feet move with the ground while walking', () => {
    const poser = new Poser(skeleton, selection);
    const phaseOf = (slot: (typeof LEG_SLOTS)[number], phase: number) => footStep(slot, phase).lift === 0;
    let state = { ...initialMotion(), walk: 1 };
    let slip = 0;
    let sink = 0;
    let previous: number[] | null = null;
    let carrying: boolean[] = [];
    for (let i = 0; i < 300; i++) {
      poser.update((state = advanceMotion(state, DT, 'walk')));
      const points = LEG_SLOTS.map((slot) => poser.contactPoint(slot));
      const nowCarrying = LEG_SLOTS.map((slot) => phaseOf(slot, state.phase));
      points.forEach((p, k) => {
        sink = Math.max(sink, -p.y);
        if (nowCarrying[k]) sink = Math.max(sink, Math.abs(p.y));
        if (previous && nowCarrying[k] && carrying[k]) slip = Math.max(slip, Math.abs(p.z - previous[k] + WALK_SPEED * DT));
      });
      expect(nowCarrying.filter(Boolean).length).toBeGreaterThanOrEqual(2);
      previous = points.map((p) => p.z);
      carrying = nowCarrying;
    }
    expect(sink).toBeLessThan(0.002);
    expect(slip).toBeLessThan(0.002);
  });

  test('no joint jumps when the motion changes', () => {
    const poser = new Poser(skeleton, selection);
    let state = initialMotion();
    let last = poser.local.map((q) => q.clone());
    let worst = { angle: 0, bone: '' };
    let rootJump = 0;
    let lastRoot = NaN;
    const plan: [Motion, number][] = [['stand', 60], ['walk', 150], ['stand', 20], ['walk', 90], ['stand', 90]];
    for (const [motion, frames] of plan) {
      for (let i = 0; i < frames; i++) {
        poser.update((state = advanceMotion(state, DT, motion)));
        if (!Number.isNaN(lastRoot)) {
          rootJump = Math.max(rootJump, Math.abs(poser.rootOffset - lastRoot));
          poser.local.forEach((q, b) => {
            const { name } = skeleton.bones[b];
            const angle = q.angleTo(last[b]);
            if (!name.endsWith('Lid') && angle > worst.angle) worst = { angle, bone: name };
          });
        }
        last = poser.local.map((q) => q.clone());
        lastRoot = poser.rootOffset;
      }
    }
    expect((worst.angle * 180) / Math.PI, worst.bone).toBeLessThan(9);
    expect(rootJump).toBeLessThan(0.01);
  });
});

test('elephant legs stay straight while carrying, dog legs bend', () => {
  /** Largest knee angle in degrees, separately for carrying and swinging legs. */
  const flexion = (species: 'elephant' | 'dog', walk: number) => {
    const selection = uniformSelection(species);
    const skeleton = buildSkeleton(selection);
    const poser = new Poser(skeleton, selection);
    const result = { carrying: 0, swinging: 0 };
    let state = { ...initialMotion(), walk };
    for (let i = 0; i < 240; i++) {
      poser.update((state = advanceMotion(state, DT, walk ? 'walk' : 'stand')));
      for (const slot of LEG_SLOTS) {
        const { upper, lower, foot } = skeleton.legs[slot];
        const thigh = poser.worldPosition[lower].clone().sub(poser.worldPosition[upper]);
        const shin = poser.worldPosition[foot].clone().sub(poser.worldPosition[lower]);
        const kind = footStep(slot, state.phase).lift === 0 || !walk ? 'carrying' : 'swinging';
        result[kind] = Math.max(result[kind], (thigh.angleTo(shin) * 180) / Math.PI);
      }
    }
    return result;
  };
  // At rest the hind leg of an elephant is bent by 22 degrees.
  expect(flexion('elephant', 0).carrying).toBeLessThan(24);
  expect(flexion('elephant', 1).carrying).toBeLessThan(26);
  expect(flexion('elephant', 1).swinging).toBeLessThan(55);
  expect(flexion('dog', 1).swinging).toBeGreaterThan(flexion('elephant', 1).swinging + 10);
});

test('parts move at the pace of their species', () => {
  /** Counts how often the tail swings through the middle within ten seconds. */
  const swings = (dogTail: boolean) => {
    const selection = dogTail ? elephantWith(['tail']) : uniformSelection('elephant');
    const skeleton = buildSkeleton(selection);
    const poser = new Poser(skeleton, selection);
    const bone = skeleton.bones.findIndex((b) => b.name === 'tail.seg1');
    let count = 0;
    let last = 0;
    for (let t = 0; t < 10; t += DT) {
      poser.update({ ...initialMotion(), time: t });
      const q = poser.local[bone];
      const value = q.y + q.z;
      if (value * last < 0) count++;
      if (value !== 0) last = value;
    }
    return count;
  };
  expect(swings(false)).toBeCloseTo(20 * catalog.elephant.parts.tail.motion.frequency, -0.5);
  expect(swings(true)).toBeGreaterThan(4 * swings(false));
});

test('eyes blink briefly at the given rate', () => {
  let blinks = 0;
  let closed = false;
  for (let t = 0; t < 100; t += DT) {
    const now = blinkAt(t, 0.3) > 0.5;
    if (now && !closed) blinks++;
    closed = now;
  }
  expect(blinks).toBeGreaterThanOrEqual(29);
  expect(blinks).toBeLessThanOrEqual(31);
});

test('walking keeps mixed legs in one rhythm', () => {
  const landings = LEG_SLOTS.map((slot) => {
    for (let p = 0; p < 1; p += 0.001) if (footStep(slot, p).lift > 0 && footStep(slot, p + 0.001).lift === 0) return p;
    return -1;
  }).sort((a, b) => a - b);
  const gaps = landings.map((p, i) => (i ? p - landings[i - 1] : p + 1 - landings[3]));
  for (const gap of gaps) expect(gap).toBeCloseTo(0.25, 1);
  expect(DUTY).toBeGreaterThan(0.5);
});
