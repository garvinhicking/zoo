// Runs the built game in a real browser. The parts are independent and run at the same time.
import assert from 'node:assert/strict';
import { open } from './browser.mjs';

const chooseAnimal = async (page, name) => {
  await page.getByRole('button', { name: 'Tiere', exact: true }).click();
  await page.locator('#animals').getByRole('button', { name, exact: true }).click();
};
const move = async (page, name) => {
  await page.locator('#motions-toggle').click();
  await page.locator('#motions').getByRole('radio', { name, exact: true }).check();
  await page.locator('#motions-toggle').click();
};
const swapLeg = async ({ page, until }) => {
  await until((s) => s.ready, 'start');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: 'Linkes Vorderbein' }).click();
  await page.getByRole('button', { name: /^Hund/ }).click();
  await until((s) => s.ready && s.selection.legFrontLeft === 'dog', 'dog leg');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
};

/** The way back to a replaced animal that stays when its notice has faded away. */
const fetchBack = async (page) => {
  await page.getByRole('button', { name: 'Spielmodus' }).click();
  await page.getByRole('button', { name: /zurückholen/ }).click();
};

async function selectionAndPause({ page, debug, until }) {
  const start = await until((s) => s.ready && s.spots.length >= 8, 'start');
  assert.equal(start.mode, 'performance', 'software rendering counts as weak');
  assert.ok(Object.values(start.selection).every((species) => species === 'elephant'));

  const spot = start.spots.find((s) => s.id === 'legFrontLeft');
  await page.touchscreen.tap(spot.x, spot.y);
  await until((s) => s.active === 'legFrontLeft', 'selection by touch');
  await until((s) => s.view.distance < start.view.distance * 0.8, 'camera moved closer');

  await page.getByRole('button', { name: /^Hund/ }).click();
  const swapped = await until((s) => s.ready && s.selection.legFrontLeft === 'dog', 'swap');
  assert.deepEqual(Object.keys(swapped.selection).filter((slot) => swapped.selection[slot] === 'dog'), ['legFrontLeft', 'footFrontLeft', 'hairArms'], 'foot and hair follow their leg');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await until((s) => s.active === null, 'OK');

  await page.getByRole('button', { name: 'Vollbild' }).click();
  await page.waitForFunction(() => document.fullscreenElement !== null);
  await page.getByRole('button', { name: 'Vollbild beenden' }).click();
  await page.waitForFunction(() => document.fullscreenElement === null);

  // Pause: no frames at all, then back to the same view in 3D.
  await move(page, 'Normal');
  const moving = await until((s) => Math.abs(s.view.distance - start.view.distance) < 0.01, 'overview');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await until((s) => s.resting, 'pause', 4000);
  await page.waitForTimeout(700);
  const frames = (await debug()).frames;
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.waitForFunction(() => document.getElementById('flat').width === 1000);
  assert.equal((await debug()).frames, frames, 'no 3D frames during the pause');
  assert.ok(await page.locator('#flat').isVisible());
  assert.deepEqual(await page.evaluate(() => [document.getElementById('flat').width, document.getElementById('flat').height]), [1000, 700], 'picture is redrawn');
  assert.ok(!(await page.locator('#stage').isVisible()));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await page.waitForTimeout(1200);
  const resumed = await debug();
  assert.ok(resumed.frames > frames && !resumed.resting, '3D continues');
  assert.ok(Math.abs(resumed.view.azimuth - moving.view.azimuth) < 0.01, 'camera returns');
}

async function flatMode({ page, debug, until }) {
  const start = await until((s) => s.ready && s.spots.length >= 8, 'start');
  await move(page, 'Normal');
  const { frames } = await debug();
  const { memory } = await until((s) => s.frames > frames + 2, 'drawn');
  const button = page.getByRole('button', { name: '2D-Modus' });
  await button.click();
  const flat = await until((s) => s.flat.shown && s.spots.length >= 8, '2D');
  assert.ok(Math.abs(flat.view.azimuth - Math.PI / 2) < 1e-6, 'seen from the side');
  await until((s) => s.frames > flat.frames + 2, 'it moves on');
  assert.ok((await debug()).drawn.calls <= 6, 'few draw calls');
  // Turning is off; tapping a point and exchanging a part work as ever.
  await page.mouse.move(60, 300);
  await page.mouse.down();
  await page.mouse.move(200, 330, { steps: 4 });
  await page.mouse.up();
  assert.equal((await debug()).view.azimuth, flat.view.azimuth, 'no turning');
  const tail = (await debug()).spots.find((s) => s.id === 'tail');
  await page.touchscreen.tap(tail.x, tail.y);
  await until((s) => s.active === 'tail' && s.view.distance < start.view.distance * 0.8, 'close view in 2D');
  await page.getByRole('button', { name: /^Hund/ }).click();
  await until((s) => s.ready && s.selection.tail === 'dog' && s.flat.shown, 'swap in 2D');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  // The pause returns to the 2D mode. The arrow leaves nothing but itself, and both choices survive a reload.
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await until((s) => s.resting, 'pause', 4000);
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await until((s) => !s.resting && s.flat.shown, '2D after the pause');
  await page.getByRole('button', { name: 'Menüleiste' }).click();
  assert.equal(await page.locator('#toolbar button:visible').count(), 1);
  await page.reload();
  await until((s) => s.ready && s.flat.shown, '2D after a reload');
  assert.equal(await page.locator('#toolbar button:visible').count(), 1, 'still folded');
  await page.getByRole('button', { name: 'Menüleiste' }).click();
  await button.click();
  await until((s) => !s.flat.shown && Math.abs(s.view.azimuth - start.view.azimuth) < 0.01, 'back in 3D');
  await until((s) => JSON.stringify(s.memory) === JSON.stringify(memory), '2D mode gives its memory back', 3000);
}

