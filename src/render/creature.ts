import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  Group,
  SkinnedMesh,
} from 'three';
import { DATA_MATRICES, type SoftBody } from '../animation/softBody';
import type { Poser } from '../animation/poser';
import type { Squish } from '../animation/squish';
import { surfaceOf, type SurfaceId, type SurfaceKind } from '../catalog';
import type { MeshSuccess } from '../worker/meshJob';
import { packInk } from './flatInk';
import type { Paint } from '../mesh/colors';
import type { Tissue } from '../mesh/tissue';
import type { CreatureMaterials } from './materials';
import { farSide, srgb } from './profile';
import { AnimalBones } from './softSkin';

/** Channels of the shader attributes: skin, fur, folds, moist areas and scales, feathers. */
const MIX: Record<SurfaceKind, readonly [number, number, number, number, number, number]> = {
  skin: [1, 0, 0, 0, 0, 0],
  // Plain skin without wrinkles: whatever is missing to 1 stays smooth.
  soft: [0, 0, 0, 0, 0, 0],
  folds: [1, 0, 1, 0, 0, 0],
  fur: [0, 1, 0, 0, 0, 0],
  wet: [0, 0, 0, 1, 0, 0],
  // Damp skin of a frog or a dolphin: a soft sheen instead of a mirror.
  moist: [0.2, 0, 0, 0.45, 0, 0],
  smooth: [0, 0, 0, 1, 0, 0],
  scales: [0, 0, 0, 0, 1, 0],
  feathers: [0, 0, 0, 0, 0, 1],
};

/** How an animal is drawn: in one of the two 3D modes or in the flat style of the 2D mode. */
export type Look = 'highQuality' | 'performance' | 'flat';

/** Geometry of one animal, shared by all of its copies. */
export class CreatureGeometry {
  readonly body = new BufferGeometry();
  /** Only in high quality; everything else is drawn in a single call. */
  readonly details: BufferGeometry | null;
  readonly triangles: number;

  constructor(
    readonly data: MeshSuccess,
    look: Look,
    /** Stands the other way round, so that the flat style sees its right side. */
    private readonly turned = false,
  ) {
    const { mesh, paint, details, skeleton } = data;
    const { colors } = paint;
    const count = details.bones.length;
    const { boneIndices, boneWeights } = details;
    this.triangles = (mesh.indices.length + details.indices.length) / 3;

    if (look === 'highQuality') {
      fill(this.body, mesh.positions, mesh.normals, colors, mesh.boneIndices, mesh.boneWeights, mesh.indices);
      addTissue(this.body, data.tissue, 0, true);
      const [mix, more] = surfaceMix(mesh.surfaceWeights, skeleton.surfaces);
      this.body.setAttribute('surfaceMix', new BufferAttribute(mix, 4));
      this.body.setAttribute('surfaceMore', new BufferAttribute(more, 2));
      addPattern(this.body, paint, 0);
      this.details = new BufferGeometry();
      fill(this.details, details.positions, details.normals, details.colors, boneIndices, boneWeights, details.indices);
      this.details.setAttribute('gloss', new BufferAttribute(details.gloss, 1));
      this.details.setAttribute('sway', new BufferAttribute(details.sway, 2));
      this.details.setAttribute('hair', new BufferAttribute(details.hair, 4));
      this.details.setAttribute('hairGuard', new BufferAttribute(details.guard, 3));
      // No folds and muscles in here.
      for (const [name, size] of [['fold', 4], ['muscles', 4], ['muscleSlopeA', 3]] as const) this.details.setAttribute(name, new BufferAttribute(new Uint8Array(count * size), size));
      return;
    }
    this.details = null;
    const first = mesh.positions.length / 3;
    fill(
      this.body,
      joinFloats(mesh.positions, details.positions),
      joinFloats(mesh.normals, details.normals),
      joinFloats(colors, details.colors),
      Uint8Array.from([...mesh.boneIndices, ...boneIndices]),
      joinFloats(mesh.boneWeights, boneWeights),
      Uint32Array.from([...mesh.indices, ...details.indices.map((i) => i + first)]),
    );
    addTissue(this.body, data.tissue, count, false);
    this.body.setAttribute('sway', new BufferAttribute(joinFloats(data.tissue.sway, details.sway), 2));
    this.body.setAttribute('hair', new BufferAttribute(joinFloats(new Float32Array(first * 4), details.hair), 4));
    this.body.setAttribute('hairGuard', new BufferAttribute(joinFloats(new Float32Array(first * 3), details.guard), 3));
    if (look === 'flat') this.addInk();
    else addPattern(this.body, paint, count);
  }

