import { SURFACE_IDS, type SurfaceId } from '../catalog';
import type { CreatureMesh } from './surfaceNets';

const PALETTE: Record<SurfaceId, number> = {
  elephantSkin: 0x918a83,
  elephantTrunk: 0x8d8680,
  dogFur: 0xa56a38,
  dogLip: 0x3d2a22,
  dogNose: 0x1b191b,
  mouthInside: 0x5e2329,
};

/** Converts an sRGB hex colour to linear RGB. */
export function linearRgb(hex: number): [number, number, number] {
  const channel = (shift: number) => {
    const c = ((hex >> shift) & 255) / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  return [channel(16), channel(8), channel(0)];
}

/** Surface colours with soft mottling and darker undersides. */
export function bodyColors({ positions, normals, surfaceWeights }: CreatureMesh): Float32Array {
  const palette = SURFACE_IDS.map((id) => linearRgb(PALETTE[id]));
  const colors = new Float32Array(positions.length);
  for (let v = 0; v * 3 < positions.length; v++) {
    const [x, y, z] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
    const mottling = Math.sin(x * 5.1 + z * 2.3) * Math.sin(y * 4.3 - z * 3.7) * Math.sin(z * 6.1 + x * 3.1);
    const shade = (0.92 + 0.1 * mottling) * (0.86 + 0.14 * normals[v * 3 + 1]);
    for (let s = 0; s < palette.length; s++) {
      const weight = surfaceWeights[v * palette.length + s] * shade;
      for (let c = 0; c < 3; c++) colors[v * 3 + c] += palette[s][c] * weight;
    }
  }
  return colors;
}
