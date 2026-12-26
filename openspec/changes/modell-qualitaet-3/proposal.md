# Dritte Qualitätsrunde: Schafwolle, zehn schwache Arten, gemeinsame Fehler

## Why

Das Review der zweiten Runde (`review.md` im archivierten Change `modell-qualitaet-2`) nennt drei Dinge. Die Schafwolle zerfällt im Modus „Performance“, der auf dem Zielgerät läuft, in verstreute weiße Punkte und kostet 95 statt 57 ms Bauzeit. Schmetterling, Hummer, Tiger, Chamäleon, Delfin, Nilpferd, Schwein, Affe, Katze und Eule stehen am Ende der Rangfolge. Und mehrere Fehler treffen viele Arten zugleich: ein dunkler Knopf oben am Kopf wie ein drittes Auge, Schnäbel mit Lücke, ständig leicht offene Mäuler.

## What Changes

- Schafwolle besteht aus wenigen großen, runden Büscheln (`puff`) statt aus vielen Locken und aus 25 Formen im Feld. Das Schaf wirkt in beiden Modi wollig und baut schneller als vor Runde 2.
- Die zehn Arten bekommen dort, wo es nötig war, einen neuen Kopf oder Rumpf: Katze und Tiger mit rundem Katzenkopf und gefütterten Ohren, Schwein mit schwerem Kopf, dünnen Kippohren und Ringelschwanz, Affe mit nacktem Gesicht und seitlich abstehenden Ohren, Nilpferd mit dickem Unterkiefer, Delfin als Spindel mit Melone und Schnabel, Eule aufrecht mit großem Kopf und anliegenden Flügeln, Chamäleon mit abgespreizten Kletterbeinen und Querbändern, Schmetterling und Hummer mit niedrigem Körper und zusätzlichen Zierbeinen.
- Gemeinsame Fehler: Die Ohröffnung ohne Ohrmuschel ist eine kleine hautfarbene Scheibe statt eines dunklen Knopfs. Schlanker und gebogener Schnabel schließen dichter. Der rosa Lippenrand ist halb so breit, und Säugetiere ohne Grund für ein offenes Maul halten es in Ruhe geschlossen.
- Neue wahlfreie Angaben der Bauformen: Haar `puff`, Ohrfutter (`EarLining`), Schwanz `taper`, Zierbeine als Details.
- Keine neuen Arten, keine neuen Funktionen, keine Änderung an Bedienung, Speicher- und Linkformat. `QUALITY_ORDER` und `SPECIES_CODES` bleiben.

## Vorschläge für die Umsetzung

- Zierbeine sind Details am Rumpf und tragen nicht. Die Regel „höchstens vier Beine tragen“ bleibt.
- Der schmalere Lippenrand gilt für alle Arten mit Maul; die Bilder aller 50 Arten werden in beiden Modi verglichen.

## Capabilities

### Modified Capabilities
- `merkmalskatalog`: geänderte Merkmale der elf Arten.
- `koerperform`: Wolle aus Büscheln, Erkennbarkeit am Umriss, Zierbeine, Ohröffnung, geschlossene Mäuler.
- `projektwissen`: Regeln für Wollbüschel, Ohrfutter, Zierbeine, Lippenrand und Schnäbel.

## Impact

`src/catalog/species.ts`, `newcomers.ts`, `extras.ts`, `recipe.ts`, `types.ts`, `build/head.ts`, `build/body.ts`, `build/feet.ts`, `build/fins.ts`, `build/hair.ts`, `build/insects.ts`, `src/mesh/hair.ts`, `src/mesh/details.ts`, `src/mesh/field.ts`, `tools/agent/pictures/fingerprint.ts` (`STYLE`), `tests/fixtures/poses.json`, `tests/newcomers.test.ts`, alle Bilder der Teileauswahl.
