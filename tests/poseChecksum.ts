import { MOTION_IDS, advanceMotion, motionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { SoftBody } from '../src/animation/softBody';
import { NATURAL, uniformSelection, type SpeciesId } from '../src/catalog';
import { LAND, SEA, STEPPING_STONES } from '../src/scenery/terrain';
import { buildSkeleton } from '../src/skeleton/build';

export const CHECKED: readonly SpeciesId[] = ['elephant', 'dog', 'human', 'eagle', 'shark', 'frog', 'giraffe', 'dragon'];

/** One number per motion that changes as soon as any joint or any soft tissue moves differently. */
export function poseChecksums(species: SpeciesId): number[] {
  const skeleton = buildSkeleton(uniformSelection(species), NATURAL);
  return MOTION_IDS.map((motion, m) => {
    const poser = new Poser(skeleton, [LAND, STEPPING_STONES, SEA][m % 3]);
    const soft = new SoftBody(skeleton);
    const state = motionState(motion);
    let sum = 0;
    for (let i = 0; i < 90; i++) {
      poser.update(advanceMotion(state, 1 / 30, motion, skeleton.stride));
      soft.update(poser, state);
      poser.worldPosition.forEach((p, b) => (sum += (p.x * 3 + p.y * 5 + p.z * 7) * (1 + (b % 5))));
      poser.worldRotation.forEach((q, b) => (sum += (q.x * 3 + q.y * 5 + q.z * 7) * (1 + (b % 7))));
      soft.data.forEach((v, k) => (sum += v * (k % 11)));
    }
    return Number(sum.toFixed(4));
  });
}
