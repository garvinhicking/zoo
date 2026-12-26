# Modelle nach Qualität ordnen und die schwächsten verbessern

## Why

Der Nutzer möchte sehen, welche Modelle gut und welche unrealistisch aussehen, und die schwächsten gezielt verbessern lassen.

## What Changes

- Review der Seitenansichten aller Arten ergibt eine Rangfolge von „am besten aussehend“ zu „am schlechtesten aussehend“, also am wenigsten realistisch.
- Das Dropdown der Übersichtsseite bekommt die Reihenfolge „nach Qualität“.
- Die 10 schlechtesten Modelle (Goldfisch, Hai, Frosch, Pinguin, Delfin, Adler, Huhn, Nilpferd, Katze, Greif) gehen an Fable zur Optimierung. Danach wird die Rangfolge neu bewertet.
- Verbessert werden die Bauformen, nicht einzelne Zahlen: eigene Flossen und Fischschwänze, hochrückige Fischkörper, Flügel aus gestuften Federn oder Flughaut, die im Stand gefaltet am Körper liegen und beim Fliegen aufgehen, Hakenschnabel, breites Froschmaul, unterständiges Haimaul, Kastenmaul, kurzes Katzengesicht, gefaltete Froschbeine in Hockstellung, feuchte Haut.
- Davon profitieren auch Strauß, Pegasus und Drache (Flügel) sowie alle Mischungen mit diesen Teilen.

## Vorschläge für die Umsetzung

- Die Rangfolge liegt als Daten im Katalog. Ein Test prüft, dass jede Art genau einmal vorkommt.
- Vorher-Nachher-Bilder dienen nur dem Review und werden nicht ausgeliefert.

## Capabilities

### Modified Capabilities
- `modell-uebersicht`: Reihenfolge nach Qualität.
- `merkmalskatalog`: Verbesserte Merkmale der 10 schwächsten Arten und der mitgezogenen Arten, soweit sich Angaben ändern.
- `koerperform`: Erkennbarkeit der Arten in der Seitenansicht, Flügel und Flossen als eigene Bauformen.
- `tieranimation`: Flügel liegen im Stand gefaltet am Körper und öffnen sich für Flug, Sprung und Sturz.
- `projektwissen`: Regeln für Flügel, Flossen, gefaltete Beine und Rangfolge.

## Impact

`src/catalog/` (neue Bauformen `build/fins.ts`, `build/wings.ts`, Rangfolge `quality.ts`), `src/mesh/details.ts`, `src/skeleton/build.ts`, `src/animation/poser.ts` und `figure.ts`, `src/render/materials.ts`, Übersichtsseite, Bilder der Teileauswahl. Reihenfolge: `docs/backlog.md`. Setzt `modell-uebersicht` voraus.
