// Shows plans of the potato mode as pictures and picture sequences.
// node tools/agent/potato.mjs [names of src/potato/creatures.ts, species or plan.json ... | all] [options]
//   --joint=soft,plugged   --look=performance,highQuality   --motion=stand,walk,gallop,jump,fly
//   --times=0.3,0.6,0.9    seconds of the motion at which pictures are taken
//   --frozen               as put together, without any pose        --fragment   without a belly
//   --azimuth=0.85 --polar=1.38 --zoom=1 --size=420x340
//   --out=<folder>         one PNG per picture and info.json         --sheet=<file.png> labelled overview
//   --columns=<n>          pictures per row of the overview, by default one row per creature
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { basename, resolve } from 'node:path';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

const here = process.cwd();
process.chdir(new URL('../..', import.meta.url).pathname);
const BROWSERS = 3;
const args = process.argv.slice(2);
const option = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const flag = (name) => args.includes(`--${name}`);
const list = (name, fallback) => option(name, fallback).split(',');
const out = resolve(here, option('out', 'potato-pictures'));
const [width, height] = option('size', '420x340').split('x').map(Number);
const times = list('times', '0.4').map(Number);
const started = Date.now();

const server = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' });
try {
  const { CREATURES, rebuilt } = await server.ssrLoadModule('/src/potato/creatures.ts');
  const { SPECIES_IDS } = await server.ssrLoadModule('/src/catalog/index.ts');
  const words = args.filter((a) => !a.startsWith('--')).flatMap((a) => (a === 'all' ? Object.keys(CREATURES) : [a]));
  const creatures = (words.length > 0 ? words : Object.keys(CREATURES)).map((word) => {
    if (word in CREATURES) return [word, word];
    // A species of the catalog, put together from its own parts.
    if (SPECIES_IDS.includes(word)) return [word, rebuilt(word)];
    return [basename(word).replace(/\.json$/, ''), JSON.parse(readFileSync(resolve(here, word), 'utf8'))];
  });
  const jobs = [];
  for (const [name, creature] of creatures) {
    for (const joint of list('joint', 'plugged')) for (const mode of list('look', 'performance')) for (const motion of list('motion', 'stand')) {
      jobs.push({ name, label: [name, joint, mode === 'highQuality' ? 'HQ' : 'P', motion].join(' '), shot: {
        creature, joint, mode, motion, times, width, height, frozen: flag('frozen'), fragment: flag('fragment'),
        azimuth: Number(option('azimuth', 0.85)), polar: Number(option('polar', 1.38)), zoom: Number(option('zoom', 1)),
      } });
    }
  }
  await server.listen();
  const url = `http://127.0.0.1:${server.httpServer.address().port}/tools/agent/potato/studio.html`;
  const queue = jobs.map((job, index) => ({ ...job, index }));
  const failures = [];
  mkdirSync(out, { recursive: true });
  await Promise.all(Array.from({ length: Math.min(BROWSERS, queue.length) }, async () => {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
      args: ['--no-sandbox', '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
    });
    try {
      const page = await browser.newPage();
      page.on('pageerror', (e) => failures.push(e.message));
      page.on('console', (m) => m.type() === 'error' && failures.push(m.text()));
      await page.goto(url);
      await page.waitForFunction(() => window.potato, undefined, { timeout: 60000 });
      for (let job = queue.shift(); job; job = queue.shift()) {
        try {
          const taken = await page.evaluate((shot) => window.potato.shoot(shot), job.shot);
          const target = jobs[job.index];
          target.info = taken.info;
          target.files = taken.pictures.map((picture, i) => {
            const file = `${out}/${job.label.replaceAll(' ', '-')}-${i}.png`;
            writeFileSync(file, Buffer.from(picture.split(',')[1], 'base64'));
            return file;
          });
        } catch (e) {
          failures.push(`${job.label}: ${e.message.split('\n')[0]}`);
        }
      }
    } finally {
      await browser.close();
    }
  }));
  const done = jobs.filter((job) => job.files);
  writeFileSync(`${out}/info.json`, `${JSON.stringify(Object.fromEntries(done.map((job) => [job.label, job.info])), null, 1)}\n`);
  for (const job of done) console.log(`${job.label}: ${Object.entries(job.info).map(([k, v]) => `${k} ${v}`).join(', ')}`);
  const sheet = option('sheet', '');
  if (sheet && done.length > 0) {
    const perCreature = done.filter((job) => job.name === done[0].name).reduce((n, job) => n + job.files.length, 0);
    const cells = done.flatMap((job) => job.files.map((file, i) => [file, `${job.label}${times.length > 1 ? ` ${times[i]}s` : ''} | ${job.info.pieces}T ${job.info.triangles}D ${job.info.ms}ms`]));
    execFileSync('uv', ['run', '--no-project', '--with', 'pillow', 'python', 'tools/agent/potato/sheet.py', resolve(here, sheet), option('columns', String(perCreature)), ...cells.flat()], { stdio: 'inherit' });
  }
  if (failures.length > 0) console.error(failures.join('\n'));
  console.log(`${done.reduce((n, job) => n + job.files.length, 0)} pictures in ${((Date.now() - started) / 1000).toFixed(1)} s`);
  process.exitCode = failures.length > 0 ? 1 : 0;
} finally {
  await server.close();
}
