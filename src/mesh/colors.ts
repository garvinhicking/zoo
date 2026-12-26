import { patternChannel, surfaceOf, type SurfaceId } from '../catalog';
import type { CreatureMesh } from './surfaceNets';

/** Colours of the body per vertex, in linear RGB. */
export interface Paint {
  colors: Float32Array;
  /** Second colour of stripes and spots. */
  patternColor: Float32Array;
  /** Share of stripes, spots, nets and patches. */
  patternMix: Float32Array;
}

/** Converts an sRGB hex colour to linear RGB. */
export function linearRgb(hex: number): [number, number, number] {
  const channel = (shift: number) => {
    const c = ((hex >> shift) & 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [channel(16), channel(8), channel(0)];
}

/** Surface colours with soft mottling, light bellies and darker undersides. */
export function paintBody({ positions, normals, surfaceWeights }: CreatureMesh, surfaces: readonly SurfaceId[], pitch = 0): Paint {
  const palette = surfaces.map((id) => {
    const { color, under = color, pattern, edge = 0.6 } = surfaceOf(id);
    return { edge, top: linearRgb(color), under: linearRgb(under), pattern: pattern && { ...patternChannel(pattern.kind), color: linearRgb(pattern.color) } };
  });
  const count = positions.length / 3;
  const paint: Paint = { colors: new Float32Array(count * 3), patternColor: new Float32Array(count * 3), patternMix: new Float32Array(count * 4) };
  for (let v = 0; v < count; v++) {
    const [x, y, z] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
    const up = normals[v * 3 + 1];
    const mottling = Math.sin(x * 5.1 + z * 2.3) * Math.sin(y * 4.3 - z * 3.7) * Math.sin(z * 6.1 + x * 3.1);
    const shade = (0.92 + 0.1 * mottling) * (0.86 + 0.14 * up);
    // The belly of an upright animal faces forwards.
    const back = up * Math.cos(pitch) - normals[v * 3 + 2] * Math.sin(pitch);
    const below = Math.min(1, Math.max(0, (0.05 - back) / 0.6));
    let patterned = 0;
    palette.forEach((entry, s) => {
      const weight = surfaceWeights[v * palette.length + s];
      if (weight === 0) return;
      // A narrow edge keeps the middle of the usual gradient, so that the line lies where the colours used to meet.
      const low = entry.edge === 0.6 ? below : Math.min(1, Math.max(0, 0.5 + (below - 0.5) * (0.6 / entry.edge)));
      for (let c = 0; c < 3; c++) paint.colors[v * 3 + c] += (entry.top[c] + (entry.under[c] - entry.top[c]) * low) * weight * shade;
      if (!entry.pattern) return;
      // Light bellies stay free of stripes and spots.
      const share = weight * (entry.under === entry.top ? 1 : 1 - 0.8 * below);
      paint.patternMix[v * 4 + entry.pattern.channel] += share * entry.pattern.sign;
      patterned += weight;
      for (let c = 0; c < 3; c++) paint.patternColor[v * 3 + c] += entry.pattern.color[c] * weight * shade;
    });
    if (patterned > 0) for (let c = 0; c < 3; c++) paint.patternColor[v * 3 + c] /= patterned;
  }
  return paint;
}
