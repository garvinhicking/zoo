import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { FLAT, TOOLBAR } from '../src/app/device';
import { LEGS_APART, advanceMotion, apartOf, initialMotion, motionState, type Motion } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { SoftBody } from '../src/animation/softBody';
import { boneTransforms } from '../src/animation/transforms';
import { uniformSelection } from '../src/catalog';
import { boxesOfBones } from '../src/render/creature';
import { outline } from '../src/render/flatLook';
import { CameraRig } from '../src/view/camera';
import { flatWindow, fromSide } from '../src/view/flatWindow';
import { runMeshJob } from '../src/worker/meshJob';

describe('window of the 2D mode', () => {
  const whole = { target: new Vector3(0.1, 1.5, 0.3), distance: 10 };

  test('shows the target in the middle of the free area', () => {
    const view = { target: new Vector3(0.4, 0.2, 1), distance: 3 };
    const { metre, front, back, top, bottom } = flatWindow(view, whole, 1200, 800, 600);
    expect((front - 1) * metre).toBeCloseTo(600);
    expect((front - back) * metre).toBeCloseTo(1200);
    expect((top - 0.2) * metre).toBeCloseTo(300);
    expect((top - bottom) * metre).toBeCloseTo(800);
    // As large as with the camera of the 3D view at that distance.
    expect(600 / metre).toBeCloseTo(2 * 3 * Math.tan((35 * Math.PI) / 360));
  });

  test('coming closer only enlarges, going away steps back', () => {
    const eyeAt = (distance: number) => flatWindow({ target: new Vector3(0, 0.1, 2), distance }, whole, 1000, 800, 800).eye;
    expect(eyeAt(1)).toEqual({ x: 10, y: 1.5, z: 0.3 });
    expect(eyeAt(9.9)).toEqual(eyeAt(1));
    expect(eyeAt(20).x).toBe(20);
  });

  test('the camera may come close to ground and body and keeps its side', () => {
    const rig = new CameraRig(fromSide({ target: new Vector3(0, 0.1, 0), distance: 1, azimuth: 0.4, polar: 1 }));
    rig.setClearance(() => -1);
    expect(rig.view.distance).toBeGreaterThan(2);
    rig.setFree(true);
    expect(rig.view).toMatchObject({ distance: 1, azimuth: Math.PI / 2, polar: Math.PI / 2 });
  });
});

test('the far legs step aside only while standing in the 2D mode', () => {
  const state = initialMotion();
  expect(apartOf(state, 'legFrontRight')).toBe(0);
  state.apart = 1;
  expect(apartOf(state, 'legFrontRight')).toBe(LEGS_APART.legFrontRight);
  for (let i = 0; i < 60; i++) advanceMotion(state, 1 / 30, 'walk');
  expect(apartOf(state, 'legFrontRight')).toBeCloseTo(0);
});

test.each(['eagle', 'elephant', 'butterfly', 'lobster'] as const)('the rectangle of the picture holds every point of the %s', (species) => {
  const data = runMeshJob({ id: 1, selection: uniformSelection(species), mode: 'performance', level: 1 });
  if ('error' in data) throw new Error(data.error);
  const boxes = boxesOfBones(data);
  const poser = new Poser(data.skeleton);
  const soft = new SoftBody(data.skeleton);
  for (const [motion, given] of [['fly', { beat: 0.35 }], ['fly', { beat: 1.4 }], ['roll', { turn: 2 }], ['gallop', { phase: 0.4 }]] as [Motion, object][]) {
    const state = motionState(motion, { time: 1, ...given });
    poser.update(state);
    soft.update(poser, state);
    const { front, back, top, bottom } = outline(poser, boxes);
    const bones = boneTransforms(data.skeleton, poser);
    let [area, least] = [(front - back) * (top - bottom), Infinity];
    let [x0, x1, y0, y1] = [Infinity, -Infinity, Infinity, -Infinity];
    for (const part of [data.mesh, data.details]) {
      for (let v = 0; v < part.positions.length / 3; v++) {
        const [, y, z] = bones.blend(part, v, [part.positions[v * 3], part.positions[v * 3 + 1], part.positions[v * 3 + 2]], 1);
        least = Math.min(least, front - z, z - back, top - y, y - bottom);
        [x0, x1, y0, y1] = [Math.min(x0, z), Math.max(x1, z), Math.min(y0, y), Math.max(y1, y)];
      }
    }
    expect(least, motion).toBeGreaterThan(0.1);
    // Not much larger than necessary, because every pixel in it costs time.
    expect(area / ((x1 - x0) * (y1 - y0)), motion).toBeLessThan(2.4);
  }
});

test('2D mode and folded buttons survive a reload', () => {
  const data = new Map<string, string>();
  const storage = { getItem: (k: string) => data.get(k) ?? null, setItem: (k: string, v: string) => void data.set(k, v) };
  expect([FLAT.load(storage), TOOLBAR.load(storage)]).toEqual([false, true]);
  FLAT.save(storage, true);
  TOOLBAR.save(storage, false);
  expect([FLAT.load(storage), TOOLBAR.load(storage)]).toEqual([true, false]);
  const blocked = () => {
    throw new Error('denied');
  };
  expect([FLAT.load({ getItem: blocked }), TOOLBAR.load({ getItem: blocked })]).toEqual([false, true]);
  expect(() => FLAT.save({ setItem: blocked }, true)).not.toThrow();
});
