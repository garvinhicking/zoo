import { describe, expect, it } from 'vitest';
import { CREATURES } from '../src/potato/creatures';
import { pieceDef } from '../src/potato/donor';
import { holeOn } from '../src/potato/holes';
import { advanceMotion, motionState } from '../src/animation/motion';
import { PotatoPoser } from '../src/potato/poser';
import { PART_HINT, checkPlan, countPieces, repairPlan, startPlan, type Hole, type PotatoPlan } from '../src/potato/plan';
import { buildPotatoSkeleton } from '../src/potato/skeleton';
import { buildPotato } from '../src/potato/skin';
import { SkinClient, type SkinWorker } from '../src/potato/skinClient';
import { adoptSkin, runSkinJob, type SkinAnswer, type SkinRequest, type SkinSuccess } from '../src/potato/skinJob';
import { loadJoint, loadOpen, loadSound, loadWorkshop, saveJoint, saveOpen, saveSound, saveWorkshop, workshopFromJson, workshopToJson } from '../src/potato/store';
import { HISTORY, Workshop, autoPlace, heldPlan, isHanded, landsRight } from '../src/potato/workshop';

const belly = pieceDef('body', 'horse')!;
const side = (x: number): Hole => holeOn(belly, [x, -0.4, 0.5], [x > 0 ? 0.2 : -0.2, -1, 0]);
const top: Hole = holeOn(belly, [0, 0.9, 0], [0, 1, 0]);
const anywhere = { on: '', hole: { at: [0, 0, 0], dir: [0, 1, 0] } as Hole, turn: 0 };

/** A workshop with a belly, as after the first pull. */
function started(): { ws: Workshop; root: string } {
  const ws = new Workshop();
  ws.take('body', 'horse');
  ws.drop(anywhere);
  return { ws, root: ws.plan.parts[0].id };
}

function storage(): Storage {
  const values = new Map<string, string>();
  return { getItem: (key: string) => values.get(key) ?? null, setItem: (key: string, value: string) => void values.set(key, value) } as unknown as Storage;
}

