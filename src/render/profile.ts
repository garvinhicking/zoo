import { Matrix3, Matrix4 } from 'three';
import type { MotionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { SURFACE_IDS, type Selection, type SurfaceId } from '../catalog';
import type { MeshSuccess } from '../worker/meshJob';

/** Flat picture of an animal seen from its left side, facing left. */
export interface Profile {
  width: number;
  height: number;
  /** RGBA, transparent around the animal. */
  pixels: Uint8ClampedArray<ArrayBuffer>;
  /** World coordinates of the upper left corner: the position along the body and the height. */
  front: number;
  top: number;
}

const FLAT: Record<SurfaceId, readonly [number, number, number]> = {
  elephantSkin: [158, 152, 148],
  elephantTrunk: [158, 152, 148],
  dogFur: [190, 122, 62],
  dogLip: [84, 58, 46],
  dogNose: [38, 34, 38],
  mouthInside: [140, 52, 62],
};
const OUTLINE = [58, 48, 44] as const;
/** Everything on the far side of the body is darker, which separates the legs. */
const FAR_SIDE = 0.74;
/** Depth difference in metres that counts as an edge. */
const EDGE = 0.09;
/** Standing with legs apart, so that all four are visible; eyes and mouth are open. */
const POSE: MotionState = {
  time: 1,
  phase: 0,
  walk: 1,
  ground: 0,
  still: { feet: { legFrontLeft: 0.3, legFrontRight: -0.38, legHindLeft: -0.3, legHindRight: 0.38 }, ears: 20 },
};

/** Draws the animal once without any help from the graphics card. */
export function drawProfile(data: MeshSuccess, selection: Selection, pixelsPerMetre: number): Profile {
  const { skeleton, mesh, details } = data;
  const poser = new Poser(skeleton, selection);
  poser.update(POSE);
  const bodyCount = mesh.positions.length / 3;
  const count = bodyCount + details.bones.length;
  const { positions, normals } = skin(data, poser, count);

  let [front, back, top, bottom] = [-Infinity, Infinity, -Infinity, Infinity];
  for (let v = 0; v < count; v++) {
    front = Math.max(front, positions[v * 3 + 2]);
    back = Math.min(back, positions[v * 3 + 2]);
    top = Math.max(top, positions[v * 3 + 1]);
    bottom = Math.min(bottom, positions[v * 3 + 1]);
  }
  const line = Math.max(1, Math.round(pixelsPerMetre / 95));
  const margin = (line + 2) / pixelsPerMetre;
  front += margin;
  top += margin;
  const width = Math.ceil((front - back + margin) * pixelsPerMetre);
  const height = Math.ceil((top - bottom + margin) * pixelsPerMetre);

  // Pass 1: remember the nearest triangle per pixel.
  const depth = new Float32Array(width * height).fill(-Infinity);
  const owner = new Int32Array(width * height).fill(-1);
  const shareB = new Float32Array(width * height);
  const shareC = new Float32Array(width * height);
  const bodyTriangles = mesh.indices.length / 3;
  const triangles = bodyTriangles + details.indices.length / 3;
  const corner = (t: number, k: number) =>
    t < bodyTriangles ? mesh.indices[t * 3 + k] : details.indices[(t - bodyTriangles) * 3 + k] + bodyCount;
  for (let t = 0; t < triangles; t++) {
    const [a, b, c] = [corner(t, 0) * 3, corner(t, 1) * 3, corner(t, 2) * 3];
    const ax = (front - positions[a + 2]) * pixelsPerMetre;
    const ay = (top - positions[a + 1]) * pixelsPerMetre;
    const bx = (front - positions[b + 2]) * pixelsPerMetre;
    const by = (top - positions[b + 1]) * pixelsPerMetre;
    const cx = (front - positions[c + 2]) * pixelsPerMetre;
    const cy = (top - positions[c + 1]) * pixelsPerMetre;
    const area = (bx - ax) * (cy - ay) - (cx - ax) * (by - ay);
    if (area === 0) continue;
    const x1 = Math.min(width - 1, Math.floor(Math.max(ax, bx, cx)));
    const y1 = Math.min(height - 1, Math.floor(Math.max(ay, by, cy)));
    for (let y = Math.max(0, Math.ceil(Math.min(ay, by, cy))); y <= y1; y++) {
      for (let x = Math.max(0, Math.ceil(Math.min(ax, bx, cx))); x <= x1; x++) {
        const wb = ((x - ax) * (cy - ay) - (cx - ax) * (y - ay)) / area;
        const wc = ((bx - ax) * (y - ay) - (x - ax) * (by - ay)) / area;
        if (wb < 0 || wc < 0 || wb + wc > 1) continue;
        const near = positions[a] * (1 - wb - wc) + positions[b] * wb + positions[c] * wc;
        const at = y * width + x;
        if (near <= depth[at]) continue;
        depth[at] = near;
        owner[at] = t;
        shareB[at] = wb;
        shareC[at] = wc;
      }
    }
  }

  // Pass 2: one flat colour per pixel, then lines at every edge.
  const farBones = Uint8Array.from(skeleton.bones, ({ name }) => (/Right\./.test(name) ? 1 : 0));
  const pixels = new Uint8ClampedArray(width * height * 4);
  const stride = SURFACE_IDS.length;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const at = y * width + x;
      if (isEdge(depth, width, height, x, y, line)) {
        pixels.set(OUTLINE, at * 4);
        pixels[at * 4 + 3] = 255;
        continue;
      }
      const t = owner[at];
      if (t < 0) continue;
      const [a, b, c] = [corner(t, 0), corner(t, 1), corner(t, 2)];
      const wb = shareB[at];
      const wc = shareC[at];
      const wa = 1 - wb - wc;
      let color: readonly number[];
      let bone: number;
      let tone = 1;
      if (t < bodyTriangles) {
        let best = 0;
        let most = -1;
        let second = 0;
        let next = 0;
        for (let s = 0; s < stride; s++) {
          const share = mesh.surfaceWeights[a * stride + s] * wa + mesh.surfaceWeights[b * stride + s] * wb + mesh.surfaceWeights[c * stride + s] * wc;
          if (share > most) {
            [second, next] = [best, most];
            [best, most] = [s, share];
          } else if (share > next) {
            [second, next] = [s, share];
          }
        }
        const main = FLAT[SURFACE_IDS[best]];
        // One band of mixed colour softens the step from skin to fur.
        const other = next > 0.4 ? FLAT[SURFACE_IDS[second]] : main;
        color = [(main[0] + other[0]) / 2, (main[1] + other[1]) / 2, (main[2] + other[2]) / 2];
        bone = mesh.boneIndices[a * 4];
        const up = normals[a * 3 + 1] * wa + normals[b * 3 + 1] * wb + normals[c * 3 + 1] * wc;
        tone = up > 0.62 ? 1.1 : up < -0.3 ? 0.84 : 1;
      } else {
        const v = (a - bodyCount) * 3;
        color = [srgb(details.colors[v]), srgb(details.colors[v + 1]), srgb(details.colors[v + 2])];
        bone = details.bones[a - bodyCount];
      }
      if (farBones[bone]) tone *= FAR_SIDE;
      pixels[at * 4] = color[0] * tone;
      pixels[at * 4 + 1] = color[1] * tone;
      pixels[at * 4 + 2] = color[2] * tone;
      pixels[at * 4 + 3] = 255;
    }
  }
  return { width, height, pixels, front, top };
}

