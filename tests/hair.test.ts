import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { motionState } from '../src/animation/motion';
import { Poser, mouthOpening } from '../src/animation/poser';
import { DRIFT_TEXEL, HAIR_TEXEL, SoftBody } from '../src/animation/softBody';
import { tongueAt } from '../src/animation/tongue';
import { boneTransforms } from '../src/animation/transforms';
import { CARRIER, HAIR_SLOTS, NATURAL, SPECIES_IDS, SLOT_IDS, canCarry, catalog, choicesFor, choosePart, isExtraSlot, uniformSelection, type Selection, type SlotId, type SpeciesId } from '../src/catalog';
import { pullHair, type Point } from '../src/mesh/deform';
import { CreatureField } from '../src/mesh/field';
import { MIN_RADIUS_IN_CELLS, faceFactor } from '../src/mesh/surfaceNets';
import { PERFORMANCE_TRIANGLE_LIMIT, cellSize } from '../src/mesh/quality';
import { readAnimal } from '../src/save/animal';
import { SEABED } from '../src/scenery/terrain';
import { buildSkeleton } from '../src/skeleton/build';
import { spotsOf } from '../src/skeleton/spots';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';

const EXTRA_SLOTS = SLOT_IDS.filter(isExtraSlot);

function build(selection: Selection, level: 1 | 3 | 5 = 3, shaping = NATURAL): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, shaping, mode: 'performance', level });
  if ('error' in result) throw new Error(result.error);
  return result;
}
const wearing = (body: SpeciesId, hair: Partial<Record<SlotId, SpeciesId>>): Selection => ({ ...uniformSelection(body), ...hair });
const triangles = ({ mesh, details }: MeshSuccess) => (mesh.indices.length + details.indices.length) / 3;

/** Locks as lists of vertices from root to tip; each new lock starts with a root that does not move. */
function locksOf({ details }: MeshSuccess): number[][] {
  const locks: number[][] = [];
  let before = 1;
  for (let v = 0; v < details.gloss.length; v++) {
    if (details.gloss[v] >= 0) continue;
    const reach = details.hair[v * 4];
    if (reach < before || (reach === 0 && before !== 0)) locks.push([]);
    before = reach;
    locks[locks.length - 1].push(v);
  }
  return locks;
}

/** Everything that is wrong with the hair of an animal in its rest pose. */
function flaws(data: MeshSuccess, level: 1 | 3 | 5 = 3): string[] {
  const { skeleton, mesh, details } = data;
  const cell = cellSize('performance', level);
  // Ears and horns stick out of the hair.
  const fieldOf = (parts: RegExp) => new CreatureField({ ...skeleton, shapes: skeleton.shapes.filter((s) => parts.test(s.part)) }, cell * MIN_RADIUS_IN_CELLS, cell * faceFactor(skeleton, cell) * MIN_RADIUS_IN_CELLS);
  const body = fieldOf(/^(?!ear|nose)/);
  // Jaws are built wide open, where a beard may reach into the chest.
  const face = fieldOf(/^(head|mouth|eyes)/);
  const found: string[] = [];
  const at = (v: number) => [...details.positions.subarray(v * 3, v * 3 + 3)] as Point;
  for (const lock of locksOf(data)) {
    const name = skeleton.bones[details.bones[lock[0]]].name;
    // Middle between the two sides of the root.
    const [left, , right] = lock.map(at);
    const [x, y, z] = left.map((v, k) => (v + right[k]) / 2);
    const skin = name === 'mouth.jaw' ? face : body;
    if (/^(ear|nose)/.test(name)) found.push(`lock hangs on ${name}`);
    let gap = Infinity;
    for (let m = 0; m < mesh.positions.length; m += 3) gap = Math.min(gap, Math.hypot(mesh.positions[m] - x, mesh.positions[m + 1] - y, mesh.positions[m + 2] - z));
    if (gap > cell * 1.05) found.push(`lock on ${name} starts ${gap.toFixed(3)} m beside the skin`);
    const root = skin.distance(x, y, z);
    if (Math.abs(root) > 0.06) found.push(`root on ${name} is ${root.toFixed(3)} m off the skin`);
    const tip = at(lock[lock.length - 1]);
    const inside = skin.distance(...tip);
    if (inside < -0.03) found.push(`tip on ${name} is ${(-inside).toFixed(3)} m inside`);
    if (tip[1] < 0) found.push(`tip on ${name} is ${tip[1].toFixed(3)} m below the ground`);
  }
  for (const values of [details.positions, details.normals, details.hair, details.guard]) if (!values.every(Number.isFinite)) found.push('not finite');
  return found;
}

