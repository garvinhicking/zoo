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
    await page.locator('#potato-try [data-motion="walk"]').click();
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
      await page.locator(`#potato-try [data-motion="${motion}"]`).click();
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
    await pull('legFront', 'horse', await screenOf(root, -0.2, 0.35), { hold: true });
    s = await state();
    check(s.snap !== null, 'a hole is ready while the leg hovers above the creature');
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
    await touch('touchStart', [[at[0] + 80, at[1] - 60, 0], [width - 60, 80, 1]]);
    const view0 = (await state()).view;
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[at[0] + 80, at[1] - 60, 0], [width - 60 - i * 15, 80 + i * 8, 1]]); await wait(16); }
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
    at = await screenOf(head, 0, 0);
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
    at = await screenOf(head, 0, 0);
    await touch('touchStart', [[at[0] - 10, at[1], 0], [at[0] + 10, at[1], 1]]);
    for (let i = 1; i <= 5; i++) { await touch('touchMove', [[at[0] - 10 - i * 4, at[1], 0], [at[0] + 10 + i * 4, at[1], 1]]); await wait(16); }
    await touch('touchCancel', []);
    await settled(false);
    check((await scaleOf(head)) === size1, 'a cancelled pinch changes nothing');
    // 13 two fingers on the belly resize the belly
    at = await freeSpot(root);
    const belly0 = await scaleOf(root);
    await touch('touchStart', [[at[0] - 16, at[1], 0]]);
    await touch('touchStart', [[at[0] - 16, at[1], 0], [at[0] + 16, at[1], 1]]);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[at[0] - 16 + i * 0.5, at[1], 0], [at[0] + 16 - i * 0.5, at[1], 1]]); await wait(16); }
    await touch('touchEnd', []);
    await settled(false);
    s = await state();
    check((await scaleOf(root)) < belly0 * 0.95 && (await scaleOf(root)) > belly0 * 0.7, `two fingers on the belly make it smaller (${belly0} -> ${await scaleOf(root)})`);
    await page.locator('#potato-undo').click();
    // 14 camera: one finger on the meadow turns, two zoom, nothing is built
    const plan1 = (await state()).plan;
    const v1 = (await state()).view;
    await turnCamera(-120, 20);
    const v2 = (await state()).view;
    check(Math.abs(v2.azimuth - v1.azimuth) > 0.3, 'a finger on the meadow turns the camera');
    await touch('touchStart', [[width - 200, 50, 0], [width - 100, 50, 1]]);
    for (let i = 1; i <= 6; i++) { await touch('touchMove', [[width - 200 - i * 8, 50, 0], [width - 100 + i * 2, 50, 1]]); await wait(16); }
    await touch('touchEnd', []);
    await wait(300);
    s = await state();
    check(s.view.distance < v2.distance - 0.05 && s.plan === plan1, 'two fingers on the meadow zoom and build nothing');
    await turnCamera(120, -20);
    // 15 a finger on the belly turns the camera as well, a tap chooses it
    at = await freeSpot(root);
    const v3 = (await state()).view;
    await touch('touchStart', [at]); await glide(at, [at[0] + 90, at[1]], 8); await touch('touchEnd', []);
    await wait(200);
    s = await state();
    check(Math.abs(s.view.azimuth - v3.azimuth) > 0.2 && s.plan === plan1, 'pulling at the belly turns the camera and leaves the belly');
    await touch('touchStart', [at]); await glide(at, [at[0] - 90, at[1]], 8); await touch('touchEnd', []);
    await wait(300);
    await touch('touchStart', [[width - 120, 60]]); await wait(40); await touch('touchEnd', []);
    await wait(150);
    check((await state()).selected === null, 'a tap on the meadow lets go of the choice');
    // The camera has to stand still before a place on the belly is looked for.
    await wait(1000);
    at = await freeSpot(root, 4);
    await touch('touchStart', [at]); await wait(40); await touch('touchEnd', []);
    await wait(150);
    s = await state();
    check(s.selected === root, `a tap on the belly chooses it (chosen ${s.selected}, under the finger ${await page.evaluate(([x, y]) => window.zoo.debug.potato.under(x, y), at)}, fingers ${s.fingers})`);
    // 16 holes: set by a tap, moved by a finger, used by a part
    await page.locator('#potato-hole').click();
    at = await screenOf(root, 0.25, -0.2);
    await touch('touchStart', [at]); await wait(40); await touch('touchEnd', []);
    await settled(false);
    s = await state();
    check(s.holes === 1, 'a tap with the hole tool sets a hole');
    const holeAt = async () => page.evaluate(() => { const [hole] = window.zoo.debug.potato.holeScreen(); return hole && [hole.x, hole.y]; });
    const h0 = await holeAt();
    const planHole0 = (await state()).plan;
    await touch('touchStart', [h0]);
    await glide(h0, [h0[0] - 50, h0[1] + 60], 8);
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
