import { Quaternion, Ray, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { WALK, footStep } from '../src/animation/gait';
import { advanceMotion, initialMotion, motionState, type Motion } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { JOINT_TEXELS, SWAY_TEXEL, SoftBody, legLoad, tension } from '../src/animation/softBody';
import { boneTransforms } from '../src/animation/transforms';
import { catalog, uniformSelection, type Selection } from '../src/catalog';
import { deformVertex, type Point } from '../src/mesh/deform';
import { foldAt } from '../src/mesh/tissue';
import { LEG_SLOTS } from '../src/skeleton/build';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';
import { SAMPLES } from './helpers';

const DT = 1 / 60;
const built = new Map<string, MeshSuccess>();

function build(name: string, selection: Selection): MeshSuccess {
  let result = built.get(name);
  if (!result) {
    const job = runMeshJob({ id: 1, selection, mode: 'performance', level: 3 });
    if ('error' in job) throw new Error(job.error);
    built.set(name, (result = job));
  }
  return result;
}

const read = (a: Float32Array, i: number): Point => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];

function deformAll(data: MeshSuccess, poser: Pick<Poser, 'worldRotation' | 'worldPosition'>, values: Float32Array): Float32Array {
  const { mesh, tissue, skeleton } = data;
  const bones = boneTransforms(skeleton, poser);
  const result = new Float32Array(mesh.positions.length);
  for (let v = 0; v < result.length / 3; v++) {
    result.set(deformVertex(tissue, v, read(mesh.positions, v), read(mesh.normals, v), values, (p, w) => bones.blend(mesh, v, p, w)).position, v * 3);
  }
  return result;
}

function volume(p: Float32Array, indices: Uint32Array): number {
  let sum = 0;
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    sum += p[a] * (p[b + 1] * p[c + 2] - p[b + 2] * p[c + 1]) + p[a + 1] * (p[b + 2] * p[c] - p[b] * p[c + 2]) + p[a + 2] * (p[b] * p[c + 1] - p[b + 1] * p[c]);
  }
  return sum / 6;
}

/** Poses over one walk cycle with settled muscles. */
function cycle(data: MeshSuccess, _selection: Selection, steps: number, motion: Motion = 'walk') {
  const poser = new Poser(data.skeleton);
  const soft = new SoftBody(data.skeleton);
  return Array.from({ length: steps }, (_, i) => {
    const state = motionState(motion, { time: i * 100, phase: i / steps, turn: motion === 'roll' ? (i / steps) * Math.PI * 2 : 0 });
    return {
      state,
      apply() {
        poser.update(state);
        soft.update(poser, state);
        return { poser, soft };
      },
    };
  });
}