describe('growth', () => {
  // Round and flat heads, long necks, no legs, no neck, two feet, very small and very large animals.
  const BODIES: SpeciesId[] = ['elephant', 'human', 'eagle', 'goldfish', 'crocodile', 'giraffe', 'mouse'];

  test.each(HAIR_SLOTS)('every form of %s sits on every kind of body', (slot) => {
    const problems: string[] = [];
    choicesFor(slot).forEach((species, i) => {
      for (const body of [species, BODIES[i % BODIES.length], BODIES[(i + 3) % BODIES.length]]) {
        const others = Object.fromEntries(HAIR_SLOTS.map((other) => [other, 'shark' as const]));
        const selection = wearing(body, { ...others, [slot]: species });
        const data = build(selection);
        if (canCarry(slot, selection, NATURAL) && locksOf(data).length < 3) problems.push(`${species} on ${body}: no hair`);
        problems.push(...flaws(data).slice(0, 2).map((flaw) => `${species} on ${body}: ${flaw}`));
        if (triangles(data) > PERFORMANCE_TRIANGLE_LIMIT) problems.push(`${species} on ${body}: ${triangles(data)} triangles`);
      }
    });
    expect(problems).toEqual([]);
  }, 20000);

  test('the shaggiest animals keep the budget and still have hair everywhere', () => {
    const shaggy = Object.fromEntries(HAIR_SLOTS.map((slot) => [slot, 'mammoth'])) as Partial<Selection>;
    for (const body of ['elephant', 'trex', 'dragon', 'brachiosaurus', 'crocodile', 'lion'] as const) {
      // Most details besides hair: wings, antlers and toes.
      const data = build(wearing(body, { ...shaggy, hairHead: 'lion', horns: 'deer', wings: 'dragon', footFrontLeft: 'bear', footFrontRight: 'bear', footHindLeft: 'bear', footHindRight: 'bear' }), 5);
      expect(triangles(data), body).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
      const bones = new Set(locksOf(data).map(([v]) => data.skeleton.bones[data.details.bones[v]].name));
      expect(locksOf(data).length, body).toBeGreaterThan(60);
      for (const bone of ['tail.seg3', 'mouth.jaw', 'spine']) expect(bones.has(bone), `${body}/${bone}`).toBe(true);
    }
  });

  test('wool is made of few round tufts that stay tufts at every level of performance', () => {
    for (const level of [1, 3, 5] as const) {
      const data = build(uniformSelection('sheep'), level);
      const tufts = locksOf(data);
      expect(triangles(data), `level ${level}`).toBeLessThanOrEqual(PERFORMANCE_TRIANGLE_LIMIT);
      // Enough to close the fleece, few enough that the budget does not thin them to dots.
      expect(tufts.length, `level ${level}`).toBeGreaterThan(90);
      expect(tufts.length, `level ${level}`).toBeLessThan(260);
      const widths = tufts.map((tuft) => {
        const points = tuft.map((v) => new Vector3().fromArray(data.details.positions, v * 3));
        return Math.max(...points.map((a) => Math.max(...points.map((b) => a.distanceTo(b)))));
      }).sort((a, b) => a - b);
      // A curl of the round before was a strip of a few centimetres; a tuft is a dome as wide as a hand is long.
      expect(widths[Math.floor(widths.length / 2)], `level ${level}`).toBeGreaterThan(0.2);
    }
  });

  test('longer and fuller hair', () => {
    const size = (length: number, width: number) => {
      const data = build(uniformSelection('horse'), 1, { ...NATURAL, sizes: { hairTail: { length, width } } });
      const tail = locksOf(data).filter(([v]) => data.skeleton.bones[data.details.bones[v]].name.startsWith('tail'));
      return Math.min(...tail.flat().map((v) => data.details.positions[v * 3 + 1]));
    };
    expect(size(1.5, 1)).toBeLessThan(size(1, 1) - 0.3);
    expect(size(0.5, 1)).toBeGreaterThan(size(1, 1) + 0.3);
  });

  test('without hair there are no locks and the skin keeps its colour', () => {
    const bald = build(uniformSelection('horse'), 1, { ...NATURAL, removed: [...HAIR_SLOTS] });
    expect(locksOf(bald)).toEqual([]);
    expect(bald.skeleton.surfaces.some((id) => id.startsWith('hair'))).toBe(false);
  });
});

