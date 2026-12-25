import type { Vector3 } from 'three';
import type { Clearance } from './camera';

const STEPS = 24;

/** Whether another part of the body lies between a joint and the camera. */
export function isBehindBody(joint: Vector3, camera: Vector3, clearance: Clearance): boolean {
  const dx = camera.x - joint.x;
  const dy = camera.y - joint.y;
  const dz = camera.z - joint.z;
  const length = Math.hypot(dx, dy, dz);
  const at = (t: number) => clearance(joint.x + (dx * t) / length, joint.y + (dy * t) / length, joint.z + (dz * t) / length);
  // Joints lie inside their own part. Whatever is thicker than a limb hides them.
  let inside = 0;
  let t = 0;
  let left = false;
  for (let i = 0; i < STEPS && t < Math.min(length, 5.5); i++) {
    const distance = at(t);
    const step = Math.max(Math.abs(distance), 0.06);
    if (distance < 0) {
      if (left) return true;
      inside += step;
      if (inside > 0.6) return true;
    } else if (inside > 0 && distance > 0.05) {
      left = true;
    }
    t += step;
  }
  return false;
}