describe('workshop of the potato mode', () => {
  it('starts empty and takes nothing but a belly first', () => {
    const ws = new Workshop();
    expect(ws.isEmpty).toBe(true);
    expect(ws.add('legFront', 'horse')).toBeNull();
    ws.take('head', 'lion');
    ws.drop(anywhere);
    expect(ws.plan.parts).toHaveLength(0);
    expect(ws.add('body', 'horse')).not.toBeNull();
    expect(ws.plan.parts).toHaveLength(1);
    expect(checkPlan(ws.plan)).toEqual([]);
  });

  it('plugs a pulled part in, chooses it and takes the step back', () => {
    const { ws, root } = started();
    ws.take('head', 'lion');
    expect(ws.held).not.toBeNull();
    ws.drop({ on: root, hole: top, turn: 0 });
    expect(ws.held).toBeNull();
    expect(ws.plan.parts.map((part) => part.kind)).toEqual(['body', 'head']);
    expect(ws.selected).toBe(ws.plan.parts[1].id);
    expect(checkPlan(ws.plan)).toEqual([]);
    expect(ws.undo()).toBe(true);
    expect(ws.plan.parts).toHaveLength(1);
    expect(ws.selected).toBeNull();
    expect(ws.redo()).toBe(true);
    expect(ws.plan.parts).toHaveLength(2);
    expect(ws.canRedo).toBe(false);
  });

  it('gives only parts that animals have twice a twin, in the form of their side', () => {
    const { ws, root } = started();
    ws.take('legFront', 'horse');
    ws.drop({ on: root, hole: side(0.6), turn: 0 });
    ws.take('head', 'lion');
    ws.drop({ on: root, hole: side(0.6), turn: 0 });
    const [, leg, head] = ws.plan.parts;
    expect(leg.mirror).toBe(true);
    expect(leg.flip).toBeUndefined();
    expect(head.mirror).toBeUndefined();
    expect(countPieces(ws.plan)).toBe(4);
    // On the right side the part of the plan takes the form of that side.
    ws.take('legHind', 'horse');
    ws.drop({ on: root, hole: side(-0.6), turn: 0 });
    expect(ws.plan.parts[3].flip).toBe(true);
    expect(landsRight('legHind', side(-0.6))).toBe(true);
    expect(landsRight('head', side(-0.6))).toBe(false);
    expect(isHanded('wing')).toBe(true);
    expect(isHanded('tail')).toBe(false);
    ws.setBoth(false);
    ws.take('ear', 'horse');
    ws.drop({ on: root, hole: side(0.5), turn: 0 });
    expect(ws.plan.parts[4].mirror).toBeUndefined();
  });

  it('switches the twin of the chosen part on and off', () => {
    const { ws, root } = started();
    ws.take('legFront', 'horse');
    ws.drop({ on: root, hole: side(0.6), turn: 0 });
    expect(countPieces(ws.plan)).toBe(3);
    ws.setBoth(false);
    expect(countPieces(ws.plan)).toBe(2);
    ws.setBoth(true);
    expect(countPieces(ws.plan)).toBe(3);
    ws.undo();
    expect(countPieces(ws.plan)).toBe(2);
  });

  it('pulls a part off with everything on it and puts it elsewhere, back or away', () => {
    const { ws, root } = started();
    ws.take('legFront', 'horse');
    ws.drop({ on: root, hole: side(0.6), turn: 0 });
    const leg = ws.plan.parts[1].id;
    ws.take('footFront', 'lion');
    ws.drop({ on: leg, hole: { at: [0, -0.4, 0], dir: [0, -1, 0] }, turn: 0 });
    const before = ws.plan;
    const held = ws.lift(leg)!;
    expect(held.parts.map((part) => part.kind)).toEqual(['legFront', 'footFront']);
    expect(held.from?.on).toBe(root);
    expect(ws.plan.parts).toHaveLength(1);
    // The fragment can be built on its own.
    expect(buildPotatoSkeleton(heldPlan(held), true).pieces).toHaveLength(2);
    // Let go in the air: nothing is lost and nothing is a step.
    const steps = ws.canUndo;
    ws.putBack();
    expect(ws.plan).toEqual(before);
    expect(ws.canUndo).toBe(steps);
    // Elsewhere.
    ws.lift(leg);
    ws.drop({ on: root, hole: side(-0.6), turn: 30 });
    expect(ws.plan.parts).toHaveLength(3);
    expect(ws.plan.parts.find((part) => part.id === leg)).toMatchObject({ flip: true, turn: 30, mirror: true });
    expect(checkPlan(ws.plan)).toEqual([]);
    ws.undo();
    expect(ws.plan).toEqual(before);
    // Into the list, which can be taken back.
    ws.lift(leg);
    ws.putAway();
    expect(ws.plan.parts).toHaveLength(1);
    ws.undo();
    expect(ws.plan).toEqual(before);
    // A new part that goes back into the list was never there.
    ws.take('tail', 'cat');
    ws.putAway();
    expect(ws.plan).toEqual(before);
    expect(ws.canRedo).toBe(true);
  });

  it('adds tapped parts at sensible free places', () => {
    const { ws, root } = started();
    ws.selected = root;
    for (const kind of ['head', 'legFront', 'legHind', 'tail', 'wing', 'ear', 'horns', 'legFront'] as const) expect(ws.add(kind, kind === 'wing' ? 'duck' : kind === 'horns' ? 'cow' : 'horse'), kind).not.toBeNull();
    expect(checkPlan(ws.plan)).toEqual([]);
    expect(repairPlan(ws.plan)).toEqual(ws.plan);
    // The belly stays chosen, so everything went onto it and no two parts share a place.
    expect(ws.selected).toBe(root);
    const places = ws.plan.parts.slice(1).map((part) => part.at!.map((value) => value.toFixed(2)).join());
    expect(new Set(places).size).toBe(places.length);
    expect(ws.plan.parts.slice(1).every((part) => part.on === root)).toBe(true);
    expect(() => buildPotato({ plan: ws.plan, joint: 'plugged', mode: 'performance', level: 1 })).not.toThrow();
    // A free hole is used first.
    const hole = ws.placeHole(root, top);
    expect(autoPlace(ws.plan, 'tail', 'cat', root)?.viaHole).toBe(hole);
    ws.add('tail', 'cat');
    expect(ws.plan.holes ?? []).toHaveLength(0);
  });

  it('sets, moves and removes holes, each of which can be taken back', () => {
    const { ws, root } = started();
    const id = ws.placeHole(root, top);
    expect(ws.plan.holes).toHaveLength(1);
    ws.shiftHole(id, root, side(0.5));
    expect(ws.plan.holes![0].at).not.toEqual(top.at);
    ws.take('head', 'lion');
    ws.drop({ on: root, hole: side(0.5), turn: 0, viaHole: id });
    expect(ws.plan.holes ?? []).toHaveLength(0);
    ws.undo();
    expect(ws.plan.holes).toHaveLength(1);
    ws.dropHole(id);
    expect(ws.plan.holes ?? []).toHaveLength(0);
    ws.undo();
    ws.undo();
    expect(ws.plan.holes![0].at).toEqual(repairPlan(ws.plan).holes![0].at);
  });

  it('hints once at the 25th part and again only after the creature was smaller', () => {
    const ws = new Workshop({ plan: CREATURES.parts25() });
    expect(countPieces(ws.plan)).toBeGreaterThanOrEqual(PART_HINT);
    const root = ws.plan.parts[0].id;
    // Loaded with many parts and no note that it was told: the next part tells.
    const small = new Workshop({ plan: startPlan('horse') });
    let hints = 0;
    for (let i = 0; i < 30; i++) {
      small.take('tail', 'cat');
      if (small.drop({ on: small.plan.parts[0].id, hole: holeOn(belly, [0, 0.5, (i - 15) / 16], [0, 1, 0]), turn: 0 })) hints++;
    }
    expect(countPieces(small.plan)).toBe(31);
    expect(hints).toBe(1);
    expect(small.hinted).toBe(true);
    // Back below the limit and up again: the hint returns.
    while (countPieces(small.plan) >= PART_HINT) small.undo();
    expect(small.hinted).toBe(false);
    small.take('tail', 'cat');
    expect(small.drop({ on: small.plan.parts[0].id, hole: top, turn: 0 })).toBe(true);
    // A creature that was loaded with many parts and the note that it was told stays quiet.
    const told = new Workshop({ plan: ws.plan, hinted: true });
    told.take('tail', 'cat');
    expect(told.drop({ on: root, hole: top, turn: 0 })).toBe(false);
  });

  it('keeps a limited history and starts again with a step back', () => {
    const { ws, root } = started();
    for (let i = 0; i < HISTORY + 10; i++) {
      ws.take('tail', 'cat');
      ws.drop({ on: root, hole: holeOn(belly, [0, 0.5, (i % 30) / 16 - 1], [0, 1, 0]), turn: 0 });
    }
    let steps = 0;
    while (ws.undo()) steps++;
    expect(steps).toBe(HISTORY);
    while (ws.redo());
    const full = ws.plan;
    ws.clear();
    expect(ws.isEmpty).toBe(true);
    ws.undo();
    expect(ws.plan).toEqual(full);
  });

  it('survives the storage of the browser, also a broken one', () => {
    const { ws, root } = started();
    ws.take('legFront', 'horse');
    ws.drop({ on: root, hole: side(0.6), turn: 0 });
    ws.setBoth(false);
    const store = storage();
    expect(saveWorkshop(store, ws.memory)).toBe(true);
    const again = new Workshop(loadWorkshop(store));
    expect(again.plan).toEqual(ws.plan);
    expect(again.both).toBe(false);
    expect(workshopFromJson(workshopToJson(ws.memory))).toEqual(ws.memory);
    for (const broken of [null, '', '{', '[]', '{"plan":{"parts":[{"kind":"wheel"}]}}', '{"plan":7}']) expect(workshopFromJson(broken).plan.parts, String(broken)).toEqual([]);
    // A part in a hand is not part of what is kept.
    ws.lift(ws.plan.parts[1].id);
    expect(ws.memory.plan.parts).toHaveLength(2);
    expect(loadJoint(store)).toBe('soft');
    saveJoint(store, 'plugged');
    expect(loadJoint(store)).toBe('plugged');
    expect(loadSound(store)).toBe(true);
    saveSound(store, false);
    expect(loadSound(store)).toBe(false);
    expect(loadOpen(store)).toBe(false);
    saveOpen(store, true);
    expect(loadOpen(store)).toBe(true);
    const locked = { getItem: () => { throw new Error('no'); }, setItem: () => { throw new Error('no'); } };
    expect(saveWorkshop(locked, ws.memory)).toBe(false);
    expect(loadWorkshop(locked).plan.parts).toEqual([]);
  });
});

