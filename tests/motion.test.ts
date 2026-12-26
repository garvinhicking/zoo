import { Vector3 } from 'three';
import { describe, expect, test } from 'vitest';
import { GALLOP, LEAP, RACE, SLOW, TROT, WALK, cycle, footStep, landing, type Gait } from '../src/animation/gait';
import { GAITS, MOTION_IDS, advanceMotion, initialMotion, motionIndex, motionState, type Motion, type MotionState } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { SWAY_TEXEL, SoftBody } from '../src/animation/softBody';
import { loadMotion, saveMotion } from '../src/app/device';
import { motionHint } from '../src/app/motionPanel';
import { FOOT_SLOTS, NATURAL, SPECIES_IDS, uniformSelection, type Selection, type Shaping } from '../src/catalog';
import { LAND, MOUNTAIN_PATH, SEA, SEABED, STEPPING_STONES, type Terrain } from '../src/scenery/terrain';
import { LEG_SLOTS, buildSkeleton, type Skeleton } from '../src/skeleton/build';
import { manySelections } from './helpers';

const DT = 1 / 60;
const DEGREE = 180 / Math.PI;
const legs = ['legFrontLeft', 'legFrontRight', 'legHindLeft', 'legHindRight'] as const;
const GROUNDED = MOTION_IDS.filter((_, i) => GAITS[i]);
const IN_THE_AIR = ['roll', 'fall', 'fly', 'hover', 'swim', 'dive'] as const;

const wild = [...manySelections()].slice(SPECIES_IDS.length).filter((_, i) => i % 40 === 0);
const animals: [string, Selection, Shaping][] = [
  ...SPECIES_IDS.map((species): [string, Selection, Shaping] => [species, uniformSelection(species), NATURAL]),
  ...wild.map((selection, i): [string, Selection, Shaping] => [`mixture ${i}`, selection, NATURAL]),
  ['elephant on three legs', uniformSelection('elephant'), { ...NATURAL, removed: ['legFrontLeft'] }],
  ['dog without front legs', uniformSelection('dog'), { ...NATURAL, removed: ['legFrontLeft', 'legFrontRight'] }],
  ['elephant without legs', uniformSelection('elephant'), { ...NATURAL, removed: legs }],
  ['elephant on two legs', uniformSelection('elephant'), { ...NATURAL, stance: 2 }],
  ['human on one leg', uniformSelection('human'), { ...NATURAL, removed: ['legHindLeft'] }],
  ['human on all fours', uniformSelection('human'), { ...NATURAL, stance: 4 }],
  ['horse on stumps', uniformSelection('horse'), { ...NATURAL, removed: FOOT_SLOTS }],
  ['dog with foreign feet', { ...uniformSelection('dog'), footFrontLeft: 'trex', footFrontRight: 'human', footHindLeft: 'elephant', footHindRight: 'goldfish' }, NATURAL],
  ['horse with uneven legs', uniformSelection('horse'), { ...NATURAL, sizes: { legHindLeft: { length: 1.4, width: 1 }, legFrontRight: { length: 0.7, width: 1 } } }],
];
const skeletons = animals.map(([name, selection, shaping]) => ({ name, skeleton: buildSkeleton(selection, shaping) }));

/** Runs a motion that has been going on for a while. */
function* run(motion: Motion, skeleton: Skeleton, terrain: Terrain, seconds: number, dt = DT): Generator<{ poser: Poser; state: MotionState }> {
  const poser = new Poser(skeleton, terrain);
  const state = motionState(motion);
  for (let t = 0; t < seconds; t += dt) {
    advanceMotion(state, dt, motion, skeleton.stride);
    poser.update(state);
    yield { poser, state };
  }
}

const kneeAngle = (poser: Poser, skeleton: Skeleton, slot: (typeof LEG_SLOTS)[number]): number => {
  const { upper, lower, foot } = skeleton.legs[slot];
  const p = poser.worldPosition;
  return p[lower].clone().sub(p[upper]).angleTo(p[foot].clone().sub(p[lower])) * DEGREE;
};

/**
 * Largest bend a knee may reach: 125 degrees for a leg that stands stretched, and a little more than its own
 * fold for a leg that is built folded, such as the hind leg of a crouching frog.
 */
