import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { SLOT_IDS, uniformSelection } from '../src/catalog';
import { motionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { CreatureField } from '../src/mesh/field';
import { buildSkeleton, placeOnPart } from '../src/skeleton/build';
import { CameraRig, FIELD_OF_VIEW, FOCUS_SECONDS, viewPosition } from '../src/view/camera';
import { focusOn, overview } from '../src/view/focus';
import { isBehindBody } from '../src/view/occlusion';
import { GestureTracker, HIT_RADIUS, pickHotSpot } from '../src/view/gestures';

describe('picking', () => {
  test('touch targets measure at least 44 pixels', () => {
    expect(HIT_RADIUS * 2).toBeGreaterThanOrEqual(44);
    const spots = [{ id: 'a', x: 100, y: 100 }];
    expect(pickHotSpot(spots, 122, 100)).toBe('a');
    expect(pickHotSpot(spots, 100 + HIT_RADIUS + 1, 100)).toBeNull();
  });

  test('the nearest of several overlapping points wins', () => {
    const spots = [{ id: 'a', x: 100, y: 100 }, { id: 'b', x: 120, y: 100 }];
    expect(pickHotSpot(spots, 108, 100)).toBe('a');
    expect(pickHotSpot(spots, 112, 100)).toBe('b');
  });
});

describe('gestures', () => {
  test('a short press with a little jitter is a tap', () => {
    const g = new GestureTracker();
    g.down(1, 50, 50, 0);
    expect(g.move(1, 54, 52)).toBeNull();
    expect(g.up(1, 200)).toEqual({ kind: 'tap', x: 50, y: 50 });
  });

  test('a drag never ends as a tap', () => {
    const g = new GestureTracker();
    g.down(1, 50, 50, 0);
    expect(g.move(1, 80, 50)).toEqual({ kind: 'drag', dx: 30, dy: 0 });
    expect(g.move(1, 50, 50)).toEqual({ kind: 'drag', dx: -30, dy: 0 });
    expect(g.up(1, 100)).toBeNull();
  });

  test('two fingers zoom and do not select anything', () => {
    const g = new GestureTracker();
    g.down(1, 0, 0, 0);
    g.down(2, 100, 0, 10);
    expect(g.move(2, 200, 0)).toEqual({ kind: 'pinch', factor: 0.5 });
    expect(g.up(2, 50)).toBeNull();
    expect(g.up(1, 60)).toBeNull();
  });

  test('cancelled and long presses are ignored', () => {
    const g = new GestureTracker();
    g.down(1, 0, 0, 0);
    g.cancel(1);
    expect(g.up(1, 10)).toBeNull();
    g.down(1, 0, 0, 0);
    expect(g.up(1, 5000)).toBeNull();
  });
});

describe('camera', () => {
  const skeleton = buildSkeleton({ ...uniformSelection('elephant'), horns: 'unicorn', wings: 'pegasus' });
  const field = new CreatureField(skeleton, 0);
  const clearance = (x: number, y: number, z: number) => field.distance(x, y, z);

  test.each(SLOT_IDS)('focus on %s arrives within a second, closer and in frame', (slot) => {
    const start = overview(skeleton, 1.6);
    const rig = new CameraRig(start);
    rig.setClearance(clearance);
    const goal = focusOn(skeleton, slot, 1.6);
    rig.glideTo(goal);
    expect(FOCUS_SECONDS).toBeLessThanOrEqual(1);
    for (let t = 0; t < 1; t += 1 / 60) rig.update(1 / 60);
    expect(rig.view.target.distanceTo(goal.target)).toBeLessThan(1e-6);
    expect(rig.view.distance).toBeGreaterThan(0.5);
    // Folded wings still cover much of the animal.
    expect(rig.view.distance).toBeLessThan(start.distance * (slot === 'wings' ? 1 : 0.8));

    // Tusks and tail hair belong to the part as well.
    // Wings are framed as they lie against the standing animal, not as they are built: spread.
    const poser = new Poser(skeleton);
    poser.update(motionState('stand'));
    const posed = (placed: (typeof skeleton.details)[number], p: Vector3) => {
      const bone = skeleton.bones.findIndex((b) => b.name === `${slot}.${placed.detail.bone}`);
      return slot === 'wings' && bone >= 0 ? p.sub(new Vector3(...skeleton.bones[bone].rest)).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]) : p;
    };
    const points = skeleton.details.filter((d) => d.slot === slot).flatMap((placed) =>
      placed.detail.kind === 'tube' ? placed.detail.points.map((p) => posed(placed, new Vector3(...placeOnPart(placed, p)))) : [],
    );
    // All shapes of the part lie within the vertical field of view.
    const eye = viewPosition(rig.view);
    const forward = goal.target.clone().sub(eye).normalize();
    for (const s of skeleton.shapes.filter((shape) => shape.part === slot)) {
      for (const p of s.kind === 'capsule' ? [s.from, s.to] : [s.center]) {
        points.push(new Vector3(...p));
      }
    }
    for (const p of points) expect((p.sub(eye).angleTo(forward) * 180) / Math.PI).toBeLessThan(FIELD_OF_VIEW / 2);
  });

  test('the camera never enters the ground or the animal', () => {
    const rig = new CameraRig(overview(skeleton, 1));
    rig.setClearance(clearance);
    for (const slot of SLOT_IDS) {
      rig.jumpTo(focusOn(skeleton, slot, 1));
      for (let i = 0; i < 60; i++) {
        rig.orbit(0.21, i % 2 ? 0.4 : -0.1);
        rig.zoom(0.8);
        const p = viewPosition(rig.view);
        expect(p.y).toBeGreaterThan(0.24);
        expect(clearance(p.x, p.y, p.z)).toBeGreaterThan(0.4);
      }
    }
  });

  test('the chosen distance returns after orbiting past the body', () => {
    const rig = new CameraRig({ ...focusOn(skeleton, 'earLeft', 1), distance: 1.2 });
    rig.setClearance(clearance);
    const before = rig.view.distance;
    let farthest = 0;
    for (let i = 0; i < 36; i++) {
      rig.orbit(Math.PI / 18, 0);
      farthest = Math.max(farthest, rig.view.distance);
    }
    expect(farthest).toBeGreaterThan(before + 0.5);
    expect(rig.view.distance).toBeCloseTo(before, 5);
  });

  test('turning the screen shows the same part of the animal, also during a glide and there and back', () => {
    const giraffe = buildSkeleton(uniformSelection('giraffe'));
    const [wide, narrow] = [1.7, 0.5];
    const rig = new CameraRig(overview(giraffe, wide));
    rig.refit(wide, narrow);
    expect(rig.view.distance).toBeCloseTo(overview(giraffe, narrow).distance, 5);
    rig.glideTo(focusOn(giraffe, 'head', narrow));
    rig.update(FOCUS_SECONDS / 2);
    rig.refit(narrow, wide);
    rig.update(FOCUS_SECONDS);
    expect(rig.view.distance).toBeCloseTo(focusOn(giraffe, 'head', wide).distance, 5);
  });

  test('fingers cannot lose the animal in the distance', () => {
    const rig = new CameraRig(overview(skeleton, 1.6));
    for (let i = 0; i < 40; i++) rig.zoom(1.2);
    expect(rig.view.distance).toBe(22);
  });

  test('gliding takes the short way around', () => {
    const base = overview(skeleton, 1);
    const rig = new CameraRig({ ...base, azimuth: 7 * Math.PI });
    rig.glideTo({ ...base, azimuth: -Math.PI + 0.2 });
    rig.update(FOCUS_SECONDS / 2);
    expect(Math.abs(rig.view.azimuth - (-Math.PI + 0.2))).toBeLessThan(0.3);
  });
});

test('parts on the far side count as hidden', () => {
  const skeleton = buildSkeleton(uniformSelection('elephant'));
  const field = new CreatureField(skeleton, 0);
  const clearance = (x: number, y: number, z: number) => field.distance(x, y, z);
  const joint = (name: string) => new Vector3(...skeleton.bones.find((b) => b.name === name)!.rest);
  const hidden = (name: string, camera: Vector3) => isBehindBody(joint(name), camera, clearance);

  const left = new Vector3(9, 2, 0.5);
  expect(hidden('earLeft.tip', left)).toBe(false);
  expect(hidden('earRight.tip', left)).toBe(true);
  expect(hidden('legFrontLeft.lower', left)).toBe(false);
  expect(hidden('legFrontRight.lower', left)).toBe(true);

  const front = new Vector3(0, 2, 11);
  expect(hidden('nose.seg2', front)).toBe(false);
  expect(hidden('tail.seg2', front)).toBe(true);
  expect(hidden('tail.seg2', new Vector3(0, 2, -9))).toBe(false);
});
