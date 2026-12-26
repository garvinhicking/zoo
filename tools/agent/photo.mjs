// Takes pictures of animals from the built game (run `npx vite build` first).
// node tools/agent/photo.mjs <out prefix> <performance|highQuality> <width> <height> <job>...
// job: species|selection as JSON|shaping as JSON|azimuth|polar|zoom, "head" or a foot such as footFrontLeft|motion|surroundings
// motion: any id of MOTIONS in src/animation/motion.ts; for movements over time use moves.mjs
// surroundings: backdrop,time,clouds,weather,body e.g. mountains,dusk,few,snow,mars; SCENE sets them for all jobs; motion "pause" shows the flat picture
// FLAT=1 shows the 2D mode: azimuth and polar have no effect
// TRAVEL sets the distance already walked in metres (changes the ground below the feet)
// e.g. 'dog|{"head":"giraffe"}|{"removed":["tail"],"stance":2}|0.9|1.42||walk'  -> <prefix>-0.png, <prefix>-1.png ...
import { open } from '../../tests/browser.mjs';
const [out, mode, W, H, ...jobs] = process.argv.slice(2);
const { page, until, errors, close } = await open({ width: +W, height: +H });
try {
  await page.evaluate(([m, flat]) => { localStorage.setItem('zoo.renderMode', m); localStorage.setItem('zoo.showMarkers', 'no'); localStorage.setItem('zoo.flat', flat); }, [mode, process.env.FLAT ? 'yes' : 'no']); await page.reload(); await until((s) => s.ready, 'start');
  await page.addStyleTag({ content: 'button,.panel,#motion,#dust,#stats{visibility:hidden!important}' });
  let k = 0;
  for (const job of jobs) {
    const [base, sel, shaping, az, polar, zoom, motion, scene = process.env.SCENE ?? ''] = job.split('|');
    const [backdrop = 'meadow', time = 'day', clouds = 'few', weather = 'none', body = 'auto'] = scene.split(',').map((v) => v || undefined);
    await page.evaluate(([scenery, travel]) => { const z = window.zoo; z.resume(); z.setScenery({ color: '#8fc7d8', ...scenery }); z.motion.ground = travel; z.motion.phase = 0; }, [{ backdrop, time, clouds, weather, body }, Number(process.env.TRAVEL ?? 0)]);
    await page.evaluate(([base, sel, shaping, motion]) => { const z = window.zoo; const q = { ...z.selection }; for (const s of Object.keys(q)) q[s] = base; z.selection = { ...q, ...JSON.parse(sel || '{}') }; z.shaping = { removed: [], sizes: {}, ...JSON.parse(shaping || '{}') }; z.motionChoice = motion && motion !== 'pause' ? motion : 'stand'; z.requestBuild(); }, [base, sel, shaping, motion]);
    await until((s) => s.ready, base); await page.evaluate(([az, polar, zoom]) => { window.zoo.rig.setClearance(() => 99); }, [az, polar, zoom]);
    await page.evaluate(([az, polar, zoom]) => { const z = window.zoo; const sk = z.build.data.skeleton; let mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; for (const s of sk.shapes.filter((q) => zoom?.startsWith('foot') ? q.part === zoom : zoom !== 'head' || (['head','mouth','nose','eyes'].includes(q.part) && !['neck','nape'].includes(sk.bones[q.bone].name)))) for (const p of s.kind === 'capsule' ? [s.from, s.to] : [s.center]) for (let a = 0; a < 3; a++) { const r = Math.max(...s.radii); mn[a] = Math.min(mn[a], p[a] - r); mx[a] = Math.max(mx[a], p[a] + r); } const c = mn.map((m, a) => (m + mx[a]) / 2); if (!zoom?.startsWith('foot')) c[1] = Math.max(c[1], .6); const r = zoom?.startsWith("foot") ? .5 : Math.hypot(...mn.map((m, a) => mx[a] - m)) / 2; const asp = innerWidth / innerHeight; const half = Math.min(.305, Math.atan(Math.tan(.305) * asp)); const t = z.debug.view.target.clone().set(...c); z.rig.jumpTo({ target: t, distance: (r * .86 / Math.sin(half)) / (zoom === 'head' ? .85 : zoom?.startsWith('foot') ? .85 : +zoom || .92), azimuth: +az || .85, polar: +polar || 1.4 }); }, [az, polar, zoom]);
    if (motion === 'pause') { await page.evaluate(() => { window.zoo.pause(); }); await until((s) => s.resting, 'pause'); }
    await page.waitForTimeout(motion && motion !== 'stand' ? 1500 : 350); await page.screenshot({ path: `${out}-${k++}.png` });
  }
  if (errors.length) console.log('ERRORS', errors.slice(0, 3).join('\n').slice(0, 1500));
} finally { await close(); }