describe('movement', () => {
  const horse = build(uniformSelection('horse'));
  const { skeleton, details } = horse;
  const hairy = locksOf(horse).flat();
  /** World positions of root and tip of the longest lock on the tail. */
  function tailLock(state: ReturnType<typeof motionState>, poser = new Poser(skeleton)) {
    const soft = new SoftBody(skeleton);
    poser.update(state);
    soft.update(poser, state);
    const bones = boneTransforms(skeleton, poser);
    const locks = locksOf(horse).filter(([v]) => skeleton.bones[details.bones[v]].name.startsWith('tail'));
    const lock = locks.reduce((a, b) => (details.hair[b[b.length - 1] * 4] > details.hair[a[a.length - 1] * 4] ? b : a));
    const at = (v: number) => new Vector3(...bones.blend(details, v, pullHair(details, v, [...details.positions.subarray(v * 3, v * 3 + 3)] as Point, soft.data), 1));
    return { root: at(lock[0]), tip: at(lock[lock.length - 1]) };
  }

  test('hair at rest stays where it was built', () => {
    const poser = new Poser(skeleton);
    const soft = new SoftBody(skeleton);
    const state = motionState('stand', { time: 1 });
    poser.update(state);
    soft.update(poser, state);
    for (const v of hairy) {
      const p = [...details.positions.subarray(v * 3, v * 3 + 3)] as Point;
      const q = pullHair(details, v, p, soft.data);
      expect(Math.hypot(q[0] - p[0], q[1] - p[1], q[2] - p[2])).toBeLessThan(0.3 * details.hair[v * 4] + 1e-6);
    }
  });

  test('no pull drives hair into the skin', () => {
    const data = new Float32Array(new SoftBody(skeleton).data.length);
    let state = 5;
    const next = () => (state = (state * 48271) % 2147483647) / 2147483647;
    for (let i = 0; i < 40; i++) {
      for (let k = HAIR_TEXEL * 4; k < DRIFT_TEXEL * 4 + 2; k++) data[k] = 3 * (next() - 0.5);
      for (const v of hairy) {
        const p = [...details.positions.subarray(v * 3, v * 3 + 3)] as Point;
        const q = pullHair(details, v, p, data);
        const n = details.guard.subarray(v * 3, v * 3 + 3);
        const away = (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1] + (q[2] - p[2]) * n[2];
        expect(away).toBeGreaterThan(-details.hair[v * 4 + 3] - 1e-5);
      }
    }
  });

  test('hair hangs towards the ground, streams while galloping and floats in water', () => {
    const stand = tailLock(motionState('stand'));
    expect(stand.root.y - stand.tip.y).toBeGreaterThan(0.7);
    // Upside down in a somersault it still points down.
    const over = tailLock(motionState('roll', { turn: Math.PI }));
    expect(over.root.y - over.tip.y).toBeGreaterThan(0.3);
    const gallop = tailLock(motionState('gallop'));
    expect(gallop.tip.z - gallop.root.z).toBeLessThan(stand.tip.z - stand.root.z - 0.25);
    const water = tailLock(motionState('stand'), new Poser(skeleton, SEABED));
    expect(water.tip.y - water.root.y).toBeGreaterThan(stand.tip.y - stand.root.y + 0.15);
  });

  test('hair swings on after a stop and settles, at any frame rate', () => {
    const swing = (fps: number) => {
      const poser = new Poser(skeleton);
      const soft = new SoftBody(skeleton);
      const values: number[] = [];
      for (let t = 0; t < 7; t += 1 / fps) {
        const state = motionState(t < 3 ? 'gallop' : 'stand', { time: t, phase: Math.min(t, 3) * 1.1, ground: Math.min(t, 3) * 5 });
        poser.update(state);
        soft.update(poser, state);
        const at = (HAIR_TEXEL + 5) * 4;
        if (t > 2) values.push(Math.hypot(soft.data[at], soft.data[at + 1], soft.data[at + 2]));
      }
      return { most: Math.max(...values), last: values[values.length - 1] };
    };
    for (const fps of [22, 60, 120]) {
      const { most, last } = swing(fps);
      expect(most, `${fps}`).toBeGreaterThan(0.4);
      expect(most, `${fps}`).toBeLessThan(1.71);
      expect(last, `${fps}`).toBeLessThan(0.12);
    }
  });
});

