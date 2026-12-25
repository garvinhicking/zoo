import { Matrix4, Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { catalog, uniformSelection, type Selection, type SpeciesId } from '../src/catalog';
import { countTeeth } from '../src/catalog/teeth';
import { initialMotion } from '../src/animation/motion';
import { Poser, mouthOpening } from '../src/animation/poser';
import { cellSize, type DetailLevel, type RenderMode } from '../src/mesh/quality';
import { runMeshJob, type MeshSuccess } from '../src/worker/meshJob';
import { SAMPLES, elephantWith } from './helpers';

const GRIDS: [RenderMode, DetailLevel][] = [['performance', 1], ['performance', 3], ['highQuality', 1]];
const motionOf = (species: SpeciesId) => catalog[species].parts.mouth.motion;

function build(selection: Selection, mode: RenderMode, level: DetailLevel): MeshSuccess {
  const result = runMeshJob({ id: 1, selection, mode, level });
  if ('error' in result) throw new Error(result.error);
  return result;
}

/** First moment at which the mouth is fully closed or fully panting. */
function moment(species: SpeciesId, wanted: (state: ReturnType<typeof mouthOpening>) => boolean): number {
  for (let t = 0; t < 30; t += 0.05) if (wanted(mouthOpening(t, motionOf(species)))) return t;
  throw new Error('never happens');
}

/** Moves vertices like the graphics card does. */
function pose({ skeleton }: MeshSuccess, selection: Selection, time: number) {
  const poser = new Poser(skeleton, selection);
  poser.update({ ...initialMotion(), time });
  const matrices = skeleton.bones.map((bone, i) =>
    new Matrix4()
      .makeRotationFromQuaternion(poser.worldRotation[i])
      .setPosition(poser.worldPosition[i])
      .multiply(new Matrix4().makeTranslation(-bone.rest[0], -bone.rest[1], -bone.rest[2])),
  );
  return (positions: Float32Array, vertex: number, bones: number[], weights: number[]) => {
    const rest = new Vector3().fromArray(positions, vertex * 3);
    const result = new Vector3();
    bones.forEach((bone, k) => weights[k] > 0 && result.addScaledVector(rest.clone().applyMatrix4(matrices[bone]), weights[k]));
    return result;
  };
}

function posedSkin(data: MeshSuccess, selection: Selection, time: number): Float32Array {
  const { positions, boneIndices, boneWeights } = data.mesh;
  const move = pose(data, selection, time);
  const result = new Float32Array(positions.length);
  for (let v = 0; v < positions.length / 3; v++) {
    const at = v * 4;
    move(positions, v, [...boneIndices.subarray(at, at + 4)], [...boneWeights.subarray(at, at + 4)]).toArray(result, v * 3);
  }
  return result;
}

/** Heights at which a vertical line passes through the skin, with 1 for leaving and -1 for entering from below. */
function crossings(p: Float32Array, indices: Uint32Array, x: number, z: number): { y: number; sign: number }[] {
  const hits: { y: number; sign: number }[] = [];
  for (let i = 0; i < indices.length; i += 3) {
    const [a, b, c] = [indices[i] * 3, indices[i + 1] * 3, indices[i + 2] * 3];
    const [ax, az, bx, bz, cx, cz] = [p[a] - x, p[a + 2] - z, p[b] - x, p[b + 2] - z, p[c] - x, p[c + 2] - z];
    const wa = bx * cz - cx * bz;
    const wb = cx * az - ax * cz;
    const wc = ax * bz - bx * az;
    if ((wa < 0 || wb < 0 || wc < 0) && (wa > 0 || wb > 0 || wc > 0)) continue;
    const sum = wa + wb + wc;
    if (sum !== 0) hits.push({ y: (wa * p[a + 1] + wb * p[b + 1] + wc * p[c + 1]) / sum, sign: sum < 0 ? 1 : -1 });
  }
  return hits.sort((m, n) => m.y - n.y);
}

describe.each(GRIDS)('dog mouth in %s, level %i', (mode, level) => {
  const selection = uniformSelection('dog');
  const data = build(selection, mode, level);
  const { skeleton, mesh } = data;
  const hinge = skeleton.jaw!;
  const panting = moment('dog', ({ pant }) => pant > 0.98);
  const closed = moment('dog', ({ angle }) => angle === 0);

  test('air separates the jaws while the mouth is open', () => {
    const skin = posedSkin(data, selection, panting);
    for (const forward of [0.3, 0.42]) {
      const hits = crossings(skin, mesh.indices, 0.011, hinge.z + forward).filter((h) => h.y > 1.6);
      expect(hits.map((h) => h.sign)).toEqual([-1, 1, -1, 1]);
      expect(hits[2].y - hits[1].y).toBeGreaterThan(0.06);
    }
  });

  test('closed lips meet without a gap and without passing through each other', () => {
    const skin = posedSkin(data, selection, closed);
    for (const forward of [0.2, 0.35, 0.45]) {
      const hits = crossings(skin, mesh.indices, 0.011, hinge.z + forward).filter((h) => h.y > 1.6);
      const top = hits.filter((h) => h.sign === 1)[0].y;
      const bottom = hits.filter((h) => h.sign === -1).slice(-1)[0].y;
      expect(Math.abs(bottom - top)).toBeLessThan(0.02 + 0.25 * cellSize(mode, level));
    }
  });

  test('no tooth sticks out of the closed mouth', () => {
    const skin = posedSkin(data, selection, closed);
    const move = pose(data, selection, closed);
    const { positions, bones, colors } = data.details;
    const jawBones = ['mouth.snout', 'mouth.jaw'].map((name) => skeleton.bones.findIndex((b) => b.name === name));
    let teeth = 0;
    let outside = 0;
    bones.forEach((bone, v) => {
      // Enamel is the only bright colour in the mouth.
      if (!jawBones.includes(bone) || colors[v * 3 + 1] < 0.6) return;
      teeth++;
      const at = move(positions, v, [bone], [1]);
      const winding = crossings(skin, mesh.indices, at.x, at.z).reduce((sum, h) => sum + (h.y > at.y ? h.sign : 0), 0);
      // A few points may touch the line where the lips meet.
      if (winding <= 0 && Math.abs(at.y - hinge.y) > 0.02 + 0.12 * cellSize(mode, level)) outside++;
    });
    expect(teeth).toBeGreaterThan(100);
    expect(outside / teeth).toBeLessThan(0.01);
  });
});

test('the jaw moves neither the upper jaw nor any nose', () => {
  for (const [name, selection] of [...SAMPLES, ['trunk', elephantWith(['mouth'])] as const]) {
    const { skeleton, mesh } = build(selection, 'performance', 3);
    const { bone, y, z, angle } = skeleton.jaw!;
    let upper = 0;
    for (let v = 0; v < mesh.positions.length / 3; v++) {
      const share = [0, 1, 2, 3].reduce((sum, k) => sum + (mesh.boneIndices[v * 4 + k] === bone ? mesh.boneWeights[v * 4 + k] : 0), 0);
      const dy = mesh.positions[v * 3 + 1] - y;
      const dz = mesh.positions[v * 3 + 2] - z;
      const above = dy * Math.cos(angle / 2) + dz * Math.sin(angle / 2) > 0.02;
      const onNose = [0, 1, 2, 3].some((k) => mesh.boneWeights[v * 4 + k] > 0.5 && skeleton.bones[mesh.boneIndices[v * 4 + k]].name.startsWith('nose.'));
      if ((above && dz > 0.11) || onNose) upper = Math.max(upper, share);
    }
    expect(upper, name).toBeLessThan(1e-6);
  }
});

test('the dog has a complete set of 42 teeth with long canines', () => {
  const details = catalog.dog.parts.mouth.details!;
  expect(countTeeth(details)).toEqual({ incisor: 12, canine: 4, molar: 26 });
  const lengths = (shape: string) => details.flatMap((d) => (d.kind === 'teeth' && d.shape === shape ? [Math.abs(d.length)] : []));
  expect(Math.min(...lengths('canine'))).toBeGreaterThan(1.8 * Math.max(...lengths('incisor'), ...lengths('molar')));
  expect(countTeeth(catalog.elephant.parts.mouth.details!)).toEqual({ incisor: 0, canine: 0, molar: 8 });
});

test.each(['dog', 'elephant'] as const)('the tongue of the %s lies between the lower teeth', (species) => {
  const details = catalog[species].parts.mouth.details!;
  const tongue = details.find((d) => d.kind === 'tongue')!;
  const row = details.find((d) => d.kind === 'teeth' && d.shape === 'molar' && d.bone === 'jaw')!;
  if (tongue.kind !== 'tongue' || row.kind !== 'teeth') throw new Error('unexpected detail');
  const [front, back] = row.along;
  tongue.points.forEach(([, , z], i) => {
    if (z > front[2] || z < back[2]) return;
    const x = front[0] + ((back[0] - front[0]) * (z - front[2])) / (back[2] - front[2]);
    expect(tongue.widths[i]).toBeLessThanOrEqual(x + 0.005);
  });
});

test('a panting tongue reaches over the lower front teeth and rests inside otherwise', () => {
  const selection = uniformSelection('dog');
  const data = build(selection, 'highQuality', 1);
  const { skeleton, details } = data;
  const reach = (time: number) => {
    const move = pose(data, selection, time);
    let tongue = -Infinity;
    let teeth = -Infinity;
    details.bones.forEach((bone, v) => {
      const { name } = skeleton.bones[bone];
      if (name.startsWith('mouth.tongue')) tongue = Math.max(tongue, move(details.positions, v, [bone], [1]).z);
      if (name === 'mouth.jaw') teeth = Math.max(teeth, move(details.positions, v, [bone], [1]).z);
    });
    return tongue - teeth;
  };
  expect(reach(moment('dog', ({ pant }) => pant > 0.98))).toBeGreaterThan(0.02);
  expect(reach(moment('dog', ({ angle }) => angle === 0))).toBeLessThan(0);
});

test('species open their mouths differently, without sudden movements', () => {
  const angles = (species: SpeciesId) => Array.from({ length: 60 * 40 }, (_, i) => mouthOpening(i / 60, motionOf(species)).angle);
  const mean = (values: number[]) => values.reduce((a, b) => a + b, 0) / values.length;
  const dog = angles('dog');
  const elephant = angles('elephant');
  expect(Math.max(...dog)).toBeGreaterThan(18);
  expect(Math.max(...elephant)).toBeLessThan(6);
  expect(mean(dog)).toBeGreaterThan(4 * mean(elephant));
  for (const values of [dog, elephant]) {
    for (let i = 1; i < values.length; i++) expect(Math.abs(values[i] - values[i - 1])).toBeLessThan(1.2);
  }
});