describe.each(SAMPLES)('%s', (name, selection) => {
  const data = build(name, selection);
  const { mesh, tissue, skeleton } = data;
  const count = mesh.positions.length / 3;

  test('every leg has a knee and an ankle on the right bones', () => {
    const { joints } = new SoftBody(skeleton);
    expect(joints.map((j) => `${j.slot}.${j.kind}`)).toEqual(LEG_SLOTS.flatMap((s) => [`${s}.knee`, `${s}.ankle`]));
    for (const joint of joints) {
      expect(skeleton.bones[joint.lower].parent).toBe(joint.upper);
      expect(joint.pivot).toEqual(skeleton.bones[joint.lower].rest);
      expect(joint.angle).toBeGreaterThan(1.7);
      expect(joint.angle).toBeLessThan(4);
      expect(joint.radius).toBeGreaterThan(0.05);
      // Skin order around the hinge must never reverse.
      let last = -1;
      for (let a = 0; a <= 1; a += 0.02) {
        const angle = a * joint.angle * joint.turn;
        const [y, z] = [joint.up[0] * Math.cos(angle) - joint.up[1] * Math.sin(angle), joint.up[0] * Math.sin(angle) + joint.up[1] * Math.cos(angle)];
        const { lower } = foldAt(joint, [joint.pivot[0], joint.pivot[1] + y * joint.radius, joint.pivot[2] + z * joint.radius], 0.05);
        expect(lower).toBeGreaterThanOrEqual(last - 1e-9);
        last = lower;
      }
      expect(last).toBeCloseTo(1);
    }
  });

  test('knees fold in the right direction', () => {
    for (const { state, apply } of cycle(data, selection, 40)) {
      const { soft } = apply();
      LEG_SLOTS.forEach((slot, leg) => {
        if (footStep(slot, state.phase).lift > 0.7) expect(soft.flexion(leg * 2), slot).toBeGreaterThan(0.2);
      });
    }
  });

  test('without bending and tension the skin keeps its shape', () => {
    const rest = { worldRotation: skeleton.bones.map(() => new Quaternion()), worldPosition: skeleton.bones.map((b) => new Vector3(...b.rest)) };
    const moved = deformAll(data, rest, new Float32Array(JOINT_TEXELS * 4 + 100));
    let worst = 0;
    for (let i = 0; i < moved.length; i++) worst = Math.max(worst, Math.abs(moved[i] - mesh.positions[i]));
    expect(worst).toBeLessThan(1e-5);
  });

  test('skin on both sides of a fold meets but does not pass through', () => {
    let deepest = 0;
    for (const { apply } of cycle(data, selection, 24)) {
      const { poser, soft } = apply();
      const moved = deformAll(data, poser, soft.data);
      soft.joints.forEach((joint, j) => {
        const bend = soft.flexion(j);
        if (bend < 0.2) return;
        const turn = poser.worldRotation[joint.upper];
        const up = new Vector3(0, joint.up[0], joint.up[1]).applyQuaternion(turn);
        const pivot = poser.worldPosition[joint.lower];
        const middle = ((joint.from + joint.to) / 2) * joint.angle;
        for (let v = 0; v < count; v++) {
          if (Math.floor(tissue.fold[v * 4]) !== j || tissue.fold[v * 4] % 1 < 0.9 || tissue.fold[v * 4 + 2] <= 0) continue;
          const d = new Vector3(moved[v * 3], moved[v * 3 + 1], moved[v * 3 + 2]).sub(pivot);
          const angle = Math.atan2(up.y * d.z - up.z * d.y, up.y * d.y + up.z * d.z) * joint.turn;
          const beyond = angle - (middle - bend / 2);
          // Skin that belongs above the crease must stay above it and vice versa.
          const wrong = tissue.fold[v * 4 + 1] < 0.5 ? beyond : -beyond;
          if (wrong > 0) deepest = Math.max(deepest, (Math.sin(Math.min(wrong, 1.5)) * Math.hypot(d.y, d.z)) / (2 * joint.radius));
        }
      });
    }
    expect(deepest).toBeLessThan(0.02);
  });

  test('bending keeps the volume of a leg', () => {
    const soft = new SoftBody(skeleton);
    const before = volume(mesh.positions, mesh.indices);
    const poser = new Poser(skeleton);
    for (const slot of LEG_SLOTS) {
      const { upper, lower, foot } = skeleton.legs[slot];
      const joints = soft.joints.filter((j) => j.slot === slot);
      const length = skeleton.bones[upper].rest[1];
      const legVolume = Math.PI * ((joints[0].radius + joints[1].radius) / 2) ** 2 * length;
      let worst = 0;
      for (let i = 0; i < 16; i++) {
        poser.update(motionState('walk', { phase: i / 16 }));
        // Bend only this leg below the hip, so that nothing else changes the volume.
        const rotation = skeleton.bones.map(() => new Quaternion());
        const position = skeleton.bones.map((b) => new Vector3(...b.rest));
        rotation[lower].copy(poser.local[lower]);
        rotation[foot].copy(rotation[lower]).multiply(poser.local[foot]);
        position[foot].sub(position[lower]).applyQuaternion(rotation[lower]).add(position[lower]);
        const values = new Float32Array(soft.data.length);
        soft.update({ worldRotation: rotation, worldPosition: position, rootOffset: 0, figure: poser.figure, terrain: poser.terrain } as Poser, motionState('stand', { time: i * 10 }));
        values.set(soft.data.subarray(0, JOINT_TEXELS * 4));
        const now = volume(deformAll(data, { worldRotation: rotation, worldPosition: position }, values), mesh.indices);
        worst = Math.max(worst, Math.abs(now - before) / legVolume);
      }
      expect(worst, slot).toBeLessThan(0.08);
    }
  });

  test('seams never tear while walking', () => {
    const lengthOf = (p: Float32Array, a: number, b: number) => Math.hypot(p[a * 3] - p[b * 3], p[a * 3 + 1] - p[b * 3 + 1], p[a * 3 + 2] - p[b * 3 + 2]);
    let worst = 0;
    for (const { apply } of cycle(data, selection, 12)) {
      const { poser, soft } = apply();
      const moved = deformAll(data, poser, soft.data);
      expect(moved.every(Number.isFinite)).toBe(true);
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const [a, b] = [mesh.indices[i], mesh.indices[i + 1]];
        // Tiny edges may stretch by a large factor without being visible.
        worst = Math.max(worst, lengthOf(moved, a, b) - 2.2 * lengthOf(mesh.positions, a, b));
      }
    }
    expect(worst).toBeLessThan(0.05);
  });

  test('soles stay flat on the ground while they carry', () => {
    let worst = 0;
    for (const { state, apply } of cycle(data, selection, 12)) {
      const { poser, soft } = apply();
      const moved = deformAll(data, poser, soft.data);
      LEG_SLOTS.forEach((slot) => {
        if (footStep(slot, state.phase).lift > 0) return;
        const [x, , z] = skeleton.legs[slot].contact;
        for (let v = 0; v < count; v++) {
          const p = read(mesh.positions, v);
          if (p[1] < 0.01 && Math.hypot(p[0] - x, p[2] - z) < 0.4) worst = Math.max(worst, Math.abs(moved[v * 3 + 1] - p[1]));
        }
      });
    }
    expect(worst).toBeLessThan(0.02);
  });

  test('muscle weights are in range', () => {
    let largest = 0;
    for (let v = 0; v < count; v++) {
      for (const k of [0, 2]) {
        const height = tissue.muscles[v * 4 + k + 1];
        expect(height).toBeGreaterThanOrEqual(0);
        largest = Math.max(largest, height);
      }
    }
    expect(largest).toBeGreaterThan(0.012);
    expect(largest).toBeLessThan(0.11);
  });
});

