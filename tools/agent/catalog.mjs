// Writes the species tables of the catalogue as delta spec of a change; only species whose table or group differs from the main spec.
// node tools/agent/catalog.mjs <change>   (overwrites everything from the first "Merkmale" on, keeps what stands before it)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { createServer } from 'vite';
const ROWS = [['Vorderbeine', 'legFrontLeft'], ['Hinterbeine', 'legHindLeft'], ['Vorderfüße', 'footFrontLeft'], ['Hinterfüße', 'footHindLeft'], ['Schwanz', 'tail'], ['Rüssel/Nase', 'nose'], ['Schnauze/Mund', 'mouth'], ['Augen', 'eyes'], ['Ohren', 'earLeft'], ['Brust', 'chest'], ['Bauch', 'belly'], ['Po', 'rump'], ['Kopf', 'head'], ['Hörner', 'horns'], ['Flügel', 'wings'], ['Kopfhaare', 'hairHead'], ['Gesichtshaare', 'hairFace'], ['Augenbrauen', 'hairBrows'], ['Armhaare', 'hairArms'], ['Beinhaare', 'hairLegs'], ['Bauchhaare', 'hairBelly'], ['Po-Haare', 'hairRump'], ['Schwanzhaare', 'hairTail'], ['Zunge', 'tongue']];
const blocks = (text) => text.split(/^(?=### Requirement: )/m).slice(1).map((b) => b.trim());
const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom', logLevel: 'error' });
const { catalog } = await server.ssrLoadModule('/src/catalog/index.ts');
await server.close();
const main = blocks(readFileSync('openspec/specs/merkmalskatalog/spec.md', 'utf8'));
const [added, modified] = [[], []];
for (const [id, { label, group, stance, parts }] of Object.entries(catalog)) {
  const title = id === 'elephant' ? 'Merkmale des Elefanten' : id === 'dog' ? 'Merkmale des Hundes' : `Merkmale: ${label}`;
  const rows = ROWS.map(([name, slot]) => { const { form, surface, motion } = parts[slot].traits; return `| ${name} | ${form} | ${surface} | ${motion} |`; });
  const old = main.find((b) => b.startsWith(`### Requirement: ${title}\n`));
  if (!old) added.push(`### Requirement: ${title}\nDer Katalog MUST die Art „${label}“ (Gruppe „${group}“, steht natürlich auf ${stance === 2 ? 'zwei' : 'vier'} Beinen) mit allen Körperstellen beschreiben.\n\n#### Scenario: ${label} vollständig beschrieben\n- **WHEN** die Merkmale von „${label}“ abgefragt werden\n- **THEN** gelten diese Werte:\n\n| Körperstelle | Form | Oberfläche | Bewegung |\n|---|---|---|---|\n${rows.join('\n')}`);
  else {
    const now = old.replace(/\(Gruppe „[^“]*“/, `(Gruppe „${group}“`).replace(/(\|---\|---\|---\|---\|\n)[\s\S]*?(?=\n\n|$)/, `$1${rows.join('\n')}`);
    if (now !== old) modified.push(now);
  }
}
const path = `openspec/changes/${process.argv[2]}/specs/merkmalskatalog/spec.md`;
mkdirSync(path.replace(/\/spec\.md$/, ''), { recursive: true });
const before = existsSync(path) ? blocks(readFileSync(path, 'utf8')) : [];
const own = before.filter((b) => !b.startsWith('### Requirement: Merkmale'));
const known = new Set(main.map((b) => b.split('\n')[0]));
for (const b of own.reverse()) (known.has(b.split('\n')[0]) ? modified : added).unshift(b.replace(/\n+## .*$/s, ''));
writeFileSync(path, [['ADDED', added], ['MODIFIED', modified]].filter(([, list]) => list.length).map(([kind, list]) => `## ${kind} Requirements\n\n${list.join('\n\n')}\n`).join('\n'));
console.log(`${path}: ${added.length} added, ${modified.length} modified`);