async function shapeAndSpecies({ page, debug, until }) {
  await until((s) => s.ready, 'start');
  // Shape: longer leg, removed tail, then back to a natural animal.
  await move(page, 'Normal');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: 'Linkes Hinterbein' }).click();
  await page.locator('#size-length input').fill('150');
  await until((s) => s.ready && s.shaping.sizes.legHindLeft?.length === 1.5 && s.level === 3, 'longer leg');
  await page.getByRole('button', { name: /^Zurück.?setzen$/ }).click();
  await until((s) => s.ready && !s.shaping.sizes.legHindLeft, 'reset');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Schwanz\b/ }).click();
  await page.getByRole('button', { name: 'Entfernen' }).click();
  await until((s) => s.ready && s.shaping.removed.includes('tail'), 'removed tail');
  await page.getByRole('button', { name: 'Einsetzen' }).click();
  await until((s) => s.ready && s.shaping.removed.length === 0, 'tail is back');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await page.waitForTimeout(900);

  // Whole animals by group, and an elephant on two feet.
  await chooseAnimal(page, 'Giraffe');
  await until((s) => s.ready && Object.values(s.selection).every((v) => v === 'giraffe'), 'giraffe');
  await chooseAnimal(page, 'Elefant');
  await until((s) => s.ready && s.selection.head === 'elephant', 'elephant again');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: 'Linkes Vorderbein' }).click();
  await page.getByRole('button', { name: 'Auf 2 Beine stellen' }).click();
  await until((s) => s.ready && s.shaping.stance === 2, 'upright');
  await page.getByRole('button', { name: 'Auf 4 Beine stellen' }).click();
  await until((s) => s.ready && s.shaping.stance === 4, 'on four feet');
  await page.getByRole('button', { name: /^Hund/ }).click();
  await until((s) => s.ready && s.selection.legFrontLeft === 'dog', 'dog leg again');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  // A human hand on a hind leg.
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: 'Fuß/Hand hinten links' }).click();
  // Symbol and picture of the chosen animal arrive, and only files of what is close to it.
  await page.waitForFunction(() => ['.symbol', '.picture'].every((kind) => /\.webp/.test(document.querySelector(`#part-options [aria-pressed=true] ${kind}`)?.style.backgroundImage)));
  const strays = await page.evaluate(() => {
    const list = document.getElementById('part-options');
    const near = new Set([...list.children].filter((entry) => entry.offsetLeft < list.scrollLeft + 2 * list.clientWidth + 8 && entry.offsetLeft + entry.offsetWidth > list.scrollLeft - list.clientWidth - 8).flatMap((entry) => [...entry.querySelectorAll('[data-file]')].map(({ dataset }) => dataset.file)));
    return window.zoo.debug.pictures.parts.filter((file) => !near.has(file));
  });
  assert.deepEqual(strays, [], 'only files of what is less than a screen away');
  const left = () => page.evaluate(() => document.getElementById('part-options').scrollLeft);
  const middle = await left();
  // At the front of the list, where the elephant once stood.
  await page.getByRole('button', { name: 'Gruppe Raubtiere' }).click();
  const { pictures } = await until((s) => s.pictures.parts.some((file) => /first1.symbols/.test(file)) && s.pictures.parts.length < 10, 'few files at the front');
  assert.ok(pictures.parts.length < 10 && pictures.parts.every((file) => /symbols|feet/.test(file)), `few files: ${pictures.parts}`);
  assert.deepEqual(await page.evaluate(() => [...new Set(performance.getEntriesByType('resource').flatMap(({ name }) => /(\w+)-[^/]*\.webp/.exec(name)?.[1] ?? []))].sort()), ['feet', 'groups', 'legFront', 'legHind', 'symbols', 'tail']);
  // A group is one tap away, and so is the way back.
  await page.getByRole('button', { name: 'Gruppe Insekten und Krebse' }).click();
  const far = await left();
  assert.ok(far > 3000 && await page.locator('#part-options').getByRole('button', { name: /^Hummer/ }).first().isVisible(), 'jump to a group');
  await page.getByRole('button', { name: /^Zum gewählten Teil: Elefant/ }).click();
  assert.ok(Math.abs(await left() - middle) < 2, 'back to the chosen part');
  assert.equal(await page.locator('#part-groups [aria-current]').getAttribute('aria-label'), 'Gruppe Andere Säugetiere');
  await page.locator('#part-options').getByRole('button', { name: /^Mensch.*Hand/ }).click();
  await until((s) => s.ready && s.selection.footHindLeft === 'human' && s.shaping.swapped?.[0] === 'footHindLeft' && s.selection.legHindLeft === 'elephant', 'hand on a hind leg');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await page.waitForTimeout(900);
  // Hair has points in close views only. An animal without a mane gets one from the head, a tongue is one tap away from the mouth.
  const whole = await debug();
  assert.ok(whole.spots.length > 5 && !whole.spots.some(({ id }) => /^hair|^tongue/.test(id)), 'no points of hair from afar');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Kopf und Hals/ }).click();
  await until((s) => s.active === 'head' && ['hairHead', 'hairBrows', 'hairFace', 'tongue'].every((id) => s.spots.some((spot) => spot.id === id)), 'points of hair from close by');
  await page.getByRole('button', { name: '+ Kopfhaare' }).click();
  await page.locator('#part-options').getByRole('button', { name: /^Löwe/ }).click();
  await until((s) => s.ready && s.active === 'hairHead' && s.selection.hairHead === 'lion' && s.selection.head === 'elephant', 'mane on an elephant');
  await page.getByRole('button', { name: 'Entfernen' }).click();
  await until((s) => s.ready && s.shaping.removed.includes('hairHead'), 'mane removed');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
}

