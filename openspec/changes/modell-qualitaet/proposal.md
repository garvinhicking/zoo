# Modelle nach Qualität ordnen und die schwächsten verbessern

## Why

Der Nutzer möchte sehen, welche Modelle gut und welche unrealistisch aussehen, und die schwächsten gezielt verbessern lassen.

## What Changes

- Review der Seitenansichten aller Arten ergibt eine Rangfolge von „am besten aussehend“ zu „am schlechtesten aussehend“, also am wenigsten realistisch.
- Das Dropdown der Übersichtsseite bekommt die Reihenfolge „nach Qualität“.
- Die 10 schlechtesten Modelle gehen an Fable zur Optimierung. Danach wird die Rangfolge neu bewertet.

## Vorschläge für die Umsetzung

- Die Rangfolge liegt als Daten im Katalog. Ein Test prüft, dass jede Art genau einmal vorkommt.
- Vorher-Nachher-Bilder dienen nur dem Review und werden nicht ausgeliefert.

## Capabilities

### Modified Capabilities
- `modell-uebersicht`: Reihenfolge nach Qualität.
- `merkmalskatalog`: Verbesserte Merkmale der 10 schwächsten Arten, soweit sich Angaben ändern.

## Impact

`src/catalog/`, Übersichtsseite. Reihenfolge: `docs/backlog.md`. Setzt `modell-uebersicht` voraus.
