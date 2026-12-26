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
const potato = () => page.evaluate(() => { const { screen, holeScreen, under, plan, ...plain } = window.zoo.debug.potato; return plain; });
const wait = (ms) => page.waitForTimeout(ms);
/** As in the game: a part stands this far above the finger. */
const ABOVE = 46;
let shots = 0;
const shot = async (label) => { await page.screenshot({ path: `${out}/${name}-${String(shots++).padStart(2, '0')}-${label}.png` }); };
const checks = [];
const check = (ok, what) => { checks.push(`${ok ? 'ok  ' : 'FAIL'} ${what}`); };
/** A check of timing that the renderer of this machine was too slow for: the fingers arrived later than they were sent. */
const timed = (fair, ok, what, why) => { checks.push(fair || ok ? `${ok ? 'ok  ' : 'FAIL'} ${what}` : `skip ${what}: ${why}`); };
/** When the page has really seen the fingers, in its own time. */
const watchFingers = () => page.evaluate(() => {
  if (window.fingerTimes) return;
  const times = (window.fingerTimes = { downs: [], move: 0, rest: 0 });
  window.addEventListener('pointerdown', (event) => times.downs.push(event.timeStamp), true);
  window.addEventListener('pointermove', (event) => (times.move = event.timeStamp), true);
  window.addEventListener('pointerup', (event) => (times.rest = event.timeStamp - times.move), true);
});
const fingerTimes = () => page.evaluate(() => ({ ...window.fingerTimes, downs: window.fingerTimes.downs.slice(-2) }));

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
/** A place on the screen where a part is under the finger and under two more at both sides of it. */
const freeSpot = (id, reach = 20) => page.evaluate(([i, r]) => {
  const { screen, under } = window.zoo.debug.potato;
  const at = screen(i);
  for (const shares of [[-1, -0.75, -0.5, -0.25, 0, 0.25, 0.5, 0.75, 1], [-1, 0, 1]]) {
    for (let ring = 0; ring < 14; ring++) for (let a = 0; a < 16; a++) {
      const [x, y] = [at.x + Math.cos(a * 0.393) * ring * 9, at.y + Math.sin(a * 0.393) * ring * 9];
      if (shares.every((share) => under(x + share * r, y) === i && under(x + share * r, y + 6) === i)) return [x, y];
    }
  }
  return [at.x, at.y];
}, [id, reach]);
const side = () => page.evaluate(() => document.body.classList.contains('potato-side'));
/**
 * A place on the stage where a part lies under the finger and `reach` pixels to both sides of it: the one nearest to
 * the middle of all such places, or the lowest (`where` is 'low'), or null. Looks at the whole picture, so it finds what is left of a covered belly.
 */
const find = (id, reach = 0, where = 'middle') => page.evaluate(([i, r, w, W, H]) => {
  const { under } = window.zoo.debug.potato;
  const found = [];
  for (let x = 5; x < W; x += 8) for (let y = 5; y < H; y += 8) {
    if (document.elementFromPoint(x, y)?.closest('#stage') && under(x, y) === i && (!r || [-1, 1].every((sign) => under(x + sign * r, y) === i))) found.push([x, y]);
  }
  if (found.length === 0) return null;
  const middle = found.reduce((sum, at) => [sum[0] + at[0] / found.length, sum[1] + at[1] / found.length], [0, 0]);
  if (w === 'low') {
    // Three quarters down, where legs belong, and as near to the middle as possible.
    const ys = found.map((at) => at[1]).sort((a, b) => a - b);
    const y = ys[Math.floor(ys.length * 0.8)];
    return found.filter((at) => at[1] === y).sort((a, b) => Math.abs(a[0] - middle[0]) - Math.abs(b[0] - middle[0]))[0];
  }
  return found.sort((a, b) => Math.hypot(a[0] - middle[0], a[1] - middle[1]) - Math.hypot(b[0] - middle[0], b[1] - middle[1]))[0];
}, [id, reach, where, width, height]);
/** A place on the stage with nothing of the creature and no button within `room` pixels to its sides. */
const meadow = (room = 60) => page.evaluate(([W, H, r]) => {
  const { under } = window.zoo.debug.potato;
  const left = parseFloat(getComputedStyle(document.body).getPropertyValue('--potato-left')) || 0;
  const free = (x, y) => x > left + 8 && x < W - 8 && document.elementFromPoint(x, y)?.closest('#stage') && !under(x, y);
  for (const y of [70, 100, 130, 160, 45, 200]) for (let x = W - 30 - r; x > left + 30 + r; x -= 20) {
    if ([-r, -r / 2, 0, r / 2, r].every((d) => free(x + d, y) && free(x + d, y + 24))) return [x, y];
  }
  return null;
}, [width, height, room]);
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
/** Ways to move stand in the menu that animals have. */
const chooseMotion = async (motion) => {
  await page.locator('#motions-toggle').click();
  await page.locator(`#motions input[value="${motion}"]`).click();
  await page.locator('#motions-toggle').click();
};
const rootId = () => page.evaluate(() => window.zoo.debug.potato.plan.parts[0]?.id);
const turnCamera = async (dx, dy = 0) => {
  // On the free meadow a finger turns the camera.
  const from = (await meadow(20)) ?? [width - 120, 60];
  await touch('touchStart', [from]);
  await glide(from, [from[0] + dx, from[1] + dy], 8);
  await touch('touchEnd', []);
  await wait(250);
};
/** A small creature: belly, head, four legs and a tail. Returns the id of the belly. */
const build = async (species = ['horse', 'lion', 'horse', 'horse', 'cat'], each = async () => {}) => {
  await pull('body', species[0], await centre());
  await settled(false);
  await wait(800);
  const root = await rootId();
  await each('belly');
  await pull('head', species[1], await screenOf(root, -0.75, -0.3));
  await each('head');
  await pull('legFront', species[2], await screenOf(root, -0.2, 0.35));
  await each('front legs');
  await pull('legHind', species[3], await screenOf(root, 0.55, 0.3));
  await each('hind legs');
  await pull('tail', species[4], await screenOf(root, 0.85, -0.2));
  await each('tail');
  await settled(false);
  return root;
};