/** Depth of the deepest crossing between triangles that do not touch each other at rest. */
function deepestCrossing(p: Float32Array, indices: Uint32Array, triangles: number[]): number {
  const cell = 0.07;
  const corners = triangles.map((t) => [0, 1, 2].map((k) => new Vector3().fromArray(p, indices[t * 3 + k] * 3)));
  const grid = new Map<string, number[]>();
  corners.forEach((c, i) => {
    const range = [0, 1, 2].map((k) => [Math.min(...c.map((v) => v.getComponent(k))), Math.max(...c.map((v) => v.getComponent(k)))].map((v) => Math.floor(v / cell)));
    for (let x = range[0][0]; x <= range[0][1]; x++)
      for (let y = range[1][0]; y <= range[1][1]; y++)
        for (let z = range[2][0]; z <= range[2][1]; z++) {
          const key = `${x},${y},${z}`;
          const list = grid.get(key);
          if (list) list.push(i);
          else grid.set(key, [i]);
        }
  });
  const ray = new Ray();
  const hit = new Vector3();
  const crosses = (a: Vector3, b: Vector3, t: Vector3[]) => {
    const direction = b.clone().sub(a);
    const length = direction.length();
    if (length < 1e-7) return false;
    ray.set(a, direction.divideScalar(length));
    const found = ray.intersectTriangle(t[0], t[1], t[2], false, hit);
    return found !== null && hit.distanceTo(a) > 1e-6 && hit.distanceTo(a) < length - 1e-6;
  };
  let deepest = 0;
  for (const list of grid.values()) {
    for (const i of list) {
      for (const j of list) {
        if (i === j) continue;
        const shared = [0, 1, 2].some((a) => [0, 1, 2].some((b) => indices[triangles[i] * 3 + a] === indices[triangles[j] * 3 + b]));
        if (shared || ![0, 1, 2].some((e) => crosses(corners[i][e], corners[i][(e + 1) % 3], corners[j]))) continue;
        const normal = corners[j][1].clone().sub(corners[j][0]).cross(corners[j][2].clone().sub(corners[j][0])).normalize();
        const sides = corners[i].map((v) => v.clone().sub(corners[j][0]).dot(normal));
        deepest = Math.max(deepest, Math.min(Math.max(...sides), -Math.min(...sides)));
      }
    }
  }
  return deepest;
}

