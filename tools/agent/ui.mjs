// Takes pictures of the user interface of the built game (run `npx vite build` first).
// node tools/agent/ui.mjs <out prefix> <width>x<height>[@pixel ratio] <step>...
// Steps run in order; everything after "=" may contain spaces:
//   mode=highQuality      reloads in that mode       hash=#modelle    changes the address
//   scene=mountains,dusk,few,snow,mars   surroundings, see photo.mjs
//   click=Tiere           button by exact name       css=#parts-toggle   click by selector
//   select=Reihenfolge|Nach Gattung                  fill=#saved-name|Fips
//   until=s.ready && !s.active   s is window.zoo.debug      wait=500    js=document.activeElement.id   prints the value
//   drag=tailTip|60,-90    pulls a point of the open skeleton by that many pixels; without a way it is only tapped. Ids: src/skeleton/handles.ts
//   knead=0.5,0.45|80,-30|600   presses at that share of the window (or at a point of the skeleton plus pixels: trunkTip,0,-10), waits so many ms, then moves by the pixels (Fimo of the open skeleton)
//   shot                  -> <prefix>-0.png, <prefix>-1.png ...
import { open } from '../../tests/browser.mjs';
const [out, size, ...steps] = process.argv.slice(2);
const [, width, height, ratio] = /^(\d+)x(\d+)(?:@([\d.]+))?$/.exec(size);
const { page, until, errors, close } = await open({ width: +width, height: +height }, { context: { deviceScaleFactor: +(ratio ?? 1) } });
const actions = {
  mode: async (mode) => { await page.evaluate((m) => localStorage.setItem('zoo.renderMode', m), mode); await page.reload(); await until((s) => s.ready, 'reload'); },
  scene: (scene) => page.evaluate(([backdrop, time = 'day', clouds = 'few', weather = 'none', body = 'auto']) => window.zoo.setScenery({ color: '#8fc7d8', backdrop, time, clouds, weather, body }), scene.split(',')),
  hash: (hash) => page.evaluate((h) => { location.hash = h; }, hash),
  click: (name) => page.getByRole('button', { name, exact: true }).click(),
  css: (selector) => page.locator(selector).click(),
  select: (value) => { const [label, option] = value.split('|'); return page.getByLabel(label).selectOption(option); },
  fill: (value) => { const [selector, text] = value.split('|'); return page.locator(selector).fill(text); },
  until: (check) => until(new Function('s', `return ${check}`), check, 60000),
  wait: (ms) => page.waitForTimeout(+ms),
  js: async (code) => console.log(code, '->', JSON.stringify(await page.evaluate(code))),
  drag: async (value) => {
    const [id, way] = value.split('|');
    const point = (await until((s) => s.skeleton.points.some((p) => p.id === id), `point ${id}`)).skeleton.points.find((p) => p.id === id);
    await page.mouse.move(point.x, point.y);
    await page.mouse.down();
    if (way) { const [dx, dy] = way.split(',').map(Number); await page.mouse.move(point.x + dx, point.y + dy, { steps: 12 }); await page.waitForTimeout(250); }
    await page.mouse.up();
    const after = (await page.evaluate(() => window.zoo.debug)).skeleton.points.find((p) => p.id === id);
    if (way) console.log(`${id}: ${Math.round(after.x - point.x)},${Math.round(after.y - point.y)} of ${way}`);
  },
  knead: async (value) => {
    const [at, way, hold = '0'] = value.split('|');
    let [x, y] = at.split(',').map((n, i) => +n * (i ? +height : +width));
    if (/^[a-z]/i.test(at)) {
      const [id, ox = 0, oy = 0] = at.split(',');
      const point = (await page.evaluate(() => window.zoo.debug)).skeleton.points.find((p) => p.id === id);
      if (!point) throw new Error(`no point ${id}`);
      [x, y] = [point.x + +ox, point.y + +oy];
    }
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.waitForTimeout(+hold);
    if (way) { const [dx, dy] = way.split(',').map(Number); await page.mouse.move(x + dx, y + dy, { steps: 12 }); await page.waitForTimeout(120); }
    await page.mouse.up();
  },
  shot: async () => { await page.screenshot({ path: `${out}-${shots++}.png` }); },
};
let shots = 0;
try {
  await until((s) => s.ready, 'start');
  for (const step of steps) {
    const [, name, value] = /^(\w+)(?:=(.*))?$/s.exec(step);
    await actions[name](value);
  }
  if (errors.length) console.log('ERRORS', errors.slice(0, 3).join('\n').slice(0, 1500));
} finally { await close(); }
