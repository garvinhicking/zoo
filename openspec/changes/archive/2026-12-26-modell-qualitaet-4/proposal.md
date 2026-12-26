# Vierte Qualitätsrunde: Pferdekopf, Raubkatzenkopf, sechs weitere Arten, Farbgrenzen

## Why

Das Review der dritten Runde (`review.md` im archivierten Change `modell-qualitaet-3`, Abschnitte 3 und 4) nennt als wichtigsten Befund, dass viele Säugetiere denselben Schnauzenkopf teilen: Pferd, Zebra, Einhorn und Pegasus tragen einen waagrechten Hundekopf mit langer Maulspalte, Löwe, Tiger und Katze unterscheiden sich fast nur in der Farbe. Dazu fehlen Panda, Affe, Pinguin, Eule, Schmetterling und Pegasus ihre bekanntesten Merkmale, und im Modus „Performance“ sind Farbgrenzen verwaschen.

## What Changes

- **Pferdekopf** als eigene Bauform (`horseHead`, `softMouth`, Nasenstil `flared`): tiefe Ganasche, gerade Nasenlinie, kurzes weiches Maul mit Nüstern, Kopf schräg nach unten an einem kräftigen gebogenen Hals. Pferd, Zebra, Einhorn und Pegasus unterscheiden sich in Kopfgröße, Neigung, Hals und Ohren. Das Zebra trägt im Gesicht schmale Streifen quer zur Nasenlinie (neues Muster `bars`) und ein dunkles Maul.
- **Raubkatzenkopf** als eigene Bauform (`catMouth`, Ohrstil `triangle`, Mähnenwuchs `ruff`): kurze breite Schnauze mit Nasenrücken, flacher Nase, Schnurrhaarpolstern und kleinem Kinn, Augen nach vorn. Löwe kastig mit Mähne rund ums Gesicht, Tiger schwer und breit mit weißen Wangen, Katze klein und rund mit spitzen Ohren.
- **Panda** mit rundem Kopf, schwarzen Augenflecken und scharfen Farbgrenzen. **Affe** mit kleineren flachen Ohren und offenem Gesicht. **Pinguin** mit abgesetztem Kopf, seitlich anliegender Paddelflosse, scharfer Zeichnung und orangen Schwimmfüßen. **Eule** gedrungen mit großem rundem Kopf, Gesichtsschleier und größeren Augen. **Schmetterling** mit kleinem hellbraunem Körper unter doppelt so großen Flügeln. **Pegasus** mit großen Federflügeln.
- Neue wahlfreie Angaben: Kopfneigung `HeadDef.tilt` (Feld, Maulspalt und Zunge folgen ihr), versenkte Augen `sunk`, Breite der Bauchgrenze `SurfaceDef.edge`, Schulter an der Flanke `WingFold.low`, Gelenk des Schnabels weiter vorn (`hinge`).
- Farbgrenzen in „Performance“: schärfer über `fade` und `edge`, ohne zusätzliche Rechenzeit; die Grenze je Netzmasche bleibt und ist begründet festgehalten.
- Keine neuen Arten, keine neuen Funktionen, keine Änderung an Bedienung, Speicher- und Linkformat. `QUALITY_ORDER` und `SPECIES_CODES` bleiben.

## Capabilities

### Modified Capabilities
- `merkmalskatalog`: geänderte Merkmale der zwölf Arten.
- `koerperform`: eigene Kopfformen für Pferde und Raubkatzen, Erkennbarkeit der sechs weiteren Arten.
- `projektwissen`: Regeln für geneigte Köpfe, die neuen Bauformen, Maullinien, Flecken, Farbgrenzen, versenkte Augen und Flügelfaltung.

## Impact

`src/catalog/species.ts`, `newcomers.ts`, `extras.ts`, `types.ts`, `surfaces.ts`, `build/head.ts`, `build/hair.ts`, `build/wings.ts`, `build/insects.ts`, `src/render/pattern.ts`, `tests/species.test.ts`, `src/skeleton/build.ts`, `src/mesh/field.ts`, `src/mesh/colors.ts`, `src/mesh/details.ts`, `src/animation/poser.ts`, `tests/hair.test.ts`, die Bilder der Teileauswahl.