const kneeLimit = (skeleton: Skeleton, slot: (typeof LEG_SLOTS)[number]): number => {
  const { upper, lower, foot } = skeleton.legs[slot];
  const [a, b, c] = [upper, lower, foot].map((bone) => new Vector3(...skeleton.bones[bone].rest));
  return Math.max(125, b.clone().sub(a).angleTo(c.sub(b)) * DEGREE + 10);
};

describe('gaits', () => {
  const carrying = (gait: Gait, phase: number) => legs.filter((slot) => footStep(slot, phase, gait).lift === 0);
  const phases = Array.from({ length: 200 }, (_, i) => i / 200);
  const count = (gait: Gait, feet: number) => phases.filter((p) => carrying(gait, p).length === feet).length / 200;

  test('a walk always keeps two or three feet on the ground, front follows hind on each side', () => {
    for (const gait of [WALK, SLOW]) {
      expect(count(gait, 0) + count(gait, 1)).toBe(0);
      expect(legs.slice().sort((a, b) => landing(gait, 'steps', legs.indexOf(a)) - landing(gait, 'steps', legs.indexOf(b)))).toEqual(['legHindLeft', 'legFrontLeft', 'legHindRight', 'legFrontRight']);
    }
    expect(count(SLOW, 4) + count(SLOW, 3)).toBeGreaterThan(count(WALK, 4) + count(WALK, 3));
  });

  test('a trot moves diagonal pairs with a flight after each of them', () => {
    for (const p of phases) {
      const feet = carrying(TROT, p);
      expect(feet.includes('legFrontLeft')).toBe(feet.includes('legHindRight'));
      expect(feet.includes('legFrontRight')).toBe(feet.includes('legHindLeft'));
    }
    expect(flights(TROT)).toBe(2);
  });

  test('a gallop flies once, the fastest run twice, and a leap uses all feet at once', () => {
    expect([flights(GALLOP), flights(RACE), flights(LEAP)]).toEqual([1, 2, 1]);
    expect(count(LEAP, 4)).toBeGreaterThan(0.3);
    expect(count(LEAP, 0)).toBeGreaterThan(0.4);
    // Whoever runs on two legs changes them even in a gallop.
    for (const gait of [WALK, TROT, GALLOP, RACE]) expect(Math.abs(landing(gait, 'upright', 2) - landing(gait, 'upright', 3))).toBe(0.5);
  });

  function flights(gait: Gait): number {
    return phases.filter((p, i) => carrying(gait, p).length === 0 && carrying(gait, phases[(i + 199) % 200]).length > 0).length;
  }
});

describe.each([['meadow', LAND], ['stones', STEPPING_STONES], ['mountains', MOUNTAIN_PATH]] as const)('on %s', (_name, terrain) => {
  test.each(GROUNDED)('feet do not slip while an animal moves: %s', (motion) => {
    const gait = GAITS[motionIndex(motion)]!;
    for (const { name, skeleton } of skeletons) {
      if (skeleton.legSlots.length === 0) continue;
      const last = new Map<string, { at: Vector3; ground: number }>();
      const worst = { slip: 0, sink: 0, above: 0, knee: -Infinity };
      for (const { poser, state } of run(motion, skeleton, terrain, 2.2)) {
        for (const slot of skeleton.legSlots) {
          const p = poser.contactPoint(slot);
          const carries = cycle(state.phase - landing(gait, poser.figure.plan.style, legs.indexOf(slot))) < gait.duty;
          const ground = terrain.height(p.x, p.z + state.ground) - terrain.base(state.ground);
          worst.knee = Math.max(worst.knee, kneeAngle(poser, skeleton, slot) - kneeLimit(skeleton, slot));
          worst.sink = Math.max(worst.sink, ground - p.y);
          if (!carries) {
            last.delete(slot);
            continue;
          }
          worst.above = Math.max(worst.above, p.y - ground);
          const before = last.get(slot);
          if (before) worst.slip = Math.max(worst.slip, Math.hypot(p.x - before.at.x, p.y + terrain.base(state.ground) - before.at.y, p.z + state.ground - before.at.z - before.ground));
          p.y += terrain.base(state.ground);
          last.set(slot, { at: p, ground: state.ground });
        }
      }
      // In wild mixtures a short leg may be at its limit for a moment: 13 mm with the front legs of lobster and chameleon in a gallop over stones.
      expect(worst.slip, `${name} slips`).toBeLessThan(name.startsWith('mixture') ? 0.015 : 0.004);
      // A swinging foot may brush the edge of a stone; `scenery.test.ts` checks whole soles.
      expect(worst.sink, `${name} sinks in`).toBeLessThan(terrain.flat ? 0.004 : 0.24);
      expect(worst.above, `${name} hovers`).toBeLessThan(terrain.flat ? 0.02 : 0.26);
      expect(worst.knee, `${name} bends its knee too far`).toBeLessThan(0);
    }
  });
});

