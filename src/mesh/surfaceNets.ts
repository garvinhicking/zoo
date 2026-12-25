import { SURFACE_IDS } from '../catalog';
import type { Skeleton } from '../skeleton/build';
import { CreatureField, type ActiveShapes } from './field';

export interface CreatureMesh {
  positions: Float32Array;
  normals: Float32Array;
  indices: Uint32Array;
  /** Four bone indices per vertex. */
  boneIndices: Uint8Array;
  boneWeights: Float32Array;
  /** One weight per entry of SURFACE_IDS and vertex. */
  surfaceWeights: Float32Array;
}

/** Thinner features could slip between the grid points and tear the mesh. */
export const MIN_RADIUS_IN_CELLS = 0.95;

/** Turns the distance field into a closed mesh with vertices spaced about `cell` metres. */
export function meshCreature(skeleton: Skeleton, cell: number): CreatureMesh {
  const field = new CreatureField(skeleton, cell * MIN_RADIUS_IN_CELLS);
  const { min, size } = gridBounds(skeleton, cell);
  const [nx, ny, nz] = size;
  const stepY = nx;
  const stepZ = nx * ny;
  const values = new Float32Array(nx * ny * nz);
  // Coarse grids need smaller blocks, or every block would touch most shapes.
  const BLOCK = cell > 0.07 ? 4 : 8;

  // Pass 1: sample the field, but only in blocks close to the surface.
  const blocks: { x: number; y: number; z: number; active: ActiveShapes }[] = [];
  const half = BLOCK / 2;
  const reach = Math.sqrt(3) * (half + 1) * cell;
  for (let bz = 0; bz < nz; bz += BLOCK) {
    for (let by = 0; by < ny; by += BLOCK) {
      for (let bx = 0; bx < nx; bx += BLOCK) {
        const cx = min[0] + (bx + half) * cell;
        const cy = min[1] + (by + half) * cell;
        const cz = min[2] + (bz + half) * cell;
        const center = field.distance(cx, cy, cz);
        const near = Math.abs(center) <= reach * 1.5;
        const active = near ? field.activeShapes(cx, cy, cz, reach) : undefined;
        if (active) blocks.push({ x: bx, y: by, z: bz, active });
        for (let z = bz; z < Math.min(bz + BLOCK, nz); z++) {
          for (let y = by; y < Math.min(by + BLOCK, ny); y++) {
            for (let x = bx; x < Math.min(bx + BLOCK, nx); x++) {
              values[x + y * stepY + z * stepZ] = active
                ? field.distance(min[0] + x * cell, min[1] + y * cell, min[2] + z * cell, active)
                : center;
            }
          }
        }
      }
    }
  }

  // Pass 2: one vertex per cell that the surface crosses.
  const vertexAt = new Int32Array(values.length).fill(-1);
  const cells: number[] = [];
  const cellBlocks: number[] = [];
  const positions: number[] = [];
  const corners = [0, 1, stepY, stepY + 1, stepZ, stepZ + 1, stepZ + stepY, stepZ + stepY + 1];
  const edges = [0, 1, 2, 3, 4, 5, 6, 7, 0, 2, 1, 3, 4, 6, 5, 7, 0, 4, 1, 5, 2, 6, 3, 7];
  blocks.forEach((block, b) => {
    for (let z = block.z; z < Math.min(block.z + BLOCK, nz - 1); z++) {
      for (let y = block.y; y < Math.min(block.y + BLOCK, ny - 1); y++) {
        for (let x = block.x; x < Math.min(block.x + BLOCK, nx - 1); x++) {
          const at = x + y * stepY + z * stepZ;
          let inside = 0;
          for (let c = 0; c < 8; c++) if (values[at + corners[c]] < 0) inside++;
          if (inside === 0 || inside === 8) continue;
          let sx = 0;
          let sy = 0;
          let sz = 0;
          let count = 0;
          for (let e = 0; e < 24; e += 2) {
            const a = edges[e];
            const c = edges[e + 1];
            const va = values[at + corners[a]];
            const vc = values[at + corners[c]];
            if (va < 0 === vc < 0) continue;
            const t = va / (va - vc);
            sx += (a & 1) + ((c & 1) - (a & 1)) * t;
            sy += ((a >> 1) & 1) + (((c >> 1) & 1) - ((a >> 1) & 1)) * t;
            sz += (a >> 2) + ((c >> 2) - (a >> 2)) * t;
            count++;
          }
          vertexAt[at] = cells.length;
          cells.push(at);
          cellBlocks.push(b);
          positions.push(
            min[0] + (x + sx / count) * cell,
            min[1] + (y + sy / count) * cell,
            min[2] + (z + sz / count) * cell,
          );
        }
      }
    }
  });

  // Pass 3: one quad per grid edge that the surface crosses.
  const indices: number[] = [];
  const axes = [1, stepY, stepZ];
  for (const at of cells) {
    for (let axis = 0; axis < 3; axis++) {
      const startsInside = values[at] < 0;
      if (startsInside === values[at + axes[axis]] < 0) continue;
      const u = axes[(axis + 1) % 3];
      const v = axes[(axis + 2) % 3];
      const a = vertexAt[at];
      const b = vertexAt[at - u];
      const c = vertexAt[at - u - v];
      const d = vertexAt[at - v];
      if (startsInside) indices.push(a, b, c, a, c, d);
      else indices.push(a, c, b, a, d, c);
    }
  }

  // Pass 4: normals, bone weights and surface weights.
  const count = cells.length;
  const mesh: CreatureMesh = {
    positions: new Float32Array(positions),
    normals: new Float32Array(count * 3),
    indices: new Uint32Array(indices),
    boneIndices: new Uint8Array(count * 4),
    boneWeights: new Float32Array(count * 4),
    surfaceWeights: new Float32Array(count * SURFACE_IDS.length),
  };
  const e = cell * 0.5;
  for (let i = 0; i < count; i++) {
    const { active } = blocks[cellBlocks[i]];
    const x = positions[i * 3];
    const y = positions[i * 3 + 1];
    const z = positions[i * 3 + 2];
    const n0 = field.distance(x + e, y - e, z - e, active);
    const n1 = field.distance(x - e, y - e, z + e, active);
    const n2 = field.distance(x - e, y + e, z - e, active);
    const n3 = field.distance(x + e, y + e, z + e, active);
    const gx = n0 - n1 - n2 + n3;
    const gy = -n0 - n1 + n2 + n3;
    const gz = -n0 + n1 - n2 + n3;
    const length = Math.hypot(gx, gy, gz) || 1;
    mesh.normals[i * 3] = gx / length;
    mesh.normals[i * 3 + 1] = gy / length;
    mesh.normals[i * 3 + 2] = gz / length;
    field.weights(x, y, z, active, i, mesh.boneIndices, mesh.boneWeights, mesh.surfaceWeights);
  }
  return mesh;
}

function gridBounds(skeleton: Skeleton, cell: number): { min: number[]; size: number[] } {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (const s of skeleton.shapes) {
    const points = s.kind === 'capsule' ? [s.from, s.to] : [s.center];
    const radius = Math.max(...s.radii, cell);
    for (const p of points) {
      for (let a = 0; a < 3; a++) {
        min[a] = Math.min(min[a], p[a] - radius);
        max[a] = Math.max(max[a], p[a] + radius);
      }
    }
  }
  min[1] = 0;
  const margin = 2.5 * cell;
  const size = min.map((lo, a) => {
    min[a] = lo - margin;
    return Math.ceil((max[a] + margin - min[a]) / cell) + 1;
  });
  return { min, size };
}
