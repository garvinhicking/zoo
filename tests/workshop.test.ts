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
import { HISTORY, Workshop, autoPlace, carriersFor, heldPlan, isHanded, landsRight, twinned } from '../src/potato/workshop';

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
    // The belly stays chosen; everything went onto it but ears and horns, which belong on the head, and no two parts share a place.
    expect(ws.selected).toBe(root);
    const places = ws.plan.parts.slice(1).map((part) => part.on + part.at!.map((value) => value.toFixed(2)).join());
    expect(new Set(places).size).toBe(places.length);
    const head = ws.plan.parts[1].id;
    expect(ws.plan.parts.slice(1).every((part) => part.on === (part.kind === 'ear' || part.kind === 'horns' ? head : root))).toBe(true);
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

describe('review of the workshop', () => {
  /** Pulls a leg onto the lower end of the given part, as a child does again and again. */
  const legOn = (ws: Workshop, on: string, first: boolean): string => {
    const def = first ? belly : pieceDef('legFront', 'horse')!;
    const hole = first ? side(0.55) : holeOn(def, [0.1, -0.9, 0], [0.1, -1, 0]);
    ws.take('legFront', 'horse');
    ws.drop({ on, hole, turn: 0 });
    return ws.selected!;
  };

  it('does not double a chain of legs with every link', () => {
    const { ws, root } = started();
    let on = root;
    const counts: number[] = [];
    for (let i = 0; i < 9; i++) {
      on = legOn(ws, on, i === 0);
      counts.push(ws.pieces);
    }
    // One leg on each side at first, then one more on each side with every link: 515 pieces before.
    expect(counts).toEqual([3, 5, 7, 9, 11, 13, 15, 17, 19]);
    expect(ws.plan.parts.filter((part) => part.mirror)).toHaveLength(1);
    expect(buildPotatoSkeleton(ws.plan).pieces).toHaveLength(19);
    expect(checkPlan(ws.plan)).toEqual([]);
  });

  it('knows what stands on both sides already', () => {
    const { ws, root } = started();
    const leg = legOn(ws, root, true);
    const lower = legOn(ws, leg, false);
    expect(twinned(ws.plan, root)).toBe(false);
    expect(twinned(ws.plan, leg)).toBe(true);
    expect(twinned(ws.plan, lower)).toBe(true);
    // The switch cannot double such a part either.
    ws.selected = lower;
    ws.setBoth(true);
    expect(ws.plan.parts.find((part) => part.id === lower)?.mirror).toBeUndefined();
    expect(ws.pieces).toBe(5);
    // A head with ears that moves onto a leg keeps its ears on both sides of each head.
    ws.take('head', 'lion');
    ws.drop({ on: root, hole: top, turn: 0 });
    const head = ws.selected!;
    ws.take('ear', 'elephant');
    ws.drop({ on: head, hole: holeOn(pieceDef('head', 'lion')!, [0.7, 0.6, 0], [1, 0.6, 0]), turn: 0 });
    const before = ws.pieces;
    ws.lift(head);
    ws.drop({ on: lower, hole: holeOn(pieceDef('legFront', 'horse')!, [0, -0.5, 0.6], [0, 0, 1]), turn: 0 });
    expect(ws.pieces).toBe(before + 3);
  });

  it('gives a moved leg no copy on a carrier that has one', () => {
    const { ws, root } = started();
    const a = legOn(ws, root, true);
    ws.take('legHind', 'horse');
    ws.drop({ on: root, hole: holeOn(belly, [0.55, -0.4, -0.6], [0.2, -1, 0]), turn: 0 });
    const b = ws.selected!;
    expect(ws.pieces).toBe(5);
    ws.lift(b);
    ws.drop({ on: a, hole: holeOn(pieceDef('legFront', 'horse')!, [0.1, -0.9, 0], [0.1, -1, 0]), turn: 0 });
    expect(ws.pieces).toBe(5);
    expect(ws.plan.parts.find((part) => part.id === b)?.mirror).toBeUndefined();
  });

  it('puts tapped legs on the belly and tapped eyes on a head', () => {
    const ws = new Workshop();
    // Nothing is chosen by hand: the taps of a child after a reload.
    ws.add('body', 'horse');
    ws.selected = null;
    const root = ws.plan.parts[0].id;
    const head = ws.add('head', 'cat')!.id;
    const front = ws.add('legFront', 'dog')!.id;
    const hind = ws.add('legHind', 'dog')!.id;
    const eye = ws.add('eye', 'frog')!.id;
    const ear = ws.add('ear', 'elephant')!.id;
    const on = (id: string) => ws.plan.parts.find((part) => part.id === id)?.on;
    expect(on(head)).toBe(root);
    expect(on(front)).toBe(root);
    expect(on(hind)).toBe(root);
    expect(on(eye)).toBe(head);
    expect(on(ear)).toBe(head);
    // The same with the belly chosen, as after the first tap.
    const other = new Workshop();
    other.add('body', 'horse');
    expect(other.selected).toBe(other.plan.parts[0].id);
    const face = other.add('head', 'cat')!.id;
    const look = other.add('eye', 'frog')!.id;
    expect(other.plan.parts.find((part) => part.id === look)?.on).toBe(face);
    // Without a head eyes go onto the belly.
    const plain = new Workshop();
    plain.add('body', 'goldfish');
    const lonely = plain.add('eye', 'cat')!.id;
    expect(plain.plan.parts.find((part) => part.id === lonely)?.on).toBe(plain.plan.parts[0].id);
  });

  it('keeps a chosen part as the carrier where it suits', () => {
    const { ws, root } = started();
    ws.take('head', 'lion');
    ws.drop({ on: root, hole: top, turn: 0 });
    const first = ws.selected!;
    ws.take('head', 'cat');
    ws.drop({ on: root, hole: holeOn(belly, [0, 0.3, 0.9], [0, 0.3, 1]), turn: 0 });
    const second = ws.selected!;
    expect(carriersFor(ws.plan, 'eye', first)[0].id).toBe(first);
    expect(carriersFor(ws.plan, 'eye', null)[0].id).toBe(second);
    // A leg never goes onto a head by a tap, whatever is chosen.
    expect(carriersFor(ws.plan, 'legFront', first)[0].id).toBe(root);
    ws.take('legFront', 'horse');
    ws.drop({ on: root, hole: side(0.55), turn: 0 });
    expect(carriersFor(ws.plan, 'footFront', ws.selected)[0].id).toBe(ws.selected);
  });

  it('finds tapped parts a place that is free and looks out of the creature', () => {
    const ws = new Workshop();
    ws.add('body', 'horse');
    ws.selected = null;
    ws.add('head', 'lion');
    // Where a horse has its eyes, the head of the lion sits now.
    const place = autoPlace(ws.plan, 'eye', 'frog', ws.plan.parts[0].id)!;
    expect(place.on).toBe(ws.plan.parts[1].id);
    const ids: string[] = [];
    for (let i = 0; i < 3; i++) ids.push(ws.add('legFront', 'dog')!.id);
    const holes = ids.map((id) => ws.plan.parts.find((part) => part.id === id)!.at!);
    for (let a = 0; a < holes.length; a++) for (let b = a + 1; b < holes.length; b++) expect(Math.hypot(holes[a][0] - holes[b][0], holes[a][1] - holes[b][1], holes[a][2] - holes[b][2])).toBeGreaterThan(0.12);
  });

  it('brings back what was cleared away, even after the page was left', () => {
    const store = storage();
    const { ws, root } = started();
    ws.take('head', 'lion');
    ws.drop({ on: root, hole: top, turn: 0 });
    const built = JSON.stringify(ws.plan);
    ws.clear();
    saveWorkshop(store, ws.memory);
    const later = new Workshop(loadWorkshop(store));
    expect(later.plan.parts).toHaveLength(0);
    expect(later.canUndo).toBe(true);
    expect(later.undo()).toBe(true);
    expect(JSON.stringify(later.plan)).toBe(built);
    // Once something new stands there, the old creature is not kept any longer.
    const fresh = new Workshop(loadWorkshop(store));
    fresh.add('body', 'pig');
    saveWorkshop(store, fresh.memory);
    expect(workshopFromJson(workshopToJson(fresh.memory)).cleared).toBeUndefined();
    expect(new Workshop(loadWorkshop(store)).plan.parts).toHaveLength(1);
    // The same for a belly that was put away.
    const { ws: third } = started();
    third.selected = third.plan.parts[0].id;
    third.lift(third.plan.parts[0].id);
    third.putAway();
    expect(third.memory.cleared?.parts).toHaveLength(1);
  });

  it('tells when the browser cannot remember', () => {
    const full = { getItem: () => null, setItem: () => { throw new Error('QuotaExceededError'); } } as unknown as Storage;
    const { ws } = started();
    expect(saveWorkshop(full, ws.memory)).toBe(false);
    expect(saveWorkshop(storage(), ws.memory)).toBe(true);
  });

  it('gives every piece a soft skin of its own, fused with nothing but its carrier', () => {
    const { ws, root } = started();
    // Two legs so close that their skins touch.
    for (const z of [0.1, -0.12]) {
      ws.take('legFront', 'horse');
      ws.drop({ on: root, hole: holeOn(belly, [0.5, -0.4, z], [0.1, -1, 0]), turn: 0 });
    }
    const build = buildPotato({ plan: ws.plan, joint: 'soft', mode: 'performance', level: 1 });
    const { owners } = build;
    const { indices, boneIndices, boneWeights } = build.mesh;
    const { pieces, bones } = build.skeleton;
    const pieceOfBone = bones.map((_, bone) => pieces.findIndex((piece) => piece.core === bone || [...piece.bones].includes(bone)));
    const legs = pieces.filter((piece) => piece.part.kind === 'legFront').map((piece) => piece.index);
    expect(legs).toHaveLength(4);
    let shared = 0;
    for (let t = 0; t < indices.length; t += 3) {
      const moved = new Set<number>();
      for (const v of [indices[t], indices[t + 1], indices[t + 2]]) {
        moved.add(owners[v]);
        for (let k = 0; k < 4; k++) if (boneWeights[v * 4 + k] > 0.05) moved.add(pieceOfBone[boneIndices[v * 4 + k]]);
      }
      // No triangle hangs on two legs at once: that is the skin that tore when they ran.
      if (legs.filter((leg) => moved.has(leg)).length > 1) shared++;
    }
    expect(shared).toBe(0);
    expect(build.triangles).toBeGreaterThan(500);
  });
});