describe('above the ground', () => {
  /** Lowest point of torso, head and feet. */
  const lowest = (poser: Poser, skeleton: Skeleton, exact = false) => {
    let low = Infinity;
    for (const shape of skeleton.shapes) {
      if (!['chest', 'belly', 'rump', 'head', 'mouth'].includes(shape.part)) continue;
      const { rest } = skeleton.bones[shape.bone];
      // How far the shape reaches down: at least its smallest radius; exactly, an ellipsoid may be much deeper than wide like the body of a goldfish.
      const down = new Vector3(0, 1, 0).applyQuaternion(poser.worldRotation[shape.bone].clone().invert());
      const radius = shape.kind === 'capsule' || !exact ? Math.min(...shape.radii) : Math.hypot(shape.radii[0] * down.x, shape.radii[1] * down.y, shape.radii[2] * down.z);
      for (const p of shape.kind === 'capsule' ? [shape.from, shape.to] : [shape.center]) {
        const at = new Vector3(p[0] - rest[0], p[1] - rest[1], p[2] - rest[2]).applyQuaternion(poser.worldRotation[shape.bone]).add(poser.worldPosition[shape.bone]);
        low = Math.min(low, at.y - radius);
      }
    }
    for (const slot of skeleton.legSlots) low = Math.min(low, poser.contactPoint(slot).y);
    return low;
  };

  test.each(IN_THE_AIR)('no body sinks into the ground and every joint keeps its limits: %s', (motion) => {
    for (const terrain of [LAND, SEABED, STEPPING_STONES]) {
      for (const { name, skeleton } of skeletons) {
        let [low, deepest, highest, knee] = [Infinity, Infinity, -Infinity, -Infinity];
        for (const { poser } of run(motion, skeleton, terrain, 4, 1 / 20)) {
          const now = lowest(poser, skeleton);
          low = Math.min(low, now);
          deepest = Math.min(deepest, lowest(poser, skeleton, true));
          highest = Math.max(highest, now);
          for (const slot of skeleton.legSlots) knee = Math.max(knee, kneeAngle(poser, skeleton, slot) - kneeLimit(skeleton, slot));
        }
        expect(low, `${name} sinks in`).toBeGreaterThan(-0.09);
        expect(knee, `${name} bends its knee too far`).toBeLessThan(0);
        // Rolling and falling bodies come down to the ground, all others leave it.
        if (motion === 'roll' || motion === 'fall') expect(deepest, `${name} never lands`).toBeLessThan(terrain.ridge + 0.3);
        if (motion !== 'roll') expect(highest, `${name} stays down`).toBeGreaterThan(0.2);
      }
    }
  });

  test('a rolling animal turns completely, one that avoids motion only rocks', () => {
    const { skeleton } = skeletons[0];
    const up = (calm: boolean) => {
      const poser = new Poser(skeleton);
      const state = motionState('roll', { calm });
      let least = 1;
      for (let i = 0; i < 300; i++) {
        poser.update(advanceMotion(state, DT, 'roll'));
        least = Math.min(least, new Vector3(0, 1, 0).applyQuaternion(poser.worldRotation[0]).y);
      }
      return least;
    };
    expect(up(false)).toBeLessThan(-0.99);
    expect(up(true)).toBeGreaterThan(0.85);
  });

  test('swimming animals stay at the surface and diving ones leave it', () => {
    for (const { name, skeleton } of skeletons) {
      const range = (motion: Motion) => {
        const heights: number[] = [];
        for (const { poser } of run(motion, skeleton, SEA, 8, 1 / 20)) heights.push(poser.carry.y);
        return Math.max(...heights) - Math.min(...heights);
      };
      expect(range('swim'), name).toBeLessThan(0.35);
      expect(range('dive'), name).toBeGreaterThan(1.2);
    }
  });
});