/** What a review found: the hole button under a finger, slanted pulls, pinches on thin parts, legs on legs, a late second finger. */
async function review(state, root, head, leg) {
  const scaleOf = (id) => page.evaluate((i) => window.zoo.debug.potato.plan.parts.find((part) => part.id === i)?.scale ?? 1, id);
  const choose = (id) => page.evaluate((i) => window.zoo.debug.potato.choose(i), id);
  const pressed = () => page.locator('#potato-hole').getAttribute('aria-pressed');
  await watchFingers();
  await settled();
  // a) the hole button is pulled onto the belly with a finger
  let s = await state();
  const holes0 = s.holes;
  const box = await page.locator('#potato-hole').boundingBox();
  const knob = [box.x + box.width / 2, box.y + box.height / 2];
  let spot = (await find(root, 12)) ?? (await screenOf(root));
  await touch('touchStart', [knob]);
  await glide(knob, [spot[0], spot[1] + ABOVE], 12);
  const ring = await page.evaluate(() => [...document.querySelectorAll('#potato-glow span:not([hidden])')].map((one) => one.className));
  await touch('touchEnd', []);
  await settled(false);
  s = await state();
  check(s.holes === holes0 + 1 && ring.some((name) => name.includes('free')), `a finger pulls the hole button onto the creature (${holes0} -> ${s.holes}, ${ring.join('|')})`);
  await touch('touchStart', [knob]); await wait(40); await touch('touchEnd', []);
  await wait(150);
  check((await pressed()) === 'true', 'the next tap on the button is not swallowed');
  await touch('touchStart', [knob]); await wait(40); await touch('touchEnd', []);
  await wait(150);
  check((await pressed()) === 'false', 'and another tap switches it off again');
  // b) let go in the air it changes nothing and the soft skin comes back
  let hole = await page.evaluate(() => { const one = window.zoo.debug.potato.holeScreen().at(-1); return [one.x, one.y]; });
  let free = (await meadow(20)) ?? [width - 60, 80];
  let before = (await state()).plan;
  await touch('touchStart', [hole]);
  await glide(hole, free, 8);
  await touch('touchEnd', []);
  await settled();
  s = await state();
  check(s.plan === before && (option('joint', 'soft') !== 'soft' || s.shown === 'soft'), `a hole let go in the air stays, and the skin grows together again (${s.shown})`);
  // c) on the list it goes away, and the list lights up
  hole = await page.evaluate(() => { const one = window.zoo.debug.potato.holeScreen().at(-1); return [one.x, one.y]; });
  const list = await page.locator('#potato .entries').boundingBox();
  await touch('touchStart', [hole]);
  await glide(hole, [list.x + list.width / 2, list.y + list.height / 2], 10);
  const lit = await page.evaluate(() => document.getElementById('potato').classList.contains('target'));
  await touch('touchEnd', []);
  await settled(false);
  s = await state();
  check(lit && s.holes === holes0, `the list lights up below a hole and takes it (${lit}, ${s.holes})`);
  // d) slanted pulls take the part, a swipe along the list scrolls it and it moves on
  await page.evaluate(() => document.querySelector('#potato [data-kind="legFront"]').click());
  await wait(300);
  const sideways = await side();
  const scrollAt = () => page.evaluate(() => { const tiles = document.querySelector('#potato .entries'); return tiles.scrollLeft + tiles.scrollTop; });
  const middleTile = () => page.evaluate(([W, H]) => {
    const boxes = [...document.querySelectorAll('#potato .entry')].map((entry) => entry.getBoundingClientRect()).filter((one) => one.left > 0 && one.right < W && one.top > 0 && one.bottom < H);
    const one = boxes[boxes.length >> 1];
    return [one.left + one.width / 2, one.top + one.height / 2];
  }, [width, height]);
  const slanted = [];
  for (const degrees of [35, 60]) {
    const from = await middleTile();
    const a = (degrees * Math.PI) / 180;
    // Degrees beside the straight way out of the list.
    const to = sideways ? [from[0] + Math.cos(a) * 120, from[1] - Math.sin(a) * 120] : [from[0] - Math.sin(a) * 120, from[1] - Math.cos(a) * 120];
    await touch('touchStart', [from]);
    await glide(from, to, 10);
    slanted.push(`${degrees}:${(await state()).held !== null}`);
    await touch('touchCancel', []);
    await settled(false);
  }
  check(slanted.every((one) => one.endsWith('true')), `a pull slanted by 35 and 60 degrees takes the part (${slanted.join(' ')})`);
  before = (await state()).plan;
  const from = await middleTile();
  const scroll0 = await scrollAt();
  const along = sideways ? [from[0] + 6, from[1] - 80] : [from[0] - 150, from[1] - 8];
  await touch('touchStart', [from]);
  const half = [(from[0] + along[0]) / 2, (from[1] + along[1]) / 2];
  await glide(from, half, 3);
  const heldWhile = (await state()).held;
  // The finger lifts in full swing, with nothing in between.
  await glide(half, along, 3);
  await touch('touchEnd', []);
  const { rest } = await fingerTimes();
  const scroll1 = await scrollAt();
  await wait(500);
  const scroll2 = await scrollAt();
  s = await state();
  check(heldWhile === null && scroll1 > scroll0 + 40 && s.plan === before, `a swipe along the list scrolls it and takes nothing (${scroll0} -> ${scroll1})`);
  timed(rest <= 90, scroll2 > scroll1 + 20, `and the list moves on after the finger has gone (${scroll1} -> ${scroll2})`, `the page saw the finger rest for ${Math.round(rest)} ms before it lifted`);
  // e) a swipe that leaves the list has meant the part
  const start = await middleTile();
  const first = sideways ? [start[0] + 4, start[1] - 40] : [start[0] - 40, start[1] - 4];
  const outside = sideways ? [list.x + list.width + 90, start[1] - 60] : [start[0] - 80, list.y - 110];
  await touch('touchStart', [start]);
  await glide(start, first, 4);
  await glide(first, outside, 8);
  s = await state();
  check(s.held !== null, 'a swipe that leaves the list takes the part along');
  await touch('touchCancel', []);
  await settled();
  // f) two fingers around a thin part mean that part, and the camera stands still
  const tail = await page.evaluate(() => window.zoo.debug.potato.plan.parts.find((part) => part.kind === 'tail')?.id);
  const onStage = (points) => page.evaluate((list) => list.every(([x, y]) => document.elementFromPoint(x, y)?.closest('#stage') !== null && document.elementFromPoint(x, y)?.closest('#stage') !== undefined), points);
  const resting = async () => {
    let last = '';
    for (let i = 0; i < 24; i++) {
      const view = JSON.stringify(await page.evaluate(() => window.zoo.debug.view));
      if (view === last) return;
      last = view;
      await wait(150);
    }
  };
  for (const [id, label] of [[leg, 'leg'], [tail, 'tail']]) {
    await choose(null);
    // The camera may still follow the last change; a thin part is only a few pixels wide.
    await resting();
    const at = (await find(id, 3)) ?? (await find(id)) ?? (await screenOf(id));
    const size0 = await scaleOf(id);
    const view0 = (await state()).view;
    // Wider than the part: both fingers lie beside it.
    await touch('touchStart', [[at[0] - 35, at[1], 0]]);
    await wait(30);
    await touch('touchStart', [[at[0] - 35, at[1], 0], [at[0] + 35, at[1], 1]]);
    const who = (await state()).pinching;
    for (let i = 1; i <= 8; i++) { await touch('touchMove', [[at[0] - 35 - i * 2, at[1], 0], [at[0] + 35 + i * 2, at[1], 1]]); await wait(16); }
    const mid = await state();
    await touch('touchEnd', []);
    await settled(false);
    s = await state();
    const size1 = await scaleOf(id);
    check(who === id && size1 > size0 * 1.2 && mid.held === null && Math.abs(mid.view.distance - view0.distance) < 1e-6, `two fingers around the ${label} make it larger (${who}, ${size0} -> ${size1}) and the camera stands still`);
    await page.locator('#potato-undo').click();
    await settled(false);
    await wait(300);
  }
  // g) with a part chosen, two fingers near it mean it, whatever lies under them
  await choose(tail);
  await resting();
  await wait(200);
  let at = await screenOf(tail);
  let size0 = await scaleOf(tail);
  // Beside the part, but on the picture: its tools and the list take fingers of their own.
  let pair = null;
  for (const [left, right, down] of [[-45, 25, 12], [-45, 25, -14], [-25, 45, -14], [-30, 40, -36], [-55, 15, -30]]) {
    const points = [[at[0] + left, at[1] + down], [at[0] + right, at[1] + down]];
    if (!pair && await onStage(points)) pair = points;
  }
  check(pair !== null, 'there is room for two fingers beside the chosen part');
  pair ??= [[at[0] - 45, at[1] + 12], [at[0] + 25, at[1] + 12]];
  await touch('touchStart', [[...pair[0], 0], [...pair[1], 1]]);
  const near = (await state()).pinching;
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [[pair[0][0] - i * 2, pair[0][1], 0], [pair[1][0] + i * 2, pair[1][1], 1]]); await wait(16); }
  await touch('touchEnd', []);
  await settled(false);
  check(near === tail && (await scaleOf(tail)) > size0 * 1.2, `a pinch near the chosen part changes it (pinching ${near}, ${size0} -> ${await scaleOf(tail)})`);
  await page.locator('#potato-undo').click();
  await settled();
  // h) a pinch that changes nothing brings the soft skin back
  await choose(null);
  at = (await find(head, 20)) ?? (await screenOf(head));
  before = (await state()).plan;
  await touch('touchStart', [[at[0] - 14, at[1], 0], [at[0] + 14, at[1], 1]]);
  await wait(120);
  await touch('touchEnd', []);
  await settled();
  s = await state();
  check(s.plan === before && (option('joint', 'soft') !== 'soft' || s.shown === 'soft'), `a pinch that changes nothing leaves the skin grown together (${s.shown})`);
  // i) a second finger that comes a moment late still means the size: nothing is torn off
  await choose(null);
  at = (await find(head, 20)) ?? (await screenOf(head));
  size0 = await scaleOf(head);
  await touch('touchStart', [[at[0] - 14, at[1], 0]]);
  for (let i = 1; i <= 4; i++) { await wait(30); await touch('touchMove', [[at[0] - 14 - i * 3, at[1], 0]]); }
  const torn = (await state()).held;
  await touch('touchStart', [[at[0] - 26, at[1], 0], [at[0] + 14, at[1], 1]]);
  const late = (await state()).pinching;
  const { downs } = await fingerTimes();
  const gap = downs[1] - downs[0];
  for (let i = 1; i <= 8; i++) { await touch('touchMove', [[at[0] - 26 - i * 2, at[1], 0], [at[0] + 14 + i * 2, at[1], 1]]); await wait(16); }
  await touch('touchEnd', []);
  await settled(false);
  s = await state();
  timed(gap <= 600, late === head && s.held === null && (await scaleOf(head)) > size0 * 1.1, `a second finger 120 ms late turns the pull into a pinch (in the hand before: ${torn}, pinching ${late}, ${size0} -> ${await scaleOf(head)})`, `the page saw it ${Math.round(gap)} ms late`);
  await page.locator('#potato-undo').click();
  await settled();
  // j) a leg on a leg: one more on each side, never more
  await choose(null);
  let on = leg;
  const pieces0 = (await state()).pieces;
  const grown = [];
  for (let i = 0; i < 3; i++) {
    const low = (await find(on, 3, 'low')) ?? (await find(on)) ?? (await screenOf(on, 0, 0.2));
    await pull('legFront', 'dog', [low[0], low[1] + ABOVE], { hold: true });
    const hover = await state();
    const rings = await page.evaluate(() => [...document.querySelectorAll('#potato-glow span:not([hidden])')].map((one) => one.className));
    await touch('touchEnd', []);
    await settled(false);
    s = await state();
    const last = JSON.parse(s.plan).parts.at(-1);
    grown.push(`${last.on === on ? 'on the leg' : `on ${last.on} instead of ${on} (snap ${hover.snap})`} ${s.pieces}${rings.includes('socket twin') ? ' twin' : ''}`);
    if (last.on !== on) break;
    on = last.id;
    await wait(400);
  }
  check(grown.length === 3 && s.pieces === pieces0 + 6 && grown.every((one) => one.includes('twin')), `three legs on a leg make six pieces, shown on both sides (${pieces0}: ${grown.join(', ')})`);
  for (let i = 0; i < 3; i++) { await page.locator('#potato-undo').click(); await wait(150); }
  await settled();
  check((await state()).pieces === pieces0, 'and all of them can be taken back');
}

