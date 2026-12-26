// The game with 112 species, to find out in time what gets too tight: 54 made-up ones are copies of real ones under
// the names that are still to come. They only exist in a build outside of the project, never in the game.
// node tools/agent/crowd.mjs <folder>     -> <folder>/sheets and <folder>/dist (use with ZOO_DIST)
import { existsSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { relative, resolve } from 'node:path';
import { build } from 'vite';

const root = new URL('../..', import.meta.url).pathname;
const [S, H, A, V, R, W, D, , I] = ['Säugetiere', 'Huftiere', 'Menschen und Affen', 'Vögel', 'Reptilien und Frösche', 'Wassertiere', 'Dinosaurier', 'Fabelwesen', 'Insekten und Krebse'];
const NAMES = [
  ['Gorilla', A, 'monkey'], ['Papagei', V, 'eagle'], ['Gepard', S, 'tiger'], ['Eichhörnchen', S, 'mouse'], ['Esel', H, 'horse'], ['Waschbär', S, 'bear'], ['Buckelwal', W, 'dolphin'], ['Orca', W, 'shark'],
  ['Robbe', W, 'dolphin'], ['Faultier', S, 'koala'], ['Otter', S, 'meerkat'], ['Roter Panda', S, 'fox'], ['Biene', I, 'butterfly'], ['Marienkäfer', I, 'butterfly'], ['Meerschweinchen', S, 'hedgehog'], ['Hamster', S, 'mouse'],
  ['Lama', H, 'camel'], ['Leopard', S, 'tiger'], ['Schwarzer Panther', S, 'lion'], ['Fledermaus', S, 'mouse'], ['Seepferdchen', W, 'goldfish'], ['Schwan', V, 'duck'], ['Schnecke', I, 'snake'], ['Spinne', I, 'lobster'],
  ['Krabbe', I, 'lobster'], ['Clownfisch', W, 'goldfish'], ['Velociraptor', D, 'trex'], ['Flugsaurier', D, 'dragon'], ['Schimpanse', A, 'monkey'], ['Wildschwein', H, 'pig'], ['Elch', H, 'deer'], ['Biber', S, 'wombat'],
  ['Truthahn', V, 'peacock'], ['Tukan', V, 'eagle'], ['Schnabeltier', S, 'duck'], ['Axolotl', R, 'chameleon'], ['Walross', W, 'hippo'], ['Ameisenbär', S, 'bear'], ['Gürteltier', S, 'hedgehog'], ['Stinktier', S, 'fox'],
  ['Pelikan', V, 'flamingo'], ['Lemur (Katta)', A, 'monkey'], ['Qualle', W, 'octopus'], ['Rochen', W, 'shark'], ['Hammerhai', W, 'shark'], ['Kugelfisch', W, 'goldfish'], ['Libelle', I, 'butterfly'], ['Skorpion', I, 'lobster'],
  ['Hyäne', S, 'wolf'], ['Bison', H, 'cow'], ['Stachelschwein', S, 'hedgehog'], ['Tapir', H, 'pig'], ['Warzenschwein', H, 'pig'], ['Kiwi', V, 'ostrich'],
];
const id = (i) => `crowd${i + 1}`;

/** Vite plugin that adds the copies. `sheets` is the folder of their pictures. */
export function crowd(sheets) {
  const change = (code, from, to) => {
    if (code.search(from) < 0) throw new Error(`crowd.mjs no longer fits the code, ${from} is missing`);
    return code.replace(from, to);
  };
  return {
    name: 'crowd', enforce: 'pre',
    transform(code, file) {
      if (file.endsWith('/src/catalog/types.ts')) return change(code, /(ARRIVAL_IDS = \[[^\]]*)\]/, `$1${NAMES.map((_, i) => `'${id(i)}'`).join(', ')}]`);
      if (file.endsWith('/src/catalog/index.ts')) {
        return change(code, /export function uniformSelection/, `const originals: any = catalog;\n${JSON.stringify(NAMES)}.forEach(([label, group, like], i) => { originals['crowd' + (i + 1)] = { ...originals[like], label, group }; });\nexport function uniformSelection`);
      }
      if (file.endsWith('/src/share/animalLink.ts')) return change(code, /(SPECIES_CODES: [^=]*= \{)/, `$1${NAMES.map((_, i) => `${id(i)}: ${255 - i}`).join(', ')},`);
      if (file.endsWith('/src/app/partPictures.ts')) return code.replaceAll('../pictures/sheets/', `${relative(`${root}/src/app`, resolve(sheets))}/`);
      return undefined;
    },
  };
}

if (process.argv[1] === new URL(import.meta.url).pathname) {
  const folder = resolve(process.argv[2]);
  const sheets = `${folder}/sheets`;
  if (!existsSync(sheets)) execFileSync('node', [`${root}/tools/agent/pictures.mjs`, 'all', '--crowd', `--out=${sheets}`], { stdio: 'inherit' });
  await build({ root, configFile: `${root}/vite.config.ts`, plugins: [crowd(sheets)], worker: { format: 'iife', plugins: () => [crowd(sheets)] }, build: { outDir: `${folder}/dist`, emptyOutDir: true }, logLevel: 'warn' });
  console.log(`${folder}/dist`);
}
