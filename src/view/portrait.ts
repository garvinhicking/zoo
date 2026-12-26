import { Vector3 } from 'three';
import type { MeshSuccess } from '../worker/meshJob';
import { FIELD_OF_VIEW, viewPosition, type View } from './camera';

/** Barely above the horizontal, so that the feet are seen on the ground and not on the horizon. */
const POLAR = 1.5;
/** Share of the picture that the animal may fill; the rest leaves room for its pose. */
const FILL = 0.9;

/** Left side of an animal, as close as possible without cutting off any point of it. */
export function portraitView({ mesh, details }: Pick<MeshSuccess, 'mesh' | 'details'>, aspect: number): View {
  const clouds = [mesh.positions, details.positions];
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
