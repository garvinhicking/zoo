// Takes animals of the normal mode into the workshop with fingers, builds on them and brings them back (run `npx vite build` first).
// node tools/agent/toBench.mjs <out folder> <width>x<height> [--mode=highQuality|performance] [--shots=few|none]
import { mkdirSync } from 'node:fs';
import { open } from '../../tests/browser.mjs';

const [out, size, ...rest] = process.argv.slice(2);
const option = (name, fallback) => rest.find((value) => value.startsWith(`--${name}=`))?.split('=')[1] ?? fallback;
const [width, height] = size.split('x').map(Number);
mkdirSync(out, { recursive: true });

const { page, until, errors, close } = await open({ width, height });
const cdp = await page.context().newCDPSession(page);
const wait = (ms) => page.waitForTimeout(ms);
const state = () => page.evaluate(() => { const { potato, selection, breeding, skeleton, ready } = window.zoo.debug; const { screen, holeScreen, under, choose, ...plain } = potato; return { potato: plain, selection, breeding, skeleton, ready }; });
const touch = (type, points) => cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map(([x, y, id = 0]) => ({ x, y, id, radiusX: 6, radiusY: 6, force: 1 })) });
const tap = async ([x, y]) => { await touch('touchStart', [[x, y]]); await wait(40); await touch('touchEnd', []); await wait(250); };
const checks = [];
let failed = 0;
const check = (ok, what) => { if (!ok) failed++; checks.push(`${ok ? 'ok  ' : 'FAIL'} ${size}: ${what}`); };
let shots = 0;
const shot = async (what) => { if (option('shots', 'few') !== 'none') await page.screenshot({ path: `${out}/${size}-${String(shots++).padStart(2, '0')}-${what}.png` }); };
const settled = (what = 'settled') => until((s) => s.potato.flights === 0 && s.potato.held === null && (s.potato.parts === 0 || s.potato.shown === 'soft'), what, 60000);
const click = (selector) => page.evaluate((s) => document.querySelector(s).click(), selector);
/** Visible, inside the page and not covered by anything else at its middle. */
const visible = (selector) => page.evaluate((s) => {
  const e = document.querySelector(s);
  if (!e) return false;
  const box = e.getBoundingClientRect();
  if (e.closest('[hidden]') || getComputedStyle(e).display === 'none' || getComputedStyle(e).visibility === 'hidden' || box.width === 0) return false;
  if (box.left < 0 || box.top < 0 || box.right > innerWidth + 0.5 || box.bottom > innerHeight + 0.5) return false;
  const top = document.elementFromPoint(box.left + box.width / 2, box.top + box.height / 2);
  return top === e || e.contains(top);
}, selector);
const finger = async (selector) => { const box = await page.locator(selector).boundingBox(); await tap([box.x + box.width / 2, box.y + box.height / 2]); };
const mode = async (id) => { await click('#modes-toggle'); await wait(100); await click(`#modes [data-mode="${id}"]`); await wait(300); };
const text = (selector) => page.evaluate((s) => { const e = document.querySelector(s); return !e || e.closest('[hidden]') ? '' : e.textContent; }, selector);
const show = async (change, shaping = {}) => {
  await page.evaluate(([c, s]) => { const z = window.zoo; z.showAnimal({ selection: { ...z.selection, ...c }, shaping: { ...z.shaping, ...s } }, null); }, [change, shaping]);
  await until((s) => s.ready && Object.entries(change).every(([slot, species]) => s.selection[slot] === species) && s.triangles > 0, 'own animal');
  await wait(300);
};
const toBench = async (what) => {
  await finger('#potato-build');
  await until((s) => s.potato.open && !s.potato.own && !s.potato.trying && s.potato.parts > 0, what);
  await settled(what);
  await wait(500);
};
const takeOver = async () => {
  if (await visible('#potato-take')) return finger('#potato-take');
  await finger('#potato-go');
  await until((s) => s.potato.trying, 'trying');
  await wait(500);
  await finger('#potato-adopt');
};

await until((s) => s.ready, 'start');
await page.evaluate((m) => { localStorage.clear(); localStorage.setItem('zoo.renderMode', m); }, option('mode', 'performance'));
await page.reload();
await until((s) => s.ready && s.triangles > 0, 'reload');
await wait(500);

// --- the button at an animal ---
check(await visible('#potato-build'), 'button „Werkstatt“ at the animal');
check((await text('#potato-build')).trim() === 'Werkstatt', `its label: ${await text('#potato-build')}`);
check(!(await visible('#potato-adopt')), 'no „Übernehmen“ at an animal');
check(await page.evaluate(() => { const box = document.getElementById('potato-build').getBoundingClientRect(); return box.width >= 40 && box.height >= 40; }), 'large enough for a finger');
await shot('tier');

// --- skeleton mode, breeding and pause ---
await click('#skeleton-toggle');
await until((s) => s.skeleton.open, 'skeleton');
check(!(await visible('#potato-build')), 'no way into the workshop in the skeleton mode');
await click('#skeleton-ok');
await until((s) => !s.skeleton.open, 'skeleton closed');
await mode('breed');
await until((s) => s.breeding.phase !== 'off', 'breeding');
await wait(600);
check(!(await visible('#potato-build')), 'no way into the workshop while breeding');
await page.keyboard.press('Escape');
await mode('build');
await until((s) => s.breeding.phase === 'off' && s.ready, 'normal mode');
await wait(300);
check(await visible('#potato-build'), 'the button is back after breeding');

