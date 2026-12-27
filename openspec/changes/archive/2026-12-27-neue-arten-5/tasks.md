## 1. Grundlagen

- [x] 1.1 Fingerabdruck aller 82 Netze vor der Arbeit sichern
- [x] 1.2 `ARRIVAL_IDS`, Nummern 82 bis 89 im Link, `arrivals5.ts`, Einträge in `arrivalExtras.ts`
- [x] 1.3 Bauformen: `build/crabs.ts`, `build/reefFish.ts`, `build/raptors.ts`, `build/pterosaurs.ts`, `build/moose.ts`, `build/beavers.ts`, `chimpHead` in `build/apes.ts`

## 2. Arten

- [x] 2.1 Krabbe, Clownfisch, Velociraptor, Flugsaurier
- [x] 2.2 Schimpanse, Wildschwein, Elch, Biber
- [x] 2.3 Haare und Zungen, kurze Beschreibungen, Gruppen
- [x] 2.4 Maße der echten Tiere gegen das Modell messen, umbauen, erneut messen
- [x] 2.5 Einordnung in `QUALITY_ORDER` nach ehrlicher Einschätzung

## 3. Prüfung

- [x] 3.1 Schnelle Tests (`tests/arrivals5.test.ts`), angepasste Listen in `gallery` und `animalLink`
- [x] 3.2 Seite, schräg, vorn, Kopf in beiden Modi, 2D-Modus, Pausenbild angesehen und nachgebessert
- [x] 3.3 Bewegungen als Bildfolgen (Gehen, Schwimmen, Fliegen, Rennen, Galopp), sechzehn Mischungen, Kinder über `breed()`, Teilen per Link
- [x] 3.4 Bilder der Teileauswahl erzeugt und angesehen
- [x] 3.5 Fingerabdruck der 82 vorhandenen Arten unverändert, Budget und Rechenzeit gemessen
- [x] 3.6 Schritte von `tools/agent/check.sh` (gegen einen eigenen Build)
- [x] 3.7 Die drei Zufallstests (`posture` wildes Ziehen, `potato` Stand auf jedem tragenden Bein, `species` Mischungen) an der Ursache behoben: `src/animation/fit.ts`, `src/potato/poser.ts`, `src/skeleton/build.ts`; je eine Zufallsprobe vorher und nachher im Design
- [x] 3.8 Nach dem Review: Kopf des Schimpansen dunkel mit heller Maske, Binden des Clownfischs als glatte Manschetten (`bandLens`), Augenstiele der Krabbe in „Performance“ getrennt
