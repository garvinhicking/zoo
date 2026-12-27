# Tiere in die Kartoffel-Werkstatt nehmen

## Why

Ein Wesen der Werkstatt lässt sich in den normalen Modus übernehmen, aber nicht umgekehrt: Wer an einem Tier ein drittes Bein, einen zweiten Kopf oder Flügel am Bauch haben möchte, muss es in der Werkstatt von vorn nachbauen. Der Nutzer wünscht, dass auch normale Tiere in die Werkstatt genommen werden können.

## What Changes

- Grüner Knopf „Werkstatt“ mit dem Schraubenschlüssel in der Bewegungsleiste, jetzt auch bei Tieren: derselbe Knopf, den ein übernommenes Wesen dort hat.
- Eine reine Funktion `planOfAnimal` übersetzt Auswahl und Formung eines Tiers in einen Bauplan: ein Bauch, Beine, Arme und Flossen mit ihren Füßen, Kopf als Ganzes oder als Schädel mit einzelnen Teilen, Schwanz, Flügel; dazu Größen, Entferntes, Haltung, Gewichte und Knete.
- Was der Bauplan nicht kennt (drei Arten im Rumpf, Länge und Breite getrennt, Haare, erzwungener Stand, einzelne Gelenke), wird angenähert, und ein kurzer Hinweis sagt, was nicht mitkommt.
- Das Tier bleibt das Tier des Spiels; das Wesen, das auf dem Tisch lag, wandert wie beim Laden in die Ablage der Werkstatt, und „Rückgängig“ holt es wieder.
- Der Bauplan bleibt unverändert: keine neuen Felder, Links und gespeicherte Wesen bleiben lesbar.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `kartoffel-uebernehmen`: der Weg vom Tier in die Werkstatt, die Übersetzung und ihre Grenzen.
- `projektwissen`: Aufbau und Fallstricke der Übersetzung.

## Impact

Neu: `src/potato/fromAnimal.ts`, `tests/fromAnimal.test.ts`, `tools/agent/bench.mjs` (Bildvergleich Tier und Wesen), `tools/agent/toBench.mjs` (Ablauf mit Fingern). Geändert: `src/app/potato.ts` (Knopf auch bei geschlossener Werkstatt, zwei neue wahlfreie Rückrufe in `PotatoHost`), `src/app/app.ts` (`benchAnimal`, Anbieten des Knopfs), `tests/smoke.mjs` (neuer Teil `animalToWorkshop`). Unverändert: Bauplan, Linkformat, Speicher, `src/clay`, `src/catalog`, Bau und Bewegung von Tieren und Wesen.
