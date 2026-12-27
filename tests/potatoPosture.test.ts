import { Vector3 } from 'three';
import { describe, expect, it } from 'vitest';
import { motionState, advanceMotion, MOTION_IDS } from '../src/animation/motion';
import { Squish } from '../src/animation/squish';
import { strongest } from '../src/clay/clay';
import { Kneader } from '../src/clay/knead';
import { clayParts } from '../src/potato/clay';
import { compactPlan, isSamePlan } from '../src/potato/compact';
import { CREATURES, randomPlan } from '../src/potato/creatures';
import { readPlan } from '../src/potato/foreign';
import { PotatoSolver, potatoHandles, potatoLines } from '../src/potato/handles';
import { addPart, attachParts, changePart, movePart, planFromJson, planToJson, removePart, repairPlan, type PotatoPlan } from '../src/potato/plan';
import { PotatoPoser } from '../src/potato/poser';
import { STEP, clayPart, jointKey, keptKneading, pieceIds, prunePlan, tidyPlanPose, tidyPlanWeights, withExtras } from '../src/potato/posture';
import { potatoBody } from '../src/potato/rubber';
import { buildPotatoSkeleton } from '../src/potato/skeleton';
import { buildPotato } from '../src/potato/skin';
import { LEVEL } from '../src/scenery/terrain';
import { SPECIES_IDS } from '../src/catalog';
import { pieceDef } from '../src/potato/donor';
import { POTATO_KINDS } from '../src/potato/plan';
import { nameOfJoint } from '../src/potato/posture';
import { JOINT_NAMES, encodePotato, readPotatoLink, sharedPotatoUrl } from '../src/share/potatoLink';

const NAMES = ['dog', 'nineLegs', 'threeHeads', 'headOnTail', 'onlyBody', 'tentacles', 'legChain', 'centipede'];
const STILL = motionState('stand');
const stroke = (piece: string) => ({ part: clayPart(piece), kind: 'bulge' as const, size: 20, at: [0, 60, 0] as const, way: [0, 30, 0] as const });

/** A plan with something at every piece. */
function dressed(plan: PotatoPlan): PotatoPlan {
  const ids = [...pieceIds(plan)];
  const skeleton = buildPotatoSkeleton(plan);
  const pose = Object.fromEntries(skeleton.bones.slice(1, 12).map(({ name }, i) => [name, [5 + i, -3, 2 * i]]));
  return repairPlan({ ...plan, pose, weights: Object.fromEntries(ids.slice(0, 6).map((id, i) => [id, (i % 8) - 4 || 1])), kneading: ids.slice(0, 5).map(stroke) });
}

