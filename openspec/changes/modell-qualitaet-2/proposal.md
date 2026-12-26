# Zweite Qualitätsrunde: die zehn schwächsten Arten

## Why

Nach der ersten Runde (`modell-qualitaet`) stehen Katze, Schwein, Hase, Schaf, Tiger, Affe, Nilpferd, Delfin, Krokodil und Kuh am Ende der Rangfolge. Sie sind fast nur an der Farbe zu erkennen. Der Nutzer möchte, dass jede dieser Arten in der Seitenansicht und am Kopf auf den ersten Blick sie selbst ist.

## What Changes

- Die zehn Arten bekommen einen eigenen Umriss und einen eigenen Kopf: Schwein als Walze mit Rüsselscheibe und Kippohren, Kuh mit breitem Flotzmaul, tief getragenem Kopf und Euter, Schaf mit Vlies aus Locken und Widderhorn hinter dem Auge, Hase geduckt mit Löffelohren, Katze und Tiger mit kurzem Katzengesicht, Affe vornübergebeugt mit langen Armen und vorspringender Schnauze, Nilpferd als glatte Tonne mit flachem Unterkiefer, Delfin mit Melone und sichtbaren Flippern, Krokodil mit seitlich abgespreizten Beinen, Rückenschilden und Schwanzkamm.
- Gemeinsame Ursachen werden an den Bauformen gelöst, als Angaben, die jede Art wählen kann: Rumpf ohne Taille (`depth`, `tuck`), kurzer Hals, Kinnhöhe des Unterkiefers (`chin`), neue Nasen (`broad`, größere Rüsselscheibe), neue Ohren (`flop`, `spoon`), abgespreiztes Bein (`sprawl`), Schuppenkamm (`saw`), dicker Schwanz (`thick`), Wollvlies als Haar.
- Das Streifenmuster wird für alle gestreiften Arten natürlicher: Streifen schwellen an und ab, und die feinen Ringe am Übergang zwischen Rumpf und Bein verschwinden. Das ändert Zebra und T-Rex mit.
- Keine neuen Arten, keine neuen Funktionen, keine Änderung an Bedienung, Speicher- und Linkformat. Die Rangfolge `QUALITY_ORDER` bleibt, bis ein unabhängiges Review sie neu schreibt.

## Vorschläge für die Umsetzung

- Neue Angaben der Bauformen sind wahlfrei und haben den bisherigen Wert als Vorgabe. Ein Vergleich der Netze aller 50 Arten vor und nach dem Change zeigt, dass sich nur die zehn Arten ändern.
- Vorher-Nachher-Bilder dienen nur dem Review und werden nicht ausgeliefert.

## Capabilities

### Modified Capabilities
- `merkmalskatalog`: geänderte Merkmale der zehn Arten.
- `koerperform`: Erkennbarkeit der zehn Arten, abgespreizte Beine an fremden Körpern.
- `projektwissen`: Regeln für Rümpfe ohne Taille, Köpfe, abgespreizte Beine, Vlies und Streifen.

## Impact

`src/catalog/species.ts`, `extras.ts`, `recipe.ts`, `build/head.ts`, `build/body.ts`, `build/legs.ts`, `build/hair.ts`, `surfaces.ts`, `src/render/pattern.ts`, `src/skeleton/build.ts` (Platz für abgespreizte Beine), `tools/agent/pictures/fingerprint.ts` (`STYLE`), alle Bilder der Teileauswahl.