async function pauseDuringMove({ page, debug, until }) {
  const start = await until((s) => s.ready, 'start');
  // Pausing in the middle of a camera move must not keep the close-up.
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Augen\b/ }).click();
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await until((s) => s.resting, 'pause during a move', 4000);
  await move(page, 'Normal');
  await page.waitForTimeout(1100);
  assert.ok(Math.abs((await debug()).view.distance - start.view.distance) < 0.05, 'overview returns');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await until((s) => s.resting, 'second pause', 4000);
  await page.getByRole('button', { name: 'Einstellungen' }).click();
  await page.getByRole('radio', { name: 'High Quality' }).check();
  await until((s) => s.ready && s.mode === 'highQuality' && s.resting, 'mode change during the pause');
  await page.getByRole('radio', { name: 'Performance' }).check();
  await until((s) => s.ready && s.mode === 'performance' && s.resting, 'mode change back');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Augen\b/ }).click();
  await until((s) => !s.resting && s.active === 'eyes', 'part ends the pause');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
}

async function modesAndMemory({ page, debug, until }) {
  await swapLeg({ page, until });
  await move(page, 'Normal');
  await page.getByRole('button', { name: 'Einstellungen' }).click();
  const memory = {};
  for (let i = 0; i < 10; i++) {
    const mode = i % 2 ? 'performance' : 'highQuality';
    await page.getByRole('radio', { name: i % 2 ? 'Performance' : 'High Quality' }).check();
    const state = await until((s) => s.ready && s.mode === mode && s.memory.geometries > 0, mode);
    // The GPU only knows an animal once it was drawn; under load that takes longer than any fixed time.
    await until((s) => s.frames > state.frames + 3, `${mode} drawn`);
    memory[mode] ??= [];
    memory[mode].push(JSON.stringify((await debug()).memory));
    assert.equal(state.selection.legFrontLeft, 'dog');
    assert.equal(state.motion, 'walk');
  }
  for (const [mode, values] of Object.entries(memory)) assert.equal(new Set(values).size, 1, `${mode} leaks: ${values}`);
}

async function savedAnimals({ page, debug, until }) {
  await swapLeg({ page, until });
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: 'Linkes Vorderbein' }).click();
  await page.getByRole('button', { name: 'Auf 2 Beine stellen' }).click();
  await page.getByRole('button', { name: 'Auf 4 Beine stellen' }).click();
  await until((s) => s.ready && s.shaping.stance === 4, 'chosen stance');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  // Saved under a suggested name, the animal can be loaded after another one took its place.
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.getByRole('button', { name: 'Speichern' }).click();
  await chooseAnimal(page, 'Giraffe');
  await until((s) => s.ready && s.selection.head === 'giraffe', 'giraffe again');
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await until((s) => s.snapshots.drawn === 1 && !s.snapshots.held, 'picture of the saved animal');
  assert.ok(await page.locator('#saved-list .snapshot img').isVisible());
  await page.getByRole('button', { name: /^Elefant-Hund/ }).click();
  await until((s) => s.ready && s.selection.head === 'elephant' && s.selection.legFrontLeft === 'dog', 'loaded animal');

  await page.getByRole('button', { name: 'Punkte anzeigen' }).click();
  await until((s) => s.spots.length === 0, 'hidden points');
  await move(page, 'Fliegend');
  await page.reload();
  assert.equal((await until((s) => s.ready, 'reload')).mode, 'performance', 'chosen mode is kept');
  const restored = await debug();
  assert.deepEqual([restored.selection.head, restored.selection.legFrontLeft, restored.shaping.stance], ['elephant', 'dog', 4], 'last animal is back');
  await page.waitForTimeout(300);
  assert.equal((await debug()).spots.length, 0, 'points stay hidden');
  assert.equal(restored.motion, 'fly', 'chosen motion is kept');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Schwanz\b/ }).click();
  await until((s) => s.active === 'tail', 'selection by list');
  // The back button first closes what is open and only then leaves the game.
  await page.goBack();
  await until((s) => s.ready && s.active === null, 'back closes the choice');
  await page.goBack();
  assert.equal(page.url(), 'about:blank');
}

