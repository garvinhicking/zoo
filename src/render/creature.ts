import {
  Bone,
  BufferAttribute,
  BufferGeometry,
  Group,
  Skeleton as BoneSet,
  SkinnedMesh,
} from 'three';
import type { Poser } from '../animation/poser';
import { SURFACE_IDS, type SurfaceId } from '../catalog';
import type { MeshSuccess } from '../worker/meshJob';
import type { CreatureMaterials } from './materials';

/** Channels of the shader attribute: skin, fur, trunk folds, moist areas. */
const MIX: Record<SurfaceId, readonly [number, number, number, number]> = {
  elephantSkin: [1, 0, 0, 0],
  elephantTrunk: [1, 0, 1, 0],
  dogFur: [0, 1, 0, 0],
  dogLip: [0, 0, 0, 1],
  dogNose: [0, 0, 0, 1],
};

/** Geometry of one animal, shared by all of its copies. */
export class CreatureGeometry {
  readonly body = new BufferGeometry();
  readonly details = new BufferGeometry();
  readonly triangles: number;

  constructor(
    readonly data: MeshSuccess,
    withSurfaceMix: boolean,
  ) {
    const { mesh, colors, details } = data;
    const { body } = this;
    body.setAttribute('position', new BufferAttribute(mesh.positions, 3));
    body.setAttribute('normal', new BufferAttribute(mesh.normals, 3));
    body.setAttribute('color', new BufferAttribute(colors, 3));
    body.setAttribute('skinIndex', new BufferAttribute(mesh.boneIndices, 4));
    body.setAttribute('skinWeight', new BufferAttribute(mesh.boneWeights, 4));
    body.setIndex(new BufferAttribute(mesh.indices, 1));
    if (withSurfaceMix) body.setAttribute('surfaceMix', new BufferAttribute(surfaceMix(mesh.surfaceWeights), 4));

    const count = details.bones.length;
    const boneIndices = new Uint8Array(count * 4);
    const boneWeights = new Float32Array(count * 4);
    for (let i = 0; i < count; i++) {
      boneIndices[i * 4] = details.bones[i];
      boneWeights[i * 4] = 1;
    }
    this.details.setAttribute('position', new BufferAttribute(details.positions, 3));
    this.details.setAttribute('normal', new BufferAttribute(details.normals, 3));
    this.details.setAttribute('color', new BufferAttribute(details.colors, 3));
    if (withSurfaceMix) this.details.setAttribute('gloss', new BufferAttribute(details.gloss, 1));
    this.details.setAttribute('skinIndex', new BufferAttribute(boneIndices, 4));
    this.details.setAttribute('skinWeight', new BufferAttribute(boneWeights, 4));
    this.details.setIndex(new BufferAttribute(details.indices, 1));
    this.triangles = (mesh.indices.length + details.indices.length) / 3;
  }

  dispose(): void {
    this.body.dispose();
    this.details.dispose();
  }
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
  private readonly boneSet: BoneSet;
  private readonly rootHeight: number;

  constructor(geometry: CreatureGeometry, materials: CreatureMaterials, shadows: boolean) {
    const { bones } = geometry.data.skeleton;
    this.rootHeight = bones[0].rest[1];
    this.bones = bones.map(({ name, parent, rest }) => {
      const bone = new Bone();
      bone.name = name;
      const base = parent < 0 ? [0, 0, 0] : bones[parent].rest;
      bone.position.set(rest[0] - base[0], rest[1] - base[1], rest[2] - base[2]);
      return bone;
    });
    bones.forEach(({ parent }, i) => {
      if (parent >= 0) this.bones[parent].add(this.bones[i]);
    });
    this.group.add(this.bones[0]);
    this.group.updateMatrixWorld(true);
    this.boneSet = new BoneSet(this.bones);

    for (const [shape, material] of [
      [geometry.body, materials.body],
      [geometry.details, materials.details],
    ] as const) {
      const mesh = new SkinnedMesh(shape, material);
      mesh.bind(this.boneSet, this.group.matrixWorld);
      mesh.frustumCulled = false;
      mesh.castShadow = mesh.receiveShadow = shadows;
      this.group.add(mesh);
    }
  }

  apply(poser: Poser): void {
    this.bones.forEach((bone, i) => bone.quaternion.copy(poser.local[i]));
    this.bones[0].position.y = this.rootHeight + poser.rootOffset;
  }

  dispose(): void {
    this.boneSet.dispose();
    this.group.removeFromParent();
  }
}