describe('transitions', () => {
  test('every change of motion is smooth for every kind of body', () => {
    // A path that visits every ordered pair would take 182 changes; each body walks a different part of it.
    const pairs = MOTION_IDS.flatMap((a) => MOTION_IDS.filter((b) => b !== a).map((b) => [a, b] as const));
    skeletons.forEach(({ name, skeleton }, k) => {
      const terrain = [LAND, STEPPING_STONES, SEA, SEABED][k % 4];
      for (let i = k % 7; i < pairs.length; i += 7) {
        const [from, to] = pairs[i];
        const poser = new Poser(skeleton, terrain);
        const state = motionState(from, { phase: 0.37 + (k % 5) * 0.13 });
        const last = skeleton.bones.map(() => new Vector3());
        for (let f = 0; f < 150; f++) {
          // The last change comes before the previous one is over.
          poser.update(advanceMotion(state, DT, f < 20 ? from : f < 110 ? to : f < 125 ? from : to, skeleton.stride));
          let worst = 0;
          let bone = '';
          poser.worldPosition.forEach((p, b) => {
            // Wings, ears and the like have their own quick pace.
            if (/^(wings|ear|tail|nose)/.test(skeleton.bones[b].name)) return;
            const way = p.distanceTo(last[b]);
            if (way > worst) [worst, bone] = [way, skeleton.bones[b].name];
            last[b].copy(p);
          });
          // 0.5 metres per frame are 30 metres per second; a jump of the pose would be far beyond.
          if (f > 0) expect(worst, `${name}: ${from} to ${to}, frame ${f}, ${bone}`).toBeLessThan(0.5);
        }
      }
    });
  });

  test('shares always add up to one and a somersault ends on the feet', () => {
    const state = initialMotion();
    const plan: Motion[] = ['roll', 'walk', 'fly', 'roll', 'stand', 'race', 'dive', 'stand'];
    for (const [i, motion] of plan.entries()) {
      for (let f = 0; f < 60 + 37 * i; f++) {
        advanceMotion(state, DT, motion);
        expect(state.mix.reduce((a, b) => a + b, 0)).toBeCloseTo(1, 5);
        // Never upside down unless it rolls.
        if (state.mix[motionIndex('roll')] === 0) expect(Math.min(state.turn, Math.PI * 2 - state.turn)).toBeLessThan(0.02);
      }
    }
    expect(state.mix[motionIndex('stand')]).toBe(1);
    expect(state.turn).toBe(0);
  });

  test('the state is changed in place, so that frames need no memory', () => {
    const state = initialMotion();
    const { mix } = state;
    expect(advanceMotion(state, DT, 'race')).toBe(state);
    expect(state.mix).toBe(mix);
  });
});

test('skin follows stronger movements more, but only within limits', () => {
  const { skeleton } = skeletons[0];
  const swing = (motion: Motion) => {
    const soft = new SoftBody(skeleton);
    let most = 0;
    for (const { poser, state } of run(motion, skeleton, LAND, 4)) {
      soft.update(poser, state);
      expect(soft.data.every(Number.isFinite)).toBe(true);
      const at = SWAY_TEXEL * 4;
      most = Math.max(most, Math.hypot(soft.data[at], soft.data[at + 1]));
    }
    return most;
  };
  const [walk, trot, jump] = (['walk', 'trot', 'jump'] as const).map(swing);
  expect(trot).toBeGreaterThan(1.2 * walk);
  expect(jump).toBeGreaterThan(1.2 * walk);
  for (const motion of MOTION_IDS) expect(swing(motion), motion).toBeLessThan(0.17);
});

test('the chosen motion is remembered and unknown ones are ignored', () => {
  const values = new Map<string, string>();
  const storage = { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => void values.set(key, value) };
  expect(loadMotion(storage)).toBe('stand');
  saveMotion(storage, 'gallop');
  expect(loadMotion(storage)).toBe('gallop');
  values.set('zoo.motion', 'teleport');
  expect(loadMotion(storage)).toBe('stand');
  const refuse = () => { throw new Error('blocked'); };
  expect(loadMotion({ getItem: refuse })).toBe('stand');
  expect(() => saveMotion({ setItem: refuse }, 'walk')).not.toThrow();
  expect([motionHint('swim', 'land'), motionHint('dive', 'land')].every(Boolean)).toBe(true);
  expect(motionHint('swim', 'surface') + motionHint('dive', 'under') + motionHint('walk', 'land')).toBe('');
});
