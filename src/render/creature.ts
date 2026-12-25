import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  Group,
  SkinnedMesh,
} from 'three';
import { DATA_MATRICES, type SoftBody } from '../animation/softBody';
import type { Poser } from '../animation/poser';
import { SURFACE_IDS, type SurfaceId } from '../catalog';
import type { MeshSuccess } from '../worker/meshJob';
import type { Tissue } from '../mesh/tissue';
import type { CreatureMaterials } from './materials';
import { AnimalBones } from './softSkin';

/** Channels of the shader attribute: skin, fur, trunk folds, moist areas. */
const MIX: Record<SurfaceId, readonly [number, number, number, number]> = {
  elephantSkin: [1, 0, 0, 0],
  elephantTrunk: [1, 0, 1, 0],
  dogFur: [0, 1, 0, 0],
  dogLip: [0, 0, 0, 1],
  dogNose: [0, 0, 0, 1],
  mouthInside: [0, 0, 0, 1],
};

/** Geometry of one animal, shared by all of its copies. */
export class CreatureGeometry {
  readonly body = new BufferGeometry();
  /** Null in performance mode, where everything is drawn in a single call. */
  readonly details: BufferGeometry | null;
  readonly triangles: number;

  constructor(
    readonly data: MeshSuccess,
    highQuality: boolean,
  ) {
    const { mesh, colors, details } = data;
    const count = details.bones.length;
    const boneIndices = new Uint8Array(count * 4);
    const boneWeights = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      boneIndices[i * 4] = details.bones[i];
      boneWeights[i * 4] = 1;
    }
    this.triangles = (mesh.indices.length + details.indices.length) / 3;

    if (highQuality) {
      fill(this.body, mesh.positions, mesh.normals, colors, mesh.boneIndices, mesh.boneWeights, mesh.indices);
      addTissue(this.body, data.tissue, 0, true);
      this.body.setAttribute('surfaceMix', new BufferAttribute(surfaceMix(mesh.surfaceWeights), 4));
      this.details = new BufferGeometry();
      fill(this.details, details.positions, details.normals, details.colors, boneIndices, boneWeights, details.indices);
      this.details.setAttribute('gloss', new BufferAttribute(details.gloss, 1));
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

function surfaceMix(weights: Float32Array): Float32Array {
  const stride = SURFACE_IDS.length;
  const mix = new Float32Array((weights.length / stride) * 4);
  for (let v = 0; v * stride < weights.length; v++) {
    for (let s = 0; s < stride; s++) {
      const channels = MIX[SURFACE_IDS[s]];
      for (let c = 0; c < 4; c++) mix[v * 4 + c] += channels[c] * weights[v * stride + s];
    }
  }
  return mix;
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
      if (shadows && shape === geometry.body && materials.bodyDepth) mesh.customDepthMaterial = materials.bodyDepth;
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
    this.bones[0].position.y += poser.rootOffset;
    if (ears) this.earTips.forEach((tip, i) => tip?.rotateZ(i === 0 ? ears[i] : -ears[i]));
  }

  dispose(): void {
    this.boneSet.dispose();
    this.group.removeFromParent();
  }
}
