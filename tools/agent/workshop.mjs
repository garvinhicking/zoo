// Plays in the workshop of the potato mode with fingers and takes pictures (run `npx vite build` first).
// node tools/agent/workshop.mjs <out folder> <width>x<height> <scenario> [options]
// Scenarios: flow (empty field to walking creature), plug (hole, plug, glow, snap, pulling off), touch (gestures, with checks),
// speed=<parts> (response while dragging), memory (many rebuilds and leaving), look (one picture of a built creature).
// Options: --mode=highQuality|performance --joint=soft|plugged --mouse
import { mkdirSync } from 'node:fs';
import { open } from '../../tests/browser.mjs';

const [out, size, scenario = 'flow', ...rest] = process.argv.slice(2);
const option = (name, fallback) => rest.find((value) => value.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const [width, height] = size.split('x').map(Number);
const [name, argument] = scenario.split('=');
mkdirSync(out, { recursive: true });
const { page, until, errors, close } = await open({ width, height });
const cdp = await page.context().newCDPSession(page);
const potato = () => page.evaluate(() => { const { screen, holeScreen, plan, ...plain } = window.zoo.debug.potato; return plain; });
const wait = (ms) => page.waitForTimeout(ms);
let shots = 0;
const shot = async (label) => { await page.screenshot({ path: `${out}/${name}-${String(shots++).padStart(2, '0')}-${label}.png` }); };
const checks = [];
const check = (ok, what) => { checks.push(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };

/** Fingers: `points` are all fingers that touch the screen after the event. */
const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id = 0]) => ({ x, y, id, radiusX: 6, radiusY: 6, force: 1 })) });
const glide = async (from, to, steps = 10, others = [], id = 0, pause = 16) => {
  for (let i = 1; i <= steps; i++) {
    await touch('touchMove', [[from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps, id], ...others]);
    await wait(pause);
  }
};
const settled = (soft = option('joint', 'soft') === 'soft') => until((s) => s.potato.flights === 0 && s.potato.held === null && (!soft || s.potato.parts === 0 || s.potato.shown === 'soft'), 'settled', 30000);
const centre = async () => page.evaluate(() => { const { bottom, left } = window.zoo.debug.potato.insets ?? {}; return 0; }).then(async () => {
  const box = await page.evaluate(() => { const style = getComputedStyle(document.body); return [parseFloat(style.getPropertyValue('--potato-left')) || 0, parseFloat(style.getPropertyValue('--potato-bottom')) || 0]; });
  return [box[0] + (width - box[0]) / 2, (height - box[1]) / 2];
});
const tile = async (kind, species) => {
  await page.evaluate((k) => document.querySelector(`#potato [data-kind="${k}"]`)?.click(), kind);
  await page.evaluate((s) => document.querySelector(`#potato [data-entry="${s}"]`)?.scrollIntoView({ block: 'center', inline: 'center' }), species);
  await wait(120);
  const box = await page.locator(`#potato [data-entry="${species}"]`).boundingBox();
  return [box.x + box.width / 2, box.y + box.height / 2];
};
/** Place of a part on the screen, moved by metres to the right and down as the camera sees them. */
const screenOf = (id, dx = 0, dy = 0) => page.evaluate(([i, x, y]) => { const at = window.zoo.debug.potato.screen(i); return at && [at.x + x * at.metre, at.y + y * at.metre]; }, [id, dx, dy]);
const side = () => page.evaluate(() => document.body.classList.contains('potato-side'));
/** Pulls a part out of the list to a place; `hold` stops before letting go. */
const pull = async (kind, species, to, { hold = false, steps = 12 } = {}) => {
  const from = await tile(kind, species);
  await touch('touchStart', [from]);
  // Away from the list first, as a finger does.
  const out1 = (await side()) ? [from[0] + 40, from[1]] : [from[0], from[1] - 40];
  await glide(from, out1, 4);
  await glide(out1, to, steps);
  await wait(80);
  if (!hold) { await touch('touchEnd', []); await wait(350); }
};
const enter = async () => {
  await until((s) => s.ready, 'start');
  await page.evaluate(([m, j]) => { localStorage.setItem('zoo.renderMode', m); localStorage.setItem('zoo.potato.joint', j); localStorage.removeItem('zoo.potato'); }, [option('mode', 'performance'), option('joint', 'soft')]);
  await page.reload();
  await until((s) => s.ready, 'reload');
  await page.locator('#modes-toggle').click();
  await page.locator('#modes [data-mode="potato"]').click();
  await until((s) => s.potato.open, 'potato open');
  await wait(900);
};
const rootId = () => page.evaluate(() => window.zoo.debug.potato.plan.parts[0]?.id);
const turnCamera = async (dx, dy = 0) => {
  // On the free meadow a finger turns the camera.
  const from = [width - 120, 60];
  await touch('touchStart', [from]);
  await glide(from, [from[0] + dx, from[1] + dy], 8);
  await touch('touchEnd', []);
  await wait(250);
};
/** A small creature: belly, head, four legs and a tail. Returns the id of the belly. */
const build = async (species = ['elephant', 'lion', 'horse', 'horse', 'cat'], each = async () => {}) => {
  await pull('body', species[0], await centre());
  await settled(false);
  await wait(800);
  const root = await rootId();
  await each('belly');
  await pull('head', species[1], await screenOf(root, 0.55, -0.25));
  await each('head');
  await pull('legFront', species[2], await screenOf(root, 0.35, 0.45));
  await each('front legs');
  await pull('legHind', species[3], await screenOf(root, -0.45, 0.45));
  await each('hind legs');
  await pull('tail', species[4], await screenOf(root, -0.8, -0.1));
  await each('tail');
  await settled(false);
  return root;
};

