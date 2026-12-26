# Neue Arten, Gruppe 2: Gorilla bis Orca

## Why

Die zweite von acht bestellten Gruppen (`docs/backlog.md`). Es gilt derselbe Maßstab wie in Gruppe 1 und in den Qualitätsrunden: echte Maße zuerst, jede Art am schwarzen Umriss von der Seite und am Kopf erkennbar, freundlich, in „Hohe Qualität“ wie in „Performance“.

## What Changes

- Acht neue Arten am Ende der Listen, Nummern 58 bis 65 im Link: Gorilla, Papagei (Ara), Gepard, Eichhörnchen, Esel, Waschbär, Buckelwal, Orca.
- Neue Bauformen, alle wiederverwendbar: Affenkopf mit Scheitel und Brauenwulst und flache Affennase (`apeHead`, `apeNose`), Kletterfuß, langer Federschwanz und dreifarbige Flügel (`climbFoot`, `longTail`, `bandedWings`), Walkopf, Walmaul mit Barten oder Zähnen, Blasloch, Brustflosse und Rückenfinne (`whaleHead`, `whaleMouth`, `blowhole`, `whaleFin`, `backFin`), Zeichnungen als Details auf der Haut (`ringsAlong`, `spot`, `faceLine`), Pinselohr (`brushEar`).
- Zeichnungen, die in „Performance“ scharf bleiben müssen (Ringe am Schwanz, Maske des Waschbären, Augenfleck des Orcas, Gesichtsfeld des Aras, Tränenstreifen des Gepards), sind geschlossene Details über der Haut statt Farben der Haut.
- Schulterkreuz des Esels und Kehlfurchen des Buckelwals sind feine Haare (`fine`), die auf der Haut liegen.
- Vorhandene Arten bleiben unverändert (Fingerabdruck aller 58 Netze in beiden Modi geprüft). Gemeinsamer Code unter `src/skeleton`, `src/mesh`, `src/animation` und `src/app` wurde nicht geändert.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `merkmalskatalog`: Merkmale der acht Arten, 66 Arten.
- `koerperform`: Erkennbarkeit der acht Arten, scharfe Zeichnungen in beiden Modi.
- `projektwissen`: neue Bauformen, Fallstricke, Stand der Engstellen.

## Impact

Neu: `src/catalog/arrivals2.ts`, `build/apes.ts`, `build/parrots.ts`, `build/whales.ts`, `build/marks.ts`, `tests/arrivals2.test.ts`, `src/pictures/sheets/arrivals2/`. Geändert: `src/catalog/types.ts` (`ARRIVAL_IDS`), `index.ts`, `arrivalExtras.ts`, `quality.ts`, `src/share/animalLink.ts` (Nummern), `tools/agent/crowd.mjs` (acht Namen weniger), fünf Tests (Listen in `animalLink`, `gallery`, `arrivals1`; Startwert in `posture`; eine Grenze in `motion`, beide begründet im Design). Kein neues Speicher- oder Linkformat, keine Änderung der Bedienung.