describe('choice', () => {
  test('only species that have something are offered', () => {
    expect(choicesFor('hairHead')).not.toContain('elephant');
    expect(choicesFor('tongue')).not.toContain('goldfish');
    expect(choicesFor('head')).toEqual(SPECIES_IDS);
    for (const slot of EXTRA_SLOTS) {
      expect(choicesFor(slot).length, slot).toBeGreaterThanOrEqual(5);
      expect(CARRIER[slot]).toBeDefined();
    }
  });

  test('hair follows the part below it until it is chosen itself', () => {
    let animal = { selection: uniformSelection('elephant'), shaping: NATURAL };
    animal = choosePart(animal, 'head', 'horse');
    expect(animal.selection).toMatchObject({ hairHead: 'horse', hairBrows: 'horse', hairTail: 'elephant' });
    animal = choosePart(animal, 'hairHead', 'lion');
    animal = choosePart(animal, 'head', 'dog');
    expect(animal.selection).toMatchObject({ head: 'dog', hairHead: 'lion', hairBrows: 'dog' });
  });

  test('old animals keep mane, beard, tail hair and tongue', () => {
    const parts = Object.fromEntries(SLOT_IDS.filter((slot) => !isExtraSlot(slot)).map((slot) => [slot, 'elephant']));
    const read = readAnimal({ version: 1, parts: { ...parts, head: 'lion', mouth: 'goat', tail: 'horse' }, removed: [], sizes: {} })!;
    expect(read.selection).toMatchObject({ hairHead: 'lion', hairFace: 'goat', tongue: 'goat', hairTail: 'horse', hairArms: 'elephant', hairBelly: 'elephant' });
    expect(read.replaced).toEqual([]);
  });

  test('every place has its own point, even on an animal without any hair', () => {
    for (const body of SPECIES_IDS) {
      const selection = uniformSelection(body);
      const spots = spotsOf(buildSkeleton(selection, { ...NATURAL, removed: [...EXTRA_SLOTS] }));
      for (const slot of EXTRA_SLOTS) expect(spots[slot] !== undefined, `${body}/${slot}`).toBe(canCarry(slot, selection, NATURAL));
      for (const spot of Object.values(spots)) expect(spot.offset.every(Number.isFinite)).toBe(true);
    }
    const noMouth = { ...NATURAL, removed: ['mouth' as const] };
    expect(canCarry('tongue', uniformSelection('dog'), noMouth)).toBe(false);
    expect(buildSkeleton(uniformSelection('dog'), noMouth).tongue).toBeNull();
  });
});

describe('tongue', () => {
  test('rests most of the time, comes out now and then and never jumps', () => {
    for (const species of choicesFor('tongue')) {
      const def = catalog[species].parts.tongue.tongue!;
      let [last, out, count] = [0, 0, 0];
      for (let t = 0; t < 60; t += 1 / 60) {
        const move = tongueAt(t, def, mouthOpening(t, catalog[species].parts.mouth.motion), 0, { out: 0, open: 0, hang: 0, curl: 0 });
        if (t > 0) expect(Math.abs(move.out - last), species).toBeLessThan(0.2);
        last = move.out;
        out = Math.max(out, move.out);
        if (move.out > 0.1) count++;
      }
      expect(out, species).toBeGreaterThan(0.85);
      // Only dogs pant most of the time, because their mouth is open anyway.
      if (species !== 'dog') expect(count / 3600, species).toBeLessThan(0.45);
    }
  });

  test('stays behind the front teeth while it rests and reaches out as far as its species', () => {
    const reach = (species: SpeciesId, mouth: SpeciesId, shown: boolean) => {
      const { skeleton, details } = build(wearing(mouth, { tongue: species }), 1);
      const poser = new Poser(skeleton);
      poser.showTongue = shown;
      poser.update(motionState('stand', { time: 1 }));
      const bones = boneTransforms(skeleton, poser);
      let [tongue, jaw] = [-Infinity, -Infinity];
      // Measured along the mouth: that of a horse points down with its head.
      const tilt = skeleton.jaw?.tilt ?? 0;
      details.bones.forEach((bone, v) => {
        const { name } = skeleton.bones[bone];
        const at = new Vector3(...bones.blend(details, v, [...details.positions.subarray(v * 3, v * 3 + 3)] as Point, 1));
        const z = at.z * Math.cos(tilt) + at.y * Math.sin(tilt);
        if (name.startsWith('tongue.')) tongue = Math.max(tongue, z);
        else if (name === 'mouth.jaw' && details.gloss[v] >= 0) jaw = Math.max(jaw, z);
      });
      return tongue - jaw;
    };
    for (const species of ['frog', 'giraffe', 'dragon', 'cat'] as const) {
      expect(reach(species, 'horse', false), species).toBeLessThan(0.045);
      expect(reach(species, 'horse', true), species).toBeGreaterThan(0.075);
    }
    expect(reach('frog', 'horse', true)).toBeGreaterThan(reach('cat', 'horse', true) + 0.25);
  });
});