describe('skin of a creature from the worker', () => {
  const plan: PotatoPlan = CREATURES.parts25();

  it('arrives as arrays and fits the skeleton of the page', () => {
    const answer = runSkinJob({ id: 4, plan, joint: 'soft', mode: 'performance', level: 2 }) as SkinSuccess;
    expect('error' in answer).toBe(false);
    expect(answer.id).toBe(4);
    expect(answer.arrays.length).toBeGreaterThan(5);
    expect(new Set(answer.arrays.map((array) => array.buffer)).size).toBe(answer.arrays.length);
    const build = adoptSkin(plan, answer)!;
    const direct = buildPotato({ plan, joint: 'soft', mode: 'performance', level: 2 });
    expect(build.triangles).toBe(direct.triangles);
    expect(build.skeleton.bones.map((bone) => bone.rest)).toEqual(direct.skeleton.bones.map((bone) => bone.rest.map((value) => Math.fround(value))));
    expect(build.mesh.positions).toEqual(direct.mesh.positions);
    // A skin for another creature is refused.
    expect(adoptSkin(startPlan('horse'), answer)).toBeNull();
    expect('error' in runSkinJob({ id: 1, plan: { version: 1, parts: [{ id: 'a', kind: 'body', species: 'nothing' as never }] }, joint: 'soft', mode: 'performance', level: 1 })).toBe(true);
  });

  it('only answers the newest wish and survives a worker that breaks', () => {
    const workers: (SkinWorker & { sent: SkinRequest[] })[] = [];
    const done: number[] = [];
    const failed: string[] = [];
    const client = new SkinClient(() => {
      const worker = { sent: [] as SkinRequest[], onmessage: null, onerror: null, postMessage(request: SkinRequest) { this.sent.push(request); }, terminate() {} } as SkinWorker & { sent: SkinRequest[] };
      workers.push(worker);
      return worker;
    }, (answer) => done.push(answer.id), (message) => failed.push(message));
    const wish = { plan, joint: 'soft' as const, mode: 'performance' as const, level: 1 as const };
    const answer = (id: number): { data: SkinAnswer } => ({ data: { id } as unknown as SkinAnswer });
    const first = client.request(wish);
    const second = client.request(wish);
    const third = client.request(wish);
    expect(workers).toHaveLength(1);
    expect(workers[0].sent.map((request) => request.id)).toEqual([first]);
    expect(client.busy).toBe(true);
    workers[0].onmessage!(answer(first));
    // The one in between was never sent.
    expect(workers[0].sent.map((request) => request.id)).toEqual([first, third]);
    expect(second).toBeLessThan(third);
    expect(done).toEqual([]);
    workers[0].onmessage!(answer(third));
    expect(done).toEqual([third]);
    expect(client.busy).toBe(false);
    const fourth = client.request(wish);
    client.forget();
    workers[0].onmessage!(answer(fourth));
    expect(done).toEqual([third]);
    client.request(wish);
    const waiting = client.request(wish);
    workers[0].onerror!({ message: 'gone' });
    expect(failed).toEqual(['gone']);
    expect(workers).toHaveLength(2);
    expect(workers[1].sent.map((request) => request.id)).toEqual([waiting]);
    client.dispose();
    expect(client.busy).toBe(false);
  });
});

