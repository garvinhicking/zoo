// Takes creatures of the workshop over into the normal mode with fingers, edits them there like animals, and takes
// pictures (run `npx vite build` first).
// node tools/agent/takeover.mjs <out folder> <width>x<height> <creature>[,<creature>...] [steps] [options]
// Creatures are the names in src/potato/creatures.ts. Steps, comma separated, default all:
//   take part skeleton squishy fimo moves save back memory speed
// Options: --mode=highQuality|performance --shots=few|all
import { mkdirSync } from 'node:fs';
import { createServer } from 'vite';
import { open } from '../../tests/browser.mjs';

const [out, size, names = 'dog', wanted = 'take,part,skeleton,squishy,fimo,moves,save,back', ...rest] = process.argv.slice(2);
const option = (name, fallback) => rest.find((value) => value.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const [width, height] = size.split('x').map(Number);
const steps = wanted.split(',');
mkdirSync(out, { recursive: true });

const server = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' });
const { CREATURES } = await server.ssrLoadModule('/src/potato/creatures.ts');
const { potatoUrl } = await server.ssrLoadModule('/src/share/potatoLink.ts');
const { MOTION_IDS } = await server.ssrLoadModule('/src/animation/motion.ts');
const links = Object.fromEntries(names.split(',').map((name) => [name, potatoUrl('http://x/', CREATURES[name](), null).join('').split('#')[1]]));
await server.close();

const { page, until, errors, close } = await open({ width, height });
const cdp = await page.context().newCDPSession(page);
const wait = (ms) => page.waitForTimeout(ms);
const state = () => page.evaluate(() => { const { potato, creature, skeleton } = window.zoo.debug; const { screen, holeScreen, under, plan, ...plain } = potato; return { potato: plain, plan, creature, skeleton }; });
const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id = 0]) => ({ x, y, id, radiusX: 6, radiusY: 6, force: 1 })) });
const tap = async ([x, y]) => { await touch('touchStart', [[x, y]]); await wait(40); await touch('touchEnd', []); await wait(200); };
const drag = async (from, to, steps = 10, hold = 0) => {
  await touch('touchStart', [from]);
  await wait(60);
  for (let i = 1; i <= steps; i++) { await touch('touchMove', [[from[0] + ((to[0] - from[0]) * i) / steps, from[1] + ((to[1] - from[1]) * i) / steps]]); await wait(20); }
  if (hold) await wait(hold);
  await touch('touchEnd', []);
  await wait(250);
};
const checks = [];
let failed = 0;
let label = '';
const check = (ok, what) => { if (!ok) failed++; checks.push(`${ok ? 'ok  ' : 'FAIL'} ${label}: ${what}`); };
let shots = 0;
const shot = async (what) => { if (option('shots', 'few') === 'none') return; await page.screenshot({ path: `${out}/${label}-${String(shots++).padStart(2, '0')}-${what}.png` }); };
const settled = (what = 'settled') => until((s) => s.potato.flights === 0 && s.potato.held === null && (s.potato.parts === 0 || s.potato.shown === 'soft'), what, 60000);
const click = (selector) => page.evaluate((s) => document.querySelector(s).click(), selector);
const visible = (selector) => page.evaluate((s) => { const e = document.querySelector(s); if (!e) return false; const box = e.getBoundingClientRect(); return !e.closest('[hidden]') && getComputedStyle(e).display !== 'none' && getComputedStyle(e).visibility !== 'hidden' && box.width > 0 && box.right > 0 && box.bottom > 0 && box.left < innerWidth && box.top < innerHeight; }, selector);
const slide = (selector, value, done = true) => page.evaluate(([s, v, d]) => { const input = document.querySelector(s); input.value = String(v); input.dispatchEvent(new Event('input', { bubbles: true })); if (d) input.dispatchEvent(new Event('change', { bubbles: true })); }, [selector, value, done]);
const send = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await wait(300); };
const mode = async (id) => { await click('#modes-toggle'); await wait(100); await click(`#modes [data-mode="${id}"]`); await wait(300); };

await until((s) => s.ready, 'start');
await page.evaluate((m) => { localStorage.clear(); localStorage.setItem('zoo.renderMode', m); }, option('mode', 'performance'));
await page.reload();
await until((s) => s.ready, 'reload');