test.each(['elephant', 'dog'] as const)('no skin of the %s passes through other skin at a joint', (species) => {
  const selection = uniformSelection(species);
  const job = runMeshJob({ id: 1, selection, mode: 'highQuality', level: 1 });
  if ('error' in job) throw new Error(job.error);
  const { mesh, skeleton, tissue } = job;
  const legs = new Set(LEG_SLOTS.flatMap((slot) => [skeleton.legs[slot].upper, skeleton.legs[slot].lower, skeleton.legs[slot].foot]));
  const all = Array.from({ length: mesh.indices.length / 3 }, (_, t) => t).filter((t) => legs.has(mesh.boneIndices[mesh.indices[t * 3] * 4]));
  // Skin that hangs on the leg alone; the rest is armpit and groin.
  const free = all.filter((t) => [0, 1, 2].every((k) => {
    const v = mesh.indices[t * 3 + k];
    return [0, 1, 2, 3].reduce((sum, i) => sum + (legs.has(mesh.boneIndices[v * 4 + i]) ? mesh.boneWeights[v * 4 + i] : 0), 0) > 0.9;
  }));
  expect(free.length).toBeGreaterThan(500);
  expect(tissue.fold.some((value) => value > 0)).toBe(true);
  for (const { state, apply } of cycle(job, selection, 8)) {
    const { poser, soft } = apply();
    const moved = deformAll(job, poser, soft.data);
    const width = 2 * Math.min(...soft.joints.filter((j) => j.kind === 'knee').map((j) => j.radius));
    expect(deepestCrossing(moved, mesh.indices, free) / width, `joints in phase ${state.phase}`).toBeLessThan(0.02);
    // Leg against torso is outside of the spec, but must not get worse.
    expect(deepestCrossing(moved, mesh.indices, all) / width, `armpits in phase ${state.phase}`).toBeLessThan(0.08);
  }
});

test.each(['elephant', 'dog'] as const)('skin of the %s holds together in the wildest movements', (species) => {
  const selection = uniformSelection(species);
  const job = build(species === 'dog' ? 'dog parts' : species, selection);
  const { mesh, skeleton } = job;
  const legs = new Set(LEG_SLOTS.flatMap((slot) => [skeleton.legs[slot].upper, skeleton.legs[slot].lower, skeleton.legs[slot].foot]));
  const free = Array.from({ length: mesh.indices.length / 3 }, (_, t) => t).filter((t) => [0, 1, 2].every((k) => {
    const v = mesh.indices[t * 3 + k];
    return [0, 1, 2, 3].reduce((sum, i) => sum + (legs.has(mesh.boneIndices[v * 4 + i]) ? mesh.boneWeights[v * 4 + i] : 0), 0) > 0.9;
  }));
  const before = volume(mesh.positions, mesh.indices);
  for (const motion of ['race', 'jump', 'roll', 'fall', 'fly', 'swim'] as const) {
    for (const { state, apply } of cycle(job, selection, 6, motion)) {
      const { poser, soft } = apply();
      const moved = deformAll(job, poser, soft.data);
      const width = 2 * Math.min(...soft.joints.filter((j) => j.kind === 'knee').map((j) => j.radius));
      // Within each leg; when the animal curls up, one leg may touch another.
      for (const slot of LEG_SLOTS) {
        const own = free.filter((t) => Object.values(skeleton.legs[slot]).includes(mesh.boneIndices[mesh.indices[t * 3] * 4]));
        expect(deepestCrossing(moved, mesh.indices, own) / width, `${slot}, ${motion} ${state.phase}`).toBeLessThan(0.02);
      }
      expect(Math.abs(volume(moved, mesh.indices) / before - 1), `volume: ${motion} ${state.phase}`).toBeLessThan(0.1);
    }
  }
});

