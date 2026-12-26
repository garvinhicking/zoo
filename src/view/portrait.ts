import { Vector3 } from 'three';
import { motionState } from '../animation/motion';
import { Poser } from '../animation/poser';
import { catalog } from '../catalog';
import type { MeshSuccess } from '../worker/meshJob';
import { FIELD_OF_VIEW, viewPosition, type View } from './camera';

/** Barely above the horizontal, so that the feet are seen on the ground and not on the horizon. */
const POLAR = 1.5;
/** Share of the picture that the animal may fill; the rest leaves room for its pose. */
const FILL = 0.9;

/** Points of all details; wings that stand above the back are taken as they stand. */
function folded({ details, skeleton }: MeshSuccess): Float32Array {
  const { bones, selection } = skeleton;
  if (!catalog[selection.wings].parts.wings.fold?.tall) return details.positions;
  const poser = new Poser(skeleton);
  poser.update(motionState('stand'));
  const points = details.positions.slice();
  const p = new Vector3();
  details.bones.forEach((bone, i) => {
    const { name, rest } = bones[bone];
    if (name.startsWith('wings.')) p.fromArray(points, i * 3).sub(new Vector3(...rest)).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]).toArray(points, i * 3);
  });
  return points;
}

/** Left side of an animal, as close as possible without cutting off any point of it. */
export function portraitView(data: MeshSuccess, aspect: number): View {
  const clouds = [data.mesh.positions, folded(data)];
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = min.clone().negate();
  const p = new Vector3();
  for (const cloud of clouds) {
    for (let i = 0; i < cloud.length; i += 3) {
      p.fromArray(cloud, i);
      min.min(p);
      max.max(p);
    }
  }
  const view: View = { target: min.clone().add(max).multiplyScalar(0.5), distance: 1, azimuth: Math.PI / 2, polar: POLAR };
  const back = viewPosition(view).sub(view.target);
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const tall = Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * FILL;
  // Parts that reach towards the camera, such as wings, need more distance.
  for (const cloud of clouds) {
    for (let i = 0; i < cloud.length; i += 3) {
      p.fromArray(cloud, i).sub(view.target);
      const needed = Math.max(Math.abs(p.dot(up)) / tall, Math.abs(p.dot(right)) / (tall * aspect));
      view.distance = Math.max(view.distance, needed + p.dot(back));
    }
  }
  return view;
}
