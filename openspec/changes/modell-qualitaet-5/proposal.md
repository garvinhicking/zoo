# Fünfte Qualitätsrunde: zehn schwächste Arten, runde Flügel, Ohren und Maulrand in „Performance“

## Why

Das Review der vierten Runde (`review.md` im archivierten Change `modell-qualitaet-4`, Abschnitte 3 und 4) nennt zehn Arten, die man am schwarzen Umriss nicht sicher erkennt: Eule, Schmetterling, Nashorn, Maus, Nilpferd, Hummer, Adler, Delfin, Mensch und Stegosaurus. Dazu sind Federflügel flache, eckige Platten, die Ohren der Pferde verschmelzen in „Performance“ zu einem Block, und Zebra und Pinguin zeigen dort einen roten Rand am Maul.

## What Changes

- **Zehn Arten grundsätzlich überarbeitet**, an Proportion und Aufbau statt an Einzelwerten: Eule mit vortretendem Gesicht und Schleier bis um die Kopfseiten; Schmetterling mit dunklem Insektenkörper, abgesetztem flaumigem Kopf, kleinen Augen mit Glanzpunkt und langem Hinterleib; Nashorn mit tief hängender Tonne, schwerem gesenktem Kopf, zwei großen Hörnern und Hautfalten; Maus als kleines Ei mit rundem Rücken, runden Scheibenohren und dünnem Fadenschwanz; Nilpferd mit tiefer, stumpfer Kastenschnauze, die vorn am höchsten ist, und Augen und Ohren auf Höckern; Hummer mit kurzem, dickem Panzer und abgesetztem Hinterleib; Adler mit Wulst über den Augen und kräftigem Hakenschnabel; Delfin als dicke Spindel mit abgesetztem Schnabel und großer Fluke; Mensch mit rundem Kopf, tiefem Brustkorb und mattem Hemd; Stegosaurus mit zwei Reihen großer Platten und höchstem Punkt über der Hüfte.
- **Federflügel** in der gemeinsamen Bauform: gerundete Wurzel und Spitze, gewölbte Fläche, gestaffelte Schwungfedern, kein sichtbares Gestänge mehr, eng anliegende Faltung. Betrifft Adler, Eule, Huhn, Pfau, Flamingo, Strauß, Greif und Pegasus. Der Pegasus trägt fast reines Weiß. Die Flosse des Pinguins ist ein gerundetes Paddel.
- **Ohren der Pferde** (Pferd, Zebra, Einhorn, Pegasus) stehen weiter auseinander und bleiben in „Performance“ zwei Ohren. Hase und Fuchs wurden geprüft und bleiben: Ihre Ohren sind getrennt und überdecken sich nur von der Seite.
- **Maulrand**: neue wahlfreie Angabe `JawDef.lip` für die Breite des gefärbten Lippenrands; Zebra und Pinguin schalten ihn ab. Der Pinguin trägt einen schlanken Schnabel aus Details, der in „Performance“ nicht mehr ausfranst.
- Neue Bauteile: Ohrstil `saucer`, Schwanzstil `thread`, schweres Maul `heavy`, Glanzpunkt im Auge `EyeDef.glint`.
- Keine neuen Arten, keine neuen Funktionen, keine Änderung an Bedienung, Speicher- und Linkformat. `QUALITY_ORDER` und `SPECIES_CODES` bleiben.

## Capabilities

### Modified Capabilities
- `merkmalskatalog`: geänderte Merkmale der zehn Arten.
- `koerperform`: Erkennbarkeit der zehn Arten, runde Federflügel, getrennte Pferdeohren, kein roter Maulrand bei Zebra und Pinguin.
- `projektwissen`: Regeln für Federflügel, Lippenrand, dünne Teile als Details, Prüfungen, die auf Formänderungen empfindlich reagieren.

## Impact

`src/catalog/species.ts`, `newcomers.ts`, `types.ts`, `build/wings.ts`, `build/head.ts`, `build/body.ts`, `build/fins.ts`, `src/skeleton/build.ts`, `src/mesh/field.ts` (Lippenrand), `src/mesh/details.ts` (Glanzpunkt), `tests/posture.test.ts`, `tests/fixtures/poses.json`, die Bilder der Teileauswahl. Keine Änderung in `src/render` und `src/app`.
