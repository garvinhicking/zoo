import { Vector3 } from 'three';
import type { SlotId } from '../catalog';
import type { PlacedShape, Skeleton } from '../skeleton/build';
import { fitDistance, type View } from './camera';

/** Side from which each part is best seen, in degrees. */
const AZIMUTH: Record<SlotId, number> = {
  legFrontLeft: 60,
  legFrontRight: -60,
  legHindLeft: 110,
  legHindRight: -110,
  tail: 145,
  nose: 50,
  mouth: 55,
  eyes: 32,
  earLeft: 65,
  earRight: -65,
};

function boundingSphere(shapes: readonly PlacedShape[]): { center: Vector3; radius: number } {
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = min.clone().negate();
  for (const s of shapes) {
    const radius = Math.max(...s.radii);
    for (const p of s.kind === 'capsule' ? [s.from, s.to] : [s.center]) {
      min.min(new Vector3(...p).subScalar(radius));
      max.max(new Vector3(...p).addScalar(radius));
    }
  }
  return { center: min.clone().add(max).multiplyScalar(0.5), radius: min.distanceTo(max) / 2 };
}

export function overview(skeleton: Skeleton, aspect: number): View {
  const { center, radius } = boundingSphere(skeleton.shapes);
  return { target: center, distance: fitDistance(radius * 0.9, aspect), azimuth: 0.85, polar: 1.32 };
}

export function focusOn(skeleton: Skeleton, slot: SlotId, aspect: number): View {
  const { center, radius } = boundingSphere(skeleton.shapes.filter((s) => s.slot === slot));
  return {
    target: center,
    distance: fitDistance(Math.max(radius, 0.35) * 1.15, aspect),
    azimuth: (AZIMUTH[slot] * Math.PI) / 180,
    polar: 1.38,
  };
}