const scenarios = {
  async look() {
    await enter();
    await build();
    await settled();
    await shot('built');
    console.log(JSON.stringify(await potato()));
  },
  /** From the empty field to a creature that walks. */
  async flow() {
    await enter();
    await shot('empty');
    await pull('body', 'elephant', await centre(), { hold: true });
    await shot('belly in the hand');
    await touch('touchEnd', []);
    await wait(900);
    await shot('belly placed');
    const root = await rootId();
    await pull('head', 'lion', await screenOf(root, 0.55, -0.25), { hold: true });
    await shot('head finds its hole');
    await touch('touchEnd', []);
    await wait(500);
    await pull('legFront', 'horse', await screenOf(root, 0.35, 0.45), { hold: true });
    await shot('legs on both sides');
    await touch('touchEnd', []);
    await wait(500);
    await pull('legHind', 'horse', await screenOf(root, -0.45, 0.45));
    await pull('tail', 'cat', await screenOf(root, -0.8, -0.1));
    await pull('wing', 'duck', await screenOf(root, 0.0, -0.45));
    await settled();
    await shot('grown together');
    await page.locator('#potato-go').click();
    await wait(1300);
    await shot('stands up');
    for (const [motion, label] of [['walk', 'walks'], ['gallop', 'runs'], ['jump', 'hops'], ['fly', 'flies']]) {
      await page.locator(`#potato-try [data-motion="${motion}"]`).click();
      await wait(1500);
      await shot(label);
    }
    await page.locator('#potato-build').click();
    await wait(900);
    await shot('back to building');
    console.log(JSON.stringify(await potato()));
  },
};
try {
  await scenarios[name](argument);
  for (const line of checks) console.log(line);
  if (errors.length) console.log('ERRORS', errors.slice(0, 4).join('\n').slice(0, 2000));
} catch (error) {
  await shot('error').catch(() => {});
  console.log('STOPPED', String(error).slice(0, 1500));
  for (const line of checks) console.log(line);
  if (errors.length) console.log('ERRORS', errors.slice(0, 4).join('\n').slice(0, 2000));
} finally { await close(); }