describe('what a creature gets in the normal mode', () => {
  it('names pieces as the skeleton does', () => {
    for (const name of Object.keys(CREATURES)) {
      const plan = CREATURES[name]();
      expect([...pieceIds(plan)].sort(), name).toEqual(buildPotatoSkeleton(plan).pieces.map((piece) => piece.id).sort());
    }
    const many = randomPlan(7, 40);
    expect([...pieceIds(many)].sort()).toEqual(buildPotatoSkeleton(many).pieces.map((piece) => piece.id).sort());
  });

  it('stays with the plan through text, repair and the precision of links', () => {
    for (const name of NAMES) {
      const plan = dressed(CREATURES[name]());
      expect(plan.pose && plan.weights && plan.kneading, name).toBeTruthy();
      expect(planFromJson(planToJson(plan))).toEqual(plan);
      expect(repairPlan(plan)).toEqual(plan);
      const compact = compactPlan(plan);
      expect(compactPlan(compact)).toEqual(compact);
      expect(isSamePlan(plan, compact), name).toBe(true);
      expect(Object.keys(compact.pose ?? {}).length).toBe(Object.keys(plan.pose ?? {}).length);
      expect(compact.kneading?.length).toBe(plan.kneading?.length);
      const read = readPlan(JSON.parse(planToJson(plan)));
      expect(read.ok && read.plan).toEqual(plan);
      expect(isSamePlan(plan, withExtras(plan, {})), name).toBe(false);
    }
  });

  it('drops what is damaged and keeps to its limits', () => {
    expect(tidyPlanPose({ '1:tail.seg1': [500, -0.4, 3.6], 'x y': [1, 2, 3], '2:a': [0, 0, 0], '3:b': 'no', '4:step': [0, -30, 99] })).toEqual({ '1:tail.seg1': [80, 0, 4], '4:step': [0, 0, 45] });
    expect(tidyPlanWeights({ a: 9, b: 0, 'c~01': -2.4, 'D': 1 })).toEqual({ a: 4, 'c~01': -2 });
    expect(repairPlan({ ...CREATURES.dog(), pose: 5, weights: [], kneading: { a: 1 } })).toEqual(CREATURES.dog());
  });

  it('follows a part that is pulled off and plugged in again, and goes with one that is gone', () => {
    const plan = dressed(CREATURES.dog());
    const part = plan.parts.find((one) => one.on !== undefined && plan.kneading!.some(({ part: name }) => name === clayPart(one.id)) && plan.weights![one.id])!;
    const lifted = removePart(plan, part.id);
    expect(lifted.plan.kneading).toEqual(plan.kneading);
    const back = attachParts(lifted.plan, lifted.taken, part.on!, { at: [0, 0.3, 0.2], dir: [0, 1, 0] });
    expect(back.kneading).toEqual(plan.kneading);
    expect(back.weights).toEqual(plan.weights);
    const moved = movePart(plan, part.id, part.on!, { at: [0, 0.3, 0.2], dir: [0, 1, 0] });
    expect(moved.weights).toEqual(plan.weights);
    const gone = prunePlan(lifted.plan);
    expect(gone.kneading!.some(({ part: name }) => name === clayPart(part.id))).toBe(false);
    expect(gone.weights![part.id]).toBeUndefined();
    // The next part gets the id that is free again, and nothing of the old one.
    const next = addPart(lifted.plan, { kind: 'tail', species: 'dog' }, plan.parts[0].id, { at: [0, 0.2, -0.3], dir: [0, 0, -1] });
    expect(next.plan.weights?.[next.id]).toBeUndefined();
    expect((next.plan.kneading ?? []).some(({ part: name }) => name === clayPart(next.id))).toBe(false);
    // Another size keeps everything, another species only loses the clay of that part.
    expect(keptKneading(plan, changePart(plan, part.id, { scale: 1.6 }))).toEqual(plan.kneading);
    const other = changePart(plan, part.id, { species: part.species === 'dog' ? 'cow' : 'dog' });
    const own = plan.kneading!.filter(({ part: name }) => name === clayPart(part.id) || name.startsWith(`${clayPart(part.id)}.`)).length;
    expect(own).toBeGreaterThan(0);
    expect(keptKneading(plan, other)!.length).toBe(plan.kneading!.length - own);
  });

  it('bends joints in every movement and leaves nothing in the ground', () => {
    for (const name of NAMES) {
      const skeleton = buildPotatoSkeleton(CREATURES[name]());
      const plain = new PotatoPoser(skeleton);
      const bent = new PotatoPoser(skeleton);
      const handles = potatoHandles(skeleton, bent);
      expect(handles.length, name).toBeGreaterThan(0);
      const pose = Object.fromEntries(handles.flatMap(({ joints }) => joints).map((joint, i) => [joint, joint.endsWith(STEP) ? [10, 0, -15] : [20 - (i % 5) * 9, 12, -8]])) as Record<string, [number, number, number]>;
      bent.setPosture(tidyPlanPose(pose));
      for (const motion of MOTION_IDS) {
        const state = motionState('stand');
        let differs = 0;
        for (let frame = 0; frame < 90; frame++) {
          advanceMotion(state, 1 / 30, motion, plain.stride, plain.heft.tempo);
          plain.update(state);
          bent.update(state);
          for (let i = 0; i < skeleton.bones.length; i++) {
            const p = bent.worldPosition[i];
            expect(Number.isFinite(p.x + p.y + p.z + bent.worldRotation[i].w), `${name} ${motion}`).toBe(true);
            differs = Math.max(differs, p.distanceTo(plain.worldPosition[i]));
          }
        }
        if (skeleton.bones.length > 4) expect(differs, `${name} ${motion}`).toBeGreaterThan(0.01);
      }
      // Taken back, it is exactly the creature from before.
      bent.setPosture(undefined);
      plain.forget();
      bent.forget();
      plain.update(STILL);
      bent.update(STILL);
      skeleton.bones.forEach((_, i) => expect(bent.worldPosition[i].distanceTo(plain.worldPosition[i])).toBeLessThan(1e-9));
    }
  });

  it('offers points at all parts and lines between its bones', () => {
    for (const name of NAMES) {
      const skeleton = buildPotatoSkeleton(CREATURES[name]());
      const poser = new PotatoPoser(skeleton);
      const handles = potatoHandles(skeleton, poser);
      expect(new Set(handles.map(({ id }) => id)).size).toBe(handles.length);
      for (const handle of handles) {
        expect(skeleton.pieces.some((piece) => piece.id === handle.slot)).toBe(true);
        expect(handle.freedoms.length).toBeGreaterThan(0);
        expect(tidyPlanPose(Object.fromEntries(handle.joints.map((joint) => [joint, [1, 1, 1]])))).toBeDefined();
      }
      // Every leg that carries has a foot to put somewhere.
      expect(handles.filter(({ foot }) => foot).length, name).toBe(poser.legs.filter((leg) => leg.carries && !leg.holds).length);
      if (skeleton.bones.length > 1) expect(potatoLines(skeleton, handles).length).toBeGreaterThan(0);
    }
    const nine = potatoHandles(buildPotatoSkeleton(CREATURES.nineLegs()));
    expect(nine.filter(({ foot }) => foot).length).toBeGreaterThanOrEqual(9);
    const heads = potatoHandles(buildPotatoSkeleton(CREATURES.threeHeads()));
    expect(heads.filter(({ label }) => label === 'Kopf').length).toBeGreaterThanOrEqual(3);
  });

  it('brings a pulled point towards the finger', () => {
    for (const name of NAMES) {
      const skeleton = buildPotatoSkeleton(CREATURES[name]());
      const solver = new PotatoSolver(skeleton, undefined);
      for (const handle of potatoHandles(skeleton).slice(0, 8)) {
        const start = solver.grab(handle, {}, STILL, LEVEL, 1).clone();
        // Legs that stand let the body go sideways, but not up.
        const level = handle.foot !== null || handle.id.endsWith(':lean') || handle.id.endsWith(':body');
        const wanted = start.clone().add(new Vector3(0.1, level ? 0 : 0.08, 0));
        let pose = {};
        for (let i = 0; i < 12; i++) pose = solver.pull(wanted, new Vector3(1, 0, 0), new Vector3(0, 1, 0), STILL);
        const before = start.distanceTo(wanted);
        const after = new Vector3(solver.position.x - wanted.x, level ? 0 : solver.position.y - wanted.y, 0).length();
        expect(after, `${name} ${handle.id}`).toBeLessThan(before * 0.75);
        expect(tidyPlanPose(pose), `${name} ${handle.id}`).toBeDefined();
      }
    }
  });

  it('carries its weight differently when parts get heavy', () => {
    const skeleton = buildPotatoSkeleton(CREATURES.bigHead());
    const head = skeleton.pieces.find((piece) => piece.def.kind === 'head' || piece.def.kind === 'skull')!;
    const [light, heavy] = [new PotatoPoser(skeleton, { [head.id]: -4 }), new PotatoPoser(skeleton, { [head.id]: 4 })];
    expect(heavy.heart.distanceTo(light.heart)).toBeGreaterThan(0.02);
    expect(jointKey(head.id, 'core')).toBe(`${head.id}:core`);
  });
});

