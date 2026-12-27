// Shows animals beside what `planOfAnimal` makes of them for the workshop (run `npx vite build` first).
// node tools/agent/bench.mjs <out.png> <performance|highQuality> <case>... [--columns=4] [--keep=<folder>]
// case: a species, 'species|selection as JSON|shaping as JSON' as for photo.mjs, or @file.json with [{ name, selection, shaping }]
// Each cell shows the animal on the left and the creature on the right; the label names what the game says is lost.
import { execFile } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { resolve } from 'node:path';
import { promisify } from 'node:util';
import { createServer } from 'vite';

const here = process.cwd();
const root = new URL('../..', import.meta.url).pathname;
process.chdir(root);
const run = promisify(execFile);
const args = process.argv.slice(2);
const option = (name, fallback) => args.find((a) => a.startsWith(`--${name}=`))?.slice(name.length + 3) ?? fallback;
const [out, mode, ...words] = args.filter((a) => !a.startsWith('--'));
const folder = option('keep', '') ? resolve(here, option('keep', '')) : mkdtempSync(`${tmpdir()}/bench-`);
mkdirSync(folder, { recursive: true });
const PHOTOS = 4;

const server = await createServer({ server: { port: 0, host: '127.0.0.1', hmr: false, watch: null }, logLevel: 'error' });
let cases;
try {
  const { planOfAnimal } = await server.ssrLoadModule('/src/potato/fromAnimal.ts');
  const { uniformSelection } = await server.ssrLoadModule('/src/catalog/index.ts');
  cases = words.flatMap((word) => {
    if (word.startsWith('@')) return JSON.parse(readFileSync(resolve(here, word.slice(1)), 'utf8'));
    const [base, selection = '', shaping = ''] = word.split('|');
    return [{ name: word === base ? base : `${base}+`, selection: { ...uniformSelection(base), ...JSON.parse(selection || '{}') }, shaping: { removed: [], sizes: {}, ...JSON.parse(shaping || '{}') } }];
  }).map((one, i) => {
    const { plan, lost } = planOfAnimal(one);
    const file = `${folder}/c${i}.json`;
    writeFileSync(file, JSON.stringify(plan));
    return { ...one, file, lost };
  });
} finally {
  await server.close();
}
const look = mode === 'highQuality' ? 'HQ' : 'P';
const jobs = cases.map(({ selection, shaping }) => `elephant|${JSON.stringify(selection)}|${JSON.stringify(shaping)}|0.85|1.4|${option('zoom', '0.8')}|stand`);
const chunks = Array.from({ length: PHOTOS }, (_, p) => jobs.filter((_, i) => i % PHOTOS === p));
const told = [];
await Promise.all([
  ...chunks.map((chunk, p) => chunk.length > 0 && run('node', ['tools/agent/photo.mjs', `${folder}/a${p}`, mode, '420', '340', ...chunk], { maxBuffer: 1 << 24 }).then(({ stdout }) => told.push(stdout.trim()))),
  run('node', ['tools/agent/potato.mjs', ...cases.map(({ file }) => file), '--joint=soft', `--look=${mode}`, `--out=${folder}`, '--size=420x340', '--times=0.6'], { maxBuffer: 1 << 24 }).then(({ stdout }) => told.push(stdout.split('\n').slice(-2).join(' ')), (error) => told.push(String(error.stderr ?? error).slice(0, 800))),
]);
const cells = cases.flatMap(({ name, lost }, i) => [`${folder}/a${i % PHOTOS}-${Math.floor(i / PHOTOS)}.png`, `${folder}/c${i}-soft-${look}-stand-0.png`, `${name}${lost.length > 0 ? ` | ${lost.join(' ')}` : ''}`]);
const PY = `
import sys; from PIL import Image, ImageDraw
o, c, rest = sys.argv[1], int(sys.argv[2]), sys.argv[3:]
cells = list(zip(rest[0::3], rest[1::3], rest[2::3])); w, h = 300, 243
sheet = Image.new('RGB', (c * (2 * w + 6), (h + 14) * ((len(cells) + c - 1) // c)), 'white'); draw = ImageDraw.Draw(sheet)
for i, (a, b, label) in enumerate(cells):
    x, y = (2 * w + 6) * (i % c), (h + 14) * (i // c)
    for k, f in enumerate((a, b)):
        try: sheet.paste(Image.open(f).convert('RGB').resize((w, h), Image.LANCZOS), (x + k * w, y + 14))
        except Exception as e: draw.text((x + k * w + 4, y + 40), 'missing', fill='red')
    draw.text((x + 3, y + 2), label[:95], fill='black')
sheet.save(o)
`;
writeFileSync(`${folder}/sheet.py`, PY);
await run('uv', ['run', '-q', '--no-project', '--with', 'pillow', 'python', `${folder}/sheet.py`, resolve(here, out), option('columns', '3'), ...cells]);
console.log(told.filter(Boolean).join('\n').slice(0, 1500));
console.log(`${cases.length} pairs in ${resolve(here, out)}`);
