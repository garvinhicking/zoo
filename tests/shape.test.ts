import { describe, expect, test } from 'vitest';
import { BODY_SLOTS, MAX_SIZE, MIN_SIZE, NATURAL, SLOT_IDS, isBodySlot, uniformSelection, type Shaping, type SlotId } from '../src/catalog';
import { initialMotion } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { SoftBody } from '../src/animation/softBody';
import { LEG_SLOTS, buildSkeleton } from '../src/skeleton/build';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';
import { elephantWith } from './helpers';

const elephant = uniformSelection('elephant');
const without = (...removed: SlotId[]): Shaping => ({ ...NATURAL, removed });
const sized = (slot: SlotId, length: number, width: number): Shaping => ({ removed: [], sizes: { [slot]: { length, width } } });

function build(shaping: Shaping, selection = elephant): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, shaping, mode: 'performance', level: 1 });
  if ('error' in result) throw new Error(result.error);
  return result;
}

/** One closed surface: every edge is used once in each direction and all triangles hang together. */
function isClosed({ mesh: { indices, positions } }: MeshSuccess): boolean {
  const parent = Int32Array.from({ length: positions.length / 3 }, (_, i) => i);
  const find = (i: number): number => {
    while (parent[i] !== i) i = parent[i] = parent[parent[i]];
    return i;
  };
  const balance = new Map<number, number>();
  for (let t = 0; t < indices.length; t += 3) {
    for (let e = 0; e < 3; e++) {
      const [a, b] = [indices[t + e], indices[t + ((e + 1) % 3)]];
      parent[find(a)] = find(b);
      const key = Math.min(a, b) * 1e6 + Math.max(a, b);
      balance.set(key, (balance.get(key) ?? 0) + (a < b ? 1 : -1));
    }
  }
  return [...balance.values()].every((n) => n === 0) && new Set(parent.map((_, i) => find(i))).size === 1;
}

/** Poses the animal while standing and walking and checks that nothing breaks. */
function movesWell({ skeleton }: MeshSuccess): void {
  const poser = new Poser(skeleton);
  const soft = new SoftBody(skeleton);
  for (let i = 0; i < 20; i++) {
    const state = { ...initialMotion(), time: i * 0.05, phase: i / 20, walk: i < 5 ? 0 : 1 };
    poser.update(state);
    soft.update(poser, state);
    expect(poser.worldPosition.every((p) => Number.isFinite(p.x + p.y + p.z))).toBe(true);
    expect(poser.local.every((q) => Math.abs(q.length() - 1) < 1e-6)).toBe(true);
    expect(soft.data.every(Number.isFinite)).toBe(true);
  }
}

describe('removing parts', () => {
  test.each([
    ['one leg', ['legFrontLeft']],
    ['both front legs', ['legFrontLeft', 'legFrontRight']],
    ['both hind legs', ['legHindLeft', 'legHindRight']],
    ['all legs', [...LEG_SLOTS]],
    ['tail, ears and nose', ['tail', 'earLeft', 'earRight', 'nose']],
    ['mouth, nose stays', ['mouth']],
    ['everything possible', SLOT_IDS.filter((slot) => !isBodySlot(slot))],
  ] as [string, SlotId[]][])('%s', (_name, removed) => {
    const result = build(without(...removed));
    const { skeleton } = result;
    for (const slot of removed) {
      expect(skeleton.shapes.some((s) => s.part === slot)).toBe(false);
      expect(skeleton.bones.some((b) => b.name.startsWith(`${slot}.`))).toBe(false);
      expect(skeleton.details.some((d) => d.slot === slot)).toBe(false);
    }
    expect(isClosed(result)).toBe(true);
    movesWell(result);
  });

  test('without front legs the chest lies on the ground and the hips stay up', () => {
    const { mesh, skeleton } = build(without('legFrontLeft', 'legFrontRight'));
    let lowest = Infinity;
    for (let v = 0; v < mesh.positions.length; v += 3) if (Math.abs(mesh.positions[v + 2] - skeleton.chest[1]) < 0.4) lowest = Math.min(lowest, mesh.positions[v + 1]);
    expect(lowest).toBeLessThan(0.1);
    expect(skeleton.bones.find((b) => b.name === 'pelvis')!.rest[1]).toBeCloseTo(2);
  });

  test('torso and head cannot be removed', () => {
    const { skeleton } = build(without(...BODY_SLOTS));
    for (const slot of BODY_SLOTS) expect(skeleton.shapes.some((s) => s.part === slot)).toBe(true);
  });
});

