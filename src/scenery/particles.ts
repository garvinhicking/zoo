import { linear, random } from './colors';
import { type Scenery } from './scenery';

export type ParticleKind = 'rain' | 'snow' | 'leaves' | 'bubbles';

export const PARTICLE_BUDGET = { performance: 560, highQuality: 1000 } as const;

const COUNT: Record<ParticleKind, number> = { rain: 270, snow: 260, leaves: 70, bubbles: 60 };
const SHADES: Record<ParticleKind, readonly number[]> = {
  rain: [0xa9c4dc],
  snow: [0xffffff],
  leaves: [0xe8a23a, 0xd9673a, 0xc2442f, 0xa8b04a, 0xf0c74f],
  bubbles: [0xffffff],
};

/** What floats around the animal; nothing falls in a studio, and under water bubbles rise instead. */
export function particleKind({ backdrop, weather }: Pick<Scenery, 'backdrop' | 'weather'>): ParticleKind | null {
  if (backdrop === 'plain') return null;
  if (backdrop === 'underwater') return 'bubbles';
  return weather === 'none' ? null : weather;
}

/** Two triangles per particle; `corner` holds the place in the quad and a random number. */
export function buildParticles(kind: ParticleKind, high: boolean): { seed: Float32Array; corner: Float32Array; shade: Float32Array } {
  const next = random(31);
  const [seed, corner, shade]: number[][] = [[], [], []];
  const count = Math.round(COUNT[kind] * (high ? 1.8 : 1));
  for (let i = 0; i < count; i++) {
    const at = [next(), next(), next()];
    const own = next();
    const color = linear(SHADES[kind][i % SHADES[kind].length]);
    for (const [x, y] of [[-1, -1], [1, -1], [1, 1], [-1, -1], [1, 1], [-1, 1]]) {
      seed.push(...at);
      corner.push(x, y, own);
      shade.push(...color);
    }
  }
  return { seed: Float32Array.from(seed), corner: Float32Array.from(corner), shade: Float32Array.from(shade) };
}
