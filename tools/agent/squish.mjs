// Contact sheet of an animal that is pulled like rubber and let go, from the built game (run `npx vite build` first):
// one row per job, first the pictures of a growing pull, then those after letting go.
// node tools/agent/squish.mjs <out.png> <performance|highQuality> <width>x<height> <job>...
// job: species|point|way|azimuth|selection as JSON|shaping as JSON   e.g. 'elephant|trunkTip|260,-40', 'dog|tailTip|-200,-120|1.2'
//   point is an id from src/skeleton/handles.ts, way the pixels by which the finger pulls it
// Variables: PULLS=3 pictures while pulling, FRAMES=5 pictures after letting go, STEP=0.1 seconds between those, HOLD=0.6 seconds per pull,
//   FLAT=1 shows the 2D mode, ZOOM=1 (smaller comes closer), BONES=1 shows skeleton and points, CALM=1 (reduced motion), RATE=60 pictures per second of the game
import { execFileSync } from 'node:child_process';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { open } from '../../tests/browser.mjs';
const { PULLS = 3, FRAMES = 5, STEP = 0.1, HOLD = 0.6, FLAT, ZOOM = 1, BONES, CALM, RATE = 60 } = process.env;
const [out, mode, size, ...jobs] = process.argv.slice(2);
const [width, height] = size.split('x').map(Number);
const dir = mkdtempSync(join(tmpdir(), 'squish-'));
const columns = +PULLS + +FRAMES;
const rows = jobs.map((job, j) => ({ job, names: Array.from({ length: columns }, (_, i) => join(dir, `${j}-${i}.png`)) }));
const workers = Math.min(4, rows.length);
await Promise.all(Array.from({ length: workers }, async (_, w) => {
  const { page, until, errors, close } = await open({ width, height });
  try {
    await page.evaluate(([m, flat]) => { localStorage.setItem('zoo.renderMode', m); localStorage.setItem('zoo.showMarkers', 'no'); localStorage.setItem('zoo.flat', flat); }, [mode, FLAT ? 'yes' : 'no']);
    await page.reload();
    await until((s) => s.ready, 'start');
    await page.addStyleTag({ content: `button:not(.handle),.panel,#motion,#dust,#stats,#replaced{visibility:hidden!important}#bones{background:none!important}${BONES ? '' : '#bones,#handles{visibility:hidden!important}'}` });
    for (const { job, names } of rows.filter((_, i) => i % workers === w)) {
      const [species, id, way = '200,0', azimuth, selection, shaping] = job.split('|');
      await page.evaluate(([species, selection, shaping]) => {
        const z = window.zoo;
        if (z.editor.isOpen) z.editor.close();
        z.setScenery({ color: '#8fc7d8', backdrop: 'meadow', time: 'day', clouds: 'few', weather: 'none', body: 'auto' });
        const all = Object.fromEntries(Object.keys(z.selection).map((slot) => [slot, species]));
        z.chooseMotion('stand');
        z.showAnimal({ selection: { ...all, ...selection }, shaping: { removed: [], sizes: {}, ...shaping } }, null);
      }, [species, JSON.parse(selection || '{}'), JSON.parse(shaping || '{}')]);
      await until((s) => s.ready, species);
      const found = await page.evaluate(([azimuth, zoom, calm, id, rate]) => {
        const z = window.zoo;
        z.enterSkeleton();
        z.editor.setTouch('squishy');
        // From here on the clock of the game only runs on request.
        z.frame = () => {};
        Object.assign(z.motion, { time: 0, phase: 0, beat: 0, ground: 0, calm });
        window.clock = z.lastFrame = performance.now();
        window.tick = (seconds) => { for (let t = 0; t < seconds - 1e-6; t += 1 / rate) Object.getPrototypeOf(z).frame.call(z, (window.clock += Math.min(1 / rate, seconds - t) * 1000)); };
        window.tick(0.2);
        z.rig.jumpTo({ ...z.rig.goal, azimuth: azimuth || z.rig.goal.azimuth, distance: z.rig.goal.distance * zoom });
        window.tick(0.3);
        const point = z.editor.points.find((p) => p.handle.id === id);
        if (!point) return z.editor.points.map((p) => p.handle.id).join(' ');
        window.held = { x: point.x, y: point.y };
        z.editor.stretch(point, point.x, point.y);
        return '';
      }, [+azimuth || 0, +ZOOM, !!CALM, id, +RATE]);
      if (found) throw new Error(`${species} has no point ${id}, only: ${found}`);
      const [dx, dy] = way.split(',').map(Number);
      for (let i = 0; i < columns; i++) {
        await page.evaluate(([i, pulls, dx, dy, hold, step]) => {
          const { editor } = window.zoo;
          if (i < pulls) {
            editor.moveTo(window.held.x + (dx * (i + 1)) / pulls, window.held.y + (dy * (i + 1)) / pulls);
            window.tick(hold);
          } else {
            if (i === pulls) editor.release();
            window.tick(i === pulls ? 1 / 30 : step);
          }
        }, [i, +PULLS, dx, dy, +HOLD, +STEP]);
        await page.screenshot({ path: names[i], timeout: 40000 });
      }
      console.log(species, id, JSON.stringify(await page.evaluate(() => { const { touch, swinging, flicks, strain } = window.zoo.debug.skeleton; return { touch, swinging, flicks, strain: +strain.toFixed(2) }; })));
      await page.evaluate(() => { const z = window.zoo; delete z.frame; z.editor.close(); z.looping = false; z.startLoop(); });
    }
    if (errors.length) console.log('ERRORS', errors.slice(0, 3).join('\n').slice(0, 1500));
  } finally {
    await close();
  }
}));
execFileSync('uv', ['run', '-q', '--no-project', '--with', 'pillow', 'python', new URL('sheet.py', import.meta.url).pathname, out, String(columns), String(width), String(height), ...rows.flatMap(({ names }) => names)], { stdio: 'inherit' });
