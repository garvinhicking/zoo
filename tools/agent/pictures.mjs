// Takes the pictures for the choice of parts: src/pictures/sheets/<batch>/<place>.webp and, with their fingerprints, index.json in every batch.
// A file is always taken as a whole, so no picture is ever compressed twice.
// node tools/agent/pictures.mjs                    only files with missing or outdated pictures
//   all                                            every picture
//   lion,tiger  or  @mane,@ear  or  lion @hairHead species, sheets (names in src/pictures/cells.ts) or only both together
//   check                                          lists missing and outdated pictures without taking any
//   --out=<folder>                                 writes elsewhere to try something out
//   --crowd                                        with the made-up species of crowd.mjs, only together with --out
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';
import { crowd } from './crowd.mjs';

process.chdir(new URL('../..', import.meta.url).pathname);
const BROWSERS = 8;
const QUALITY = 0.8;
const SOURCE = 'src/pictures/sheets';
const args = process.argv.slice(2);
const out = args.find((a) => a.startsWith('--out='))?.slice(6) ?? SOURCE;
const crowded = args.includes('--crowd');
if (crowded && out === SOURCE) throw new Error('--crowd needs --out');
const words = args.filter((a) => !a.startsWith('--')).flatMap((a) => a.split(','));
const sheetsWanted = words.filter((w) => w.startsWith('@')).map((w) => w.slice(1));
const speciesWanted = words.filter((w) => !w.startsWith('@') && w !== 'all' && w !== 'check');
const started = Date.now();

/** Only the picture itself; browsers add a colour profile that all of them assume anyway. */
function plainWebp(file) {
  const at = file.indexOf('VP8 ', 12, 'latin1');
  const picture = file.subarray(at, at + 8 + file.readUInt32LE(at + 4) + (file.readUInt32LE(at + 4) % 2));
  const head = Buffer.from('RIFF0000WEBP', 'latin1');
  head.writeUInt32LE(4 + picture.length, 4);
  return Buffer.concat([head, picture]);
}

