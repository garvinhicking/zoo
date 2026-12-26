import { describe, expect, test } from 'vitest';
import { SPECIES_IDS, uniformSelection } from '../src/catalog';
import { CHANNELS, PALETTE_WIDTH, packInk, paletteOf } from '../src/render/flatInk';
import { patternFunction } from '../src/render/pattern';
import { runMeshJob } from '../src/worker/meshJob';
import { manySelections } from './helpers';

const strongest = (values: ArrayLike<number>) => Array.from(values).reduce((best, value, i, all) => (value > all[best] ? i : best), 0);

describe('flat colours', () => {
  test('two surfaces that meet stay apart within a triangle', () => {
    // Surfaces 0 and 5 at the corners of one triangle, 1 to 4 elsewhere.
    const weights = new Float32Array(6 * 6);
    [0, 5, 0, 1, 2, 3].forEach((s, v) => (weights[v * 6 + s] = 1));
    const { weights: packed, slots } = packInk(weights, 6, Uint32Array.from([0, 1, 2, 3, 4, 5]));
    const channel = strongest(packed.subarray(CHANNELS, 2 * CHANNELS));
    expect(slots[CHANNELS + channel]).toBe(5);
    expect(packed[channel]).toBe(0);
    // Without weight the corner still names the surface of its neighbour, so nothing else shines through in between.
    expect(slots[channel]).toBe(5);
  });

  test('the strongest surface in the middle of every triangle survives the packing', () => {
    const wild = [...manySelections()].slice(SPECIES_IDS.length, SPECIES_IDS.length + 60);
    let [all, wrong, most] = [0, 0, 0];
    for (const selection of [uniformSelection('owl'), uniformSelection('hedgehog'), uniformSelection('monkey'), ...wild]) {
      const result = runMeshJob({ id: 1, selection, mode: 'performance', level: 1 });
      if ('error' in result) throw new Error(result.error);
      const { mesh, skeleton: { surfaces } } = result;
      const count = surfaces.length;
      most = Math.max(most, count);
      const { weights, slots } = packInk(mesh.surfaceWeights, count, mesh.indices);
      for (let i = 0; i < mesh.indices.length; i += 3) {
        const corners = [...mesh.indices.subarray(i, i + 3)];
        const shares = Array.from({ length: count }, (_, s) => corners.reduce((sum, v) => sum + mesh.surfaceWeights[v * count + s], 0) / 3);
        const c = strongest(Array.from({ length: CHANNELS }, (_, k) => corners.reduce((sum, v) => sum + weights[v * CHANNELS + k], 0)));
        const shown = Math.round(corners.reduce((sum, v) => sum + slots[v * CHANNELS + c], 0) / 3);
        all++;
        // Nearly equal shares may go either way.
        if (shares[shown] < Math.max(...shares) - 0.1) wrong++;
      }
    }
    // 0.38 to 0.43 percent, depending on how many mixtures are drawn; sixty make the number independent of single animals.
    expect(wrong / all).toBeLessThan(0.005);
    expect(most).toBeLessThanOrEqual(32);
  });
});

test('the pattern function stands alone', () => {
  const code = patternFunction();
  expect(code).toMatch(/^float patternShare\(vec3 p, vec4 kinds\) \{[^]*return share;\s*\}\s*$/);
  expect(code).not.toContain('varying');
});

test('the 2D mode tells the stripes of the zebra from the bars of its face', () => {
  const kinds = paletteOf(['zebra', 'zebraFace', 'zebraMuzzle']).filter((_, i) => i % (PALETTE_WIDTH * 4) === 3);
  expect([...kinds]).toEqual([1, 6, 0]);
});
