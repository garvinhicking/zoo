import { describe, expect, it } from 'vitest';
import { advanceMotion, motionState, type Motion } from '../src/animation/motion';
import { SPECIES_IDS, uniformSelection } from '../src/catalog';
import { PERFORMANCE_TRIANGLE_LIMIT } from '../src/mesh/quality';
import { CREATURES, Sketch, randomPlan, rebuilt } from '../src/potato/creatures';
import { pieceDef, pieceMesh } from '../src/potato/donor';
import { ladder } from '../src/potato/field';
import { holeOn } from '../src/potato/holes';
import { mirrorX } from '../src/potato/math';
import {
  PART_HINT, POTATO_KINDS, addHole, addPart, attachParts, changePart, checkPlan, countPieces, movePart, needsHint, planFromJson, planToJson, removePart, repairPlan, startPlan,
  subtreeOf, type PotatoPlan,
} from '../src/potato/plan';
import { PotatoPoser } from '../src/potato/poser';
import { bestSnap, comesAlong, holeFor, onScreen, partAt, pick, piecesOf, sockets } from '../src/potato/query';
import { BONE_LIMIT, SURFACE_LIMIT, buildPotatoSkeleton, toDonor } from '../src/potato/skeleton';
import { FINE_TRIANGLE_LIMIT, buildPotato, qualityFor, triangleLimit } from '../src/potato/skin';
import { buildSkeleton } from '../src/skeleton/build';

const MOTIONS: Motion[] = ['stand', 'walk', 'gallop', 'jump', 'fly'];
const near = (a: readonly number[], b: readonly number[], by = 1e-6) => a.every((value, i) => Math.abs(value - b[i]) <= by);
const plans = (): [string, PotatoPlan][] => [
  ...Object.entries(CREATURES).map(([name, make]): [string, PotatoPlan] => [name, make()]),
  ...[3, 8, 15, 30, 60].flatMap((count) => [1, 2, 3, 4, 5, 6].map((seed): [string, PotatoPlan] => [`random ${count}/${seed}`, randomPlan(seed * 31 + count, count)])),
];

/** The budget; eyes, teeth and feathers that fill it alone leave the skin a third of it, because on a coarser grid legs would fall apart. */
const roomFor = ({ skeleton, details }: ReturnType<typeof buildPotato>) => {
  const limit = triangleLimit(skeleton.pieces.length, 'performance');
  return Math.max(limit, details.indices.length / 3 + 0.35 * limit);
};