describe('length and width', () => {
  const shapesOf = (shaping: Shaping, except: SlotId) => {
    const skeleton = buildSkeleton(elephant, shaping);
    return skeleton.shapes.filter((s) => s.part !== except).map((s) => ({ ...s, bone: skeleton.bones[s.bone].name }));
  };

  test.each(['tail', 'nose', 'earLeft', 'eyes'] as const)('only %s changes', (slot) => {
    expect(shapesOf(sized(slot, 1.5, 0.7), slot)).toEqual(shapesOf(NATURAL, slot));
    const changed = buildSkeleton(elephant, sized(slot, 1.5, 0.7)).shapes.filter((s) => s.part === slot);
    expect(changed).not.toEqual(buildSkeleton(elephant).shapes.filter((s) => s.part === slot));
  });

  test('a single long leg leaves all feet on the ground', () => {
    const { legs, bones } = buildSkeleton(elephant, sized('legFrontLeft', MAX_SIZE, 1));
    for (const slot of LEG_SLOTS) expect(legs[slot].contact[1]).toBe(0);
    const hip = (slot: 'legFrontLeft' | 'legFrontRight') => bones[legs[slot].upper].rest[1];
    expect(hip('legFrontLeft')).toBeCloseTo(1.75 * MAX_SIZE);
    expect(hip('legFrontRight')).toBeCloseTo(1.75);
    // The foot keeps its height, only the leg above it grows.
    const ankle = (s: ReturnType<typeof buildSkeleton>) => s.bones[s.legs.legFrontLeft.foot].rest[1];
    expect(ankle(buildSkeleton(elephant, sized('legFrontLeft', MAX_SIZE, 1)))).toBeCloseTo(ankle(buildSkeleton(elephant)));
  });

  test('a longer neck lifts the head with everything on it', () => {
    const [short, long] = [buildSkeleton(elephant), buildSkeleton(elephant, sized('head', 1.7, 1))];
    const at = (s: typeof short, name: string) => s.bones.find((b) => b.name === name)!.rest;
    const lift = at(long, 'head')[1] - at(short, 'head')[1];
    expect(lift).toBeGreaterThan(0.15);
    for (const name of ['mouth.jaw', 'nose.seg0', 'eyes.left', 'earRight.base']) expect(at(long, name)[1] - at(short, name)[1]).toBeCloseTo(lift);
  });

  test.each(SLOT_IDS)('%s stays closed at the limits of both sliders', (slot) => {
    for (const [length, width] of [[MIN_SIZE, MIN_SIZE], [MIN_SIZE, MAX_SIZE], [MAX_SIZE, MIN_SIZE], [MAX_SIZE, MAX_SIZE]]) {
      const result = build(sized(slot, length, width));
      expect(isClosed(result), `${length}/${width}`).toBe(true);
      movesWell(result);
    }
  });
});

test('ears and eyes sit on the skin of any head', () => {
  for (const selection of [elephant, uniformSelection('dog'), elephantWith(['head']), elephantWith(['earLeft', 'eyes'])]) {
    const { shapes, bones } = buildSkeleton(selection);
    const head = shapes.filter((s) => s.part === 'head' && bones[s.bone].name === 'head');
    for (const name of ['eyes.left', 'earLeft.base']) {
      const { rest } = bones.find((b) => b.name === name)!;
      const inside = head.some((s) => s.kind !== 'capsule' && Math.hypot(...s.center.map((c, a) => (rest[a] - c) / (s.radii[a] + 0.02))) < 1);
      const deep = head.some((s) => s.kind !== 'capsule' && Math.hypot(...s.center.map((c, a) => (rest[a] - c) / s.radii[a])) < 0.7);
      expect(inside, name).toBe(true);
      expect(deep, name).toBe(false);
    }
  }
});
