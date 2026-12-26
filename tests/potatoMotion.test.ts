import { describe, expect, it } from 'vitest';
import { MOTION_IDS, advanceMotion, motionState, type Motion } from '../src/animation/motion';
import { CREATURES } from '../src/potato/creatures';
import { holeOn } from '../src/potato/holes';
import { pieceDef } from '../src/potato/donor';
import { PotatoPerformer } from '../src/potato/performer';
import { addPart, changePart, movePart, removePart } from '../src/potato/plan';
import { PotatoPoser } from '../src/potato/poser';
import type { PotatoActor } from '../src/potato/render';
import { buildPotatoSkeleton } from '../src/potato/skeleton';
import { buildPotato, clearSkinCache, type PotatoBuild } from '../src/potato/skin';
import { LEVEL, MOUNTAIN_PATH, SEA, SEABED, STEPPING_STONES, type Terrain } from '../src/scenery/terrain';
import { lowestSkin } from './potatoSkin';

const NAMES = ['dog', 'eagle', 'nineLegs', 'legChain', 'threeHeads', 'headOnTail', 'onlyBody', 'oneLeg', 'bigHead', 'potatoHead', 'centipede', 'tentacles'];
const builds = new Map<string, PotatoBuild>();
const built = (name: string) => {
  if (!builds.has(name)) builds.set(name, buildPotato({ plan: CREATURES[name](), joint: 'soft', mode: 'performance', level: 1 }));
  return builds.get(name)!;
};
/** Plays a motion from standing and reports every picture. */
function play(poser: PotatoPoser, motion: Motion, terrain: Terrain, seconds: number, see: (state: ReturnType<typeof motionState>, frame: number) => void, start = motionState('stand')): void {
  poser.terrain = terrain;
  for (let frame = 0; frame < seconds * 60; frame++) {
    advanceMotion(start, 1 / 60, motion, poser.stride, poser.heft.tempo);
    poser.update(start);
    see(start, frame);
  }
}

describe('all motions of the animals for creatures of any build', () => {
  it('leave nothing in the ground', () => {
    for (const name of NAMES) {
      const build = built(name);
      const poser = new PotatoPoser(build.skeleton);
      for (const motion of MOTION_IDS) {
        let deepest = { y: Infinity, piece: '' };
        play(poser, motion, LEVEL, 5, (state, frame) => {
          if (frame % 13 !== 0) return;
          const low = lowestSkin(build, poser, LEVEL, state.ground, 9);
          if (low.y < deepest.y) deepest = low;
        });
        // Thin legs give way within a few pictures when a creature falls on them or rolls over them; without that they would jump.
        expect(deepest.y, `${name} ${motion} ${deepest.piece}`).toBeGreaterThan(motion === 'roll' || motion === 'fall' ? -0.32 : -0.22);
      }
    }
  });

  it('are at home on stones, on mountains and in the sea', () => {
    for (const name of ['dog', 'nineLegs', 'onlyBody', 'oneLeg', 'potatoHead']) {
      const build = built(name);
      const poser = new PotatoPoser(build.skeleton);
      for (const [terrain, most] of [[STEPPING_STONES, -0.26], [MOUNTAIN_PATH, -0.2], [SEABED, -0.2]] as const) for (const motion of ['stand', 'walk', 'gallop', 'jump', 'swim'] as const) {
        let deepest = Infinity;
        play(poser, motion, terrain, 5, (state, frame) => (deepest = frame % 13 ? deepest : Math.min(deepest, lowestSkin(build, poser, terrain, state.ground, 9).y)));
        expect(deepest, `${name} ${motion} ${terrain.period}`).toBeGreaterThan(most);
      }
      // It stands in the water up to its middle and stays there while it swims; diving takes it below.
      const [heights, deep]: number[][] = [[], []];
      play(poser, 'swim', SEA, 6, (_, frame) => frame > 90 && heights.push(poser.carry.y));
      play(poser, 'dive', SEA, 8, (_, frame) => frame > 90 && deep.push(poser.carry.y));
      expect(Math.max(...heights.map(Math.abs)), name).toBeLessThan(0.2);
      expect(Math.min(...deep), name).toBeLessThan(-0.5);
      expect(poser.level, name).toBeGreaterThan(0);
      expect(poser.outline.halfLength, name).toBeGreaterThan(0.2);
    }
  });

  it('keep planted feet where they are, also on uneven ground', () => {
    for (const name of ['dog', 'nineLegs', 'centipede', 'oneLeg']) {
      const poser = new PotatoPoser(buildPotatoSkeleton(CREATURES[name]()));
      for (const terrain of [LEVEL, STEPPING_STONES, MOUNTAIN_PATH]) for (const motion of ['slow', 'walk', 'trot', 'gallop', 'race', 'stumble', 'jump'] as const) {
        const last = new Map<number, { z: number; x: number; ground: number }>();
        let [planted, slipped] = [0, 0];
        play(poser, motion, terrain, 4, (state, frame) => {
          for (const leg of poser.legs) {
            const before = last.get(leg.foot);
            last.delete(leg.foot);
            if (!leg.carries || leg.lift > 0 || frame < 50) continue;
            const { x, z } = poser.worldPosition[leg.foot];
            if (before) {
              planted++;
              if (Math.hypot(z - before.z + (state.ground - before.ground), x - before.x) > 0.012) slipped++;
            }
            last.set(leg.foot, { x, z, ground: state.ground });
          }
        });
        expect(planted, `${name} ${motion}`).toBeGreaterThan(20);
        expect(slipped / planted, `${name} ${motion} ${terrain.period}`).toBeLessThan(0.06);
      }
    }
  });

  it('go over into each other without a jump', () => {
    for (const name of NAMES) {
      const poser = new PotatoPoser(buildPotatoSkeleton(CREATURES[name]()));
      const state = motionState('stand');
      let before = poser.worldPosition.map((p) => p.clone());
      for (const motion of [...MOTION_IDS, 'race', 'roll', 'stand', 'fall', 'walk'] as Motion[]) {
        play(poser, motion, LEVEL, 2, () => {
          const now = poser.worldPosition.map((p) => p.clone());
          const [far, bone] = now.reduce(([most, at], p, i) => (p.distanceTo(before[i]) > most ? [p.distanceTo(before[i]), i] : [most, at]), [0, 0]);
          // The tip of a giraffe's neck is fast in a somersault; what is wrong jumps by metres.
          expect(far, `${name} ${motion} ${poser.skeleton.bones[bone].name}`).toBeLessThan(0.75);
          before = now;
        }, state);
      }
    }
  });

  it('look different from each other', () => {
    const poser = new PotatoPoser(buildPotatoSkeleton(CREATURES.dog()));
    const reach = (motion: Motion) => {
      const seen: number[] = [];
      play(poser, motion, LEVEL, 5, (_, frame) => frame > 60 && seen.push(poser.carry.y));
      return [Math.min(...seen), Math.max(...seen)];
    };
    expect(reach('fall')[1]).toBeGreaterThan(1.5);
    expect(reach('hover')[0]).toBeGreaterThan(0.4);
    const [low, high] = reach('dive');
    expect(high - low).toBeGreaterThan(1);
    expect(Math.abs(reach('walk')[1])).toBeLessThan(0.2);
    // A somersault turns all the way round.
    let upside = 1;
    play(poser, 'roll', LEVEL, 4, () => (upside = Math.min(upside, 1 - 2 * (poser.worldRotation[0].x ** 2 + poser.worldRotation[0].z ** 2))));
    expect(upside).toBeLessThan(-0.9);
  });
});

