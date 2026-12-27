# Säugetiere aufteilen

## Why

Die Gruppe „Säugetiere“ hat 29 Arten und bekäme mit allen Bestellungen rund 37. Man wischt darin zu lange. Der Nutzer hat am 27.12.2026 entschieden: „Säugetiere gerne aufteilen.“

## What Changes

- „Säugetiere“ wird durch „Raubtiere“ (12 Arten, Löwe), „Kleine Säugetiere“ (11, Hase) und „Andere Säugetiere“ (6, Elefant) ersetzt. Alle anderen Gruppen bleiben, wie sie sind.
- Die Spec legt fest, in welche Gruppe jede noch bestellte Art kommt.
- Passen die elf runden Knöpfe nicht in die Reihe, zeigen Pfeile, dass es weitergeht. Bisher war das nicht zu sehen.
- Öffnet sich die Auswahl bei der gewählten Art, ist deren Gruppe hervorgehoben und nicht die davor.
- „Nach Gattung“ in „Alle Modelle“ folgt derselben Reihenfolge wie die übrigen Listen.

Nicht Teil des Changes: Kennungen, Links, QR-Codes, gespeicherte Tiere und Modelle.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `merkmalskatalog`: drei Gruppen, Zuordnung der bestellten Arten
- `tierbaukasten`: Reihenfolge und Gesichter der Gruppen, Pfeile an der Reihe
- `modell-uebersicht`: Reihenfolge „Nach Gattung“
- `projektwissen`: Regeln für Gruppen und Pfeile

## Impact

`src/catalog/`, `src/pictures/groups.ts` und ein Bild, `src/app/groupedList.ts`, `src/app/speciesOrder.ts`, zwei Stylesheets, `tools/agent/bars.mjs`, `catalog.mjs`, `crowd.mjs`, Tests.
