# Neue Arten, Gruppe 5: Krabbe bis Biber

## Why

Die fünfte bestellte Gruppe (`docs/backlog.md`). Es gilt derselbe Maßstab wie in den Gruppen 1 bis 4: echte Maße zuerst, jede Art am schwarzen Umriss von der Seite und am Kopf sofort erkennbar, freundlich, in „Hohe Qualität“ wie in „Performance“.

## What Changes

- Acht neue Arten am Ende der Listen, Nummern 82 bis 89 im Link: Krabbe, Clownfisch, Velociraptor, Flugsaurier, Schimpanse, Wildschwein, Elch, Biber.
- Neue Bauformen, alle wiederverwendbar und in eigenen Dateien unter `src/catalog/build/`.
- Vorhandene Arten bleiben unverändert (Fingerabdruck der Netze in beiden Modi).
- Keine neuen Funktionen, keine Änderung der Bedienung, kein neues Speicher- oder Linkformat. Die Krabbe läuft deshalb vorwärts und nicht seitwärts: ein Seitwärtsgang wäre eine neue Gangart in `src/animation`.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `merkmalskatalog`: Merkmale der acht Arten, 90 Arten.
- `koerperform`: Erkennbarkeit der acht Arten, Scheren und Schreitbeine der Krabbe, Binden des Clownfischs, Flughaut des Flugsauriers an fremden Körpern.
- `projektwissen`: neue Bauformen, Fallstricke, Stand der Engstellen, zwei Tests mit zufälligen Wesen.

## Impact

Neu: `src/catalog/arrivals5.ts`, `src/catalog/build/{crabs,reefFish,raptors,pterosaurs,moose,beavers}.ts`, `tests/arrivals5.test.ts`, `src/pictures/sheets/arrivals5/`. Geändert: `src/catalog/types.ts` (`ARRIVAL_IDS`), `index.ts`, `arrivalExtras.ts`, `quality.ts`, `build/apes.ts` (neue Form `chimpHead`), `build/spiders.ts` (drei Namen exportiert), `src/share/animalLink.ts` (Nummern), `tools/agent/crowd.mjs`, `tools/agent/pictures/views.ts`, Listen in `tests/gallery.test.ts` und `tests/animalLink.test.ts`.
