# Auswahl für viele Arten

## Why

Das Spiel wächst von 58 auf 112 Arten. Die Sammelbilder der Teileauswahl stoßen an ihre Grenzen und ändern sich mit jeder neuen Gruppe fast alle, 112 Kästen in einer Reihe sind zu viel zum Wischen, und die Tierlisten bestehen nur aus Text. Dieselbe Teileliste soll bald auch im Modus „Kartoffel“ dienen.

## What Changes

- Die Bilder der Auswahl liegen in kleinen Dateien zu je acht Arten. Geladen wird nur, was höchstens eine Bildschirmbreite entfernt ist; was weit weg ist, gibt sein Bild wieder her. Eine neue Gruppe bringt nur einen neuen Ordner.
- Die Teileauswahl ist nach Tiergruppen gegliedert. Runde Schaltflächen mit einem Tierbild springen zur Gruppe, eine eckige mit Haken führt zum gewählten Teil zurück. Jede Stelle merkt sich ihren Ort.
- „Tiere“ und „Tier aussuchen“ beim Paaren zeigen dieselbe Liste mit Tiersymbolen nach Gruppen.
- Die Modellübersicht zeichnet nur Modelle in der Nähe des sichtbaren Bereichs und hält fertige Bilder komprimiert.
- Die Leiste der Auswahl ist bei 844 × 390 wieder höchstens 200 Pixel hoch.
- Ein Werkzeug baut das Spiel mit 54 erfundenen Arten außerhalb des Projekts, um Engstellen zu messen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `tierbaukasten`: Auswahl nach Gruppen, Laden der Bilder, Platz für das Tier.
- `modell-uebersicht`: nur Sichtbares wird gezeichnet.
- `paarungsmodus`: Auswahl eines anderen Tieres mit Symbolen.
- `projektwissen`: Ablage der Bilder, Schritte bei neuen Arten, wiederverwendbare Liste, Messwerkzeug.

## Impact

Neu: `src/app/groupedList.ts`, `src/app/animalList.ts`, `src/app/sections.ts`, `src/pictures/groups.ts`, `tools/agent/crowd.mjs`, `tests/sections.test.ts`. Geändert: `src/pictures/` (Ablage in Ordnern je Achtergruppe), `src/app/` (`partPictures.ts`, `app.ts`, `breeding.ts`, `gallery.ts`, `labels.ts`, `style.css`), `index.html`, `tools/agent/pictures.mjs`, `bars.mjs`. Katalog, Skelett, Vermaschung, Animation, Speicherformat und Links bleiben unverändert.