async function sharedAnimals({ page, debug, until }) {
  await swapLeg({ page, until });
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.locator('#saved-name').fill('Fips <b>');
  await page.getByRole('button', { name: 'Speichern' }).click();
  await page.getByRole('button', { name: '„Fips <b>“ teilen' }).click();
  assert.ok(await page.locator('#share-qr svg').isVisible());
  const link = await page.locator('#share-link').inputValue();
  assert.ok(link.startsWith(`${page.url()}#tier1-`), link);
  await page.getByRole('button', { name: 'Schließen', exact: true }).click();

  // An own animal that is not saved, then the link arrives while the game runs.
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Schwanz\b/ }).click();
  await page.getByRole('button', { name: 'Entfernen' }).click();
  await until((s) => s.ready && s.shaping.removed.length === 1, 'own animal');
  await page.evaluate((url) => (location.href = url), link);
  await until((s) => s.ready && s.shaping.removed.length === 0 && s.selection.legFrontLeft === 'dog', 'shared animal');
  assert.equal(await page.locator('#notice-text').textContent(), '„Fips <b>“ ist da.');
  assert.equal(new URL(page.url()).hash, '');
  // Even after a reload the own animal comes back; a broken link changes nothing.
  await page.reload();
  await until((s) => s.ready && s.shaping.removed.length === 0, 'reload');
  // The notice goes on its own, the way back stays in the menu.
  await page.locator('#notice').waitFor({ state: 'visible' });
  await page.locator('#notice').waitFor({ state: 'hidden', timeout: 12000 });
  await fetchBack(page);
  await until((s) => s.ready && s.shaping.removed[0] === 'tail', 'own animal is back');
  await page.goto('about:blank');
  await page.goto(link.slice(0, -4));
  await until((s) => s.ready && s.shaping.removed[0] === 'tail', 'start with a broken link');
  assert.match(await page.locator('#notice-text').textContent(), /unvollständig/);
}

async function gallery({ page, debug, until }) {
  await swapLeg({ page, until });
  // The GPU only knows an animal once it was drawn.
  const { frames: drawn } = await debug();
  const memory = JSON.stringify((await until((s) => s.frames > drawn + 2, 'drawn')).memory);
  await page.getByRole('button', { name: 'Tiere', exact: true }).click();
  await page.getByRole('button', { name: 'Alle Modelle ansehen' }).click();
  // Only what is close to the screen is rendered, then the work rests.
  const first = await until((s) => s.gallery.done >= 3 && !s.gallery.busy, 'first pictures');
  const species = await page.locator('.model').count();
  assert.ok(species >= 50, 'a card for every species');
  assert.ok(first.gallery.done < species, 'cards far below wait');
  // Sorting in the middle keeps the pictures, leaving stops the work and the main view rests meanwhile.
  await page.getByLabel('Reihenfolge').selectOption('Nach Gattung');
  await page.evaluate(() => { document.getElementById('gallery').scrollTop = 1e6; });
  await until((s) => s.gallery.busy, 'work goes on further down');
  const { frames } = await debug();
  await page.goBack();
  const left = await until((s) => !s.gallery.open && !s.gallery.busy && !s.gallery.held, 'back button');
  assert.ok(left.gallery.done < species, 'rendering stopped early');
  await until((s) => s.frames > frames, 'main view continues');
  await page.evaluate(() => (location.hash = '#modelle'));
  const covered = await until((s) => s.gallery.open, 'opened by address');
  for (let done = 0; done < species;) {
    ({ gallery: { done } } = await until((s) => s.gallery.done > 0 && !s.gallery.busy, 'pictures in sight', 40000));
    await page.evaluate(() => { const list = document.getElementById('gallery'); list.scrollTop = (list.scrollTop + list.clientHeight) % (list.scrollHeight - 1); });
    await page.waitForTimeout(80);
  }
  await until((s) => !s.gallery.held, 'context and worker are gone');
  await page.getByLabel('Reihenfolge').selectOption('Alphabetisch');
  const all = await debug();
  assert.deepEqual([all.gallery.frames, all.gallery.failed], [species, 0], 'one frame each');
  assert.ok(all.frames <= covered.frames + 1, 'no frames of the main view');
  await page.locator('.model').filter({ hasText: 'Giraffe' }).click();
  await until((s) => s.ready && s.selection.head === 'giraffe' && !s.gallery.open, 'giraffe from the overview');
  await fetchBack(page);
  await until((s) => s.ready && s.selection.head === 'elephant' && s.selection.legFrontLeft === 'dog', 'own animal is back');
  await until((s) => JSON.stringify(s.memory) === memory, `memory back at ${memory}`, 3000);
}