describe('rubber and clay on a creature', () => {
  it('swings back to where it was, whatever is pulled', () => {
    for (const name of NAMES) {
      const skeleton = buildPotatoSkeleton(CREATURES[name]());
      const poser = new PotatoPoser(skeleton);
      poser.update(STILL);
      const squish = new Squish(potatoBody(skeleton, poser), undefined);
      squish.rest(poser);
      const handles = potatoHandles(skeleton, poser);
      const pulled = handles.map((handle) => squish.pointOf(handle)).filter((node) => node >= 0);
      expect(pulled.length, name).toBeGreaterThan(0);
      const node = pulled[pulled.length - 1];
      squish.grab(node);
      const home = squish.homeOf(node, new Vector3()).clone();
      squish.pullTo(home.clone().add(new Vector3(0.6, 0.9, 0.3)), true);
      let far = 0;
      for (let frame = 0; frame < 30; frame++) {
        squish.tick(1 / 60);
        poser.update(STILL);
        squish.apply(poser);
        for (const p of poser.worldPosition) expect(Number.isFinite(p.x + p.y + p.z), name).toBe(true);
        far = Math.max(far, squish.where(node, new Vector3()).distanceTo(home));
      }
      expect(far, name).toBeGreaterThan(0.2);
      squish.release();
      for (let frame = 0; frame < 900 && squish.active; frame++) {
        squish.tick(1 / 60);
        poser.update(STILL);
        squish.apply(poser);
      }
      expect(squish.active, name).toBe(false);
    }
  });

  it('kneads the skin of the part and takes the clay along when the part moves or grows', () => {
    const plan = CREATURES.dog();
    const tail = plan.parts.find((part) => part.kind === 'tail')!;
    const head = plan.parts.find((part) => part.kind === 'head' || part.kind === 'skull')!;
    const plain = buildPotato({ plan, joint: 'plugged', mode: 'performance', level: 1 });
    expect(plain.unkneaded).toBeUndefined();
    const kneaded = (given: PotatoPlan) => {
      const build = buildPotato({ plan: given, joint: 'plugged', mode: 'performance', level: 1 });
      const index = build.skeleton.pieces.findIndex((piece) => piece.id === head.id);
      let [most, sum, n] = [0, [0, 0, 0], 0];
      for (let i = 0; i < build.owners.length; i++) {
        const moved = Math.hypot(...[0, 1, 2].map((a) => build.mesh.positions[i * 3 + a] - build.unkneaded!.positions[i * 3 + a]));
        if (moved < 1e-4) continue;
        most = Math.max(most, moved);
        if (build.owners[i] === index) n++;
        sum = sum.map((v, a) => v + build.mesh.positions[i * 3 + a]);
      }
      return { build, most, onHead: n };
    };
    const clay = [{ ...stroke(head.id), way: [0, 60, 0] as const }];
    const first = kneaded(withExtras(plan, { kneading: clay }));
    expect(first.most).toBeGreaterThan(0.02);
    expect(first.onHead).toBeGreaterThan(5);
    // The same clay on a head that sits elsewhere and is larger: still on the head, and more of it.
    const moved = kneaded(withExtras(changePart(movePart(plan, head.id, tail.on!, { at: [0, 0.35, -0.2], dir: [0, 1, -0.3] }), head.id, { scale: 1.5 }), { kneading: clay }));
    expect(moved.onHead).toBeGreaterThan(5);
    expect(moved.most).toBeGreaterThan(first.most * 1.2);
    // By hand: the kneader finds the part below a finger and tells the stroke in its measures.
    const data = Object.assign(plain as unknown as ConstructorParameters<typeof Kneader>[0], { parts: clayParts(plain.skeleton) });
    const kneader = new Kneader(data, undefined);
    const poser = new PotatoPoser(plain.skeleton);
    poser.frozen = true;
    poser.update(STILL);
    const matrices = new Float32Array(plain.skeleton.bones.length * 12);
    plain.skeleton.bones.forEach((_, i) => matrices.set([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0], i * 12));
    kneader.pose(matrices);
    const centre = clayParts(plain.skeleton).boxes.get(clayPart(head.id))!.center;
    const hit = kneader.pick([centre[0] + 3, centre[1], centre[2]], [-1, 0, 0])!;
    expect(hit.part).toBe(clayPart(head.id));
    expect(kneader.begin('bulge', hit, 0.3)).toBe(true);
    kneader.press(1);
    const done = kneader.commit()!;
    expect(done.part).toBe(clayPart(head.id));
    // What the hand has made is exactly what a build makes from the same clay.
    const again = buildPotato({ plan: withExtras(plan, { kneading: [done] }), joint: 'plugged', mode: 'performance', level: 1 });
    let off = 0;
    for (let i = 0; i < again.mesh.positions.length; i++) off = Math.max(off, Math.abs(again.mesh.positions[i] - plain.mesh.positions[i]));
    expect(off).toBeLessThan(1e-5);
  });
});