describe('potato plan', () => {
  it('offers the creatures that the mode is judged by', () => {
    expect(Object.keys(CREATURES).length).toBeGreaterThanOrEqual(12);
    expect(countPieces(CREATURES.parts25())).toBeGreaterThanOrEqual(25);
    expect(countPieces(CREATURES.parts50())).toBeGreaterThanOrEqual(50);
    expect(countPieces(CREATURES.nineLegs())).toBe(11);
  });

  it('survives JSON and repairing unchanged', () => {
    for (const [name, plan] of plans()) {
      expect(checkPlan(plan), name).toEqual([]);
      expect(repairPlan(plan), name).toEqual(plan);
      expect(planToJson(planFromJson(planToJson(plan))), name).toBe(planToJson(plan));
      expect(planFromJson(planToJson(plan)), name).toEqual(plan);
    }
  });

  it('turns rubbish into something that can be built', () => {
    for (const rubbish of [null, 7, 'x', {}, { parts: 3 }, { parts: [null, { id: 'a' }] }, { parts: [{ id: 'a', kind: 'head', species: 'dog' }] }]) {
      expect(checkPlan(repairPlan(rubbish))).toEqual([]);
    }
    expect(planFromJson('{nonsense').parts).toEqual([]);
    const repaired = repairPlan({
      parts: [
        { id: 'b', kind: 'body', species: 'pig', scale: 99 },
        { id: 'x', kind: 'legFront', species: 'dog', on: 'gone', at: [0, 0, 0], dir: [0, -1, 0] },
        { id: 'y', kind: 'tail', species: 'dog', on: 'x', at: [0, 0, 0], dir: [0, -1, 0] },
        { id: 'l', kind: 'legHind', species: 'unknown', on: 'b', at: [0, 0, 0], dir: [0, -1, 0] },
        { id: 'e', kind: 'eye', species: 'cat', on: 'b', at: [0.12345678, Number.NaN, 5], dir: [0, 0, 0], turn: 725.4, scale: 0.01 },
      ],
    });
    expect(repaired.parts.map((part) => part.id)).toEqual(['b', 'e']);
    expect(repaired.parts[0].scale).toBe(2.5);
    expect(repaired.parts[1]).toMatchObject({ at: [0.123, 0, 5], scale: 0.4, turn: 5 });
    expect(Math.hypot(...repaired.parts[1].dir!)).toBeCloseTo(1, 2);
  });

  it('keeps ids through every change and never uses one twice', () => {
    let plan = startPlan('pig');
    const body = pieceDef('body', 'pig')!;
    const below = holeOn(body, [0.5, -0.3, 0.5], [0, -1, 0]);
    const leg = addPart(plan, { kind: 'legFront', species: 'horse', mirror: true }, '0', below);
    const foot = addPart(leg.plan, { kind: 'eye', species: 'frog' }, leg.id, { at: [0, -0.5, 0.1], dir: [0, 0, 1] });
    plan = addHole(foot.plan, leg.id, { at: [0, -0.2, 0], dir: [1, 0, 0] }).plan;
    expect(new Set([...plan.parts.map((part) => part.id), ...plan.holes!.map((hole) => hole.id)]).size).toBe(4);
    expect(comesAlong(plan, leg.id)).toEqual([leg.id, foot.id]);

    const moved = movePart(plan, leg.id, '0', holeOn(body, [0.5, -0.3, -0.5], [0, -1, 0]));
    expect(moved.parts.map((part) => part.id).sort()).toEqual(plan.parts.map((part) => part.id).sort());
    expect(moved.holes).toHaveLength(1);
    // Nothing moves onto its own branch.
    expect(movePart(plan, leg.id, foot.id, below)).toBe(plan);

    const pulled = removePart(plan, leg.id);
    expect(pulled.taken.map((part) => part.id)).toEqual([leg.id, foot.id]);
    expect(pulled.plan.parts).toHaveLength(1);
    expect(pulled.plan.holes).toBeUndefined();
    const again = attachParts(pulled.plan, pulled.taken, '0', below);
    expect(again.parts).toEqual(plan.parts);
    // A new part in between takes no id that comes back later.
    const other = addPart(pulled.plan, { kind: 'tail', species: 'dog' }, '0', below);
    const back = attachParts(other.plan, pulled.taken, '0', below);
    expect(new Set(back.parts.map((part) => part.id)).size).toBe(4);
    expect(checkPlan(back)).toEqual([]);
    expect(subtreeOf(back, '0')).toHaveLength(4);
  });

  it('warns from the 25th part on and sets no limit', () => {
    const sketch = new Sketch('pig');
    for (let i = 0; sketch.size < PART_HINT - 1; i++) sketch.add('0', 'eye', 'frog', { from: [0.3, 0.5, 0.9 - i * 0.07], dir: [0.3, 1, 0] });
    expect(needsHint(sketch.plan)).toBe(false);
    // The mirrored copy counts.
    sketch.add('0', 'ear', 'dog', { from: [0.5, 0.5, 0], dir: [1, 0.5, 0] }, { mirror: true });
    expect(countPieces(sketch.plan)).toBe(PART_HINT + 1);
    expect(needsHint(sketch.plan)).toBe(true);
    expect(buildPotatoSkeleton(randomPlan(3, 120)).pieces.length).toBeGreaterThan(100);
  });

  it('offers every kind of part from some species and names what a species lacks', () => {
    for (const kind of POTATO_KINDS) expect(SPECIES_IDS.some((species) => pieceDef(kind, species)), kind).toBe(true);
    expect(pieceDef('legFront', 'snake')).toBeNull();
    expect(pieceDef('wing', 'dog')).toBeNull();
    expect(pieceDef('legHind', 'dog', false, true)!.view.shapes.length).toBeLessThan(pieceDef('legHind', 'dog')!.view.shapes.length);
  });
});