async function skeletonMode({ page, debug, until }) {
  const start = await until((s) => s.ready, 'start');
  await page.getByRole('button', { name: 'Skelett bearbeiten' }).click();
  const at = async (id) => (await until((s) => s.skeleton.points.some((p) => p.id === id), id)).skeleton.points.find((p) => p.id === id);
  // The camera travels first; under load it takes longer than usual, so wait until the point rests on the screen.
  let trunk = await at('trunkTip');
  for (let still = 0, tries = 0; still < 3 && tries < 60; tries++) {
    await page.waitForTimeout(150);
    const now = await at('trunkTip');
    still = Math.hypot(now.x - trunk.x, now.y - trunk.y) < 0.5 ? still + 1 : 0;
    trunk = now;
  }
  // The point stays below the finger that pulls it.
  await page.mouse.move(trunk.x, trunk.y);
  await page.mouse.down();
  await page.mouse.move(trunk.x - 50, trunk.y - 90, { steps: 8 });
  const follows = ({ id, x, y }) => id === 'trunkTip' && Math.hypot(x - trunk.x + 50, y - trunk.y + 90) < 12;
  await until((s) => s.skeleton.points.some(follows), 'trunk follows the finger', 4000);
  await page.mouse.up();
  const { view, shaping } = await until((s) => s.skeleton.steps === 1, 'one step to undo');
  assert.ok(Object.keys(shaping.pose).every((joint) => joint.startsWith('trunk')), 'only the trunk has moved');
  // Beside the points the same finger turns the camera, and a weight belongs to the chosen point.
  await page.mouse.move(40, 60);
  await page.mouse.down();
  await page.mouse.move(140, 60, { steps: 4 });
  await page.mouse.up();
  assert.ok(Math.abs((await debug()).view.azimuth - view.azimuth) > 0.3, 'camera turns');
  await page.locator('#skeleton-weight input').fill('4');
  await until((s) => s.shaping.weights?.nose === 4 && s.skeleton.steps === 2, 'heavy trunk');
  await page.getByRole('button', { name: /^Rück.?gängig$/ }).click();
  await until((s) => !s.shaping.weights && s.shaping.pose, 'undo');
  // As rubber the trunk is pulled far and flicks back; pose and steps stay what they were.
  const before = await debug();
  await page.locator('#skeleton-touch').click();
  await until((s) => s.skeleton.touch === 'squishy', 'squishy');
  // The trunk still glides back from its weight; its place counts once it has come to rest for half a second.
  for (let calm = 0; calm < 5; await page.waitForTimeout(100)) {
    const now = await at('trunkTip');
    calm = Math.hypot(now.x - trunk.x, now.y - trunk.y) < 3 ? calm + 1 : 0;
    trunk = now;
  }
  await page.mouse.move(trunk.x, trunk.y);
  await page.mouse.down();
  await page.mouse.move(trunk.x - 120, trunk.y - 60, { steps: 6 });
  const pulled = await until((s) => s.skeleton.pulling && s.skeleton.points.some(({ id, x }) => id === 'trunkTip' && x < trunk.x - 50), 'rubber trunk follows', 4000);
  assert.ok(pulled.skeleton.swinging, 'out of place');
  await page.mouse.up();
  const after = await until((s) => !s.skeleton.swinging && s.skeleton.flicks === 1, 'swung out', 12000);
  assert.deepEqual([after.shaping, after.skeleton.steps], [before.shaping, before.skeleton.steps], 'nothing is kept of it');
  const back = after.skeleton.points.find(({ id }) => id === 'trunkTip');
  // The standing animal sways by a few pixels all the time.
  assert.ok(Math.hypot(back.x - trunk.x, back.y - trunk.y) < 12, 'back in its place');
  // As clay the skin itself is kneaded for good: a press on the belly makes a dent that undo takes away and redo brings back.
  const belly = await at('body');
  await page.locator('#skeleton-touch').click();
  await until((s) => s.skeleton.touch === 'fimo', 'fimo');
  assert.ok(await page.evaluate(() => document.body.classList.contains('kneading')), 'the tools for kneading are there');
  await page.getByRole('button', { name: 'Eindrücken', exact: true }).click();
  await page.mouse.move(belly.x, belly.y);
  await page.mouse.down();
  await until((s) => s.skeleton.kneading, 'the finger is in the clay');
  await page.waitForTimeout(400);
  await page.mouse.up();
  const kneaded = await until((s) => s.skeleton.strokes === 1 && s.shaping.clay?.length === 1 && s.shaping.clay[0].kind === 'dent', 'a dent stays');
  assert.deepEqual(kneaded.shaping.pose, before.shaping.pose, 'kneading leaves the pose alone');
  await page.getByRole('button', { name: /^Rück.?gängig$/ }).click();
  await until((s) => s.skeleton.strokes === 0 && !s.shaping.clay, 'dent undone');
  await page.getByRole('button', { name: /^Wieder.?holen$/ }).click();
  await until((s) => JSON.stringify(s.shaping.clay) === JSON.stringify(kneaded.shaping.clay), 'dent is back');
  // Beside the animal the finger turns the camera and leaves the clay alone.
  await page.mouse.move(24, 140);
  await page.mouse.down();
  await page.mouse.move(120, 150, { steps: 4 });
  await page.mouse.up();
  assert.equal((await debug()).skeleton.strokes, 1, 'no clay beside the animal');
  await page.getByRole('button', { name: 'Glatt machen', exact: true }).click();
  await until((s) => !s.shaping.clay && s.skeleton.strokes === 0, 'smooth again');
  await page.locator('#skeleton-touch').click();
  await until((s) => s.skeleton.touch === 'off', 'fimo off');
  await page.getByRole('button', { name: 'Fertig', exact: true }).click();
  // Another part keeps the pose, a reload as well, and no skin was made for all that.
  await page.reload();
  await until((s) => s.ready && JSON.stringify(s.shaping.pose) === JSON.stringify(shaping.pose), 'pose is kept');
  await page.getByRole('button', { name: 'Skelett bearbeiten' }).click();
  await page.getByRole('button', { name: /^Alles zurück.?setzen$/ }).click();
  await until((s) => !s.shaping.pose, 'natural again');
  await page.keyboard.press('Escape');
  await until((s) => !s.skeleton.open && s.spots.length === start.spots.length, 'closed');
}