  /** Replaces the painted colours by weights of plain ones, see `packInk`. */
  private addInk(): void {
    const { body, data: { mesh, details, skeleton } } = this;
    const first = mesh.positions.length / 3;
    const count = details.bones.length;
    const { weights, slots } = packInk(mesh.surfaceWeights, skeleton.surfaces.length, mesh.indices);
    const ink = joinFloats(weights, new Float32Array(count * 4));
    const inkSlot = new Uint8Array(slots.length + count * 4);
    inkSlot.set(slots);
    // Whether it lies on the far side, and 0 for skin, 1 for a detail or 2 for hair.
    const mark = new Uint8Array((first + count) * 2);
    const far = farSide(skeleton, this.turned);
    for (let v = 0; v < first; v++) mark[v * 2] = far[mesh.boneIndices[v * 4]];
    for (let i = 0; i < count; i++) {
      const v = first + i;
      for (let c = 0; c < 3; c++) ink[v * 4 + c] = srgb(details.colors[i * 3 + c]) / 255;
      mark[v * 2] = far[details.bones[i]];
      mark[v * 2 + 1] = details.gloss[i] < 0 ? 2 : 1;
    }
    body.deleteAttribute('color');
    body.setAttribute('ink', new BufferAttribute(ink, 4));
    body.setAttribute('inkSlot', new BufferAttribute(inkSlot, 4));
    body.setAttribute('mark', new BufferAttribute(mark, 2));
  }

  /**
   * Skin or details have been kneaded: sends the places and normals of the given points to the GPU again. Ranges name
   * the first and the last point; without any, everything is sent.
   */
  reshape(skin: readonly [number, number] | null, details: readonly [number, number] | null): void {
    const { mesh, details: detail } = this.data;
    const send = (geometry: BufferGeometry, name: 'position' | 'normal', values: Float32Array, offset: number, [first, last]: readonly [number, number]) => {
      const attribute = geometry.getAttribute(name) as BufferAttribute;
      const target = attribute.array as Float32Array;
      // In high quality the geometry shows the very arrays of the animal.
      if (target !== values) target.set(values.subarray(first * 3, last * 3 + 3), (offset + first) * 3);
      attribute.addUpdateRange((offset + first) * 3, (last - first + 1) * 3);
      attribute.needsUpdate = true;
    };
    const first = mesh.positions.length / 3;
    if (skin) {
      send(this.body, 'position', mesh.positions, 0, skin);
      send(this.body, 'normal', mesh.normals, 0, skin);
    }
    if (details && detail.positions.length > 0) {
      send(this.details ?? this.body, 'position', detail.positions, this.details ? 0 : first, details);
      send(this.details ?? this.body, 'normal', detail.normals, this.details ? 0 : first, details);
    }
  }

  dispose(): void {
    this.body.dispose();
    this.details?.dispose();
  }
}

/** `extra` vertices without soft tissue follow after those of the body. */
function addTissue(geometry: BufferGeometry, tissue: Tissue, extra: number, fine: boolean): void {
  const add = (name: keyof Tissue, size: number) => {
    const values = extra > 0 ? joinFloats(tissue[name], new Float32Array(extra * size)) : tissue[name];
    geometry.setAttribute(name, new BufferAttribute(values, size));
  };
  add('fold', 4);
  add('muscles', 4);
  add('muscleSlopeA', 3);
  add('sway', 2);
  if (!fine) return;
  add('foldSlope', 3);
  add('muscleSlopeB', 3);
}

function addPattern(geometry: BufferGeometry, { patternColor, patternMix }: Paint, extra: number): void {
  geometry.setAttribute('patternColor', new BufferAttribute(joinFloats(patternColor, new Float32Array(extra * 3)), 3));
  geometry.setAttribute('patternMix', new BufferAttribute(joinFloats(patternMix, new Float32Array(extra * 4)), 4));
}

function joinFloats(a: Float32Array, b: Float32Array): Float32Array {
  const joined = new Float32Array(a.length + b.length);
  joined.set(a);
  joined.set(b, a.length);
  return joined;
}

function fill(
  geometry: BufferGeometry, positions: Float32Array, normals: Float32Array, colors: Float32Array,
  boneIndices: Uint8Array, boneWeights: Float32Array, indices: Uint32Array,
): void {
  geometry.setAttribute('position', new BufferAttribute(positions, 3));
  geometry.setAttribute('normal', new BufferAttribute(normals, 3));
  geometry.setAttribute('color', new BufferAttribute(colors, 3));
  geometry.setAttribute('skinIndex', new BufferAttribute(boneIndices.map((bone) => bone + DATA_MATRICES), 4));
  geometry.setAttribute('skinWeight', new BufferAttribute(boneWeights, 4));
  geometry.setIndex(new BufferAttribute(indices, 1));
}