describe('potato skeleton', () => {
  it('puts an animal together exactly as the catalog builds it', () => {
    for (const species of ['dog', 'eagle', 'human', 'octopus', 'flamingo'] as const) {
      const donor = buildSkeleton(uniformSelection(species), { removed: [], sizes: {} });
      const skeleton = buildPotatoSkeleton(rebuilt(species));
      const [here, there] = [skeleton.bones.find((bone) => bone.name === '0:pelvis')!.rest, donor.bones.find((bone) => bone.name === 'pelvis')!.rest];
      const shift = here.map((value, a) => value - there[a]);
      // Feet stand on the ground as they do there.
      expect(Math.abs(shift[1]), species).toBeLessThan(0.05);
      let compared = 0;
      for (const bone of skeleton.bones) {
        const name = bone.name.split(':')[1];
        const same = donor.bones.find((other) => other.name === name);
        if (!same) continue;
        compared++;
        expect(near(bone.rest, same.rest.map((value, a) => value + shift[a]), 2e-3), `${species} ${bone.name}`).toBe(true);
      }
      expect(compared, species).toBeGreaterThan(15);
    }
  });

  it('builds any plan within the limits of the renderer', () => {
    for (const [name, plan] of plans()) {
      const skeleton = buildPotatoSkeleton(plan);
      expect(skeleton.pieces.length, name).toBe(countPieces(plan));
      expect(skeleton.bones.length, name).toBeLessThanOrEqual(BONE_LIMIT);
      expect(skeleton.surfaces.length, name).toBeLessThanOrEqual(SURFACE_LIMIT);
      skeleton.bones.forEach((bone, i) => {
        expect(bone.parent, `${name} ${bone.name}`).toBeLessThan(i);
        expect(bone.rest.every(Number.isFinite), `${name} ${bone.name}`).toBe(true);
      });
      // Everything hangs together: every piece sits on an earlier one, and its plug where the hole is.
      for (const piece of skeleton.pieces.slice(1)) {
        expect(piece.parent, name).toBeLessThan(piece.index);
        expect(piece.parent, name).toBeGreaterThanOrEqual(0);
        expect(piece.joint!.at.every(Number.isFinite), name).toBe(true);
      }
      expect(new Set(skeleton.pieces.map((piece) => piece.id)).size, name).toBe(skeleton.pieces.length);
    }
  });

  it('keeps a hole on its part when that grows, turns or moves', () => {
    const sketch = new Sketch('pig');
    const leg = sketch.add('0', 'legFront', 'horse', { from: [0.5, -0.3, 0.5], dir: [0.2, -1, 0] }, { mirror: true });
    const eye = sketch.add(leg, 'eye', 'frog', { from: [0, 0.2, 0.5], dir: [0, 0, 1] });
    const before = buildPotatoSkeleton(sketch.plan);
    const place = (plan: PotatoPlan) => {
      const skeleton = buildPotatoSkeleton(plan);
      return skeleton.pieces.filter((piece) => piece.part.id === eye).map((piece) => toDonor(skeleton.pieces[piece.parent], piece.origin));
    };
    const start = place(sketch.plan);
    expect(start).toHaveLength(2);
    // The mirrored copy carries its eye on the mirrored spot.
    const [left, right] = before.pieces.filter((piece) => piece.part.id === eye);
    expect(near(mirrorX(left.origin), right.origin, 1e-6)).toBe(true);
    const changes = [
      changePart(sketch.plan, leg, { scale: 2 }),
      changePart(sketch.plan, leg, { turn: 90 }),
      changePart(sketch.plan, '0', { scale: 0.5 }),
      movePart(sketch.plan, leg, '0', holeOn(pieceDef('body', 'pig')!, [0.2, 0.9, -0.5], [0, 1, 0])),
    ];
    for (const changed of changes) {
      const now = place(changed);
      now.forEach((at, i) => expect(near(at, start[i], 1e-6), `${changes.indexOf(changed)}: ${at} ${start[i]}`).toBe(true));
    }
    // A leg twice as large carries the eye twice as far from its plug.
    const grown = buildPotatoSkeleton(changes[0]);
    const [legPiece, eyePiece] = [grown.pieces.find((piece) => piece.part.id === leg)!, grown.pieces.find((piece) => piece.part.id === eye)!];
    const far = Math.hypot(...eyePiece.origin.map((value, a) => value - legPiece.origin[a]));
    const wasFar = Math.hypot(...left.origin.map((value, a) => value - before.pieces.find((piece) => piece.part.id === leg)!.origin[a]));
    expect(far).toBeCloseTo(wasFar * 2, 5);
  });

  it('lets parts go stiff instead of exceeding the bones of the shader', () => {
    const sketch = new Sketch('elephant');
    for (let i = 0; i < 20; i++) sketch.add('0', 'head', 'elephant', { from: [0.3, 0.6, 0.9 - i * 0.09], dir: [0.5, 1, 0] }, { mirror: true, scale: 0.5 });
    const skeleton = buildPotatoSkeleton(sketch.plan);
    expect(skeleton.pieces).toHaveLength(41);
    expect(skeleton.bones.length).toBeLessThanOrEqual(BONE_LIMIT);
    expect(skeleton.pieces.some((piece) => piece.rigid)).toBe(true);
    expect(skeleton.pieces[0].rigid).toBe(false);
    const poser = new PotatoPoser(skeleton);
    poser.update(motionState('walk', { time: 2, phase: 0.4 }));
    expect(poser.worldPosition.every((p) => Number.isFinite(p.x + p.y + p.z))).toBe(true);
  });
});

