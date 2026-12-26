import { Vector3 } from 'three';
import { fittedPosture } from '../animation/fit';
import { motionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { catalog, type DetailDef, type Shaping, type Vec3 } from '../catalog';
import { boneName, placeOnPart, type PlacedDetail, type PlacedShape, type Skeleton } from '../skeleton/build';
import type { Frame } from '../skeleton/frame';

const AS_IT_IS: Frame = { kind: 'whole', origin: [0, 0, 0], scale: 1, side: 1, length: 1, width: 1 };
const known = new WeakMap<Skeleton, { shaping: Shaping; result: Skeleton }>();

/**
 * The animal the way it stands after somebody has moved its joints, for camera, dust and
 * whatever else asks where a part is. Without changes this is the skeleton itself, unless its
 * wings stand higher than they were built.
 */
export function inPose(skeleton: Skeleton): Skeleton {
  const { shaping } = skeleton;
  const tall = !shaping.removed.includes('wings') && catalog[skeleton.selection.wings].parts.wings.fold?.tall;
  if (!shaping.pose && !shaping.weights && !tall) return skeleton;
  const last = known.get(skeleton);
  if (last?.shaping === shaping) return last.result;

  const poser = new Poser(skeleton, undefined, fittedPosture(skeleton));
  poser.heft.calm = true;
  poser.update(motionState('stand'));
  const at = new Vector3();
  const move = (bone: number, [x, y, z]: Vec3): Vec3 => {
    const { rest } = skeleton.bones[bone];
    at.set(x - rest[0], y - rest[1], z - rest[2]).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]);
    return [at.x, at.y, at.z];
  };
  const shapes = skeleton.shapes.map((s): PlacedShape => (s.kind === 'capsule' ? { ...s, from: move(s.bone, s.from), to: move(s.bone, s.to) } : { ...s, center: move(s.bone, s.center) }));
  const details = skeleton.details.flatMap((placed): PlacedDetail[] => {
    const { detail, slot } = placed;
    const points = detail.kind === 'tube' || detail.kind === 'limb' ? detail.points : detail.kind === 'sheet' ? detail.rows.flat() : [];
    const bone = skeleton.bones.findIndex((b) => b.name === boneName(slot, detail.bone));
    if (points.length === 0 || bone < 0) return [];
    // Only the points matter to those who ask.
    return [{ slot, frame: AS_IT_IS, turn: null, detail: { ...detail, kind: 'tube', points: points.map((p) => move(bone, placeOnPart(placed, p))) } as DetailDef }];
  });
  const frames = Object.fromEntries(Object.entries(skeleton.frames).map(([slot, frame]) => [slot, { ...frame, spread: undefined }]));
  const result = { ...skeleton, shapes, details, frames };
  known.set(skeleton, { shaping, result });
  return result;
}
