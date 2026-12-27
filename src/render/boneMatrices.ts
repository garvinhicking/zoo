import { Matrix4, type Quaternion, type Vector3 } from 'three';

const turned = new Matrix4();

/**
 * Twelve numbers per bone, three rows of a matrix, that move a point of the built body to where the bone has it in the
 * picture right now. Whoever kneads needs them to find the skin below a finger.
 */
export function boneMatrices(bones: readonly { rest: readonly [number, number, number] }[], worldRotation: readonly Quaternion[], worldPosition: readonly Vector3[]): Float32Array {
  const matrices = new Float32Array(bones.length * 12);
  bones.forEach(({ rest }, i) => {
    const e = turned.makeRotationFromQuaternion(worldRotation[i]).elements;
    for (let row = 0; row < 3; row++) {
      const [a, b, c] = [e[row], e[row + 4], e[row + 8]];
      matrices.set([a, b, c, worldPosition[i].getComponent(row) - a * rest[0] - b * rest[1] - c * rest[2]], i * 12 + row * 4);
    }
  });
  return matrices;
}
