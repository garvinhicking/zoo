import { Vector3 } from 'three';
import { CARRIER, catalog, isExtraSlot, isFootSlot, legOf, type SlotId } from '../catalog';
import { placeOnPart, type PlacedDetail, type PlacedShape, type Skeleton } from '../skeleton/build';
import { hang } from '../skeleton/frame';
import { fitDistance, type View } from './camera';

/** Side from which each part is best seen, in degrees. */
const AZIMUTH: Record<SlotId, number> = {
  legFrontLeft: 60,
  legFrontRight: -60,
  legHindLeft: 110,
  legHindRight: -110,
  footFrontLeft: 48,
  footFrontRight: -48,
  footHindLeft: 62,
  footHindRight: -62,
  tail: 145,
  nose: 50,
  mouth: 68,
  eyes: 32,
  earLeft: 65,
  earRight: -65,
  chest: 42,
  belly: 90,
  rump: 135,
  head: 48,
  horns: 40,
  wings: 60,
  hairHead: 72,
  hairFace: 55,
  hairBrows: 38,
  hairArms: 60,
  hairLegs: 110,
  hairBelly: 80,
  hairRump: 140,
  hairTail: 140,
  tongue: 48,
};

function boundingSphere(shapes: readonly PlacedShape[], details: readonly PlacedDetail[], frames: Skeleton['frames']): { center: Vector3; radius: number } {
  const min = new Vector3(Infinity, Infinity, Infinity);
  const max = min.clone().negate();
  for (const s of shapes) {
    const radius = Math.max(...s.radii);
    for (const built of s.kind === 'capsule' ? [s.from, s.to] : [s.center]) {
      const p = frames[s.part] ? hang(built, frames[s.part]!) : built;
      min.min(new Vector3(...p).subScalar(radius));
      max.max(new Vector3(...p).addScalar(radius));
    }
  }
  // Tusks and tail hair reach beyond the body.
  for (const placed of details) {
    const { detail } = placed;
    const points = detail.kind === 'tube' || detail.kind === 'limb' ? detail.points : detail.kind === 'sheet' ? detail.rows.flat() : [];
    for (const point of points) {
      const p = new Vector3(...hang(placeOnPart(placed, point), placed.frame));
      min.min(p);
      max.max(p);
    }
  }
  return { center: min.clone().add(max).multiplyScalar(0.5), radius: min.distanceTo(max) / 2 };
}

/** Random point on or in the given shapes, for effects that hug a part. */
export function samplePoint(shapes: readonly PlacedShape[], random: () => number, frames: Skeleton['frames'] = {}): Vector3 {
  const s = shapes[Math.floor(random() * shapes.length)];
  const point = pointIn(s, random);
  const frame = frames[s.part];
  return frame?.spread ? point.set(...hang([point.x, point.y, point.z], frame)) : point;
}

function pointIn(s: PlacedShape, random: () => number): Vector3 {
  const spread = () => (random() * 2 - 1) * 0.8;
  if (s.kind === 'capsule') {
    const t = random();
    const radius = s.radii[0] + (s.radii[1] - s.radii[0]) * t;
    return new Vector3(...s.from).lerp(new Vector3(...s.to), t).add(new Vector3(spread() * radius, spread() * radius, spread() * radius));
  }
  const local = new Vector3(spread() * s.radii[0], spread() * s.radii[1], spread() * s.radii[2]);
  return local.applyAxisAngle(new Vector3(0, 1, 0), s.yaw).applyAxisAngle(new Vector3(1, 0, 0), -s.pitch).add(new Vector3(...s.center));
}

/** Low enough to show the sky above the animal. */
const OVERVIEW_POLAR = 1.43;

export function overview(skeleton: Skeleton, aspect: number): View {
  const { center, radius } = boundingSphere(skeleton.shapes, skeleton.details, skeleton.frames);
  return { target: center, distance: fitDistance(radius * 0.9, aspect), azimuth: 0.85, polar: OVERVIEW_POLAR };
}

/** Looks at the left side at eye level, like the flat picture. */
export function sideView(skeleton: Skeleton, aspect: number): View {
  return { ...overview(skeleton, aspect), azimuth: Math.PI / 2, polar: Math.PI / 2 };
}

/** Part that fills the picture when a slot is chosen: hair is shown together with the body below it. */
function framedPart(slot: SlotId, { frames, legs }: Skeleton): SlotId {
  if (slot === 'hairArms') return legs.legFrontLeft ? 'legFrontLeft' : 'legFrontRight';
  if (slot === 'hairLegs') return legs.legHindLeft ? 'legHindLeft' : 'legHindRight';
  if (slot === 'hairBrows') return frames.eyes ? 'eyes' : 'head';
  if (slot === 'hairTail') return frames.tail ? 'tail' : 'rump';
  return isExtraSlot(slot) ? CARRIER[slot]! : slot;
}

export function focusOn(skeleton: Skeleton, slot: SlotId, aspect: number): View {
  const part = framedPart(slot, skeleton);
  let shapes = skeleton.shapes.filter((s) => s.part === part);
  // A removed foot leaves a stump that belongs to the leg.
  const drawn = skeleton.details.filter((d) => d.slot === part);
  // Below a thin leg everything is a detail.
  const thin = isFootSlot(slot) && shapes.length === 0 && drawn.length > 0;
  if (shapes.length === 0 && isFootSlot(slot)) shapes = skeleton.shapes.filter((s) => s.bone === skeleton.legs[legOf(slot)].foot);
  if (shapes.length === 0 && !thin) shapes = skeleton.shapes.filter((s) => s.part === (slot === 'hairTail' ? 'rump' : 'head'));
  const { center, radius } = boundingSphere(
    shapes,
    drawn,
    skeleton.frames,
  );
  // Wings that fold lie in thirds against the body while the animal stands.
  const { fold } = catalog[skeleton.selection.wings].parts.wings;
  const folded = slot === 'wings' && fold && !fold.tall ? 0.55 : 1;
  return {
    target: center,
    // The sphere around a long, narrow muzzle leaves much unused space.
    distance: fitDistance(Math.max(radius * folded, isFootSlot(slot) ? 0.28 : 0.35) * (slot === 'mouth' || slot === 'tongue' ? 0.92 : 1.15), aspect),
    azimuth: (AZIMUTH[slot] * Math.PI) / 180,
    // Tongues from above, mouths are best seen slightly from below.
    polar: slot === 'tongue' ? 1.22 : slot === 'mouth' || slot === 'hairFace' || slot === 'hairBelly' ? 1.6 : isFootSlot(slot) ? 1.12 : 1.38,
  };
}