const scenarios = {
  async look() {
    await enter();
    await shot('empty');
    await build();
    await settled();
    const head = await page.evaluate(() => window.zoo.debug.potato.plan.parts[1].id);
    const at = await screenOf(head);
    await touch('touchStart', [at]); await wait(40); await touch('touchEnd', []);
    await wait(200);
    await shot('built');
    await page.locator('#potato-go').click();
    await chooseMotion('walk');
    await wait(1800);
    await shot('walks');
    const s = await potato();
    console.log(JSON.stringify({ parts: s.parts, pieces: s.pieces, shown: s.shown, standing: s.standing, times: s.times }));
  },
  /** From the empty field to a creature that walks. */
  async flow() {
    await enter();
    await shot('empty');
    await pull('body', 'horse', await centre(), { hold: true });
    await shot('belly in the hand');
    await touch('touchEnd', []);
    await wait(900);
    await shot('belly placed');
    const root = await rootId();
    await pull('head', 'lion', await screenOf(root, -0.75, -0.3), { hold: true });
    await shot('head finds its hole');
    await touch('touchEnd', []);
    await wait(500);
    await pull('legFront', 'horse', await screenOf(root, -0.2, 0.35), { hold: true });
    await shot('legs on both sides');
    await touch('touchEnd', []);
    await wait(500);
    await pull('legHind', 'horse', await screenOf(root, 0.55, 0.3));
    await pull('tail', 'cat', await screenOf(root, 0.85, -0.2));
    await pull('wing', 'duck', await screenOf(root, 0.1, -0.35));
    await settled();
    await shot('grown together');
    await page.locator('#potato-go').click();
    await wait(1300);
    await shot('stands up');
    for (const [motion, label] of [['walk', 'walks'], ['gallop', 'runs'], ['jump', 'hops'], ['fly', 'flies']]) {
      await chooseMotion(motion);
      await wait(1500);
      await shot(label);
    }
    await page.locator('#potato-build').click();
    await wait(900);
    await shot('back to building');
    console.log(JSON.stringify(await potato()));
  },
  /** Fingers that pull, pinch, give up and get in each other's way. Every step is checked. */
  async touch() {
    const state = async () => ({ ...(await potato()), plan: await page.evaluate(() => JSON.stringify(window.zoo.debug.potato.plan)), view: await page.evaluate(() => window.zoo.debug.view) });
    const partOf = (index) => page.evaluate((i) => window.zoo.debug.potato.plan.parts[i]?.id, index);
    const scaleOf = (id) => page.evaluate((i) => window.zoo.debug.potato.plan.parts.find((part) => part.id === i)?.scale ?? 1, id);
    await enter();
    let s = await state();
    check(s.kind === 'body' && s.parts === 0, 'empty workshop offers only bellies');
    // 1 a belly that is let go on the list never arrives
    const from = await tile('body', 'horse');
    const sideways = await side();
    const away = (d) => (sideways ? [from[0] + d, from[1]] : [from[0], from[1] - d]);
    await touch('touchStart', [from]);
    await glide(from, away(60), 6);
    await glide(away(60), sideways ? [from[0], from[1] + 30] : [from[0] + 40, from[1]], 6);
    await touch('touchEnd', []);
    await settled(false);
    check((await state()).parts === 0, 'a part let go above the list goes back');
    // 2 aborted pull
    await touch('touchStart', [from]);
    await glide(from, away(150), 8);
    check((await state()).held !== null, 'a pulled entry is in the hand');
    await touch('touchCancel', []);
    await settled(false);
    s = await state();
    check(s.parts === 0 && s.held === null, 'a cancelled pull changes nothing');
    // 3 a belly dropped anywhere on the meadow stands
    const middle = await centre();
    await pull('body', 'horse', [middle[0] - 40, middle[1] - 30]);
    await settled(false);
    await wait(800);
    s = await state();
    const root = await rootId();
    check(s.parts === 1 && s.sounds.at(-1)?.startsWith('plop'), 'the first belly stands and plops');
    check((await page.locator('#potato .kinds [role=tab]').count()) > 10, 'the other kinds appear with the belly');
    // 4 a head let go far from the creature goes back
    await pull('head', 'lion', [(await side()) ? width - 20 : 30, 30]);
    await settled(false);
    check((await state()).parts === 1, 'a part let go in the air goes back into the list');
    if (option('joint', 'soft') === 'soft') { await settled(); check((await state()).shown === 'soft', 'the skin grows together again after a pull that changed nothing'); }
    // 5 generous snapping: a little beside the belly still counts
    const edge = await screenOf(root, -1.02, -0.1);
    await pull('head', 'lion', edge);
    await settled(false);
    s = await state();
    check(s.parts === 2 && s.pieces === 2, 'a head dropped at the edge of the belly snaps in, once');
    check(JSON.parse(s.plan).parts[1].at[0] === 0, `and sits in the middle (${JSON.parse(s.plan).parts[1].at})`);
    const head = await partOf(1);
    // 6 legs come in pairs
    // Where the belly is free and low; the finger stands below the part.
    const under = (await find(root, 6, 'low')) ?? (await screenOf(root, -0.2, 0.35));
    await pull('legFront', 'horse', [under[0], under[1] + ABOVE], { hold: true });
    s = await state();
    check(s.snap === root, `a hole on the belly is ready while the leg hovers above the creature (${s.snap})`);
    const rings = await page.evaluate(() => [...document.querySelectorAll('#potato-glow span:not([hidden])')].map((ring) => ring.className));
    check(rings.includes('socket ready') && rings.includes('socket twin') && rings.includes('plug ready'), `hole, twin and plug glow: ${rings.join('|')}`);
    await touch('touchEnd', []);
    await settled(false);
    s = await state();
    check(s.parts === 3 && s.pieces === 4, 'a leg arrives on both sides');
    const leg = await partOf(2);
    // 7 pulled off and let go in the air: back at its place
    const before = (await state()).plan;
    let at = await screenOf(leg, 0, 0.1);
    await touch('touchStart', [at]);
    await glide(at, [at[0] + 150, at[1] - 120], 10);
    s = await state();
    check(s.held === leg && s.sounds.at(-1)?.startsWith('smack'), 'a pulled leg comes off with a smack');
    await glide([at[0] + 150, at[1] - 120], [width - 30, 40], 6);
    await touch('touchEnd', []);
    await settled(false);
    check((await state()).plan === before, 'let go in the air it glides back to its place');
    // 8 a second finger during a pull changes nothing
    at = await screenOf(leg, 0, 0.1);
    await touch('touchStart', [at]);
    await glide(at, [at[0] + 80, at[1] - 60], 6);
    // Later than a pinch would begin, so that it is no pinch.
    await wait(320);
    const beside = (await meadow(20)) ?? [width - 60, 80];
    await touch('touchStart', [[at[0] + 80, at[1] - 60, 0], [...beside, 1]]);
    const view0 = (await state()).view;
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[at[0] + 80, at[1] - 60, 0], [beside[0] - i * 15, beside[1] + i * 8, 1]]); await wait(16); }
    s = await state();
    check(s.held === leg && Math.abs(s.view.azimuth - view0.azimuth) < 1e-6 && Math.abs(s.view.distance - view0.distance) < 1e-6, 'a second finger neither drops the part nor moves the camera');
    // The second finger leaves first, then the pull is cancelled.
    await touch('touchMove', [[at[0] + 80, at[1] - 60, 0]]);
    await wait(60);
    await touch('touchCancel', []);
    await settled(false);
    s = await state();
    check(s.plan === before && s.held === null, `after both fingers are gone everything is as before (${s.held} ${s.parts} ${s.plan === before})`);
    if (s.plan !== before) console.log(before, '\n', s.plan);
    // 9 into the list and back with undo
    at = await screenOf(leg, 0, 0.1);
    const list = await page.locator('#potato .entries').boundingBox();
    await touch('touchStart', [at]);
    await glide(at, [list.x + list.width / 2, list.y + list.height / 2], 12);
    check((await state()).overList, 'the list lights up below a part');
    await touch('touchEnd', []);
    await settled(false);
    s = await state();
    check(s.parts === 2 && s.canUndo, 'a part dropped on the list is put away');
    await page.locator('#potato-undo').click();
    await settled(false);
    check((await state()).plan === before, 'undo brings it back');
    // 10 tap chooses, tap beside lets go
    at = (await find(head, 24)) ?? (await screenOf(head, 0, 0));
    await touch('touchStart', [at]); await wait(40); await touch('touchEnd', []);
    await wait(120);
    check((await state()).selected === head, 'a tap chooses a part');
    check(await page.locator('#potato-part').isVisible(), 'its tools appear');
    // 11 pinch on the chosen part
    const size0 = await scaleOf(head);
    const dist0 = (await state()).view.distance;
    await touch('touchStart', [[at[0] - 20, at[1], 0]]);
    await touch('touchStart', [[at[0] - 20, at[1], 0], [at[0] + 20, at[1], 1]]);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', [[at[0] - 20 - i, at[1], 0], [at[0] + 20 + i, at[1], 1]]); await wait(16); }
    s = await state();
    await touch('touchMove', [[at[0] - 28, at[1], 0]]);
    await touch('touchEnd', []);
    await settled(false);
    const size1 = await scaleOf(head);
    check(size1 > size0 * 1.3 && size1 < size0 * 1.5 && Math.abs(s.view.distance - dist0) < 1e-6, `two fingers on a part make it larger (${size0} -> ${size1}) and leave the camera alone`);
    // 12 a pinch that is cancelled leaves the size
    at = (await find(head, 30)) ?? (await screenOf(head, 0, 0));
    await touch('touchStart', [[at[0] - 10, at[1], 0], [at[0] + 10, at[1], 1]]);
    for (let i = 1; i <= 5; i++) { await touch('touchMove', [[at[0] - 10 - i * 4, at[1], 0], [at[0] + 10 + i * 4, at[1], 1]]); await wait(16); }
    await touch('touchCancel', []);
    await settled(false);
    check((await scaleOf(head)) === size1, 'a cancelled pinch changes nothing');
    // 13 two fingers on the belly resize the belly; nothing is chosen, so the fingers alone say which part is meant
    await page.evaluate(() => window.zoo.debug.potato.choose(null));
    at = (await find(root, 18)) ?? (await freeSpot(root));
    const belly0 = await scaleOf(root);
    await touch('touchStart', [[at[0] - 16, at[1], 0]]);
    await touch('touchStart', [[at[0] - 16, at[1], 0], [at[0] + 16, at[1], 1]]);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[at[0] - 16 + i * 0.5, at[1], 0], [at[0] + 16 - i * 0.5, at[1], 1]]); await wait(16); }
    await touch('touchEnd', []);
    await settled(false);
    s = await state();
    check((await scaleOf(root)) < belly0 * 0.95 && (await scaleOf(root)) > belly0 * 0.7, `two fingers on the belly make it smaller (${belly0} -> ${await scaleOf(root)})`);
    await page.locator('#potato-undo').click();
    await settled(false);
    await page.evaluate(() => window.zoo.debug.potato.choose(null));
    await wait(700);
    // 14 camera: one finger on the meadow turns, two zoom, nothing is built
    const plan1 = (await state()).plan;
    const v1 = (await state()).view;
    await turnCamera(-120, 20);
    const v2 = (await state()).view;
    check(Math.abs(v2.azimuth - v1.azimuth) > 0.3, 'a finger on the meadow turns the camera');
    // Both fingers where nothing of the creature and no button is; fixed places sometimes lay on the creature after the camera had turned.
    const grass = await meadow(60);
    check(grass !== null, 'there is free meadow beside the creature');
    const [gx, gy] = grass ?? [width - 150, 50];
    await touch('touchStart', [[gx - 40, gy, 0], [gx + 40, gy, 1]]);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[gx - 40 - i * 3, gy, 0], [gx + 40 + i * 3, gy, 1]]); await wait(16); }
    await touch('touchEnd', []);
    await wait(300);
    s = await state();
    check(s.view.distance < v2.distance - 0.05 && s.plan === plan1 && s.pinching === null, `two fingers on the meadow zoom and build nothing (${v2.distance.toFixed(2)} -> ${s.view.distance.toFixed(2)})`);
    await turnCamera(120, -20);
    // 15 a finger on the belly turns the camera as well, a tap chooses it
    await wait(600);
    at = (await find(root, 6)) ?? (await freeSpot(root));
    const v3 = (await state()).view;
    await touch('touchStart', [at]); await glide(at, [at[0] + 90, at[1]], 8); await touch('touchEnd', []);
    await wait(200);
    s = await state();
    check(Math.abs(s.view.azimuth - v3.azimuth) > 0.2 && s.plan === plan1, 'pulling at the belly turns the camera and leaves the belly');
    await touch('touchStart', [at]); await glide(at, [at[0] - 90, at[1]], 8); await touch('touchEnd', []);
    await wait(300);
    await page.evaluate((id) => window.zoo.debug.potato.choose(id), head);
    await touch('touchStart', [(await meadow(20)) ?? [width - 120, 60]]); await wait(40); await touch('touchEnd', []);
    await wait(150);
    check((await state()).selected === null, 'a tap on the meadow lets go of the choice');
    // The camera has to stand still before a place on the belly is looked for.
    await wait(1000);
    at = (await find(root, 6)) ?? (await freeSpot(root, 4));
    await touch('touchStart', [at]); await wait(40); await touch('touchEnd', []);
    await wait(150);
    s = await state();
    check(s.selected === root, `a tap on the belly chooses it (chosen ${s.selected}, under the finger ${await page.evaluate(([x, y]) => window.zoo.debug.potato.under(x, y), at)}, fingers ${s.fingers})`);
    // 16 holes: set by a tap, moved by a finger, used by a part
    await page.locator('#potato-hole').click();
    await page.evaluate(() => window.zoo.debug.potato.choose(null));
    at = (await find(root, 12)) ?? (await screenOf(root, 0.25, -0.2));
    await touch('touchStart', [at]); await wait(40); await touch('touchEnd', []);
    await settled(false);
    s = await state();
    check(s.holes === 1, 'a tap with the hole tool sets a hole');
    const holeAt = async () => page.evaluate(() => { const [hole] = window.zoo.debug.potato.holeScreen(); return hole && [hole.x, hole.y]; });
    const h0 = await holeAt();
    const planHole0 = (await state()).plan;
    // To another free place on the belly; the ring stands above the finger.
    const others = await page.evaluate(([i, W, H, x0, y0]) => {
      const { under } = window.zoo.debug.potato;
      let best = null;
      for (let x = 5; x < W; x += 8) for (let y = 5; y < H; y += 8) {
        const far = Math.hypot(x - x0, y - y0);
        if (far > 30 && far < 90 && document.elementFromPoint(x, y)?.closest('#stage') && [-8, 0, 8].every((d) => under(x + d, y) === i) && (!best || far > best[2])) best = [x, y, far];
      }
      return best;
    }, [root, width, height, ...h0]);
    const goal = others ?? [h0[0] - 50, h0[1] + 14];
    await touch('touchStart', [h0]);
    await glide(h0, [goal[0], goal[1] + ABOVE], 8);
    await touch('touchEnd', []);
    await settled(false);
    const h1 = await holeAt();
    s = await state();
    check(s.holes === 1 && s.plan !== planHole0 && Math.hypot(h1[0] - h0[0], h1[1] - h0[1]) > 20, 'a finger moves the hole across the skin');
    await pull('tail', 'cat', [h1[0] + 14, h1[1] + ABOVE - 6], { hold: true });
    const hovering = await state();
    await touch('touchEnd', []);
    await settled(false);
    check(hovering.via !== null, 'the hole takes the part that hovers near it');
    s = await state();
    check(s.holes === 0 && s.parts === 4, `a part dropped near the hole uses it (${s.holes} ${s.parts})`);
    await review(state, root, head, leg);
    // 17 the window turns
    await page.setViewportSize({ width: height, height: width });
    await wait(500);
    s = await state();
    check(s.open && s.parts >= 3 && errors.length === 0, 'turning the screen keeps everything');
    check(await page.locator('#potato .entry').first().isVisible(), 'the list is still there after the turn');
    await page.setViewportSize({ width, height });
    await wait(400);
    // 18 try out and back
    await page.locator('#potato-go').click();
    await wait(1400);
    s = await state();
    check(s.trying && s.standing.legs >= 2 && !s.standing.lying, `the creature stands on its legs (${JSON.stringify(s.standing)})`);
    check(!(await page.locator('#potato').isVisible()) && await page.locator('#potato-try').isVisible(), 'the list makes room for the motions');
    await page.keyboard.press('Escape');
    await wait(300);
    check(!(await state()).trying, 'Escape leads back to building');
    // 19 a reload keeps creature and mode
    const kept = (await state()).plan;
    await page.reload();
    await until((d) => d.ready && d.potato.open, 'reload into the mode');
    s = await state();
    check(s.plan === kept, 'the creature survives a reload');
    // 20 leaving shows the animal again; coming back shows the creature
    await page.keyboard.press('Escape');
    await until((d) => !d.potato.open && d.ready && d.triangles > 0, 'animal back');
    check(!(await page.locator('#potato').isVisible()) && await page.locator('#motion').isVisible() && await page.locator('#parts-toggle').isVisible(), 'the game is back as it was');
    await page.locator('#modes-toggle').click();
    await page.locator('#modes [data-mode="potato"]').click();
    await until((d) => d.potato.open, 'again');
    check((await state()).plan === kept, 'the creature waits in the mode');
    // 21 start again and take it back
    await page.locator('#potato-clear').click();
    await wait(200);
    check((await state()).parts === 0 && await page.locator('#potato-invite').isVisible(), 'starting again empties the field');
    await page.locator('#potato-undo').click();
    await wait(300);
    check((await state()).plan === kept, 'which can be taken back');
    check(errors.length === 0, `no errors (${errors.slice(0, 2).join('; ').slice(0, 300)})`);
  },
  /** Hole, plug, glow, snap and pulling off, seen from close by. */
  async plug() {
    await enter();
    await pull('body', 'horse', await centre());
    await settled(false);
    await wait(900);
    const root = await rootId();
    // Closer, as a child would look.
    await touch('touchStart', [[width - 260, 40, 0], [width - 200, 40, 1]]);
    for (let i = 1; i <= 8; i++) { await touch('touchMove', [[width - 260 - i * 5, 40, 0], [width - 200 + i * 5, 40, 1]]); await wait(16); }
    await touch('touchEnd', []);
    await wait(400);
    await page.locator('#potato-hole').click();
    let at = await screenOf(root, -0.35, -0.3);
    await touch('touchStart', [at]); await wait(40); await touch('touchEnd', []);
    await settled(false);
    await shot('a hole is set');
    const hole = await page.evaluate(() => { const [h] = window.zoo.debug.potato.holeScreen(); return [h.x, h.y]; });
    await pull('head', 'lion', [hole[0] + 150, hole[1] - 40], { hold: true });
    await shot('the plug of the part is far from the hole');
    await glide([hole[0] + 150, hole[1] - 40], [hole[0] + 22, hole[1] + ABOVE + 8], 8);
    await wait(250);
    await shot('hole and plug glow');
    await touch('touchEnd', []);
    await wait(60);
    await shot('it snaps in');
    await wait(500);
    await shot('plugged with a plop');
    await pull('legFront', 'horse', await screenOf(root, -0.15, 0.35), { hold: true });
    await wait(200);
    await shot('a leg makes its own hole on both sides');
    await touch('touchEnd', []);
    await settled();
    await shot('grown together');
    const head = await page.evaluate(() => window.zoo.debug.potato.plan.parts[1].id);
    at = await screenOf(head);
    await touch('touchStart', [at]);
    await glide(at, [at[0] - 70, at[1] - 70], 8);
    await wait(200);
    await shot('pulled off with a smack');
    await glide([at[0] - 70, at[1] - 70], [at[0] - 160, at[1] - 30], 6);
    await touch('touchEnd', []);
    await wait(120);
    await shot('let go in the air it glides back');
    await settled(false);
    await shot('back at its place');
    console.log(JSON.stringify((await potato()).sounds));
  },
  /** How quickly the workshop answers with many parts. */
  async speed(count) {
    await enter();
    await pull('body', 'elephant', await centre());
    await settled(false);
    const kinds = [['legFront', 'horse'], ['legHind', 'cow'], ['head', 'lion'], ['tail', 'cat'], ['wing', 'duck'], ['ear', 'elephant'], ['horns', 'cow'], ['nose', 'elephant'], ['eye', 'cat'], ['legFront', 'lion']];
    const root = await rootId();
    for (let i = 0; (await potato()).pieces < +count; i++) {
      // Every part goes onto the belly, or onto the one before it.
      await page.evaluate((r) => { window.zoo.debug.potato.choose(r); }, i % 4 === 3 ? await page.evaluate(() => window.zoo.debug.potato.plan.parts.at(-1).id) : root);
      const [kind, species] = kinds[i % kinds.length];
      await page.evaluate(([k, s]) => { document.querySelector(`#potato [data-kind="${k}"]`).click(); document.querySelector(`#potato [data-entry="${s}"]`).click(); }, [kind, species]);
      await wait(30);
    }
    await settled();
    const built = await potato();
    await shot(`${count} parts`);
    // Pull the first leg around for two seconds and watch the frames.
    const leg = await page.evaluate(() => window.zoo.debug.potato.plan.parts[1].id);
    const at = await screenOf(leg, 0, 0.05);
    await page.evaluate(() => { window.frames = []; let last = performance.now(); const tick = (now) => { window.frames.push(now - last); last = now; window.snaps.push(window.zoo.debug.potato.times.snap); if (window.frames.length < 400) requestAnimationFrame(tick); }; window.snaps = []; requestAnimationFrame(tick); });
    await touch('touchStart', [at]);
    const started = Date.now();
    for (let i = 1; i <= 70; i++) { await touch('touchMove', [[at[0] + Math.sin(i / 6) * 90 + i, at[1] - 30 + Math.cos(i / 5) * 70]]); await wait(12); }
    const lifted = await potato();
    await touch('touchEnd', []);
    const frames = await page.evaluate(() => ({ frames: window.frames.slice(3), snaps: window.snaps.slice(3) }));
    await settled();
    const after = await potato();
    const sorted = [...frames.frames].sort((a, b) => a - b);
    const round = (value) => Math.round(value * 10) / 10;
    console.log(JSON.stringify({
      pieces: built.pieces, triangles: built.triangles, pullSeconds: (Date.now() - started) / 1000, frames: sorted.length, frameMedian: round(sorted[sorted.length >> 1]), frame95: round(sorted[Math.floor(sorted.length * 0.95)]), frameMax: round(sorted.at(-1)),
      snapMax: round(Math.max(...frames.snaps)), snapMedian: round([...frames.snaps].sort((a, b) => a - b)[frames.snaps.length >> 1]), liftMs: round(lifted.times.lift), buildMs: round(after.times.build), softMs: round(after.times.soft),
    }));
  },
  /** Memory of the picture after many rebuilds and after leaving the mode. */
  async memory() {
    await until((s) => s.ready, 'start');
    const before = (await page.evaluate(() => window.zoo.debug.memory));
    const heap = async () => { await cdp.send('HeapProfiler.collectGarbage'); return Math.round((await page.evaluate(() => performance.memory.usedJSHeapSize)) / 1e6); };
    const heapBefore = await heap();
    await enter();
    await build();
    await settled();
    const first = await page.evaluate(() => window.zoo.debug.memory);
    const heapFirst = await heap();
    for (let i = 0; i < 40; i++) {
      await page.evaluate(() => document.querySelector('#potato [data-entry="cat"]').click());
      await wait(i % 8 === 0 ? 700 : 40);
      await page.locator('#potato-undo').click();
    }
    await settled();
    const last = await page.evaluate(() => window.zoo.debug.memory);
    const heapLast = await heap();
    for (let i = 0; i < 6; i++) {
      await page.locator('#potato-go').click();
      await wait(250);
      await page.locator('#potato-build').click();
      await wait(250);
    }
    await page.keyboard.press('Escape');
    await page.keyboard.press('Escape');
    await until((s) => !s.potato.open && s.ready, 'left');
    await wait(500);
    const left = await page.evaluate(() => window.zoo.debug.memory);
    console.log(JSON.stringify({ before, first, last, left, heapMB: { before: heapBefore, first: heapFirst, last: heapLast, left: await heap() } }));
    check(last.geometries === first.geometries && last.textures === first.textures, 'forty rebuilds leave no geometry behind');
    check(left.geometries === before.geometries && left.textures <= before.textures + 1, 'leaving gives everything back');
    check(errors.length === 0, 'no errors');
  },
};

try {
  await scenarios[name](argument);
  for (const line of checks) console.log(line);
  if (errors.length) console.log('ERRORS', errors.slice(0, 4).join('\n').slice(0, 2000));
} catch (error) {
  await shot('error').catch(() => {});
  console.log('STOPPED', String(error).slice(0, 300));
  console.log('PLAN', await page.evaluate(() => JSON.stringify(window.zoo.debug.potato.plan)).catch(() => ''));
  for (const line of checks) console.log(line);
  if (errors.length) console.log('ERRORS', errors.slice(0, 4).join('\n').slice(0, 2000));
} finally { await close(); }