describe('potato skin', () => {
  const some: [string, PotatoPlan][] = [['dog', CREATURES.dog()], ['threeHeads', CREATURES.threeHeads()], ['onlyBody', CREATURES.onlyBody()], ['parts25', CREATURES.parts25()], ['random', randomPlan(77, 12)]];

  it('builds both kinds of joints within the budget of triangles', () => {
    for (const [name, plan] of some) {
      for (const joint of ['plugged', 'soft'] as const) {
        const build = buildPotato({ plan, joint, mode: 'performance', level: 1 });
        const label = `${name} ${joint}`;
        const count = build.mesh.positions.length / 3;
        expect(count, label).toBeGreaterThan(100);
        expect(build.triangles, label).toBeLessThanOrEqual(roomFor(build));
        expect(build.mesh.positions.every(Number.isFinite), label).toBe(true);
        expect(build.mesh.normals.every(Number.isFinite), label).toBe(true);
        expect(build.details.positions.every(Number.isFinite), label).toBe(true);
        expect(build.owners.length, label).toBe(count);
        expect(build.detailOwners.length, label).toBe(build.details.positions.length / 3);
        const bones = build.skeleton.bones.length;
        expect(build.mesh.boneIndices.every((bone) => bone < bones), label).toBe(true);
        expect(build.details.boneIndices.every((bone) => bone < bones), label).toBe(true);
        for (let v = 0; v < count; v += 7) {
          const sum = build.mesh.boneWeights[v * 4] + build.mesh.boneWeights[v * 4 + 1] + build.mesh.boneWeights[v * 4 + 2] + build.mesh.boneWeights[v * 4 + 3];
          expect(sum, label).toBeCloseTo(1, 3);
        }
        // Nothing lies below the ground, and something touches it.
        let low = Infinity;
        for (let v = 0; v < count; v++) low = Math.min(low, build.mesh.positions[v * 3 + 1]);
        for (let v = 1; v < build.details.positions.length; v += 3) low = Math.min(low, build.details.positions[v]);
        expect(low, label).toBeGreaterThan(-0.12);
        expect(low, label).toBeLessThan(0.12);
      }
    }
  });

  it('gets coarser with the number of parts', () => {
    const few = buildPotato({ plan: CREATURES.dog(), joint: 'plugged', mode: 'performance', level: 3 });
    const many = buildPotato({ plan: CREATURES.parts50(), joint: 'plugged', mode: 'performance', level: 3 });
    expect(many.cell).toBeGreaterThan(few.cell);
    expect(many.segments).toBeLessThan(few.segments);
    expect(triangleLimit(23, 'performance')).toBe(PERFORMANCE_TRIANGLE_LIMIT);
    // Whatever parts the dice choose. The tablet that counts shows sixteen animals of 8,000 triangles at once.
    for (let seed = 1; seed <= 12; seed++) {
      for (const count of [25, 50]) {
        const wild = buildPotato({ plan: randomPlan(seed, count), joint: 'plugged', mode: 'performance', level: 1 });
        expect(wild.triangles, `${count} parts, ${seed}`).toBeLessThanOrEqual(roomFor(wild));
        expect(wild.triangles, `${count} parts, ${seed}`).toBeLessThan(60_000);
      }
    }
    const fine = buildPotato({ plan: CREATURES.parts50(), joint: 'plugged', mode: 'highQuality', level: 3 });
    expect(fine.triangles).toBeLessThanOrEqual(FINE_TRIANGLE_LIMIT);
    expect(qualityFor(buildPotatoSkeleton(CREATURES.parts50()), 'highQuality', 3).segments).toBeLessThan(qualityFor(buildPotatoSkeleton(CREATURES.dog()), 'highQuality', 3).segments);
  });

  it('meshes nothing again when a plugged part only moves', () => {
    const plan = CREATURES.threeHeads();
    const first = buildPotato({ plan, joint: 'plugged', mode: 'performance', level: 1 });
    const kept = first.skeleton.pieces.map((piece) => pieceMesh(piece.def, ladder(first.cell / piece.scale), first.segments));
    const head = plan.parts.find((part) => part.kind === 'head')!;
    const moved = movePart(plan, head.id, '0', holeOn(pieceDef('body', 'bear')!, [0, 0.8, -0.6], [0, 1, 0]));
    const second = buildPotato({ plan: moved, joint: 'plugged', mode: 'performance', level: 1 });
    expect(second.cell).toBe(first.cell);
    for (const piece of second.skeleton.pieces) expect(kept).toContain(pieceMesh(piece.def, ladder(second.cell / piece.scale), second.segments));
  });

  it('shows parts on their own while they are dragged', () => {
    const plan = CREATURES.threeHeads();
    const head = plan.parts.find((part) => part.kind === 'head')!;
    const taken = removePart(plan, head.id).taken;
    const loose = buildPotato({ plan: { version: 1, parts: taken.map((part, i) => (i === 0 ? { ...part, on: undefined, at: undefined, dir: undefined } : part)) }, joint: 'plugged', mode: 'performance', level: 1, fragment: true });
    expect(loose.skeleton.pieces).toHaveLength(1);
    expect(loose.mesh.positions.length).toBeGreaterThan(300);
    // The same without the word for it builds nothing, because only a belly starts a creature.
    expect(buildPotatoSkeleton(loose.skeleton.plan).pieces).toHaveLength(0);
  });
});