async function surroundings({ page, debug, until }) {
  await until((s) => s.ready, 'start');
  await page.getByRole('button', { name: 'Umgebung' }).click();
  const choose = async (group, name) => {
    await page.locator(`#scenery-${group}`).getByRole('radio', { name, exact: true }).check();
    const { frames } = await debug();
    return until((s) => s.frames > frames + 2, name);
  };
  // The soft shadow of the plain wall is uploaded once and then kept.
  await choose('backdrop', 'Einfarbig');
  const first = (await choose('backdrop', 'Wiese')).memory;
  for (const name of ['Steppe', 'Wüste', 'Auf Steinen', 'Auf den Bergen', 'Auf dem Wasser', 'Unter Wasser', 'Stadt', 'Stall', 'Wohnung', 'Einfarbig']) {
    const { drawn, triangles } = await choose('backdrop', name);
    assert.ok(drawn.calls <= 5, `${name}: ${drawn.calls} draw calls`);
    assert.ok(drawn.triangles - triangles <= 6000, `${name}: ${drawn.triangles - triangles} triangles`);
  }
  assert.ok(!(await page.locator('#scenery-weather').isVisible()), 'no weather in front of a plain wall');
  assert.deepEqual((await choose('backdrop', 'Wiese')).memory, first, 'old surroundings are freed');
  await choose('backdrop', 'Auf den Bergen');
  await choose('time', 'Nacht');
  await choose('weather', 'Schnee');
  await choose('body', 'Mars');
  await page.reload();
  const { scenery } = await until((s) => s.ready, 'reload');
  assert.deepEqual([scenery.backdrop, scenery.time, scenery.weather, scenery.body], ['mountains', 'night', 'snow', 'mars'], 'choice is kept');
  // Even during the pause another place appears without the loop.
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  await until((s) => s.resting, 'pause', 4000);
  const picture = () => page.evaluate(() => document.getElementById('flat').toDataURL().length);
  const [before, { frames }] = [await picture(), await debug()];
  await page.getByRole('button', { name: 'Umgebung' }).click();
  await page.locator('#scenery-backdrop').getByRole('radio', { name: 'Einfarbig' }).check();
  await page.waitForTimeout(500);
  assert.ok((await picture()) < before, 'flat picture shows the new place');
  assert.equal((await debug()).frames, frames);
}

async function breeding({ page, debug, until }) {
  // Frames also count while nothing is there to be drawn yet.
  const start = await until((s) => s.ready && s.drawn.calls > 0, 'start');
  await page.getByRole('button', { name: 'Spielmodus' }).click();
  await page.getByRole('button', { name: /^Paaren/ }).click();
  await until((s) => s.breeding.ready, 'both animals');
  assert.ok((await debug()).drawn.calls <= start.drawn.calls + 1, 'one more draw call for the second animal');
  // Another partner, and a change that only one of both gets.
  await page.getByRole('button', { name: 'Anderes Tier 2 aussuchen' }).click();
  await page.locator('#mates').getByRole('button', { name: 'Frosch', exact: true }).click();
  await until((s) => s.breeding.ready && s.breeding.species[1].head === 'frog', 'frog');
  await page.locator('#mate-0-edit').click();
  await until((s) => s.breeding.phase === 'edit' && s.ready, 'first one alone');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Schwanz\b/ }).click();
  await page.getByRole('button', { name: /^Hund/ }).click();
  await until((s) => s.ready && s.selection.tail === 'dog', 'dog tail');
  // Back closes the choice, then the single animal.
  await page.goBack();
  await until((s) => s.active === null && s.breeding.phase === 'edit', 'choice closed');
  await page.goBack();
  await until((s) => s.breeding.ready && s.breeding.species[0].tail === 'dog', 'couple again');
  // A reload brings both back.
  await page.reload();
  const { breeding: again } = await until((s) => s.breeding.ready, 'couple after a reload');
  assert.deepEqual([again.species[0].tail, again.species[1].head], ['dog', 'frog']);
  await page.getByRole('button', { name: 'Junges', exact: true }).click();
  const born = await until((s) => s.breeding.phase === 'born' && s.ready, 'child');
  assert.deepEqual([...new Set(Object.values(born.selection))].filter((id) => !['elephant', 'dog', 'frog'].includes(id)), []);
  assert.equal(born.parents.length, 2);
  await page.locator('#born-name').fill('Kind <i>');
  await page.locator('#born-save').click();
  await page.getByRole('button', { name: 'Fertig', exact: true }).click();
  await until((s) => s.breeding.phase === 'off' && !s.breeding.worker, 'mode is left');
  // The child keeps its tree after a reload; a parent can be loaded out of it, and the text brings the child back.
  await page.reload();
  await until((s) => s.ready && s.name === 'Kind <i>' && s.parents, 'child after a reload');
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.getByRole('button', { name: 'Dieses Tier teilen' }).click();
  await page.getByRole('button', { name: 'Als Text (JSON)' }).click();
  const text = await page.locator('#share-json').inputValue();
  await page.locator('#share-text-close').click();
  await page.getByRole('button', { name: 'Stammbaum ansehen' }).click();
  await until((s) => s.tree.done === 3 && !s.tree.busy, 'pictures of the tree');
  await page.locator('.relative').filter({ hasText: 'Frosch' }).click();
  await page.getByRole('button', { name: 'Dieses Tier laden' }).click();
  await until((s) => s.ready && !s.tree.open && Object.values(s.selection).every((id) => id === 'frog'), 'father');
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.getByRole('button', { name: 'Dieses Tier teilen' }).click();
  await page.getByRole('button', { name: 'Als Text (JSON)' }).click();
  await page.locator('#share-import').fill('<img src=x onerror=alert(1)>');
  await page.getByRole('button', { name: 'Tier laden' }).click();
  assert.match(await page.locator('#share-text-say').textContent(), /kein vollständiger Tier-Text/);
  await page.locator('#share-import').fill(text);
  await page.getByRole('button', { name: 'Tier laden' }).click();
  const back = await until((s) => s.ready && s.name === 'Kind <i>', 'child out of the text');
  assert.deepEqual([back.selection, back.parents], [born.selection, born.parents]);
}

