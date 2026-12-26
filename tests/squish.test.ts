import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { motionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { FARTHEST, Squish } from '../src/animation/squish';
import { NATURAL, SPECIES_IDS, uniformSelection, type Selection, type Shaping, type SpeciesId, type Weights } from '../src/catalog';
import { buildSkeleton, type Skeleton } from '../src/skeleton/build';
import { handlesOf } from '../src/skeleton/handles';
import { manySelections } from './helpers';

let seed = 11;
const random = () => (seed = (seed * 48271) % 2147483647) / 2147483647;
const build = (selection: SpeciesId | Selection, given: Partial<Shaping> = {}) => buildSkeleton(typeof selection === 'string' ? uniformSelection(selection) : selection, { ...NATURAL, ...given });
const boneOf = ({ bones }: Skeleton, name: string) => bones.findIndex((b) => b.name === name);

/** A standing animal as rubber, held at one of its points. */
function held(skeleton: Skeleton, id: string, weights?: Weights) {
  const poser = new Poser(skeleton);
  const state = motionState('stand');
  poser.update(state);
  const squish = new Squish(skeleton, weights);
  squish.rest(poser);
  const point = squish.pointOf(handlesOf(skeleton).find((h) => h.id === id)!);
  const start = squish.where(point, new Vector3()).clone();
  squish.grab(point);
  const pull = (way: Vector3, seconds = 2) => {
    squish.pullTo(start.clone().add(way));
    for (let t = 0; t < seconds; t += 1 / 60) squish.advance(1 / 60);
  };
  return { poser, state, squish, point, start, pull };
}
/** Seconds until it has come to rest after it was let go. */
function swingOut(squish: Squish, each?: (seconds: number) => void): number {
  let seconds = 0;
  for (; squish.active && seconds < 12; seconds += 1 / 60) {
    squish.advance(1 / 60);
    each?.(seconds);
  }
  return seconds;
}

/** Point, direction away from the body, and the joints from near to far. */
const PULLS: [SpeciesId, string, [number, number, number], string[]][] = [
  ['elephant', 'trunkTip', [0, -0.5, 1], ['nose.seg5', 'nose.seg2', 'head', 'chest', 'pelvis', 'legHindLeft.foot']],
  ['giraffe', 'head', [0, 0.5, 1], ['head', 'neck', 'chest', 'pelvis', 'legHindLeft.foot']],
  ['dog', 'tailTip', [0, 0.2, -1], ['tail.seg2', 'pelvis', 'chest', 'head', 'legFrontLeft.foot']],
  ['human', 'handFrontLeft', [1, 0.2, 0], ['legFrontLeft.foot', 'legFrontLeft.upper', 'chest', 'pelvis', 'legHindRight.foot']],
  ['shark', 'tailTip', [0, 0, -1], ['tail.seg2', 'pelvis', 'chest', 'head']],
  ['snake', 'head', [0, 0.6, 1], ['head', 'neck', 'chest', 'pelvis', 'tail.seg8']],
];

describe('an animal of rubber', () => {
  test('reaches further and holds back harder the further the finger goes, and joints further away follow later', () => {
    for (const [species, id, way, names] of PULLS) {
      const skeleton = build(species);
      const { squish, pull, point, start } = held(skeleton, id);
      const direction = new Vector3(...way).normalize();
      const bones = names.map((name) => boneOf(skeleton, name));
      // Way of the finger at which each joint has left its place by four centimetres.
      const first = bones.map(() => Infinity);
      let [reach, force, lightest] = [0, 0, 0];
      for (let far = 0.2; far <= 4.01; far += 0.2) {
        pull(direction.clone().multiplyScalar(far), 1.5);
        const now = squish.where(point, new Vector3()).distanceTo(start);
        expect(now, `${species} reach at ${far}`).toBeGreaterThan(reach);
        // The force may sag a little where a foot or a joint lets go, like a rubber band that slips, but never by much.
        expect(squish.pull, `${species} force at ${far}`).toBeGreaterThan(0.85 * force);
        if (far < 0.3) lightest = squish.pull;
        expect(now, species).toBeLessThanOrEqual(FARTHEST);
        [reach, force] = [now, Math.max(force, squish.pull)];
        bones.forEach((bone, i) => {
          if (first[i] === Infinity && squish.awayOf(bone) > 0.04) first[i] = far;
        });
      }
      for (let i = 1; i < bones.length; i++) expect(first[i], `${species}: ${names[i]} after ${names[i - 1]} (${first.join(', ')})`).toBeGreaterThanOrEqual(first[i - 1]);
      // What is held itself moves at once, the far end of the body only when it is pulled hard.
      expect(first[0], species).toBeLessThanOrEqual(0.4);
      expect(first[bones.length - 1], `${species} ${first.join(', ')}`).toBeGreaterThanOrEqual(1);
      expect(squish.pull, `${species} holds back harder`).toBeGreaterThan(3 * lightest);
      // Pulled as far as it goes, the whole animal comes along, even one as heavy as an elephant held by its long, soft trunk.
      expect(squish.awayOf(boneOf(skeleton, 'root')), species).toBeGreaterThan(0.05);
    }
  });

  test('feet hold their ground while the body already gives way', () => {
    const skeleton = build('elephant');
    const { squish, pull } = held(skeleton, 'head');
    pull(new Vector3(0, 0.3, 0.7));
    const chest = squish.awayOf(boneOf(skeleton, 'chest'));
    expect(chest).toBeGreaterThan(0.1);
    // The legs stretch instead: no foot goes a tenth as far as the chest above it.
    for (const slot of skeleton.legSlots) expect(squish.awayOf(skeleton.legs[slot].foot), slot).toBeLessThan(0.1 * chest);
  });

  test('loses energy all the time once it is let go, and ends exactly where it began', () => {
    for (const [species, id, way] of PULLS) {
      const { squish, pull } = held(build(species), id);
      pull(new Vector3(...way).normalize().multiplyScalar(1.6));
      const strength = squish.release();
      expect(strength, species).toBeGreaterThan(0.3);
      const begin = squish.energy;
      let last = begin;
      let most = 0;
      const seconds = swingOut(squish, () => {
        const now = squish.energy;
        most = Math.max(most, (now - last) / begin);
        last = now;
      });
      // Not a thousandth of what it began with ever comes back within a sixtieth of a second.
      expect(most, `${species} gains energy`).toBeLessThan(1e-3);
      expect(seconds, `${species} swings on`).toBeLessThan(6);
      expect(seconds, `${species} is over at once`).toBeGreaterThan(0.8);
      expect(squish.active).toBe(false);
      expect(squish.energy).toBe(0);
    }
  });

  test('swings longer and further beyond its place the further it was pulled', () => {
    const run = (far: number) => {
      const skeleton = build('elephant');
      const { squish, pull, point, start } = held(skeleton, 'trunkTip');
      const direction = new Vector3(0, 0.2, 1).normalize();
      pull(direction.clone().multiplyScalar(far));
      squish.release();
      let beyond = 0;
      const seconds = swingOut(squish, () => (beyond = Math.max(beyond, -squish.where(point, new Vector3()).sub(start).dot(direction))));
      return { beyond, seconds };
    };
    const [near, far] = [run(0.5), run(1.8)];
    expect(near.beyond).toBeGreaterThan(0.03);
    expect(far.beyond).toBeGreaterThan(near.beyond * 1.5);
    expect(far.seconds).toBeGreaterThan(near.seconds);
  });

  test('leaves the poser exactly as it was once it has come to rest', () => {
    const skeleton = build('elephant', { pose: { neck: [12, 0, 0], trunk1: [20, 5, 0] }, weights: { nose: 3 } });
    const untouched = new Poser(skeleton);
    const { poser, state, squish, pull } = held(skeleton, 'trunkTip', skeleton.shaping.weights);
    pull(new Vector3(0.4, 0.3, 1.2), 0.5);
    squish.tick(1 / 60);
    squish.apply(poser);
    const moved = poser.worldPosition[boneOf(skeleton, 'nose.seg5')].clone();
    untouched.update(state);
    expect(moved.distanceTo(untouched.worldPosition[boneOf(skeleton, 'nose.seg5')])).toBeGreaterThan(0.3);
    squish.release();
    for (let i = 0; i < 720 && squish.active; i++) {
      poser.update(state);
      squish.tick(1 / 60);
      squish.apply(poser);
    }
    expect(squish.active).toBe(false);
    poser.update(state);
    squish.apply(poser);
    skeleton.bones.forEach((_, i) => {
      expect(poser.worldPosition[i].distanceTo(untouched.worldPosition[i])).toBe(0);
      expect(poser.worldRotation[i].toArray()).toEqual(untouched.worldRotation[i].toArray());
    });
    expect(skeleton.shaping).toEqual({ ...NATURAL, pose: { neck: [12, 0, 0], trunk1: [20, 5, 0] }, weights: { nose: 3 } });
  });

  test('changes nothing at all as long as nobody has pulled', () => {
    for (const species of ['elephant', 'octopus', 'whale'] as const) {
      const skeleton = build(species);
      const [poser, untouched] = [new Poser(skeleton), new Poser(skeleton)];
      const state = motionState('walk');
      const squish = new Squish(skeleton);
      for (let i = 0; i < 20; i++) {
        state.time += 1 / 30;
        state.phase += 0.05;
        poser.update(state);
        untouched.update(state);
        squish.rest(poser);
        squish.tick(1 / 30);
        squish.apply(poser);
        expect(squish.active).toBe(false);
        expect([poser.rootOffset, ...poser.worldPosition.flatMap((v) => v.toArray()), ...poser.worldRotation.flatMap((q) => q.toArray())]).toEqual([untouched.rootOffset, ...untouched.worldPosition.flatMap((v) => v.toArray()), ...untouched.worldRotation.flatMap((q) => q.toArray())]);
      }
      expect(squish.maps.every((value) => value === 0)).toBe(true);
    }
  });

  test('heavy parts come back slowly, light ones quickly', () => {
    const back = (weight: number) => {
      const { squish, pull, point, start } = held(build('elephant'), 'trunkTip', { nose: weight });
      const direction = new Vector3(0, 0.2, 1).normalize();
      pull(direction.clone().multiplyScalar(1));
      squish.release();
      let seconds = 0;
      while (squish.where(point, new Vector3()).sub(start).dot(direction) > 0 && seconds < 3) {
        squish.advance(1 / 120);
        seconds += 1 / 120;
      }
      return seconds;
    };
    const [light, natural, heavy] = [back(-4), back(0), back(4)];
    expect(light).toBeLessThan(natural * 0.85);
    expect(heavy).toBeGreaterThan(natural * 1.2);
  });

  test('what gets longer gets thinner and what is pushed together thicker, within limits', () => {
    const skeleton = build('elephant');
    const { poser, squish, pull } = held(skeleton, 'trunkTip');
    const bone = boneOf(skeleton, 'nose.seg3');
    const sizes = (way: Vector3) => {
      pull(way, 1);
      squish.tick(1 / 60);
      squish.apply(poser);
      const m = squish.maps.subarray(bone * 12, bone * 12 + 12);
      // Square roots of the eigenvalues of the matrix times its transpose: lengths along and across the bone.
      const columns = [0, 1, 2].map((c) => new Vector3(m[c], m[4 + c], m[8 + c]));
      const volume = Math.abs(columns[0].dot(columns[1].clone().cross(columns[2])));
      // Longest that anything gets: found by putting a direction through the matrix and its transpose again and again.
      const along = new Vector3(0.3, -0.8, 0.5);
      const through = (v: Vector3) => new Vector3(m[0] * v.x + m[1] * v.y + m[2] * v.z, m[4] * v.x + m[5] * v.y + m[6] * v.z, m[8] * v.x + m[9] * v.y + m[10] * v.z);
      for (let i = 0; i < 40; i++) {
        const t = through(along);
        along.set(m[0] * t.x + m[4] * t.y + m[8] * t.z, m[1] * t.x + m[5] * t.y + m[9] * t.z, m[2] * t.x + m[6] * t.y + m[10] * t.z).normalize();
      }
      const longest = through(along).length();
      poser.update(motionState('stand'));
      return { volume, longest };
    };
    const long = sizes(new Vector3(0, 0.3, 2.4));
    expect(long.longest).toBeGreaterThan(1.15);
    expect(long.volume).toBeGreaterThan(0.9);
    expect(long.volume).toBeLessThan(1.1);
    // The head of an animal keeps its size and shape, so that eyes and teeth only move along.
    const head = squish.maps.subarray(boneOf(skeleton, 'head') * 12, boneOf(skeleton, 'head') * 12 + 12);
    const eye = squish.maps.subarray(boneOf(skeleton, 'eyes.leftLid') * 12, boneOf(skeleton, 'eyes.leftLid') * 12 + 12);
    expect([...eye]).toEqual([...head]);
    for (let row = 0; row < 3; row++) expect(Math.hypot(head[row * 4], head[row * 4 + 1], head[row * 4 + 2])).toBeCloseTo(1, 5);
  });

  test('never yields a wrong number or leaves its bounds, however wildly and irregularly it is pulled', () => {
    const bodies: Selection[] = [...SPECIES_IDS.map((species) => uniformSelection(species)), ...[...manySelections()].slice(SPECIES_IDS.length).filter((_, i) => i % 40 === 0)];
    let pulls = 0;
    for (const [b, selection] of bodies.entries()) {
      const removed = b % 5 === 3 ? (['legFrontLeft', 'tail', 'earRight'] as const).slice(0, 1 + (b % 3)) : [];
      const skeleton = build(selection, { removed: [...removed], stance: b % 7 === 2 ? 2 : NATURAL.stance });
      const poser = new Poser(skeleton);
      const state = motionState('stand');
      const squish = new Squish(skeleton, { head: 4, tail: -4, belly: b % 3 === 0 ? 4 : -2 });
      const handles = handlesOf(skeleton);
      poser.update(state);
      squish.rest(poser);
      squish.calm = b % 11 === 5;
      for (let round = 0; round < 6; round++) {
        const handle = handles[Math.floor(random() * handles.length)];
        const point = squish.pointOf(handle);
        expect(point, `${skeleton.bones[handle.bone].name}`).toBeGreaterThanOrEqual(0);
        squish.grab(point);
        pulls++;
        const frames = 4 + Math.floor(random() * 30);
        for (let i = 0; i <= frames; i++) {
          // Between ten and a hundred and twenty pictures per second, with a hitch of a second now and then.
          const seconds = random() < 0.05 ? 1.2 : 1 / (10 + 110 * random());
          state.time += seconds;
          if (i < frames * 0.7) squish.pullTo(new Vector3((random() - 0.5) * 40, (random() - 0.5) * 40, (random() - 0.5) * 40));
          else if (squish.held) squish.release();
          poser.update(state);
          squish.tick(seconds);
          squish.apply(poser);
          for (let k = 0; k < skeleton.bones.length; k++) {
            const at = poser.worldPosition[k];
            const turn = poser.worldRotation[k];
            const sane = [at.x, at.y, at.z, turn.x, turn.y, turn.z, turn.w].every(Number.isFinite) && at.length() < 2 * FARTHEST + 12;
            if (!sane) throw new Error(`body ${b}, ${skeleton.bones[k].name}: ${at.toArray()}`);
          }
          expect(squish.maps.every(Number.isFinite)).toBe(true);
          expect(Number.isFinite(squish.energy)).toBe(true);
        }
      }
      if (squish.held) squish.release();
      let seconds = 0;
      for (; squish.active && seconds < 12; seconds += 1 / 15) {
        poser.update(state);
        squish.tick(1 / 15);
        squish.apply(poser);
      }
      expect(squish.active, `body ${b} swings on`).toBe(false);
    }
    expect(pulls).toBeGreaterThan(400);
  });

  test('swings alike at ten and at sixty pictures per second', () => {
    const run = (rate: number) => {
      const { squish, pull, point, start } = held(build('giraffe'), 'head');
      pull(new Vector3(0, 0.3, 1.2));
      squish.release();
      const ways: number[] = [];
      for (let i = 0; i < rate; i++) {
        squish.advance(1 / rate);
        if ((i + 1) % (rate / 10) === 0) ways.push(squish.where(point, new Vector3()).distanceTo(start));
      }
      return ways;
    };
    const [slow, fast] = [run(10), run(60)];
    slow.forEach((way, i) => expect(Math.abs(way - fast[i]), `after ${(i + 1) / 10} s`).toBeLessThan(0.02));
  });

  test('glides home without swinging for people who asked for less movement, and at once when it is stopped', () => {
    const { squish, pull, point, start } = held(build('elephant'), 'trunkTip');
    const direction = new Vector3(0, 0.2, 1).normalize();
    pull(direction.clone().multiplyScalar(1.5));
    squish.calm = true;
    squish.release();
    let beyond = 0;
    const seconds = swingOut(squish, () => (beyond = Math.min(beyond, squish.where(point, new Vector3()).sub(start).dot(direction))));
    expect(beyond).toBeGreaterThan(-1e-9);
    expect(seconds).toBeLessThan(1.2);
    squish.calm = false;
    squish.grab(point);
    pull(direction.clone().multiplyScalar(1.5), 0.5);
    squish.hurry();
    expect(swingOut(squish)).toBeLessThan(0.6);
    squish.grab(point);
    pull(direction, 0.5);
    squish.stop();
    expect(squish.active).toBe(false);
    expect(squish.where(point, new Vector3()).distanceTo(start)).toBe(0);
  });

  test('can be taken again while it still swings, at the place where it is', () => {
    const { squish, pull, point, start } = held(build('dog'), 'tailTip');
    pull(new Vector3(0, 0.6, -1));
    squish.release();
    for (let i = 0; i < 4; i++) squish.advance(1 / 60);
    const before = squish.where(point, new Vector3()).clone();
    expect(before.distanceTo(start)).toBeGreaterThan(0.05);
    squish.grab(point);
    squish.advance(1 / 60);
    expect(squish.where(point, new Vector3()).distanceTo(before)).toBeLessThan(1e-9);
    expect(squish.held).toBe(true);
  });
});
