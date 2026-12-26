# Übersichtsseite aller Modelle

## Why

Der Nutzer möchte alle Tiere auf einen Blick in der Seitenansicht vergleichen.

## What Changes

- Übersichtsseite mit allen Arten des Katalogs in der Seitenansicht.
- Jedes Bild entsteht im Browser mit dem echten Rendering für genau einen Frame. Statische Screenshots sind nicht erlaubt.
- Die Modelle werden nacheinander gerendert. Bis ein Modell fertig ist, steht an seiner Stelle ein Platzhalter mit seinem Namen.
- Ein Dropdown ändert die Reihenfolge: alphabetisch (Standard), nach Gattung, nach Erstellungsdatum.
- „Nach Qualität“ kommt erst mit dem Change `modell-qualitaet` dazu und wird bis dahin nicht angeboten.

## Vorschläge für die Umsetzung

- „Gattung“ meint die Tiergruppen, die auch die Tierliste verwendet.
- „Erstellungsdatum“ ist der Zeitpunkt, zu dem eine Art ins Spiel kam. Er liegt als Angabe im Katalog, neueste zuerst; bei gleichem Datum entscheidet das Alphabet. Elefant und Hund kamen mit dem Prototyp, die übrigen 39 Arten mit Build 24.
- Sortierung nach deutschem Alphabet (Umlaute). Umsortieren verschiebt nur die Karten, fertige Bilder werden nicht neu gerendert.
- Ein einziger WebGL-Kontext rendert alle Modelle und kopiert jedes Bild in die Karte seiner Art, weil Browser die Zahl der Kontexte begrenzen. Der Speicher eines Modells wird danach freigegeben.
- Die Seite bleibt während des Renderns auf dem Fire-Tablet bedienbar.

## Capabilities

### New Capabilities
- `modell-uebersicht`: Übersichtsseite, schrittweises Rendern und Sortierung.

## Impact

Neue Seite oder Ansicht in `src/app/`, `src/render/`, `src/worker/`, `src/catalog/`. Reihenfolge: `docs/backlog.md`.