/** Lines lie on the side that is further away, so that near parts keep their full shape. */
function isEdge(depth: Float32Array, width: number, height: number, x: number, y: number, line: number): boolean {
  const own = depth[y * width + x];
  for (let dy = -line; dy <= line; dy += line) {
    for (let dx = -line; dx <= line; dx += line) {
      const nx = x + dx;
      const ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
      if (depth[ny * width + nx] - own > EDGE) return true;
    }
  }
  return false;
}

function srgb(linear: number): number {
  return 255 * (linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055);
}

/** Moves all vertices into the pose, the same way the graphics card would. */
function skin({ skeleton, mesh, details }: MeshSuccess, poser: Poser, count: number) {
  const matrices = skeleton.bones.map(({ rest }, i) =>
    new Matrix4()
      .makeRotationFromQuaternion(poser.worldRotation[i])
      .setPosition(poser.worldPosition[i])
      .multiply(new Matrix4().makeTranslation(-rest[0], -rest[1], -rest[2])),
  );
  const moves = matrices.map((m) => m.elements);
  const turns = matrices.map((m) => new Matrix3().setFromMatrix4(m).elements);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const add = (p: Float32Array, n: Float32Array, from: number, to: number, bone: number, weight: number) => {
    const m = moves[bone];
    const r = turns[bone];
    const [x, y, z] = [p[from], p[from + 1], p[from + 2]];
    const [u, v, w] = [n[from], n[from + 1], n[from + 2]];
    for (let k = 0; k < 3; k++) {
      positions[to + k] += weight * (m[k] * x + m[4 + k] * y + m[8 + k] * z + m[12 + k]);
      normals[to + k] += weight * (r[k] * u + r[3 + k] * v + r[6 + k] * w);
    }
  };
  const body = mesh.positions.length / 3;
  for (let i = 0; i < body; i++) {
    for (let k = 0; k < 4; k++) {
      const weight = mesh.boneWeights[i * 4 + k];
      if (weight > 0) add(mesh.positions, mesh.normals, i * 3, i * 3, mesh.boneIndices[i * 4 + k], weight);
    }
  }
  details.bones.forEach((bone, i) => add(details.positions, details.normals, i * 3, (body + i) * 3, bone, 1));
  return { positions, normals };
}