/** Box around all skin that follows a bone, from the bone in its rest pose: middle and half size, six values each. Without any skin the size is -1. */
export function boxesOfBones({ mesh, details, skeleton: { bones } }: Pick<MeshSuccess, 'mesh' | 'details' | 'skeleton'>): Float32Array {
  const [min, max] = [new Float32Array(bones.length * 3).fill(Infinity), new Float32Array(bones.length * 3).fill(-Infinity)];
  for (const { positions, boneIndices, boneWeights } of [mesh, details]) {
    for (let i = 0; i < boneIndices.length; i++) {
      if (boneWeights[i] === 0) continue;
      const bone = boneIndices[i];
      for (let k = 0; k < 3; k++) {
        const at = positions[(i >> 2) * 3 + k] - bones[bone].rest[k];
        if (at < min[bone * 3 + k]) min[bone * 3 + k] = at;
        if (at > max[bone * 3 + k]) max[bone * 3 + k] = at;
      }
    }
  }
  const boxes = new Float32Array(bones.length * 6);
  for (let i = 0; i < min.length; i++) {
    const at = Math.floor(i / 3) * 6 + (i % 3);
    const used = max[i] >= min[i];
    boxes[at] = used ? (min[i] + max[i]) / 2 : 0;
    boxes[at + 3] = used ? (max[i] - min[i]) / 2 : -1;
  }
  return boxes;
}

/** Splits the kinds of all surfaces into one attribute of four and one of two values. */
function surfaceMix(weights: Float32Array, surfaces: readonly SurfaceId[]): [Float32Array, Float32Array] {
  const kinds = surfaces.map((id) => MIX[surfaceOf(id).kind]);
  const count = weights.length / kinds.length;
  const mix = new Float32Array(count * 4);
  const more = new Float32Array(count * 2);
  for (let v = 0; v < count; v++) {
    kinds.forEach((channels, s) => {
      const weight = weights[v * kinds.length + s];
      if (weight === 0) return;
      for (let c = 0; c < 4; c++) mix[v * 4 + c] += channels[c] * weight;
      for (let c = 0; c < 2; c++) more[v * 2 + c] += channels[4 + c] * weight;
    });
  }
  return [mix, more];
}

/** One visible animal. */
export class CreatureInstance {
  readonly group = new Group();
  private readonly bones: Bone[];
  private readonly boneSet: AnimalBones;
  private readonly earTips: (Bone | undefined)[];
  /** Resting height of each bone relative to its parent. */
  private readonly heights: number[];
  private readonly depths: number[];

  constructor(geometry: CreatureGeometry, materials: CreatureMaterials, soft: SoftBody, shadows: boolean) {
    const { bones } = geometry.data.skeleton;
    this.bones = bones.map(({ name, parent, rest }) => {
      const bone = new Bone();
      bone.name = name;
      const base = parent < 0 ? [0, 0, 0] : bones[parent].rest;
      bone.position.set(rest[0] - base[0], rest[1] - base[1], rest[2] - base[2]);
      return bone;
    });
    this.earTips = ['earLeft.tip', 'earRight.tip'].map((name) => this.bones.find((bone) => bone.name === name));
    this.heights = this.bones.map((bone) => bone.position.y);
    this.depths = this.bones.map((bone) => bone.position.z);
    bones.forEach(({ parent }, i) => {
      if (parent >= 0) this.bones[parent].add(this.bones[i]);
    });
    this.group.add(this.bones[0]);
    this.group.updateMatrixWorld(true);
    this.boneSet = new AnimalBones(this.bones, soft, this.bones[0]);

    for (const [shape, material] of [
      [geometry.body, materials.body],
      [geometry.details, materials.details],
    ] as const) {
      if (!shape) continue;
      const mesh = new SkinnedMesh(shape, material);
      mesh.bind(this.boneSet, this.group.matrixWorld);
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = shadows;
      const depth = shape === geometry.body ? materials.bodyDepth : materials.detailsDepth;
      if (shadows && depth) mesh.customDepthMaterial = depth;
      this.group.add(mesh);
    }
  }

  /** `ears` adds the swing of the ear tips, left and right. */
  apply(poser: Poser, ears: readonly [number, number] | null): void {
    for (let i = 0; i < this.bones.length; i++) {
      this.bones[i].quaternion.copy(poser.local[i]);
      this.bones[i].position.y = this.heights[i] + poser.slide[i];
      this.bones[i].position.z = this.depths[i] + poser.push[i];
    }
    this.bones[0].position.copy(poser.worldPosition[0]);
    if (ears) this.earTips.forEach((tip, i) => tip?.rotateZ(i === 0 ? ears[i] : -ears[i]));
  }

  /** Lets a rubber body stretch the bones of the next picture. */
  stretch(squish: Squish): void {
    this.boneSet.stretch = squish;
  }

  dispose(): void {
    this.boneSet.dispose();
    this.group.removeFromParent();
  }
}