// --- an own animal goes into the workshop, out of the pause ---
await show({ head: 'dog', legHindLeft: 'ostrich', legHindRight: 'ostrich', footHindLeft: 'ostrich', footHindRight: 'ostrich' }, { sizes: { tail: { length: 1.5, width: 1.5 } } });
await finger('#motion-pause');
await wait(200);
check(await page.evaluate(() => document.getElementById('motion-pause').getAttribute('aria-label')) !== 'Pause', 'paused');
await shot('eigenes-tier');
await toBench('animal on the bench');
let s = await state();
check(s.potato.parts >= 5, `the animal lies on the bench: ${s.potato.parts} parts`);
check(s.potato.plan.parts[0].kind === 'body' && s.potato.plan.parts.some((part) => part.species === 'dog') && s.potato.plan.parts.some((part) => part.species === 'ostrich'), 'with the parts of the animal');
const told = await text('#potato-note p');
check(told.includes('Werkstatt') && told.includes('Wiese'), `hint: ${told}`);
check(!s.potato.paused, 'not paused in the workshop');
await shot('werkbank');

// --- undo leads back to the empty bench and forward again ---
if (s.potato.canUndo) {
  await finger('#potato-undo');
  await wait(400);
  check((await state()).potato.parts === 0, 'one step back empties the bench');
  await finger('#potato-redo');
  await until((q) => q.potato.parts === s.potato.parts, 'redo');
  await settled('redo');
}

// --- the animal is still the animal of the game ---
await mode('build');
await until((q) => !q.potato.open && q.ready, 'normal mode');
await wait(300);
check((await state()).selection.head === 'dog', 'the animal still stands on the meadow');
check(await visible('#potato-build'), 'and offers the workshop again');

// --- another animal: the creature on the bench is kept ---
await show({ head: 'cat' });
const keptBefore = (await state()).potato.kept;
await toBench('second animal');
s = await state();
check(s.potato.plan.parts.some((part) => part.species === 'cat'), 'the second animal lies on the bench');
check(s.potato.kept === keptBefore + 1, `the creature before went to the shelf: ${keptBefore} -> ${s.potato.kept}`);
check((await text('#potato-note p')).includes('Rückgängig'), `hint names the way back: ${await text('#potato-note p')}`);
await finger('#potato-undo');
await until((q) => q.potato.plan.parts.some((part) => part.species === 'dog') && !q.potato.plan.parts.some((part) => part.species === 'cat'), 'undo brings the creature before');
await finger('#potato-redo');
await until((q) => q.potato.plan.parts.some((part) => part.species === 'cat'), 'redo');
await settled('second');

// --- building on: a part grows ---
const head = s.potato.plan.parts.find((part) => part.kind === 'head' || part.kind === 'skull');
await page.evaluate((id) => window.zoo.debug.potato.choose(id), head.id);
await wait(300);
if (await visible('#potato-larger')) {
  await finger('#potato-larger');
  await wait(300);
  const grown = (await state()).potato.plan.parts.find((part) => part.id === head.id);
  check((grown.scale ?? 1) > (head.scale ?? 1), `the head grows: ${head.scale ?? 1} -> ${grown.scale ?? 1}`);
}
await settled('grown');
await shot('weitergebaut');

// --- and back with „Übernehmen“ ---
await takeOver();
await until((q) => q.potato.own, 'taken over');
await settled('own');
await wait(800);
const notice = await page.evaluate(() => (document.getElementById('notice').hidden ? '' : document.getElementById('notice-text').textContent));
check(notice.includes('Zurückholen'), `notice: ${notice}`);
check(await visible('#potato-build') && (await text('#potato-build')).trim() === 'Werkstatt', 'the creature has the same button');
await shot('uebernommen');
await finger('#potato-build');
await until((q) => q.potato.open && !q.potato.own && !q.potato.trying, 'back in the workshop');
await settled('bench again');
await takeOver();
await until((q) => q.potato.own, 'taken over again');
await settled('own again');

// --- the animal comes back, the creature waits in the workshop ---
await click('#modes-toggle');
await wait(200);
check(await visible('#modes [data-offer="fetch"]'), 'the animal can be fetched back');
await click('#modes [data-offer="fetch"]');
await until((q) => !q.potato.open && q.ready && q.selection?.head === 'cat', 'animal fetched');
await wait(400);
check(await visible('#potato-build'), 'the fetched animal offers the workshop');
await mode('potato');
await until((q) => q.potato.open && !q.potato.own && q.potato.parts > 0, '„Kartoffel“ opens the last creature');
s = await state();
const again = s.potato.plan.parts.find((part) => part.id === head.id);
check((again?.scale ?? 1) > (head.scale ?? 1), '„Kartoffel“ in the menu opens the creature that was built on');
await settled('last');
await shot('kartoffel');

console.log(checks.join('\n'));
if (errors.length) console.log('ERRORS', [...new Set(errors)].slice(0, 5).join('\n').slice(0, 2000));
console.log(failed || errors.length ? `${failed} FAILED` : 'all ok');
await close();
process.exit(failed || errors.length ? 1 : 0);