const server = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error', plugins: crowded ? [crowd(out)] : [] });
try {
  const { SHEETS, filesOf, pathOf, cellSizeOf } = await server.ssrLoadModule('/src/pictures/cells.ts');
  const { fingerprintOf } = await server.ssrLoadModule('/tools/agent/pictures/fingerprint.ts');
  const { animalFor, speciesOf } = await server.ssrLoadModule('/tools/agent/pictures/views.ts');
  const { SPECIES_IDS } = await server.ssrLoadModule('/src/catalog/index.ts');
  for (const name of sheetsWanted) if (!SHEETS.includes(name)) throw new Error(`Unknown sheet ${name}, there are ${SHEETS.join(' ')}`);
  for (const name of speciesWanted) if (!SPECIES_IDS.includes(name)) throw new Error(`Unknown species ${name}`);
  const files = SHEETS.flatMap(filesOf);
  const batches = [...new Set(files.map(({ batch }) => batch))];
  const old = Object.fromEntries(batches.map((batch) => [batch, existsSync(`${SOURCE}/${batch}/index.json`) ? JSON.parse(readFileSync(`${SOURCE}/${batch}/index.json`, 'utf8')) : {}]));
  const index = Object.fromEntries(batches.map((batch) => [batch, {}]));
  const changed = files.filter((file) => {
    const { sheet, batch, cells } = file;
    const prints = (index[batch][sheet] = Object.fromEntries(cells.map((cell) => [cell, fingerprintOf(sheet, cell)])));
    const chosen = words.includes('all') || (sheetsWanted.length + speciesWanted.length > 0
      && (sheetsWanted.length === 0 || sheetsWanted.includes(sheet)) && (speciesWanted.length === 0 || cells.some((cell) => speciesWanted.includes(speciesOf(cell)))));
    return chosen || !existsSync(`${SOURCE}/${pathOf(file)}`) || JSON.stringify(old[batch][sheet]) !== JSON.stringify(prints);
  });
  // What nobody shows any more.
  const wanted = new Set([...files.map(pathOf), ...batches.map((batch) => `${batch}/index.json`)]);
  const extra = existsSync(SOURCE) ? readdirSync(SOURCE, { recursive: true, withFileTypes: true }).filter((entry) => entry.isFile()).map(({ parentPath, name }) => `${parentPath}/${name}`.slice(SOURCE.length + 1)).filter((path) => !wanted.has(path)) : [];
  const jobs = changed.flatMap(({ sheet, cells }) => cells.map((cell) => [sheet, cell]));
  if (words.includes('check')) {
    for (const file of changed) console.log(`${pathOf(file)}: ${file.cells.filter((cell) => old[file.batch][file.sheet]?.[cell] !== index[file.batch][file.sheet][cell]).join(' ') || 'chosen, missing or in another order'}`);
    if (extra.length) console.log(`no longer needed: ${extra.join(' ')}`);
    console.log(`${changed.length} files with ${jobs.length} pictures to take`);
    process.exit(changed.length + extra.length > 0 ? 1 : 0);
  }
  if (out === SOURCE) for (const path of extra) rmSync(`${SOURCE}/${path}`);
  if (changed.length === 0) {
    console.log('All pictures are up to date');
    process.exit(0);
  }

  await server.listen();
  const url = `http://127.0.0.1:${server.httpServer.address().port}/tools/agent/pictures/studio.html`;
  // Everything that shows the same animal is taken together.
  const animals = new Map();
  for (const job of jobs) {
    const key = JSON.stringify(animalFor(...job));
    animals.set(key, [...(animals.get(key) ?? []), job]);
  }
  const queue = [...animals.values()].sort((a, b) => b.length - a.length);
  const pictures = new Map();
  const failures = [];
  const studio = async (work) => {
    const browser = await chromium.launch({
      executablePath: process.env.CHROMIUM_PATH ?? '/usr/bin/chromium',
      args: ['--no-sandbox', '--use-gl=angle', '--use-angle=gl-egl', '--ignore-gpu-blocklist'],
    });
    try {
      const page = await browser.newPage();
      page.on('pageerror', (e) => failures.push(e.message));
      page.on('console', (m) => m.type() === 'error' && failures.push(m.text()));
      await page.goto(url);
      await page.waitForFunction(() => window.studio, undefined, { timeout: 30000 });
      await work(page);
    } finally {
      await browser.close();
    }
  };
  await Promise.all(Array.from({ length: Math.min(BROWSERS, queue.length) }, () => studio(async (page) => {
    for (let batch = queue.shift(); batch; batch = queue.shift()) {
      const taken = await page.evaluate((list) => window.studio.shoot(list), batch);
      batch.forEach((job, i) => (taken[i].startsWith('data:') ? pictures.set(job.join('/'), taken[i]) : failures.push(taken[i])));
    }
  })));
  if (failures.length > 0) {
    console.error(failures.join('\n'));
    if (out === SOURCE) process.exit(1);
  }

  // A trial shows whatever has worked.
  const done = changed.filter(({ sheet, cells }) => cells.every((cell) => pictures.has(`${sheet}/${cell}`)));
  for (const batch of batches) mkdirSync(`${out}/${batch}`, { recursive: true });
  let bytes = 0;
  await studio(async (page) => {
    for (const file of done) {
      const { sheet, cells, columns, rows } = file;
      const result = await page.evaluate((a) => window.studio.compose(...a), [cellSizeOf(sheet), columns, rows, cells.map((cell) => pictures.get(`${sheet}/${cell}`)), QUALITY]);
      const content = plainWebp(Buffer.from(result.split(',')[1], 'base64'));
      bytes += content.length;
      writeFileSync(`${out}/${pathOf(file)}`, content);
    }
  });
  for (const batch of batches) {
    const text = `${JSON.stringify(index[batch], null, 1)}\n`;
    if (!existsSync(`${out}/${batch}/index.json`) || readFileSync(`${out}/${batch}/index.json`, 'utf8') !== text) writeFileSync(`${out}/${batch}/index.json`, text);
  }
  console.log(`${pictures.size} pictures, ${done.length} files with ${Math.round(bytes / 1024)} KB in ${((Date.now() - started) / 1000).toFixed(1)} s`);
} finally {
  await server.close();
}