test.each(['elephant', 'dog'] as const)('muscles of the %s fade out softly', (species) => {
  const job = runMeshJob({ id: 1, selection: uniformSelection(species), mode: 'highQuality', level: 1 });
  if ('error' in job) throw new Error(job.error);
  const { mesh, tissue } = job;
  const heightOf = (v: number, muscle: number) =>
    [0, 2].reduce((sum, k) => sum + (tissue.muscles[v * 4 + k] === muscle ? tissue.muscles[v * 4 + k + 1] : 0), 0);
  let largest = 0;
  let step = 0;
  for (let i = 0; i < mesh.indices.length; i += 3) {
    const [a, b] = [mesh.indices[i], mesh.indices[i + 1]];
    const height = tissue.muscles[a * 4 + 1];
    if (height === 0) continue;
    largest = Math.max(largest, height);
    step = Math.max(step, Math.abs(height - heightOf(b, tissue.muscles[a * 4])));
  }
  // One edge is about 6 cm long, a third of the way across a muscle.
  expect(step).toBeLessThan(0.65 * largest);
});

test('squeezed skin rises beside the crease and stretched skin does not', () => {
  for (const species of ['elephant', 'dog'] as const) {
    const { joints } = new SoftBody(build(species === 'dog' ? 'dog parts' : 'elephant', uniformSelection(species)).skeleton);
    const knee = joints[0];
    const riseAt = (u: number) => {
      const angle = u * knee.angle * knee.turn;
      const [y, z] = [knee.up[0] * Math.cos(angle) - knee.up[1] * Math.sin(angle), knee.up[0] * Math.sin(angle) + knee.up[1] * Math.cos(angle)];
      return foldAt(knee, [knee.pivot[0], knee.pivot[1] + y * knee.radius, knee.pivot[2] + z * knee.radius], 0.02);
    };
    expect(riseAt(0.5).rise).toBeLessThan(0.35 * riseAt(0.25).rise);
    expect(riseAt(0.27).rise).toBeGreaterThan(0.3);
    expect(riseAt(0.73).rise).toBeGreaterThan(0.3);
    expect(riseAt(0.36).squeeze).toBeGreaterThan(0);
  }
  // Elephant skin is loose, a dog is firm and muscular.
  const { elephant, dog } = catalog;
  for (const slot of LEG_SLOTS) {
    expect(elephant.parts[slot].softness!).toBeGreaterThan(1.5 * dog.parts[slot].softness!);
    const highest = (species: typeof dog) => Math.max(...species.parts[slot].muscles!.map((m) => m.height));
    expect(highest(dog)).toBeGreaterThan(2 * highest(elephant));
    for (const species of [elephant, dog]) {
      expect(species.parts[slot].muscles!.map((m) => m.role).sort()).toEqual(['carrier', 'extensor', 'flexor']);
    }
  }
});

test('flexors and extensors work against each other, carriers with the load', () => {
  expect(tension('flexor', 0.6, 0, 1)).toBeGreaterThan(0.7);
  expect(tension('extensor', 0.6, 0, 1)).toBeLessThan(-0.7);
  for (const role of ['flexor', 'extensor', 'carrier'] as const) {
    expect(Math.abs(tension(role, 0, 0, 0))).toBe(0);
    if (role !== 'flexor') expect(tension(role, 0, 1, 1)).toBeGreaterThan(tension(role, 0, 0, 1) + 0.4);
  }
  // Load rises and falls gently within the time in which the foot carries.
  let last = legLoad('legHindLeft', 0);
  for (let p = 0; p < 1; p += 0.002) {
    const now = legLoad('legHindLeft', p);
    expect(Math.abs(now - last)).toBeLessThan(0.05);
    last = now;
  }
  expect(legLoad('legHindLeft', 0.34)).toBe(1);
  expect(legLoad('legHindLeft', 0.85)).toBe(0);
  expect(WALK.stride).toBe(0.8);
});

