## Why

Die sechste bestellte Gruppe bringt acht Arten, die Kinder am Umriss sofort erkennen: Truthahn, Tukan, Schnabeltier, Axolotl, Walross, Ameisenbär, Gürteltier und Stinktier. Vier davon brauchen Körperteile, die es im Baukasten noch nicht gab (Lederschnabel, Kiemenbüschel und Flossensaum, Röhrenschnauze, Panzer mit Bändern).

## What Changes

- Acht neue Arten am Ende der Liste, in dieser Reihenfolge, mit den Nummern 90 bis 97 im Link; 255 bleibt frei.
- Neue Bauformen: `fanTail` und `wattles` (Truthahn), `toucanBeak` (Tukan), `leatherBill` (Schnabeltier), `gills`, `backSeam` und `finTail` (Axolotl), `longTusks` (Walross), `tubeMuzzle` (Ameisenbär), `shellBands` (Gürteltier).
- `paddleTail` (Biber) bekommt die Angaben `thick` und `scales`; ohne sie bleibt der Biber unverändert.
- Gruppen: Truthahn und Tukan „Vögel“, Walross „Wassertiere“, Axolotl „Reptilien und Frösche“, Schnabeltier, Gürteltier und Stinktier „Kleine Säugetiere“, Ameisenbär „Andere Säugetiere“.
- Teilebilder der Gruppe in `src/pictures/sheets/arrivals6/`.
- Drei Tests reißen mit 98 Arten und bleiben rot, weil ihre Behebung über diesen Change hinausgeht (siehe Design, „Offene Tests“).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `merkmalskatalog`: 98 Arten, acht neue Merkmalstabellen, sechste Gruppe der bestellten Arten
- `koerperform`: Erkennungsmerkmale der acht Arten
- `projektwissen`: neue Bauformen, Regeln und Fallstricke aus dieser Gruppe, Stand der Engpässe

## Impact

- `src/catalog/arrivals6.ts`, `src/catalog/build/{turkeys,toucans,platypuses,axolotls,walruses,anteaters,armadillos}.ts`, `build/beavers.ts`, `arrivalExtras.ts`, `types.ts`, `index.ts`, `quality.ts`, `src/share/animalLink.ts`
- `tools/agent/pictures/views.ts`, `tools/agent/crowd.mjs`, `src/pictures/sheets/arrivals6/`
- Tests: `tests/arrivals6.test.ts` neu; `animalLink`, `gallery`, `sections` um die neuen Arten ergänzt
- Die 90 vorhandenen Arten bleiben in beiden Modi unverändert (Fingerabdruck der Netze).