describe('potato motion', () => {
  it('moves any creature in every motion without losing a bone', () => {
    for (const [name, plan] of plans()) {
      const skeleton = buildPotatoSkeleton(plan);
      const poser = new PotatoPoser(skeleton);
      expect(Number.isFinite(poser.stride) && poser.stride > 0, name).toBe(true);
      for (const motion of MOTIONS) {
        const state = motionState('stand');
        for (let frame = 0; frame < 150; frame++) {
          advanceMotion(state, 1 / 30, motion, poser.stride, poser.heft.tempo);
          if (frame % 7 !== 0) continue;
          poser.update(state);
          const label = `${name} ${motion} ${frame}`;
          for (let i = 0; i < skeleton.bones.length; i++) {
            const p = poser.worldPosition[i];
            const q = poser.worldRotation[i];
            if (!Number.isFinite(p.x + p.y + p.z + q.x + q.y + q.z + q.w)) throw new Error(`${label}: bone ${skeleton.bones[i].name} is lost`);
            // Bones keep their distance to the bone that carries them: nothing comes apart.
            const { parent, rest } = skeleton.bones[i];
            if (parent < 0) continue;
            const length = Math.hypot(...rest.map((value, a) => value - skeleton.bones[parent].rest[a]));
            if (Math.abs(p.distanceTo(poser.worldPosition[parent]) - length) > 1e-4) throw new Error(`${label}: bone ${skeleton.bones[i].name} came off, ${p.distanceTo(poser.worldPosition[parent])} for ${length}, on ${skeleton.bones[parent].name}`);
          }
        }
      }
    }
  });

  it('stands on every leg that reaches the ground and lets the others kick', () => {
    for (const [name, plan] of plans()) {
      const poser = new PotatoPoser(buildPotatoSkeleton(plan));
      poser.update(motionState('stand', { time: 3 }));
      for (const leg of poser.legs) {
        if (!leg.carries) continue;
        // The sole lies on the ground below the ankle.
        expect(Math.abs(poser.worldPosition[leg.foot].y - leg.ankle.y), `${name} ${leg.piece.id}`).toBeLessThan(0.05);
      }
    }
    const chain = new PotatoPoser(buildPotatoSkeleton(CREATURES.legChain()));
    // Of legs on legs only the last one carries.
    expect(chain.legs.filter((leg) => leg.holds).length).toBe(4);
    expect(chain.legs.filter((leg) => leg.holds && leg.carries)).toHaveLength(0);
    expect(chain.legs.filter((leg) => leg.carries)).toHaveLength(2);
    expect(new PotatoPoser(buildPotatoSkeleton(CREATURES.nineLegs())).legs.filter((leg) => leg.carries)).toHaveLength(9);
    expect(new PotatoPoser(buildPotatoSkeleton(CREATURES.oneLeg())).legs.filter((leg) => leg.carries)).toHaveLength(1);
  });

  it('keeps planted feet where they are on the ground', () => {
    for (const name of ['dog', 'nineLegs', 'oneLeg', 'centipede', 'legChain', 'tentacles']) {
      const poser = new PotatoPoser(buildPotatoSkeleton(CREATURES[name]()));
      for (const motion of ['walk', 'gallop'] as const) {
        const state = motionState(motion);
        const last = new Map<number, { z: number; ground: number }>();
        let [planted, slipped] = [0, 0];
        for (let frame = 0; frame < 240; frame++) {
          advanceMotion(state, 1 / 60, motion, poser.stride, poser.heft.tempo);
          poser.update(state);
          for (const leg of poser.legs) {
            if (!leg.carries) continue;
            const before = last.get(leg.foot);
            const z = poser.worldPosition[leg.foot].z;
            if (leg.lift === 0 && before) {
              planted++;
              // The ground passes by exactly as fast as the foot moves back.
              if (Math.abs(z - before.z + (state.ground - before.ground)) > 0.004) slipped++;
            }
            if (leg.lift === 0) last.set(leg.foot, { z, ground: state.ground });
            else last.delete(leg.foot);
          }
        }
        expect(planted, `${name} ${motion}`).toBeGreaterThan(50);
        expect(slipped / planted, `${name} ${motion}`).toBeLessThan(0.02);
      }
    }
  });

  it('gives every leg its turn', () => {
    for (const name of ['nineLegs', 'centipede', 'dog']) {
      const poser = new PotatoPoser(buildPotatoSkeleton(CREATURES[name]()));
      const state = motionState('walk');
      const lifted = new Set<number>();
      let fewest = Infinity;
      for (let frame = 0; frame < 300; frame++) {
        advanceMotion(state, 1 / 60, 'walk', poser.stride, poser.heft.tempo);
        poser.update(state);
        const carrying = poser.legs.filter((leg) => leg.carries);
        carrying.forEach((leg) => leg.lift > 0.5 && lifted.add(leg.foot));
        fewest = Math.min(fewest, carrying.filter((leg) => leg.lift === 0).length);
      }
      const carrying = poser.legs.filter((leg) => leg.carries).length;
      expect(lifted.size, name).toBe(carrying);
      // While walking most feet stay on the ground.
      expect(fewest, name).toBeGreaterThanOrEqual(Math.floor(carrying / 2));
    }
  });

  it('crawls and hops on its belly without legs and lifts off with wings', () => {
    const belly = new PotatoPoser(buildPotatoSkeleton(CREATURES.onlyBody()));
    expect(belly.stand.lying).toBe(true);
    const heights = (poser: PotatoPoser, motion: Motion) => {
      const state = motionState('stand');
      const seen: number[] = [];
      for (let frame = 0; frame < 240; frame++) {
        advanceMotion(state, 1 / 60, motion, poser.stride, poser.heft.tempo);
        poser.update(state);
        seen.push(poser.worldPosition[0].y - poser.skeleton.bones[0].rest[1]);
      }
      return seen;
    };
    expect(Math.max(...heights(belly, 'jump'))).toBeGreaterThan(0.15);
    expect(Math.max(...heights(belly, 'walk'))).toBeLessThan(0.15);
    expect(Math.min(...heights(belly, 'jump'))).toBeGreaterThan(-0.05);
    const flyer = new PotatoPoser(buildPotatoSkeleton(CREATURES.flyer()));
    // With wings it stays up, without it comes back to the ground again and again.
    expect(Math.min(...heights(flyer, 'fly').slice(120))).toBeGreaterThan(0.5);
    expect(Math.min(...heights(belly, 'fly').slice(120))).toBeLessThan(0.1);
    expect(Math.max(...heights(belly, 'fly').slice(120))).toBeGreaterThan(0.25);
  });

  it('shows a creature as it was built while somebody builds', () => {
    const skeleton = buildPotatoSkeleton(CREATURES.bigHead());
    const poser = new PotatoPoser(skeleton);
    poser.frozen = true;
    poser.update(motionState('walk', { time: 2, phase: 0.3 }));
    skeleton.bones.forEach((bone, i) => expect(near(poser.worldPosition[i].toArray(), bone.rest)).toBe(true));
  });
});

