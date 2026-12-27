import { Matrix4, PerspectiveCamera, Vector3 } from 'three';
import { expect, test, vi } from 'vitest';
import { initialMotion } from '../src/animation/motion';
import { Poser } from '../src/animation/poser';
import { RenderQueue } from '../src/app/renderQueue';
import { arrange } from '../src/app/speciesOrder';
import { QUALITY_ORDER, SPECIES_IDS, catalog, uniformSelection } from '../src/catalog';
import { FIELD_OF_VIEW, viewPosition } from '../src/view/camera';
import { portraitView } from '../src/view/portrait';
import { runMeshJob } from '../src/worker/meshJob';

const labels = (order: Parameters<typeof arrange>[0]) => arrange(order).map(({ title, species }) => [title, species.map((id) => catalog[id].label)] as const);

test('every order contains each species exactly once', () => {
  for (const order of ['name', 'group', 'added', 'quality'] as const) expect(arrange(order).flatMap(({ species }) => species).sort(), order).toEqual([...SPECIES_IDS].sort());
});

test('the order by quality names each species exactly once and starts with the best', () => {
  expect([...QUALITY_ORDER].sort()).toEqual([...SPECIES_IDS].sort());
  expect(new Set(QUALITY_ORDER).size).toBe(SPECIES_IDS.length);
  const [{ title, species }, ...more] = arrange('quality');
  expect(more).toEqual([]);
  expect(title).toBeNull();
  expect(species).toEqual(QUALITY_ORDER);
});

test('umlauts follow the German alphabet', () => {
  const [[title, names]] = labels('name');
  expect(title).toBeNull();
  expect(names.slice(0, 6)).toEqual(['Adler', 'Affe', 'Bär', 'Biber', 'Biene', 'Brachiosaurus']);
  expect(names[names.length - 1]).toBe('Ziege');
});

test('groups keep the order of the animal list and are sorted inside', () => {
  const groups = labels('group');
  expect(groups.map(([title]) => title)).toEqual([...new Set(SPECIES_IDS.map((id) => catalog[id].group))]);
  expect(groups[0][1]).toEqual(['Bär', 'Biber', 'Eichhörnchen', 'Eisbär', 'Elefant', 'Erdmännchen', 'Faultier', 'Fledermaus', 'Fuchs', 'Gepard', 'Hamster', 'Hase', 'Hund', 'Igel', 'Känguru', 'Katze', 'Koala', 'Leopard', 'Löwe', 'Mammut', 'Maus', 'Meerschweinchen', 'Otter', 'Panda', 'Roter Panda', 'Schwarzer Panther', 'Tiger', 'Waschbär', 'Wolf', 'Wombat']);
});

test('the newest species come first', () => {
  for (const id of SPECIES_IDS) expect(catalog[id].added).toMatch(/^20\d\d-[01]\d-[0-3]\d$/);
  const days = labels('added');
  expect(days[days.length - 1]).toEqual(['25.12.2026', ['Elefant', 'Hund']]);
  expect(days[days.length - 2][0]).toBe('26.12.2026');
});

/** Rendering that is finished by hand. */
function setup(order: string[]) {
  const queue = new RenderQueue<string>();
  queue.order = order;
  const started: string[] = [];
  let finish = { resolve: () => {}, reject: (_: Error) => {} };
  const render = (item: string) => {
    started.push(item);
    return new Promise<void>((resolve, reject) => (finish = { resolve, reject }));
  };
  const settle = async (error?: Error) => {
    if (error) finish.reject(error);
    else finish.resolve();
    await new Promise((resolve) => setTimeout(resolve));
  };
  return { queue, started, render, settle, changed: vi.fn() };
}

test('items are rendered one by one; a new order changes only what comes next', async () => {
  const { queue, started, render, settle, changed } = setup(['a', 'b', 'c', 'd']);
  const run = queue.run(render, changed);
  expect(started).toEqual(['a']);
  expect(['a', 'b'].map((item) => queue.stateOf(item))).toEqual(['running', 'waiting']);
  queue.order = ['d', 'c', 'b', 'a'];
  await settle();
  await settle();
  queue.order = ['a', 'b', 'c', 'd'];
  await settle();
  await settle();
  expect(await run).toBe(true);
  expect(started).toEqual(['a', 'd', 'c', 'b']);
});

test('a failure does not stop the others and is tried again next time', async () => {
  const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
  const { queue, started, render, settle, changed } = setup(['a', 'b']);
  const run = queue.run(render, changed);
  await settle(new Error('broken'));
  await settle();
  expect(await run).toBe(true);
  expect(['a', 'b'].map((item) => queue.stateOf(item))).toEqual(['failed', 'done']);
  void queue.run(render, changed);
  expect(started).toEqual(['a', 'b', 'a']);
  expect(warn).toHaveBeenCalledOnce();
  warn.mockRestore();
});

test('stopping ignores the late result, the next run continues there', async () => {
  const { queue, started, render, settle, changed } = setup(['a', 'b', 'c']);
  const first = queue.run(render, changed);
  await settle();
  queue.stop();
  await settle(new Error('Studio is closed'));
  expect(await first).toBe(false);
  expect(queue.stateOf('b')).toBe('waiting');
  const second = queue.run(render, changed);
  await settle();
  await settle();
  expect(await second).toBe(true);
  expect(started).toEqual(['a', 'b', 'b', 'c']);
});

test('no species is cut off in its portrait, not even in its standing pose', () => {
  const aspect = 4 / 3;
  const point = new Vector3();
  const part = new Vector3();
  for (const species of SPECIES_IDS) {
    const data = runMeshJob({ id: 1, selection: uniformSelection(species), mode: 'performance', level: 1 });
    if ('error' in data) throw new Error(data.error);
    const { skeleton, mesh, details } = data;
    const view = portraitView(data, aspect);
    const camera = new PerspectiveCamera(FIELD_OF_VIEW, aspect, 0.1, 80);
    camera.position.copy(viewPosition(view));
    camera.lookAt(view.target);
    camera.updateMatrixWorld();
    const toScreen = new Matrix4().multiplyMatrices(camera.projectionMatrix, camera.matrixWorldInverse);
    const poser = new Poser(skeleton);
    poser.update(initialMotion());
    let [reach, nearest] = [0, Infinity];
    const check = (positions: Float32Array, bones: ArrayLike<number>, weights: Float32Array | null) => {
      const perPoint = weights ? 4 : 1;
      for (let v = 0; v * 3 < positions.length; v++) {
        point.set(0, 0, 0);
        for (let k = 0; k < perPoint; k++) {
          const bone = bones[v * perPoint + k];
          part.fromArray(positions, v * 3).sub(new Vector3(...skeleton.bones[bone].rest)).applyQuaternion(poser.worldRotation[bone]).add(poser.worldPosition[bone]);
          point.addScaledVector(part, weights ? weights[v * 4 + k] : 1);
        }
        nearest = Math.min(nearest, point.distanceTo(camera.position));
        point.applyMatrix4(toScreen);
        reach = Math.max(reach, Math.abs(point.x), Math.abs(point.y));
      }
    };
    check(mesh.positions, mesh.boneIndices, mesh.boneWeights);
    check(details.positions, details.bones, null);
    // 1 is the edge of the picture; an animal should also not be lost in it.
    expect(reach, species).toBeLessThan(0.97);
    expect(reach, species).toBeGreaterThan(0.8);
    expect(nearest, species).toBeGreaterThan(1);
  }
});
