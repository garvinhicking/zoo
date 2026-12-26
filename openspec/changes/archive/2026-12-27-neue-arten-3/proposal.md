# Neue Arten, Gruppe 3: Robbe bis Hamster

## Why

Die dritte bestellte Gruppe (`docs/backlog.md`). Es gilt derselbe Maßstab wie in den Gruppen 1 und 2 und in den Qualitätsrunden: echte Maße zuerst, jede Art am schwarzen Umriss von der Seite und am Kopf sofort erkennbar, freundlich, in „Hohe Qualität“ wie in „Performance“.

## What Changes

- Acht neue Arten am Ende der Listen, Nummern 66 bis 73 im Link: Robbe, Faultier, Otter, Roter Panda, Biene, Marienkäfer, Meerschweinchen, Hamster.
- Neue Bauformen, alle wiederverwendbar: Robbenflosse mit zwei Knochen, Fächer aus zwei Hinterflossen und Pfote mit Schwimmhaut (`flipper`, `flipperTail`, `webPaw` in `build/swimmers.ts`); Blütenblatt-Ohr und Krallenfuß mit drei großen Krallen (`petalEar`, `clawFoot` in `build/rodents.ts`); vier klare Flügel, Deckflügel mit Punkten und Naht über klaren Flügeln, Hinterleib mit scharfen Streifen, Zierbeine, Stachel, kleiner Rüssel (`clearWings`, `shellWings`, `abdomen`, `spareLegs`, `sting`, `sipNose` in `build/bugs.ts`).
- Die Robbe hat keine tragenden Beine und Flossen mit zwei Knochen. Damit liegt sie an Land auf dem Bauch und robbt wie die Schlange, im Wasser schwimmt sie. Dafür war keine Änderung an der Bewegung nötig.
- Der Marienkäfer klappt beim Fliegen die Deckflügel auf, darunter erscheinen klare Flügel. Das leistet allein die vorhandene Faltung der Flügel.
- Runde, glatte Details (Kuppel und Punkte des Marienkäfers, Streifen der Biene) sind Blätter (`sheet`) mit eigenem Gitter und bleiben deshalb auch in „Performance“ rund und scharf.
- Eine Korrektur in gemeinsamem Code: Eine Nase, deren Ansatz weit vor oder über allen Formen des Gesichts schwebt, setzt sich auf die nächste Haut (`landOn` in `src/skeleton/build.ts`). Der Mangel war alt (Walmaul am Hühnerkopf) und trat durch die neuen Mischungen der Zufallstests zutage. Alle 66 vorhandenen Arten bleiben unverändert (Fingerabdruck der Netze in beiden Modi geprüft).
- `src/potato`, `src/app`, `src/animation`, `src/render` und `src/mesh` wurden nicht geändert.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `merkmalskatalog`: Merkmale der acht Arten, 74 Arten.
- `koerperform`: Erkennbarkeit der acht Arten, Robben an Land und im Wasser, Deckflügel, schwebende Nasen.
- `projektwissen`: neue Bauformen, Fallstricke, Stand der Engstellen.

## Impact

Neu: `src/catalog/arrivals3.ts`, `build/swimmers.ts`, `build/rodents.ts`, `build/bugs.ts`, `tests/arrivals3.test.ts`, `src/pictures/sheets/arrivals3/`. Geändert: `src/catalog/types.ts` (`ARRIVAL_IDS`), `index.ts`, `arrivalExtras.ts`, `quality.ts`, `src/share/animalLink.ts` (Nummern), `src/skeleton/build.ts` (`landOn`), `tools/agent/crowd.mjs` (acht Namen weniger), `tools/agent/pictures/views.ts` (Marienkäfer ohne eigenes Nasenbild), drei Tests (Listen in `animalLink` und `gallery`; zwei Grenzen in `posture`, begründet im Design). Ein Test der Kartoffel-Werkstatt riss an einem neu gezogenen Zufallswesen; das wird in `src/potato` getrennt gelöst (siehe Design). Kein neues Speicher- oder Linkformat, keine Änderung der Bedienung.