describe('a creature that gets up', () => {
  it('goes steadily from the pose in which it was built to the one in which it walks', () => {
    const { skeleton } = buildPotato({ plan: CREATURES.parts25(), joint: 'plugged', mode: 'performance', level: 1 });
    const poser = new PotatoPoser(skeleton);
    const state = motionState('stand');
    for (let i = 0; i < 30; i++) advanceMotion(state, 1 / 60, 'walk', poser.stride, poser.heft.tempo);
    const at = (rising: number) => {
      poser.rising = rising;
      poser.update(state);
      return poser.worldPosition.map((p) => p.clone());
    };
    const frozen = new PotatoPoser(skeleton);
    frozen.frozen = true;
    frozen.update(state);
    const [built, up] = [at(0), at(1)];
    built.forEach((p, i) => expect(p.distanceTo(frozen.worldPosition[i]), skeleton.bones[i].name).toBeLessThan(1e-9));
    expect(Math.max(...up.map((p, i) => p.distanceTo(built[i])))).toBeGreaterThan(0.05);
    // No bone jumps on the way.
    let before = built;
    for (let step = 1; step <= 20; step++) {
      const now = at(step / 20);
      const most = Math.max(...up.map((p, i) => p.distanceTo(built[i])));
      now.forEach((p, i) => expect(p.distanceTo(before[i]), `${skeleton.bones[i].name} ${step}`).toBeLessThan(most * 0.3 + 1e-6));
      expect(now.every((p) => Number.isFinite(p.x + p.y + p.z))).toBe(true);
      before = now;
    }
    before.forEach((p, i) => expect(p.distanceTo(up[i])).toBeLessThan(1e-9));
  });
});
