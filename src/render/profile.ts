import { LEGS_APART, motionState, type Motion, type MotionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { SWAY_TEXEL, SoftBody } from '../animation/softBody';
import { boneTransforms } from '../animation/transforms';
import { patternAt, surfaceOf } from '../catalog';
import { deformVertex, pullHair, type Point } from '../mesh/deform';
import { LEVEL, type Terrain } from '../scenery/terrain';
import type { Skeleton } from '../skeleton/build';
import type { View } from '../view/camera';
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

/** Ground on which the animal stands in the picture. */
export interface Standpoint {
  terrain: Terrain;
  travel: number;
  motion?: Motion;
}

export const OUTLINE = [58, 48, 44] as const;
/** Everything on the far side of the body is darker, which separates the legs. */
export const FAR_SIDE = 0.74;
/** Difference between two tones of hair, of 255. */
export const HAIR_TONE = 22;
/** Thickness of the outline in metres. */
export const LINE_WIDTH = 1 / 95;
/** Depth difference in metres that counts as an edge. */
export const EDGE = 0.09;
/** Standing with legs apart, so that all four are visible; eyes and mouth are open. */
const STANDING: MotionState = motionState('walk', { time: 1, still: { feet: LEGS_APART, ears: 20 } });
/** Most telling moment of every motion that does not simply stand on its feet. */
const MOMENTS: Partial<Record<Motion, Partial<MotionState>>> = {
  trot: { phase: 0.96 }, gallop: { phase: 0.36 }, race: { phase: 0.38 }, jump: { phase: 0.68 }, stumble: { phase: 1.42 }, roll: { turn: 0.9 }, fall: { phase: 0.45 },
  fly: { phase: 0.1, beat: 0.35 }, hover: { time: 1.6 }, swim: { phase: 0.1 }, dive: { phase: 0.17 },
};

/** The same moment every time, so that the picture does not change while the pause lasts. */
export function pausedState(motion: Motion): MotionState {
  const moment = MOMENTS[motion];
  return moment ? motionState(motion, { time: 1, ...moment }) : STANDING;
}

/** Whether the picture shows another pose than standing. */
export const isPosed = (motion: Motion): boolean => MOMENTS[motion] !== undefined;

/** How the camera would follow the animal into that moment. */
export function pausedView(skeleton: Skeleton, { terrain, travel, motion = 'stand' }: Standpoint, view: View): View {
  const poser = new Poser(skeleton, terrain);
  poser.update({ ...pausedState(motion), ground: travel });
  const { carry, figure } = poser;
  return { ...view, target: view.target.clone().add(carry), distance: view.distance * figure.room };
}

/** Draws the animal once without any help from the graphics card. */
export function drawProfile(data: MeshSuccess, pixelsPerMetre: number, { terrain, travel, motion = 'stand' }: Standpoint = { terrain: LEVEL, travel: 0 }): Profile {
  const { skeleton, mesh, details } = data;
  const poser = new Poser(skeleton, terrain);
  const pose = { ...pausedState(motion), ground: travel };
  poser.update(pose);
  const soft = new SoftBody(skeleton);
  soft.update(poser, pose);
  const bodyCount = mesh.positions.length / 3;
  const count = bodyCount + details.bones.length;
  const { positions, normals } = skin(data, poser, soft, count);

  let [front, back, top, bottom] = [-Infinity, Infinity, -Infinity, Infinity];
  for (let v = 0; v < count; v++) {
    front = Math.max(front, positions[v * 3 + 2]);
    back = Math.min(back, positions[v * 3 + 2]);
    top = Math.max(top, positions[v * 3 + 1]);
    bottom = Math.min(bottom, positions[v * 3 + 1]);
  }
  const line = Math.max(1, Math.round(pixelsPerMetre * LINE_WIDTH));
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
  const farBones = farSide(skeleton);
  const pixels = new Uint8ClampedArray(width * height * 4);
  const stride = skeleton.surfaces.length;
  const flat = skeleton.surfaces.map((id) => {
    const { color, under = color, pattern } = surfaceOf(id);
    return { top: rgb(color), under: rgb(under), pattern: pattern && { kind: pattern.kind, color: rgb(pattern.color) } };
  });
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
        const main = flat[best];
        // One band of mixed colour softens the step from skin to fur.
        const other = next > 0.4 ? flat[second] : main;
        bone = mesh.boneIndices[a * 4];
        const up = normals[a * 3 + 1] * wa + normals[b * 3 + 1] * wb + normals[c * 3 + 1] * wc;
        tone = up > 0.62 ? 1.1 : up < -0.3 ? 0.84 : 1;
        const ahead = normals[a * 3 + 2] * wa + normals[b * 3 + 2] * wb + normals[c * 3 + 2] * wc;
        const back = up * Math.cos(skeleton.pitch) - ahead * Math.sin(skeleton.pitch);
        const side = back < -0.12 ? 'under' : 'top';
        color = mix(main[side], other[side]);
        if (main.pattern && (back > -0.3 || main.under === main.top)) {
          const at = (k: number) => mesh.positions[a * 3 + k] * wa + mesh.positions[b * 3 + k] * wb + mesh.positions[c * 3 + k] * wc;
          if (patternAt(main.pattern.kind, at(0), at(1), at(2)) > 0.5) color = main.pattern.color;
        }
      } else {
        const v = (a - bodyCount) * 3;
        color = [0, 1, 2].map((k) => srgb(details.colors[v + k]));
        // Locks of many shades become a few flat tones.
        const light = Math.max(...color, 1);
        if (details.gloss[v / 3] < 0) color = color.map((c) => (c * Math.max(1, Math.round(light / HAIR_TONE)) * HAIR_TONE) / light);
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

/** 1 for every bone on the right side of the body, which is the far one in the picture. */
export const farSide = ({ bones }: Skeleton, turned = false): Uint8Array => Uint8Array.from(bones, ({ name }) => ((turned ? /Left\./ : /Right\./).test(name) ? 1 : 0));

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

const rgb = (hex: number): readonly number[] => [(hex >> 16) & 255, (hex >> 8) & 255, hex & 255];
const mix = (a: readonly number[], b: readonly number[]): readonly number[] => (a === b ? a : a.map((v, i) => (v + b[i]) / 2));

/** Linear share of light as a value of 255 on the screen. */
export function srgb(linear: number): number {
  return 255 * (linear <= 0.0031308 ? linear * 12.92 : 1.055 * linear ** (1 / 2.4) - 0.055);
}

/** Moves all vertices into the pose, the same way the graphics card would. */
function skin({ skeleton, mesh, details, tissue }: MeshSuccess, poser: Poser, soft: SoftBody, count: number) {
  const bones = boneTransforms(skeleton, poser);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const body = mesh.positions.length / 3;
  const read = (a: Float32Array, i: number): Point => [a[i * 3], a[i * 3 + 1], a[i * 3 + 2]];
  for (let v = 0; v < body; v++) {
    const result = deformVertex(tissue, v, read(mesh.positions, v), read(mesh.normals, v), soft.data, (p, w) => bones.blend(mesh, v, p, w));
    positions.set(result.position, v * 3);
    normals.set(result.normal, v * 3);
  }
  for (let i = 0; i < details.bones.length; i++) {
    const p = bones.blend(details, i, pullHair(details, i, read(details.positions, i), soft.data), 1);
    for (let s = 0; s < 2; s++) for (let k = 0; k < 3; k++) p[k] += soft.data[(SWAY_TEXEL + s) * 4 + k] * details.sway[i * 2 + s];
    positions.set(p, (body + i) * 3);
    normals.set(bones.blend(details, i, read(details.normals, i), 0), (body + i) * 3);
  }
  return { positions, normals };
}
