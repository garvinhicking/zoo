# Sechste Qualitätsrunde: zehn schwächste Arten nach Maß, geschlossene Pfoten

## Why

Das Review der fünften Runde (`review.md` im archivierten Change `modell-qualitaet-5`, Abschnitte 3 und 4) führt zehn Arten weiterhin am Ende: Delfin, Eule, Mensch, Greif, Nilpferd, Affe, Katze, Triceratops, Hummer und Hase. Die bisherigen Runden haben Einzelwerte nach Augenmaß verschoben. Diese Runde misst zuerst die Verhältnisse des echten Tiers und des Modells in der Seitenansicht und baut danach um. Dazu kommt Punkt 6 aus Abschnitt 4: Pfoten mit einzelnen Krallenfingern.

## What Changes

- **Maßtabelle je Art** im Design: Soll des Vorbilds, Wert vorher, Wert nachher, gemessen am schwarzen Umriss von der Seite.
- **Zehn Arten umgebaut**: Delfin als schlanke Spindel (Rumpfhöhe ein Fünftel der Länge) mit kleinerer Sichelflosse in der Mitte und schräg gestellter Fluke; Eule ohne „Rock“ aus dicken Schenkeln, mit breitem Kopf, vortretendem Schleier, einem im Profil sichtbaren Auge und spitzen Federohren; Mensch mit flachem Gesicht, lächelndem Mund, klaren Augen, ohne Bart und ohne braune Flecken in „Performance“; Greif mit weißem Adlerkopf, Federkragen, goldgelbem Löwenleib, hoch aufgestellten Flügeln und sichtbarem Löwenschwanz; Nilpferd mit tieferem Bauch, bündigem Unterkiefer, Nasenlöchern auf Höckern und kleinen Ohren; Affe als Schwanzaffe mit heller Gesichtsmaske, runden Ohren, gehockten Hinterbeinen und rund gebogenem Schwanz; Katze kürzer und tiefer mit größeren, breit angesetzten Ohren und großen Augen; Triceratops mit hohem, schräg stehendem Nackenschild samt Randzacken, langen Überaugenhörnern und Papageienschnabel; Hummer mit langem flachem Panzer, dünnen Scherenarmen, Scheren mit sichtbarem Spalt und aufgefächerten Beinen; Hase gedrungen und rund mit hohem Po, großen Schenkeln und Fellpfoten.
- **Geschlossene Pfote** als gemeinsame Bauform (`FootOptions.closed`) für Katze, Hase und Tiger: vier kurze, dicke Zehen ohne ausgefahrene Krallen.
- Neue Bausteine: `EllipsoidDef.pitch` (gekippte Form, Nackenschild), `lipMouth` (Mund des Menschen), Ohrstil `tuft` als Detail, aufgefächerte Zusatzbeine (`idleLegs`), übereinander liegende Scherenfinger.
- **Vollbart des Menschen entfällt.** Er war die Ursache der braunen Flecken. Damit fehlt „Vollbart“ auch in der Auswahl der Gesichtshaare; gespeicherte Tiere mit dem Bart des Menschen laden weiter und zeigen keinen Bart.
- Keine neuen Arten, keine neuen Funktionen, keine Änderung an Bedienung, Speicher- und Linkformat. `QUALITY_ORDER`, `SPECIES_CODES` und die Reihenfolge der Kennungen bleiben.

## Capabilities

### Modified Capabilities
- `merkmalskatalog`: geänderte Merkmale von Katze, Tiger, Hase, Nilpferd, Affe, Mensch, Delfin, Triceratops, Greif, Eule und Hummer; „Vollbart“ entfällt aus der Liste der Haarformen.
- `koerperform`: Erkennbarkeit der zehn Arten nach Maß, geschlossene Pfoten.
- `projektwissen`: Vorgehen nach Maß und Regeln aus dieser Runde.

## Impact

`src/catalog/species.ts`, `newcomers.ts`, `extras.ts`, `types.ts`, `build/head.ts`, `build/feet.ts`, `build/fins.ts`, `build/wings.ts`, `build/hair.ts`, `src/skeleton/build.ts` (nur `pitch` einer Form), `tests/feet.test.ts`, `tests/newcomers.test.ts`, `tests/fixtures/poses.json`, die Bilder der Teileauswahl. Keine Änderung in `src/render`, `src/app`, `src/mesh` und `src/animation`.
