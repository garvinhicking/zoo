# Bilder in der Auswahl der Körperteile

## Why

Die waagerecht scrollbare Auswahl zeigt bei einem gewählten Punkt nur Text. Mit Bildern sieht der Nutzer sofort, von welchem Tier ein Teil stammt und wie es aussieht.

## What Changes

- Über jeder Box der Auswahl steht das Symbolbild des jeweiligen Tieres neben seinem Namen.
- In der Box ist das zugehörige Körperteil dieses Tieres als statisches Bild abgebildet, darunter oder daneben die Beschreibung. Hat die Art dort nichts, steht dort ein durchgestrichener Kreis.
- Beides gilt für alle 42 Arten und alle 29 Körperstellen. Links und Rechts teilen sich Bilder, ebenso alle vier Füße.
- Symbole und Bilder entstehen vorab mit dem echten Rendering aus den eigenen Modellen: das Teil groß und in Farbe, der Rest des Tieres blass, ein ruhiger Hintergrund für alle.
- 24 komprimierte Sammelbilder mit zusammen gut 1,2 MB. Die Seite lädt eines erst, wenn die Körperstelle gewählt wird. Ohne Bilder bleibt die Auswahl voll bedienbar, und nichts verspringt.
- `tools/agent/pictures.mjs` erzeugt fehlende und veraltete Bilder in Sekunden, alle in unter einer Minute. Ein Unit-Test meldet, wenn Bilder nicht mehr zu den Modellen passen.
- Die Leiste der Auswahl ist im Querformat neu geordnet, damit sie trotz der Bilder möglichst wenig vom Tier verdeckt.

## Capabilities

### Modified Capabilities
- `tierbaukasten`: Tiersymbol und Bild des Körperteils in der Auswahl.
- `projektwissen`: Wann und wie die Bilder neu entstehen.

## Impact

`src/pictures/`, `src/app/partPictures.ts`, `src/app/app.ts`, `src/app/style.css`, `tools/agent/pictures.mjs`, `tests/pictures.test.ts`, eine Ergänzung in `tests/smoke.mjs`. Keine neue Abhängigkeit, keine Änderung an Speicherformat und Links. `modell-qualitaet` und neue Arten erzeugen die Bilder danach neu.