test('muscles tense without sudden jumps', () => {
  const selection = uniformSelection('dog');
  const { skeleton } = build('dog parts', selection);
  const poser = new Poser(skeleton);
  const soft = new SoftBody(skeleton);
  let state = initialMotion();
  let before: number[] | null = null;
  let largest = 0;
  const plan: [Motion, number][] = [['stand', 30], ['walk', 200], ['stand', 90]];
  for (const [motion, frames] of plan) {
    for (let i = 0; i < frames; i++) {
      state = advanceMotion(state, DT, motion);
      poser.update(state);
      soft.update(poser, state);
      const now = soft.muscles.map((_, m) => soft.tensionOf(m));
      if (before) now.forEach((value, m) => expect(Math.abs(value - before![m])).toBeLessThan(0.2));
      largest = Math.max(largest, ...now);
      before = now;
    }
  }
  expect(largest).toBeGreaterThan(0.6);
});

describe('what the viewer sees', () => {
  /** Moves the skin with and without one of the effects in a given walk phase. */
  const moves = (name: string, species: 'elephant' | 'dog', phase: number, change: (values: Float32Array) => void) => {
    const selection = uniformSelection(species);
    const data = build(name, selection);
    const poser = new Poser(data.skeleton);
    const soft = new SoftBody(data.skeleton);
    const state = motionState('walk', { phase });
    poser.update(state);
    soft.update(poser, state);
    const changed = soft.data.slice();
    change(changed);
    const [a, b] = [deformAll(data, poser, soft.data), deformAll(data, poser, changed)];
    return { data, poser, soft, on: a, off: b, by: Array.from({ length: a.length / 3 }, (_, v) => Math.hypot(a[v * 3] - b[v * 3], a[v * 3 + 1] - b[v * 3 + 1], a[v * 3 + 2] - b[v * 3 + 2])) };
  };

  test('muscles lift the skin of a dog clearly and that of an elephant slightly', () => {
    const highest = (name: string, species: 'elephant' | 'dog') =>
      Math.max(...[0, 0.25, 0.5, 0.75].map((phase) => Math.max(...moves(name, species, phase, (d) => d.fill(0, JOINT_TEXELS * 4, SWAY_TEXEL * 4)).by)));
    const dog = highest('dog parts', 'dog');
    const elephant = highest('elephant', 'elephant');
    expect(dog).toBeGreaterThan(0.035);
    expect(elephant).toBeGreaterThan(0.008);
    expect(dog).toBeGreaterThan(1.8 * elephant);
  });

  test('a bent leg tenses its flexor and relaxes its extensor', () => {
    for (const species of ['elephant', 'dog'] as const) {
      const { soft } = moves(species === 'dog' ? 'dog parts' : 'elephant', species, 0.84, () => {});
      const of = (role: string) => soft.tensionOf(soft.muscles.findIndex((m) => m.slot === 'legHindLeft' && m.role === role));
      expect(soft.flexion(LEG_SLOTS.indexOf('legHindLeft') * 2)).toBeGreaterThan(0.4);
      expect(of('flexor')).toBeGreaterThan(0.5);
      expect(of('extensor')).toBeLessThan(-0.4);
    }
  });

  test('skin beside a bent knee bulges outwards', () => {
    const { data, soft, poser, on } = moves('elephant', 'elephant', 0.84, () => {});
    const joint = LEG_SLOTS.indexOf('legHindLeft') * 2;
    const pivot = poser.worldPosition[soft.joints[joint].lower];
    const rest = soft.joints[joint].pivot;
    let bulge = 0;
    for (let v = 0; v < on.length / 3; v++) {
      if (Math.floor(data.tissue.fold[v * 4]) !== joint || data.tissue.fold[v * 4 + 2] <= 0 || data.tissue.fold[v * 4] % 1 < 0.9) continue;
      const now = Math.hypot(on[v * 3 + 1] - pivot.y, on[v * 3 + 2] - pivot.z);
      const before = Math.hypot(data.mesh.positions[v * 3 + 1] - rest[1], data.mesh.positions[v * 3 + 2] - rest[2]);
      bulge = Math.max(bulge, now - before);
    }
    expect(bulge).toBeGreaterThan(0.02);
    expect(bulge).toBeLessThan(0.12);
  });

  test('a bent leg does not get thinner on its outer side', () => {
    const { data, soft, poser, on } = moves('dog parts', 'dog', 0.1, () => {});
    const joint = LEG_SLOTS.indexOf('legFrontLeft') * 2;
    const pivot = poser.worldPosition[soft.joints[joint].lower];
    const rest = soft.joints[joint].pivot;
    expect(soft.flexion(joint)).toBeGreaterThan(0.4);
    for (let v = 0; v < on.length / 3; v++) {
      const [code, lower, squeeze] = data.tissue.fold.subarray(v * 4, v * 4 + 3);
      if (Math.floor(code) !== joint || squeeze >= 0 || code % 1 < 0.95 || Math.abs(lower - 0.5) > 0.35) continue;
      const now = Math.hypot(on[v * 3 + 1] - pivot.y, on[v * 3 + 2] - pivot.z);
      const before = Math.hypot(data.mesh.positions[v * 3 + 1] - rest[1], data.mesh.positions[v * 3 + 2] - rest[2]);
      expect(now / before).toBeGreaterThan(0.8);
    }
  });

  test('the lowest point of the belly follows its spring', () => {
    const { data, by } = moves('elephant', 'elephant', 0.2, (d) => (d[SWAY_TEXEL * 4 + 1] = 0.05));
    let lowest = -1;
    data.mesh.positions.forEach((_, i) => {
      if (i % 3 !== 1) return;
      const v = (i - 1) / 3;
      const [x, y, z] = read(data.mesh.positions, v);
      if (Math.abs(x) < 0.15 && Math.abs(z) < 0.2 && (lowest < 0 || y < data.mesh.positions[lowest * 3 + 1])) lowest = v;
    });
    expect(by[lowest]).toBeGreaterThan(0.04);
  });
});