describe('potato queries', () => {
  const plan = (() => {
    const sketch = new Sketch('pig');
    sketch.add('0', 'legFront', 'horse', { from: [0.5, -0.3, 0.5], dir: [0.2, -1, 0] }, { mirror: true });
    sketch.add('1', 'eye', 'frog', { from: [0, 0, 0.5], dir: [0, 0, 1] });
    return addHole(sketch.plan, '0', holeOn(pieceDef('body', 'pig')!, [0, 0.9, 0], [0, 1, 0])).plan;
  })();
  const build = buildPotato({ plan, joint: 'plugged', mode: 'performance', level: 1 });
  const top = build.skeleton.holes[0].at;

  it('finds skin and part under a finger', () => {
    const down = pick(build, { from: [0, 10, top[2] + 0.3], dir: [0, -1, 0] })!;
    expect(down.part).toBe('0');
    expect(down.normal[1]).toBeGreaterThan(0.7);
    expect(down.at[1]).toBeGreaterThan(top[1] - 0.3);
    const leg = build.skeleton.pieces.find((piece) => piece.part.id === '1' && piece.mirrored)!;
    const side = { from: [-10, leg.origin[1] - 0.5 * leg.scale, leg.origin[2]] as [number, number, number], dir: [1, 0, 0] as [number, number, number] };
    expect(partAt(build, side)).toBe('1');
    expect(pick(build, side)!.piece).toBe(leg.index);
    // Without the leg and what hangs on it the finger reaches the other leg behind.
    const behind = pick(build, side, { except: [leg.index] })!;
    expect(behind.piece).not.toBe(leg.index);
    expect(behind.distance).toBeGreaterThan(pick(build, side)!.distance);
    expect(pick(build, { from: [0, 10, 30], dir: [0, -1, 0] })).toBeNull();
    const made = holeFor(build, down);
    const placed = buildPotatoSkeleton(addHole(plan, made.on, made.hole).plan).holes.slice(-1)[0];
    expect(near(placed.at, down.at, 0.03)).toBe(true);
  });

  it('knows what comes along and where holes and plugs are', () => {
    expect(piecesOf(build.skeleton, '1')).toHaveLength(4);
    expect(piecesOf(build.skeleton, '2')).toHaveLength(2);
    expect(piecesOf(build.skeleton, '0')).toHaveLength(5);
    const all = sockets(build.skeleton);
    expect(all.filter((socket) => socket.kind === 'hole' && socket.free)).toHaveLength(1);
    expect(all.filter((socket) => socket.kind === 'hole' && !socket.free)).toHaveLength(4);
    expect(all.filter((socket) => socket.kind === 'plug')).toHaveLength(5);
    const identity = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    expect(onScreen([0, 0, 0], identity, 200, 100)).toMatchObject({ x: 100, y: 50, visible: true });
    expect(onScreen([0.5, 0.5, 0], identity, 200, 100)).toMatchObject({ x: 150, y: 25 });
    expect(onScreen([2, 0, 0], identity, 200, 100).visible).toBe(false);
  });

  it('snaps into a free hole nearby and else onto the skin', () => {
    const tail = pieceDef('tail', 'dog')!;
    const intoHole = bestSnap(build, { from: [0.1, 10, top[2] + 0.1], dir: [0, -1, 0] }, tail)!;
    expect(intoHole.viaHole).toBe(plan.holes![0].id);
    expect(intoHole.on).toBe('0');
    expect(intoHole.hole).toEqual({ at: plan.holes![0].at, dir: plan.holes![0].dir });
    const onSkin = bestSnap(build, { from: [0, 10, top[2] + 0.9], dir: [0, -1, 0] }, tail)!;
    expect(onSkin.viaHole).toBeNull();
    expect(bestSnap(build, { from: [0, 10, 30], dir: [0, -1, 0] }, tail)).toBeNull();
    // What is dropped there sits there: plug at the skin under the finger, less what sinks in.
    const added = addPart(plan, { kind: 'tail', species: 'dog' }, onSkin.on, onSkin.hole);
    const piece = buildPotatoSkeleton(added.plan).pieces.find((other) => other.part.id === added.id)!;
    expect(Math.hypot(...piece.origin.map((value, a) => value - onSkin.at[a]))).toBeLessThan(tail.sink + 0.05);
    // A leg keeps pointing down although the skin of the back faces up... as far as a hole allows.
    const leg = bestSnap(build, { from: [0.2, 10, top[2] + 0.9], dir: [0, -1, 0] }, pieceDef('legHind', 'dog')!)!;
    expect(leg.dir[1]).toBeLessThan(onSkin.dir[1] + 1e-6);
    const flank = pick(build, { from: [10, top[1] - 0.45, top[2]], dir: [-1, 0, 0] })!;
    const sideLeg = bestSnap(build, { from: [10, flank.at[1], top[2]], dir: [-1, 0, 0] }, pieceDef('legHind', 'dog')!)!;
    expect(sideLeg.dir[1]).toBeLessThan(-0.2);
  });
});
