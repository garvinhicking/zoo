import type { PotatoPoser } from '../src/potato/poser';
import type { PotatoBuild } from '../src/potato/skin';
import type { Terrain } from '../src/scenery/terrain';

/** Where the skin of a posed creature is deepest in the ground (negative) or how high it hovers, by the piece that is lowest. Looks at every `step`th point. */
export function lowestSkin(build: PotatoBuild, poser: PotatoPoser, terrain: Terrain, ground: number, step = 5): { y: number; piece: string } {
  const { bones, pieces } = build.skeleton;
  const rows = bones.map(({ rest }, i) => {
    const { x, y, z, w } = poser.worldRotation[i];
    const p = poser.worldPosition[i];
    const m = [1 - 2 * (y * y + z * z), 2 * (x * y - z * w), 2 * (x * z + y * w), 2 * (x * y + z * w), 1 - 2 * (x * x + z * z), 2 * (y * z - x * w), 2 * (x * z - y * w), 2 * (y * z + x * w), 1 - 2 * (x * x + y * y)];
    return { m, t: [p.x - (m[0] * rest[0] + m[1] * rest[1] + m[2] * rest[2]), p.y - (m[3] * rest[0] + m[4] * rest[1] + m[5] * rest[2]), p.z - (m[6] * rest[0] + m[7] * rest[1] + m[8] * rest[2])] };
  });
  const base = terrain.base(ground);
  let low = { y: Infinity, piece: '' };
  for (const [{ positions, boneIndices, boneWeights }, owners] of [[build.mesh, build.owners], [build.details, build.detailOwners]] as const) {
    for (let v = 0; v < positions.length / 3; v += step) {
      const [px, py, pz] = [positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]];
      let [x, y, z] = [0, 0, 0];
      for (let k = 0; k < 4; k++) {
        const weight = boneWeights[v * 4 + k];
        if (weight === 0) continue;
        const { m, t } = rows[boneIndices[v * 4 + k]];
        x += weight * (m[0] * px + m[1] * py + m[2] * pz + t[0]);
        y += weight * (m[3] * px + m[4] * py + m[5] * pz + t[1]);
        z += weight * (m[6] * px + m[7] * py + m[8] * pz + t[2]);
      }
      const high = y - (terrain.flat ? 0 : terrain.height(x, z + ground) - base);
      if (high < low.y) low = { y: high, piece: `${pieces[owners[v]].def.kind} ${pieces[owners[v]].id}` };
    }
  }
  return low;
}
