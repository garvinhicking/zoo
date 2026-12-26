// Runs the built game once in a real browser: start, swap a part, change modes.
import assert from 'node:assert/strict';
import { open } from './browser.mjs';

const started = Date.now();
const { page, debug, until, errors, close } = await open({ width: 1280, height: 800 });
try {
  const start = await until((s) => s.ready && s.spots.length >= 8, 'start');
  assert.equal(start.mode, 'performance', 'software rendering counts as weak');
  assert.ok(Object.values(start.selection).every((species) => species === 'elephant'));

  const spot = start.spots.find((s) => s.id === 'legFrontLeft');
  await page.touchscreen.tap(spot.x, spot.y);
  await until((s) => s.active === 'legFrontLeft', 'selection by touch');
  await page.waitForTimeout(1000);
  assert.ok((await debug()).view.distance < start.view.distance * 0.8, 'camera moved closer');

  await page.getByRole('button', { name: /^Hund/ }).click();
  const swapped = await until((s) => s.ready && s.selection.legFrontLeft === 'dog', 'swap');
  assert.equal(Object.values(swapped.selection).filter((species) => species === 'dog').length, 1);
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await until((s) => s.active === null, 'OK');

  await page.getByRole('button', { name: 'Vollbild' }).click();
  await page.waitForFunction(() => document.fullscreenElement !== null);
  await page.getByRole('button', { name: 'Vollbild beenden' }).click();
  await page.waitForFunction(() => document.fullscreenElement === null);

  // Pause: no frames at all, then back to the same view in 3D.
  await page.getByRole('radio', { name: 'Gehend' }).check();
  const moving = await until((s) => Math.abs(s.view.distance - start.view.distance) < 0.01, 'overview');
  await page.getByRole('radio', { name: 'Pause' }).check();
  await until((s) => s.resting, 'pause', 4000);
  await page.waitForTimeout(700);
  const frames = (await debug()).frames;
  await page.setViewportSize({ width: 1000, height: 700 });
  await page.waitForTimeout(500);
  assert.equal((await debug()).frames, frames, 'no 3D frames during the pause');
  assert.ok(await page.locator('#flat').isVisible());
  assert.deepEqual(await page.evaluate(() => [document.getElementById('flat').width, document.getElementById('flat').height]), [1000, 700], 'picture is redrawn');
  assert.ok(!(await page.locator('#stage').isVisible()));
  await page.setViewportSize({ width: 1280, height: 800 });
  await page.getByRole('radio', { name: 'Gehend' }).check();
  await page.waitForTimeout(1200);
  const resumed = await debug();
  assert.ok(resumed.frames > frames && !resumed.resting, '3D continues');
  assert.ok(Math.abs(resumed.view.azimuth - moving.view.azimuth) < 0.01, 'camera returns');
  // Shape: longer leg, removed tail, then back to a natural animal.
  await page.getByRole('radio', { name: 'Gehend' }).check();
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: 'Linkes Hinterbein' }).click();
  await page.locator('#size-length input').fill('150');
  await until((s) => s.ready && s.shaping.sizes.legHindLeft?.length === 1.5 && s.level === 3, 'longer leg');
  await page.getByRole('button', { name: 'Zurücksetzen' }).click();
  await until((s) => s.ready && !s.shaping.sizes.legHindLeft, 'reset');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Schwanz/ }).click();
  await page.getByRole('button', { name: 'Entfernen' }).click();
  await until((s) => s.ready && s.shaping.removed.includes('tail'), 'removed tail');
  await page.getByRole('button', { name: 'Einsetzen' }).click();
  await until((s) => s.ready && s.shaping.removed.length === 0, 'tail is back');
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await page.waitForTimeout(900);

  // Whole animals by group, and an elephant on two feet.
  const chooseAnimal = async (name) => {
    await page.getByRole('button', { name: 'Tiere', exact: true }).click();
    await page.locator('#animals').getByRole('button', { name, exact: true }).click();
  };
  await chooseAnimal('Giraffe');
  await until((s) => s.ready && Object.values(s.selection).every((v) => v === 'giraffe'), 'giraffe');
  await chooseAnimal('Elefant');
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
  await page.waitForTimeout(900);

  // Pausing in the middle of a camera move must not keep the close-up.
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Augen/ }).click();
  await page.waitForTimeout(900);
  await page.getByRole('button', { name: 'OK', exact: true }).click();
  await page.getByRole('radio', { name: 'Pause' }).check();
  await until((s) => s.resting, 'pause during a move', 4000);
  await page.getByRole('radio', { name: 'Gehend' }).check();
  await page.waitForTimeout(1100);
  assert.ok(Math.abs((await debug()).view.distance - moving.view.distance) < 0.05, 'overview returns');
  await page.getByRole('radio', { name: 'Pause' }).check();
  await until((s) => s.resting, 'second pause', 4000);
  await page.getByRole('button', { name: 'Einstellungen' }).click();
  await page.getByRole('radio', { name: 'High Quality' }).check();
  await until((s) => s.ready && s.mode === 'highQuality' && s.resting, 'mode change during the pause');
  await page.getByRole('radio', { name: 'Performance' }).check();
  await until((s) => s.ready && s.mode === 'performance' && s.resting, 'mode change back');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Augen/ }).click();
  await until((s) => !s.resting && s.active === 'eyes', 'part ends the pause');
  await page.getByRole('button', { name: 'OK', exact: true }).click();

  await page.getByRole('button', { name: 'Einstellungen' }).click();
  const memory = {};
  for (let i = 0; i < 10; i++) {
    const mode = i % 2 ? 'performance' : 'highQuality';
    await page.getByRole('radio', { name: i % 2 ? 'Performance' : 'High Quality' }).check();
    const state = await until((s) => s.ready && s.mode === mode && s.memory.geometries > 0, mode);
    await page.waitForTimeout(100);
    memory[mode] ??= [];
    memory[mode].push(JSON.stringify((await debug()).memory));
    assert.equal(state.selection.legFrontLeft, 'dog');
    assert.equal(state.motion, 'walk');
  }
  for (const [mode, values] of Object.entries(memory)) assert.equal(new Set(values).size, 1, `${mode} leaks: ${values}`);

  // Saved under a suggested name, the animal can be loaded after another one took its place.
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.getByRole('button', { name: 'Speichern' }).click();
  await chooseAnimal('Giraffe');
  await until((s) => s.ready && s.selection.head === 'giraffe', 'giraffe again');
  await page.getByRole('button', { name: 'Meine Tiere' }).click();
  await page.getByRole('button', { name: /^Elefant-Hund/ }).click();
  await until((s) => s.ready && s.selection.head === 'elephant' && s.selection.legFrontLeft === 'dog', 'loaded animal');

  await page.getByRole('button', { name: 'Einstellungen' }).click();
  await page.getByRole('checkbox', { name: 'Punkte anzeigen' }).uncheck();
  await until((s) => s.spots.length === 0, 'hidden points');
  await page.reload();
  assert.equal((await until((s) => s.ready, 'reload')).mode, 'performance', 'chosen mode is kept');
  const restored = await debug();
  assert.deepEqual([restored.selection.head, restored.selection.legFrontLeft, restored.shaping.stance], ['elephant', 'dog', 4], 'last animal is back');
  await page.waitForTimeout(300);
  assert.equal((await debug()).spots.length, 0, 'points stay hidden');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: /^Schwanz/ }).click();
  await until((s) => s.active === 'tail', 'selection by list');
  assert.deepEqual(errors, []);
  console.log(`Smoke test passed in ${((Date.now() - started) / 1000).toFixed(1)} s`);
} finally {
  await close();
}
