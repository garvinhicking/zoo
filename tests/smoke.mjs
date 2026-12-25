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
  await page.getByRole('button', { name: 'OK' }).click();
  await until((s) => s.active === null, 'OK');

  await page.getByRole('button', { name: 'Vollbild' }).click();
  await page.waitForFunction(() => document.fullscreenElement !== null);
  await page.getByRole('button', { name: 'Vollbild beenden' }).click();
  await page.waitForFunction(() => document.fullscreenElement === null);

  await page.getByRole('radio', { name: 'Gehend' }).check();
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

  await page.getByRole('checkbox', { name: 'Punkte anzeigen' }).uncheck();
  await until((s) => s.spots.length === 0, 'hidden points');
  await page.reload();
  assert.equal((await until((s) => s.ready, 'reload')).mode, 'performance', 'chosen mode is kept');
  await page.waitForTimeout(300);
  assert.equal((await debug()).spots.length, 0, 'points stay hidden');
  await page.getByRole('button', { name: 'Körperteile' }).click();
  await page.locator('#parts').getByRole('button', { name: 'Schwanz' }).click();
  await until((s) => s.active === 'tail', 'selection by list');
  assert.deepEqual(errors, []);
  console.log(`Smoke test passed in ${((Date.now() - started) / 1000).toFixed(1)} s`);
} finally {
  await close();
}
