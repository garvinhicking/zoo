// Takes the pictures for the choice of parts: src/pictures/sheets/*.webp and, with their fingerprints, index.json.
// node tools/agent/pictures.mjs                    only missing and outdated pictures
//   all                                            every picture
//   lion,tiger  or  @mane,@ear  or  lion @hairHead species, sheets (names in src/pictures/cells.ts) or only both together
//   check                                          lists missing and outdated pictures without taking any
//   --out=<folder>                                 writes elsewhere to try something out
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { chromium } from 'playwright-core';
import { createServer } from 'vite';

process.chdir(new URL('../..', import.meta.url).pathname);
const BROWSERS = 8;
const QUALITY = 0.8;
const SOURCE = 'src/pictures/sheets';
const args = process.argv.slice(2);
const out = args.find((a) => a.startsWith('--out='))?.slice(6) ?? SOURCE;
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

const server = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' });
try {
  const { SHEETS, COLUMNS, cellsOf, cellSizeOf } = await server.ssrLoadModule('/src/pictures/cells.ts');
  const { fingerprintOf } = await server.ssrLoadModule('/tools/agent/pictures/fingerprint.ts');
  const { animalFor, speciesOf } = await server.ssrLoadModule('/tools/agent/pictures/views.ts');
  const { SPECIES_IDS } = await server.ssrLoadModule('/src/catalog/index.ts');
  for (const name of sheetsWanted) if (!SHEETS.includes(name)) throw new Error(`Unknown sheet ${name}, there are ${SHEETS.join(' ')}`);
  for (const name of speciesWanted) if (!SPECIES_IDS.includes(name)) throw new Error(`Unknown species ${name}`);
  const old = existsSync(`${SOURCE}/index.json`) ? JSON.parse(readFileSync(`${SOURCE}/index.json`, 'utf8')) : {};
  const index = {};
  const jobs = [];
  for (const sheet of SHEETS) {
    const there = existsSync(`${SOURCE}/${sheet}.webp`) ? old[sheet] ?? {} : {};
    index[sheet] = Object.fromEntries(cellsOf(sheet).map((cell) => [cell, fingerprintOf(sheet, cell)]));
    for (const [cell, print] of Object.entries(index[sheet])) {
      const chosen = words.includes('all') || (sheetsWanted.length + speciesWanted.length > 0
        && (sheetsWanted.length === 0 || sheetsWanted.includes(sheet)) && (speciesWanted.length === 0 || speciesWanted.includes(speciesOf(cell))));
      if (chosen || there[cell] !== print) jobs.push([sheet, cell]);
    }
  }
  const changed = SHEETS.filter((sheet) => jobs.some(([s]) => s === sheet) || JSON.stringify(Object.keys(old[sheet] ?? {})) !== JSON.stringify(Object.keys(index[sheet])));
  if (words.includes('check')) {
    for (const sheet of changed) console.log(`${sheet}: ${jobs.filter(([s]) => s === sheet).map(([, cell]) => cell).join(' ') || 'order of cells'}`);
    console.log(`${jobs.length} pictures to take`);
    process.exit(jobs.length + changed.length > 0 ? 1 : 0);
  }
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
    // A trial shows whatever has worked.
    if (out === SOURCE) process.exit(1);
    for (const [sheet, cells] of Object.entries(index)) for (const cell of Object.keys(cells)) if (!pictures.has(`${sheet}/${cell}`)) delete cells[cell];
  }

  mkdirSync(out, { recursive: true });
  let bytes = 0;
  await studio(async (page) => {
    for (const sheet of changed) {
      const cells = Object.keys(index[sheet]);
      const before = Object.keys(old[sheet] ?? {});
      const fresh = cells.flatMap((cell, i) => (pictures.has(`${sheet}/${cell}`) ? [[i, pictures.get(`${sheet}/${cell}`)]] : []));
      const moves = cells.flatMap((cell, i) => (pictures.has(`${sheet}/${cell}`) ? [] : [[before.indexOf(cell), i]]));
      const kept = moves.length > 0 ? { url: `data:image/webp;base64,${readFileSync(`${SOURCE}/${sheet}.webp`, 'base64')}`, moves } : null;
      const result = await page.evaluate((a) => window.studio.compose(...a), [cellSizeOf(sheet), COLUMNS, cells.length, fresh, kept, QUALITY]);
      const file = plainWebp(Buffer.from(result.split(',')[1], 'base64'));
      bytes += file.length;
      writeFileSync(`${out}/${sheet}.webp`, file);
    }
  });
  writeFileSync(`${out}/index.json`, `${JSON.stringify(index, null, 1)}\n`);
  console.log(`${pictures.size} pictures, ${changed.length} sheets with ${Math.round(bytes / 1024)} KB in ${((Date.now() - started) / 1000).toFixed(1)} s`);
} finally {
  await server.close();
}
