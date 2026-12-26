// Contact sheet of movements from the built game (run `npx vite build` first): one row per job, one column per moment.
// node tools/agent/moves.mjs <out.png> <performance|highQuality> <width>x<height> <job>...
// job: species|motion|surroundings|azimuth|selection as JSON|shaping as JSON   e.g. 'elephant|fly', 'dog|gallop|stones,dusk|1.57'
//   motion may be a change such as walk>roll; the pictures then begin with the change
// Variables: FRAMES=8, STEP=seconds between two pictures (default: one cycle over the row), LEAD=seconds before the first one (2),
//   FLAT=1 shows the 2D mode, ZOOM=1 shows the picture of the game, smaller values come closer (0.72), CALM=1 (reduced motion), PART=tongue (selected part, shown as closely as in the game), PAUSE=1 (adds the flat picture as the last column)
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { open } from '../../tests/browser.mjs';
const { FRAMES = 8, STEP, LEAD = 2, CALM, FLAT, PART, PAUSE, ZOOM = 0.72 } = process.env;
const CYCLES = { stand: 4, slow: 3.1, walk: 1.8, trot: 0.95, gallop: 0.91, race: 0.65, jump: 1.28, stumble: 4.4, roll: 1.7, fall: 1.8, fly: 1.1, hover: 5, swim: 1.33, dive: 3.7 };
const [out, mode, size, ...jobs] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const dir = mkdtempSync(join(tmpdir(), 'moves-'));
const files = [];
const rows = jobs.map((job, j) => ({ job, names: Array.from({ length: +FRAMES + (PAUSE ? 1 : 0) }, (_, i) => join(dir, `${j}-${i}.png`)) }));
rows.forEach(({ names }) => files.push(...names));
const workers = Math.min(5, rows.length);
await Promise.all(Array.from({ length: workers }, async (_, w) => {
  const { page, until, errors, close } = await open({ width, height });
  try {
    await page.evaluate(([m, flat]) => { localStorage.setItem('zoo.renderMode', m); localStorage.setItem('zoo.showMarkers', 'no'); localStorage.setItem('zoo.flat', flat); }, [mode, FLAT ? 'yes' : 'no']);
    await page.reload();
    await until((s) => s.ready, 'start');
    await page.addStyleTag({ content: 'button,.panel,#motion,#dust,#stats,#replaced{visibility:hidden!important}#part{height:8px!important;padding:0!important;overflow:hidden;bottom:0!important}' });
    for (const { job, names } of rows.filter((_, i) => i % workers === w)) {
      const [species, change, scene = '', azimuth, selection, shaping] = job.split('|');
      const [first, motion = first] = change.split('>');
      const [backdrop, time, clouds, weather, body] = scene.split(',').map((v) => v || undefined);
      const surroundings = Object.fromEntries(Object.entries({ backdrop: backdrop ?? 'meadow', time: time ?? 'day', clouds: clouds ?? 'few', weather: weather ?? 'none', body: body ?? 'auto' }));
      await page.evaluate(([species, selection, shaping, surroundings, motion]) => {
        const z = window.zoo;
        z.resume();
        z.setScenery({ color: '#8fc7d8', ...surroundings });
        const all = Object.fromEntries(Object.keys(z.selection).map((slot) => [slot, species]));
        z.chooseMotion(motion);
        z.showAnimal({ selection: { ...all, ...selection }, shaping: { removed: [], sizes: {}, ...shaping } }, null);
      }, [species, JSON.parse(selection || '{}'), JSON.parse(shaping || '{}'), surroundings, first]);
      await until((s) => s.ready, species);
      await page.evaluate(([azimuth, calm, part, zoom]) => {
        const z = window.zoo;
        if (part) z.select(part);
        // From here on the clock of the game only runs on request.
        z.frame = () => {};
        Object.assign(z.motion, { time: 0, phase: 0, beat: 0, ground: 0, calm });
        window.clock = z.lastFrame = performance.now();
        window.tick = (seconds) => { for (let t = 0; t < seconds - 1e-6; t += 1 / 60) Object.getPrototypeOf(z).frame.call(z, (window.clock += Math.min(1 / 60, seconds - t) * 1000)); };
        window.tick(1);
        if (!part) z.rig.jumpTo({ ...z.rig.goal, azimuth: azimuth || z.rig.goal.azimuth, distance: z.rig.goal.distance * zoom });
      }, [+azimuth || 0, !!CALM, PART, +ZOOM]);
      await page.evaluate(([lead, motion]) => { window.tick(lead); window.zoo.chooseMotion(motion); }, [+LEAD, motion]);
      const step = +(STEP ?? CYCLES[motion] / FRAMES);
      for (let i = 0; i < FRAMES; i++) {
        await page.evaluate((s) => window.tick(s), i ? step : 1 / 60);
        await page.screenshot({ path: names[i], timeout: 40000 });
      }
      await page.evaluate(() => { delete window.zoo.frame; window.zoo.looping = false; window.zoo.startLoop(); });
      if (PAUSE) {
        await page.evaluate(() => window.zoo.pause());
        await until((s) => s.resting, 'pause');
        await page.waitForTimeout(700);
        await page.screenshot({ path: names[FRAMES] });
      }
    }
    if (errors.length) console.log('ERRORS', errors.slice(0, 3).join('\n').slice(0, 1500));
  } finally {
    await close();
  }
}));
execFileSync('uv', ['run', '-q', '--no-project', '--with', 'pillow', 'python', new URL('sheet.py', import.meta.url).pathname, out, String(+FRAMES + (PAUSE ? 1 : 0)), String(width), String(height), ...files], { stdio: 'inherit' });