describe('a creature that performs', () => {
  it('gets up, moves, holds still and goes on where it was', () => {
    const poser = new PotatoPoser(buildPotatoSkeleton(CREATURES.dog()));
    const actor = { poser, group: { position: { y: 0 } }, update: (state: never) => poser.update(state) } as unknown as PotatoActor;
    const performer = new PotatoPerformer();
    expect(performer.active).toBe(false);
    performer.begin();
    const run = (seconds: number) => {
      for (let i = 0; i < seconds * 60; i++) {
        performer.advance(1 / 60, actor);
        performer.show(actor, LEVEL, 0.4);
      }
    };
    run(0.5);
    expect(performer.rising).toBeGreaterThan(0.4);
    expect(performer.rising).toBeLessThan(0.7);
    expect(actor.group.position.y).toBeGreaterThan(0.1);
    run(2);
    expect([performer.rising, actor.group.position.y]).toEqual([1, 0]);
    const { ground, time } = performer.state;
    expect(ground).toBeGreaterThan(0.5);
    performer.paused = true;
    const pose = poser.worldPosition.map((p) => p.clone());
    run(1);
    expect([performer.state.ground, performer.state.time]).toEqual([ground, time]);
    poser.worldPosition.forEach((p, i) => expect(p.distanceTo(pose[i])).toBeLessThan(1e-3));
    performer.paused = false;
    performer.motion = 'fall';
    run(2);
    expect(performer.state.time).toBeGreaterThan(time);
    expect(performer.follow.length()).toBeGreaterThan(0.2);
  });
});

describe('soft skin that is made again', () => {
  it('is the same as if everything were new, wherever a part has changed', () => {
    const plan = CREATURES.threeHeads();
    const changes = [
      plan, addPart(plan, { kind: 'tail', species: 'cat' }, '0', holeOn(pieceDef('body', 'bear')!, [0, 0.8, -0.5], [0, 1, 0])).plan, changePart(plan, '1', { scale: 1.4 }),
      removePart(plan, '2').plan, movePart(plan, '3', '0', holeOn(pieceDef('body', 'bear')!, [0, 0.9, 0], [0, 1, 0])), plan,
    ];
    const make = (one: typeof plan) => buildPotato({ plan: one, joint: 'soft', mode: 'performance', level: 1 });
    clearSkinCache();
    const quick = changes.map(make);
    changes.forEach((change, i) => {
      clearSkinCache();
      const fresh = make(change);
      expect(quick[i].triangles, `${i}`).toBe(fresh.triangles);
      for (const key of ['positions', 'normals', 'boneWeights', 'surfaceWeights'] as const) {
        const [a, b] = [quick[i].mesh[key], fresh.mesh[key]];
        expect(a.length).toBe(b.length);
        expect(a.reduce((most, value, k) => Math.max(most, Math.abs(value - b[k])), 0), `${i} ${key}`).toBeLessThan(1e-3);
      }
      expect([...quick[i].mesh.boneIndices]).toEqual([...fresh.mesh.boneIndices]);
      expect([...quick[i].details.bones]).toEqual([...fresh.details.bones]);
    });
  });
});