describe('swinging parts', () => {
  const selection = uniformSelection('elephant');
  const { skeleton } = build('elephant', selection);
  /** Largest belly offset per half second: three seconds of walking, then standing. */
  const swing = (fps: number) => {
    const poser = new Poser(skeleton);
    const soft = new SoftBody(skeleton);
    let state = initialMotion();
    const peaks: number[] = [];
    for (let i = 0; i < 8 * fps; i++) {
      state = advanceMotion(state, 1 / fps, i < 4 * fps ? 'walk' : 'stand');
      poser.update(state);
      soft.update(poser, state);
      const at = SWAY_TEXEL * 4;
      const slot = Math.floor(i / fps / 0.5);
      peaks[slot] = Math.max(peaks[slot] ?? 0, Math.hypot(soft.data[at], soft.data[at + 1]));
    }
    return peaks;
  };

  test('the belly swings on after stopping and is calm within two seconds', () => {
    const peaks = swing(60);
    expect(peaks[5]).toBeGreaterThan(0.01);
    expect(peaks[8]).toBeGreaterThan(0.004);
    // The transition to standing takes 0.8 seconds, then two seconds to settle.
    expect(Math.max(...peaks.slice(14))).toBeLessThan(0.004);
  });

  test('swinging looks alike at 20 and 120 frames per second', () => {
    const slow = swing(20);
    const fast = swing(120);
    for (const peaks of [slow, fast]) expect(Math.max(...peaks)).toBeLessThan(0.13);
    // Slot 6 is walking, slots 8 to 10 follow after the command to stop.
    for (const slot of [6, 8, 9, 10]) {
      expect(slow[slot] / fast[slot], `slot ${slot}`).toBeGreaterThan(0.75);
      expect(slow[slot] / fast[slot], `slot ${slot}`).toBeLessThan(1.33);
    }
  });

  test('a long gap between frames does not kick the springs', () => {
    const poser = new Poser(skeleton);
    const soft = new SoftBody(skeleton);
    for (const time of [0, 0.016, 9, 9.016, 9.032]) {
      const state = motionState('walk', { time, phase: time });
      poser.update(state);
      soft.update(poser, state);
    }
    expect(soft.data.every(Number.isFinite)).toBe(true);
    expect(Math.abs(soft.data[SWAY_TEXEL * 4 + 1])).toBeLessThan(0.09);
  });
});
