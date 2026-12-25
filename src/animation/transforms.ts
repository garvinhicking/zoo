import { Matrix4 } from 'three';
import type { Point } from '../mesh/deform';
import type { CreatureMesh } from '../mesh/surfaceNets';
import type { Skeleton } from '../skeleton/build';
import type { Poser } from './poser';

/** Bone matrices of a pose for work on the CPU. */
export function boneTransforms({ bones }: Skeleton, poser: Pick<Poser, 'worldRotation' | 'worldPosition'>) {
  const matrices = bones.map(
    ({ rest }, i) =>
      new Matrix4()
        .makeRotationFromQuaternion(poser.worldRotation[i])
        .setPosition(poser.worldPosition[i])
        .multiply(new Matrix4().makeTranslation(-rest[0], -rest[1], -rest[2])).elements,
  );
  /** Moves a point (w = 1) or turns a direction (w = 0) with one bone. */
  const move = (bone: number, [x, y, z]: Point, w: 0 | 1): Point => {
    const m = matrices[bone];
    return [
      m[0] * x + m[4] * y + m[8] * z + m[12] * w,
      m[1] * x + m[5] * y + m[9] * z + m[13] * w,
      m[2] * x + m[6] * y + m[10] * z + m[14] * w,
    ];
  };
  /** The same with the weighted bones of a vertex. */
  const blend = ({ boneIndices, boneWeights }: Pick<CreatureMesh, 'boneIndices' | 'boneWeights'>, v: number, p: Point, w: 0 | 1): Point => {
    const result: Point = [0, 0, 0];
    for (let k = 0; k < 4; k++) {
      const weight = boneWeights[v * 4 + k];
      if (weight === 0) continue;
      const moved = move(boneIndices[v * 4 + k], p, w);
      for (let c = 0; c < 3; c++) result[c] += moved[c] * weight;
    }
    return result;
  };
  return { move, blend };
}