async function potato({ page, debug, until }) {
  await until((s) => s.ready, 'start');
  const animal = (await debug()).triangles;
  await page.locator('#modes-toggle').click();
  await page.locator('#modes [data-mode="potato"]').click();
  await until((s) => s.potato.open, 'workshop');
  // Only bellies until one stands; the usual bars are gone.
  assert.equal(await page.locator('#potato .kinds [role=tab]').count(), 1);
  assert.equal(await page.locator('#potato-invite').isVisible(), true);
  for (const id of ['motion', 'parts-toggle', 'flat-toggle']) assert.equal(await page.locator(`#${id}`).isVisible(), false, id);
  const tap = (kind, species) => page.evaluate(([k, s]) => { document.querySelector(`#potato [data-kind="${k}"]`)?.click(); document.querySelector(`#potato [data-entry="${s}"]`).click(); }, [kind, species]);
  await tap('body', 'horse');
  await until((s) => s.potato.parts === 1 && s.potato.kind === 'body', 'belly');
  assert.ok((await page.locator('#potato .kinds [role=tab]').count()) >= 12);
  await tap('head', 'lion');
  await tap('legFront', 'horse');
  await tap('legHind', 'horse');
  // Legs come in pairs, the head alone; the skin grows together a moment later.
  const built = await until((s) => s.potato.parts === 4 && s.potato.shown === 'soft', 'grown together');
  assert.equal(built.potato.pieces, 6);
  assert.ok(built.potato.sounds.length >= 4 && built.potato.sounds.every((sound) => sound.startsWith('plop')));
  await page.locator('#potato-undo').click();
  await until((s) => s.potato.parts === 3 && s.potato.canRedo, 'undo');
  await page.locator('#potato-redo').click();
  await until((s) => s.potato.parts === 4, 'redo');
  await page.locator('#potato-go').click();
  const trying = await until((s) => s.potato.trying && s.potato.standing?.legs === 4 && !s.potato.standing.lying, 'stands on four legs');
  assert.equal(trying.potato.standing.tipped, 0);
  // All motions, places and the 2D mode of the animals; the pause holds the creature still.
  await move(page, 'Rollend');
  await until((s) => s.potato.motion === 'roll' && s.potato.state.time > 0.5, 'rolls');
  await page.locator('#scenery-toggle').click();
  await page.locator('#scenery input[value="mountains"]').click();
  await page.locator('#scenery-toggle').click();
  await page.locator('#flat-toggle').click();
  await until((s) => s.flat.shown, 'flat look');
  await page.getByRole('button', { name: 'Pause', exact: true }).click();
  const { time } = (await debug()).potato.state;
  await page.waitForTimeout(300);
  assert.equal((await debug()).potato.state.time, time, 'holds still');
  await page.getByRole('button', { name: 'Weiter', exact: true }).click();
  await until((s) => s.potato.state.time > time, 'goes on');
  await page.locator('#potato-build').click();
  await until((s) => !s.potato.trying && !s.flat.shown, 'building again, in 3D');
  // Saved under a name, shared, replaced and fetched back.
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  assert.equal(await page.locator('#saved-name').inputValue(), 'Kartoffel-Pferd');
  await page.locator('#saved-name').fill('Kati <i>');
  await page.getByRole('button', { name: 'Speichern' }).click();
  await until((s) => s.potato.name === 'Kati <i>', 'saved');
  await page.locator('#saved-list .potato-mark img').waitFor();
  await page.getByRole('button', { name: 'Dieses Wesen teilen' }).click();
  assert.ok(await page.locator('#share-qr svg').isVisible());
  const link = await page.locator('#share-link').inputValue();
  await page.getByRole('button', { name: 'Als Text (JSON)' }).click();
  const text = await page.locator('#share-json').inputValue();
  await page.locator('#share-text-close').click();
  await page.locator('#saved-toggle').click();
  await page.locator('#potato-clear').click();
  await tap('body', 'cow');
  await until((s) => s.potato.parts === 1 && s.potato.name === null, 'something new');
  await page.evaluate((url) => (location.href = url), link);
  await until((s) => s.potato.parts === 4 && s.potato.name === 'Kati <i>' && s.potato.kept === 1, 'out of the link');
  assert.equal(new URL(page.url()).hash, '');
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.locator('#kept-list button').first().click();
  await until((s) => s.potato.parts === 1 && s.potato.plan.parts[0].species === 'cow', 'the cow again');
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.locator('#saved-share').click();
  await page.locator('#share-to-text').click();
  await page.locator('#share-import').fill(text);
  await page.locator('#share-text-load').click();
  await until((s) => s.potato.parts === 4 && s.potato.shown === 'soft', 'out of the text');
  await page.reload();
  const again = await until((s) => s.ready && s.potato.open && s.potato.parts === 4, 'creature after a reload');
  assert.deepEqual(again.potato.plan, built.potato.plan);
  // Taken over into the normal mode: points, part selection and skeleton as for an animal, and back with everything.
  await page.locator('#potato-take').click();
  const own = await until((s) => s.potato.own && s.potato.trying && s.potato.shown === 'soft' && s.creature.points.length >= 4, 'taken over');
  assert.equal(await page.locator('#skeleton-toggle').isVisible(), true);
  assert.equal(await page.locator('#potato').isVisible(), false);
  const leg = own.creature.points.find(({ kind }) => kind.startsWith('leg'));
  await page.mouse.click(leg.x, leg.y);
  await until((s) => s.creature.active === leg.part, 'part of the creature chosen');
  assert.equal(await page.locator('#part').isVisible(), true);
  await page.locator('#part-ok').click();
  await page.locator('#skeleton-toggle').click();
  const bones = await until((s) => s.skeleton.open && s.skeleton.points.length > 4, 'skeleton of the creature');
  await page.mouse.click(bones.skeleton.points[0].x, bones.skeleton.points[0].y);
  await until((s) => s.skeleton.chosen !== null, 'point chosen');
  await page.locator('#skeleton-weight input').fill('2');
  await until((s) => s.potato.weighed === 1, 'weight in the plan');
  await page.locator('#skeleton-ok').click();
  await page.reload();
  await until((s) => s.ready && s.potato.own && s.potato.weighed === 1, 'stands there after a reload');
  await page.locator('#potato-build').click();
  const bench = await until((s) => s.potato.open && !s.potato.own && !s.potato.trying, 'back in the workshop');
  assert.equal(Object.keys(bench.potato.plan.weights).length, 1);
  assert.deepEqual(bench.potato.plan.parts, built.potato.plan.parts);
  await page.keyboard.press('Escape');
  const back = await until((s) => !s.potato.open && s.ready && s.triangles > 0, 'animal again');
  assert.equal(back.triangles, animal);
  assert.equal(await page.locator('#motion').isVisible(), true);
}