for (const [name, link] of Object.entries(links)) {
  label = name;
  shots = 0;
  // Into the workshop, where a creature that arrives lies on the bench.
  if (!(await state()).potato.open || (await state()).potato.own) await mode('potato');
  await until((s) => s.potato.open && !s.potato.own, 'workshop');
  await send(link);
  await settled('arrived');
  const built = (await state()).plan.parts.length;

  if (steps.includes('take')) {
    await shot('werkstatt');
    check(await visible('#potato-take'), 'button „Übernehmen“ in the workshop');
    const box = await page.locator('#potato-take').boundingBox();
    await tap([box.x + box.width / 2, box.y + box.height / 2]);
    await until((s) => s.potato.own && s.potato.trying, 'taken over');
    await settled('standing');
    await wait(1400);
    const s = await state();
    check(s.creature.all >= built, `${s.creature.all} points for ${built} parts, ${s.creature.points.length} shown`);
    check(await visible('#skeleton-toggle') && await visible('#motions-toggle') && !(await visible('#potato')), 'bars of the normal mode');
    await shot('uebernommen');
  } else {
    await click('#potato-take');
    await until((s) => s.potato.own && s.potato.trying, 'taken over');
    await settled('standing');
    await wait(800);
  }

  if (steps.includes('part')) {
    // The point of a part that is not the root, tapped with a finger.
    let s = await state();
    const root = s.plan.parts[0].id;
    const point = s.creature.points.find((p) => p.part !== root) ?? s.creature.points[0];
    if (!point) check(false, 'no point to tap');
    else {
      await tap([point.x, point.y]);
      await wait(900);
      s = await state();
      check(s.creature.active === point.part, `tap chooses the part ${point.part} (${point.kind})`);
      check(await visible('#part') && !(await visible('#motion')), 'part selection instead of the bar of movements');
      await shot('teil');
      const before = s.plan.parts.find((p) => p.id === point.part);
      // Another species for this part.
      const other = await page.evaluate((now) => { const b = [...document.querySelectorAll('#part-options button, #part .options button, #part [data-id]')].find((e) => e.getAttribute('aria-pressed') === 'false'); return b ? (b.click(), b.textContent.trim().slice(0, 30)) : null; }, before.species);
      await wait(400);
      await settled('exchanged');
      s = await state();
      const after = s.plan.parts.find((p) => p.id === point.part);
      check(after && after.species !== before.species, `exchange: ${before.species} -> ${after?.species} (${other})`);
      if (before.mirror) check(s.plan.parts.filter((p) => p.id === point.part).length === 1 && after.mirror === before.mirror, 'the mirrored copy follows');
      await shot('getauscht');
      await slide('#size-length input', 160);
      await wait(300);
      await settled('resized');
      s = await state();
      check(Math.abs((s.plan.parts.find((p) => p.id === point.part).scale ?? 1) - 1.6) < 0.01, 'size 160 %');
      await shot('groesser');
      if (point.part !== root) {
        const count = s.plan.parts.length;
        await click('#part-remove');
        await wait(300);
        await settled('removed');
        s = await state();
        check(s.plan.parts.length < count, `remove takes ${count - s.plan.parts.length} parts`);
        await shot('entfernt');
        await click('#part-remove');
        await wait(300);
        await settled('back');
        s = await state();
        check(s.plan.parts.length === count, 'put back in');
      }
      await click('#part-ok');
      await wait(700);
      s = await state();
      check(s.creature.active === null && await visible('#motion'), 'part selection closed');
    }
  }

  const openSkeleton = async () => { if (!(await state()).skeleton.open) { await click('#skeleton-toggle'); await until((s) => s.skeleton.open && s.skeleton.points.length > 0, 'skeleton'); await wait(1300); } };
  const setTouch = async (id) => { for (let i = 0; i < 4 && (await state()).skeleton.touch !== id; i++) { await click('#skeleton-touch'); await wait(150); } };

  if (steps.includes('skeleton')) {
    await openSkeleton();
    await setTouch('off');
    let s = await state();
    check(s.skeleton.points.length > 0, `${s.skeleton.points.length} points of the skeleton`);
    await shot('skelett');
    // Pull the point that is farthest from the middle.
    const middle = [width / 2, height / 2];
    const far = [...s.skeleton.points].sort((a, b) => Math.hypot(b.x - middle[0], b.y - middle[1]) - Math.hypot(a.x - middle[0], a.y - middle[1]))[0];
    await drag([far.x, far.y], [far.x + (far.x < middle[0] ? -50 : 50), far.y - 60], 10);
    await wait(500);
    s = await state();
    check(s.potato.bent > 0, `pulled ${far.id}: ${s.potato.bent} joints bent`);
    check(s.skeleton.chosen === far.id, 'the pulled point is chosen');
    await shot('gezogen');
    await slide('#skeleton-weight input', 3);
    await wait(400);
    s = await state();
    check(s.potato.weighed > 0, `weight: ${s.potato.weighed} parts`);
    await click('#skeleton-undo');
    await wait(300);
    s = await state();
    check(s.potato.weighed === 0, 'one step back takes the weight');
    await slide('#skeleton-weight input', 3);
    await wait(300);
    await click('#skeleton-try');
    await wait(1600);
    await shot('ausprobieren');
    s = await state();
    check(s.skeleton.trying, 'trying out');
    await click('#skeleton-try');
    await wait(500);
  }

  if (steps.includes('squishy')) {
    await openSkeleton();
    await setTouch('squishy');
    let s = await state();
    const middle = [width / 2, height / 2];
    const far = [...s.skeleton.points].sort((a, b) => Math.hypot(b.x - middle[0], b.y - middle[1]) - Math.hypot(a.x - middle[0], a.y - middle[1]))[0];
    await touch('touchStart', [[far.x, far.y]]);
    for (let i = 1; i <= 10; i++) { await touch('touchMove', [[far.x + (far.x < middle[0] ? -9 : 9) * i, far.y - 6 * i]]); await wait(25); }
    await wait(350);
    s = await state();
    check(s.skeleton.pulling && s.skeleton.strain > 0, `Squishy: pulled, strain ${s.skeleton.strain.toFixed(2)}`);
    await shot('squishy');
    await touch('touchEnd', []);
    await wait(150);
    s = await state();
    check(s.skeleton.swinging || s.skeleton.flicks > 0, 'Squishy: swings back');
    await wait(1800);
  }

  if (steps.includes('fimo')) {
    await openSkeleton();
    await setTouch('fimo');
    await wait(400);
    let s = await state();
    const before = s.potato.strokes;
    // A finger rests on the body: clay comes out as long as it stays.
    const at = await page.evaluate(([W, H]) => { const { under } = window.zoo.debug.potato; for (let ring = 0; ring < 30; ring++) for (let a = 0; a < 12; a++) { const [x, y] = [W / 2 + Math.cos(a * 0.52) * ring * 10, H * 0.42 + Math.sin(a * 0.52) * ring * 10]; if (document.elementFromPoint(x, y)?.closest('#stage') && under(x, y)) return [x, y]; } return null; }, [width, height]);
    if (!at) check(false, 'Fimo: no place on the creature');
    else {
      await touch('touchStart', [at]);
      await wait(900);
      await touch('touchMove', [[at[0] + 14, at[1] - 8]]);
      await wait(500);
      await touch('touchEnd', []);
      await wait(500);
      s = await state();
      check(s.potato.strokes > before, `Fimo: ${s.potato.strokes - before} strokes kept in the plan`);
      await shot('fimo');
    }
  }
  if ((await state()).skeleton.open) { await click('#skeleton-ok'); await wait(900); }

  if (steps.includes('moves')) {
    for (const motion of MOTION_IDS) {
      const offered = await page.evaluate((m) => { const z = window.zoo; const input = document.querySelector(`#motions input[value="${m}"]`); if (!input || input.disabled || input.closest('[hidden]')) return false; z.chooseMotion(m); return true; }, motion);
      if (!offered) continue;
      await wait(1100);
      const s = await state();
      check(s.potato.motion === motion && errors.length === 0, `moves: ${motion}`);
      if (option('shots', 'few') === 'all') await shot(`bewegung-${motion}`);
    }
    await page.evaluate(() => window.zoo.chooseMotion('stand'));
    // 2D and pause.
    await click('#flat-toggle');
    await wait(1500);
    await shot('2d');
    await click('#motion-pause');
    await wait(500);
    check((await state()).potato.paused === true, 'pause');
    await click('#motion-pause');
    await click('#flat-toggle');
    await wait(1200);
  }

  if (steps.includes('save')) {
    const want = (await state()).plan;
    await click('#saved-toggle');
    await wait(300);
    await shot('speichern');
    await click('#saved-save');
    await wait(400);
    const listed = await page.evaluate(() => document.querySelectorAll('#saved-list li').length);
    check(listed > 0, `saved, ${listed} in the list`);
    await click('#saved-share');
    await wait(900);
    const address = await page.evaluate(() => document.querySelector('#share-link').value);
    check(address.includes('#'), `link with ${address.length} characters: ${await page.evaluate(() => document.querySelector('#share-text').textContent.slice(0, 90))}`);
    await shot('teilen');
    await click('#share-close');
    await wait(200);
    await page.reload();
    await until((s) => s.ready && s.potato.open, 'after reload');
    await settled('reloaded');
    await wait(1200);
    let s = await state();
    check(s.potato.own && s.potato.trying, 'stands in the normal mode after a reload');
    check(JSON.stringify(s.plan) === JSON.stringify(want), 'the plan with joints, weights and clay is the same after a reload');
    await shot('neu-geladen');
    // The link brings the same creature, clay shortened at most.
    await send(address.split('#')[1]);
    await settled('link');
    await wait(600);
    s = await state();
    const same = (plan) => JSON.stringify({ ...plan, kneading: undefined });
    if (same(s.plan) !== same(want)) console.log('LINK', address, '\n', same(want), '\n', same(s.plan));
    check(same(s.plan) === same(want) && s.potato.own, `the link brings it back into the normal mode, ${s.plan.kneading?.length ?? 0} of ${want.kneading?.length ?? 0} strokes`);
  }

  if (steps.includes('back')) {
    const want = (await state()).plan;
    check(await visible('#potato-build'), 'way back to the workshop at the bar');
    const box = await page.locator('#potato-build').boundingBox();
    await tap([box.x + box.width / 2, box.y + box.height / 2]);
    await until((s) => s.potato.open && !s.potato.own && !s.potato.trying, 'workshop again');
    await settled('workshop');
    await wait(900);
    const s = await state();
    check(JSON.stringify(s.plan) === JSON.stringify(want), 'everything comes along into the workshop');
    check(await visible('#potato') && !(await visible('#skeleton-toggle')), 'bars of the workshop');
    await shot('zurueck');
  }

  if (steps.includes('memory')) {
    const memory = () => page.evaluate(() => { const { geometries, textures } = window.zoo.debug.memory; return { geometries, textures }; });
    const go = async () => {
      await click('#potato-take');
      await until((s) => s.potato.own, 'own');
      await settled('own');
      await wait(300);
      await click('#potato-build');
      await until((s) => !s.potato.own && !s.potato.trying, 'bench');
      await settled('bench');
      await wait(300);
    };
    await go();
    const first = await memory();
    for (let i = 0; i < 6; i++) await go();
    const last = await memory();
    check(last.geometries <= first.geometries && last.textures <= first.textures, `memory after 6 more rounds: geometries ${first.geometries} -> ${last.geometries}, textures ${first.textures} -> ${last.textures}`);
  }

  if (steps.includes('speed')) {
    if (!(await state()).potato.own) { await click('#potato-take'); await until((s) => s.potato.own, 'own'); await settled('own'); }
    const measure = async (what) => {
      await wait(800);
      const times = await page.evaluate(() => new Promise((resolve) => { const all = []; let last = performance.now(); const step = (now) => { all.push(now - last); last = now; all.length < 90 ? requestAnimationFrame(step) : resolve(all); }; requestAnimationFrame(step); }));
      const sorted = [...times].sort((a, b) => a - b);
      checks.push(`     ${label}: ${what}: frame median ${sorted[45].toFixed(1)} ms, 95 % ${sorted[85].toFixed(1)} ms`);
    };
    await page.evaluate(() => window.zoo.chooseMotion('walk'));
    await measure('walking with points');
    await click('#skeleton-toggle');
    await until((s) => s.skeleton.open, 'skeleton');
    await measure('skeleton mode');
    await click('#skeleton-ok');
    await page.evaluate(() => window.zoo.chooseMotion('stand'));
  }
}
console.log(checks.join('\n'));
if (errors.length) console.log('ERRORS', [...new Set(errors)].slice(0, 5).join('\n').slice(0, 2000));
console.log(failed || errors.length ? `${failed} FAILED` : 'all ok');
await close();
process.exit(failed || errors.length ? 1 : 0);