describe('what a creature takes along in a link', () => {
  it('knows every joint', () => {
    const known = new Set<string>(JOINT_NAMES);
    const missing = new Set<string>();
    for (const species of SPECIES_IDS) for (const kind of POTATO_KINDS) for (const flip of [false, true]) {
      const def = pieceDef(kind, species, flip);
      for (const bone of def?.bones ?? []) if (!known.has(def!.view.bones[bone].name)) missing.add(def!.view.bones[bone].name);
    }
    expect([...missing]).toEqual([]);
    expect(new Set(JOINT_NAMES).size).toBe(JOINT_NAMES.length);
  });

  it('brings joints, weights and clay through a link, and the second link is the first', () => {
    for (const name of NAMES) {
      const plan = compactPlan(dressed(CREATURES[name]()));
      const code = encodePotato(plan, 'Emil');
      const read = readPotatoLink(`#${code}`);
      expect(read?.ok, name).toBe(true);
      if (!read?.ok) continue;
      expect(read.name).toBe('Emil');
      expect(Object.keys(read.plan.pose ?? {}).sort(), name).toEqual(Object.keys(plan.pose ?? {}).sort());
      for (const [key, turn] of Object.entries(plan.pose ?? {})) for (let a = 0; a < 3; a++) expect(Math.abs(read.plan.pose![key][a] - turn[a]), `${name} ${key}`).toBeLessThanOrEqual(nameOfJoint(key) === 'step' || nameOfJoint(key) === 'shift' ? 1 : 0.5);
      expect(read.plan.weights, name).toEqual(plan.weights);
      expect(read.plan.kneading, name).toEqual(plan.kneading);
      expect(encodePotato(read.plan, 'Emil'), name).toBe(code);
    }
  });

  it('leaves the weakest clay behind when a code would get too large, and says how much', () => {
    const base = compactPlan(CREATURES.dog());
    const [piece] = [...pieceIds(base)];
    const plan = repairPlan({ ...base, kneading: Array.from({ length: 60 }, (_, i) => ({ ...stroke(piece), size: i % 30 })) });
    const all = sharedPotatoUrl('https://example.org/zoo/', plan, null, () => true);
    expect(all.strokes).toBe(60);
    const limit = all.url.join('').length - 200;
    const short = sharedPotatoUrl('https://example.org/zoo/', plan, null, (prefix, code) => prefix.length + code.length <= limit);
    expect(short.strokes).toBe(60);
    expect(short.told).toBeGreaterThan(0);
    expect(short.told).toBeLessThan(60);
    const read = readPotatoLink(`#${short.url.join('').split('#')[1]}`);
    // The strongest strokes are the ones that stay, in their order.
    expect(read?.ok && read.plan.kneading).toEqual(strongest(plan.kneading!, short.told));
    const none = sharedPotatoUrl('https://example.org/zoo/', plan, null, () => false);
    // Too large even without clay: then nothing is left out.
    expect(none.told).toBe(60);
  });
});