/** An animal goes into the workshop as a creature, is built on there and comes back; the animal itself stays. */
async function animalToWorkshop({ page, until }) {
  await until((s) => s.ready && s.triangles > 0, 'start');
  const build = page.locator('#potato-build');
  assert.equal(await build.isVisible(), true, 'button at the animal');
  assert.equal((await build.textContent()).trim(), 'Werkstatt');
  assert.equal(await page.locator('#potato-adopt').isVisible(), false);
  await page.locator('#skeleton-toggle').click();
  await until((s) => s.skeleton.open, 'skeleton');
  assert.equal(await build.isVisible(), false, 'not in the skeleton mode');
  await page.locator('#skeleton-ok').click();
  await page.evaluate(() => { const z = window.zoo; z.showAnimal({ selection: { ...z.selection, head: 'dog', tail: 'peacock' }, shaping: z.shaping }, null); });
  await until((s) => s.ready && s.selection.head === 'dog' && s.triangles > 0, 'own animal');
  await page.locator('#motion-pause').click();
  await build.click();
  const bench = await until((s) => s.potato.open && !s.potato.own && !s.potato.trying && s.potato.parts > 0 && s.potato.shown === 'soft', 'animal on the bench');
  const { parts } = bench.potato.plan;
  assert.equal(parts[0].kind, 'body');
  assert.equal(parts[0].species, 'elephant');
  assert.ok(parts.some((part) => part.kind === 'skull' && part.species === 'dog'), 'head of the dog');
  assert.ok(parts.some((part) => part.kind === 'tail' && part.species === 'peacock'), 'tail of the peacock');
  assert.equal(parts.filter((part) => part.kind === 'legFront' || part.kind === 'legHind').every((part) => part.mirror), true);
  assert.match(await page.locator('#potato-note p').textContent(), /Werkstatt.*Wiese/);
  assert.equal(bench.potato.paused, false);
  await page.locator('#potato-take').click();
  const own = await until((s) => s.potato.own && s.potato.trying && s.potato.shown === 'soft', 'taken over');
  assert.equal(own.potato.standing.legs, 4);
  assert.equal(own.potato.standing.lying, false);
  assert.match(await page.locator('#notice-text').textContent(), /Zurückholen/);
  await page.locator('#modes-toggle').click();
  await page.locator('#modes [data-offer="fetch"]').click();
  const back = await until((s) => !s.potato.open && s.ready && s.selection?.head === 'dog' && s.triangles > 0, 'animal fetched back');
  assert.equal(back.selection.tail, 'peacock');
  assert.equal(await build.isVisible(), true);
}

const started = Date.now();
const seconds = () => `${((Date.now() - started) / 1000).toFixed(1)} s`;
const parts = [selectionAndPause, flatMode, shapeAndSpecies, pauseDuringMove, modesAndMemory, savedAnimals, sharedAnimals, gallery, surroundings, skeletonMode, breeding, potato, animalToWorkshop];
const only = process.argv.slice(2);
/** Every game draws without a graphics card. More of them at once starve each other until a click waits for seconds. */
const AT_ONCE = 6;
/** Hands out a place as soon as one is free. */
const queue = [];
let free = AT_ONCE;
const place = () => (free > 0 ? (free--, Promise.resolve()) : new Promise((resolve) => queue.push(resolve)));
const leave = () => (queue.length > 0 ? queue.shift()() : free++);
const results = await Promise.allSettled(
  parts.filter(({ name }) => only.length === 0 || only.includes(name)).map(async (part) => {
    await place();
    let game;
    try {
      game = await open({ width: 1280, height: 800 });
      await part(game);
      assert.deepEqual(game.errors, []);
      return `${part.name} ${seconds()}`;
    } catch (error) {
      error.message = `${part.name}: ${error.message}`;
      throw error;
    } finally {
      await game?.close();
      leave();
    }
  }),
);
for (const { status, reason } of results) if (status === 'rejected') console.error(reason);
if (results.some(({ status }) => status === 'rejected')) process.exit(1);
console.log(`Smoke test passed in ${seconds()} (${results.map(({ value }) => value).join(', ')})`);
