import { Vector3 } from 'three';
import type { Bounds } from '../render/couple';
import { FIELD_OF_VIEW, viewPosition, type View } from './camera';

/** Share of the picture that both may fill. */
const FILL = 0.94;
const POLAR = 1.42;

/**
 * View in which both animals are seen completely, as close as possible. On an upright screen the camera looks along the line
 * between both, because side by side they would be tiny. `margin` is the share of the width at the right that buttons cover.
 */
export function coupleView(bounds: readonly Bounds[], screen: number, margin = 0, azimuth = screen >= 1.2 ? 1.36 : screen >= 0.8 ? 1.25 : 1.1, polar = POLAR): View {
  const aspect = screen * (1 - margin);
  const min = bounds[0].min.clone().min(bounds[1].min);
  const max = bounds[0].max.clone().max(bounds[1].max);
  const view: View = { target: min.clone().add(max).multiplyScalar(0.5), distance: 1, azimuth, polar };
  const back = viewPosition(view).sub(view.target);
  const right = new Vector3(0, 1, 0).cross(back).normalize();
  const up = back.clone().cross(right);
  const tall = Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * FILL;
  const corners = bounds.flatMap((box) => Array.from({ length: 8 }, (_, i) => new Vector3(i & 1 ? box.max.x : box.min.x, i & 2 ? box.max.y : box.min.y, i & 4 ? box.max.z : box.min.z)));
  // The nearer animal looks larger, so the middle of the picture is not the middle between both.
  for (let round = 0; round < 6; round++) {
    let [left, wide, low, high, distance] = [Infinity, -Infinity, Infinity, -Infinity, 0];
    for (const corner of corners) {
      const p = corner.clone().sub(view.target);
      distance = Math.max(distance, Math.abs(p.dot(up)) / tall + p.dot(back), Math.abs(p.dot(right)) / (tall * aspect) + p.dot(back));
    }
    view.distance = distance;
    for (const corner of corners) {
      const p = corner.clone().sub(view.target);
      const depth = distance - p.dot(back);
      [left, wide] = [Math.min(left, p.dot(right) / depth), Math.max(wide, p.dot(right) / depth)];
      [low, high] = [Math.min(low, p.dot(up) / depth), Math.max(high, p.dot(up) / depth)];
    }
    view.target.addScaledVector(right, ((left + wide) / 2) * distance).addScaledVector(up, ((low + high) / 2) * distance);
  }
  // Both move away from the buttons.
  const width = 2 * view.distance * Math.tan((FIELD_OF_VIEW * Math.PI) / 360) * screen;
  view.target.addScaledVector(right, (margin / 2) * width);
  return view;
}
