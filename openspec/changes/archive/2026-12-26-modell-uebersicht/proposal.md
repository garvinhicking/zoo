# Übersichtsseite aller Modelle

## Why

Der Nutzer möchte alle Tiere auf einen Blick in der Seitenansicht vergleichen.

## What Changes

- Übersichtsseite mit allen Arten des Katalogs in der Seitenansicht.
- Jedes Bild entsteht im Browser mit dem echten Rendering für genau einen Frame. Statische Screenshots sind nicht erlaubt.
- Die Modelle werden nacheinander gerendert. Bis ein Modell fertig ist, steht an seiner Stelle ein Platzhalter mit seinem Namen.
- Ein Dropdown ändert die Reihenfolge: alphabetisch (Standard), nach Gattung, nach Erstellungsdatum.
- „Nach Qualität“ kommt erst mit dem Change `modell-qualitaet` dazu und wird bis dahin nicht angeboten.

- Ein Tipp auf eine Karte zeigt diese Art in der Hauptansicht. Ein ungespeichertes eigenes Tier lässt sich danach zurückholen, auch nach einer Wahl in der Tierliste.
- Der Katalog nennt für jede Art den Tag ihrer Aufnahme.
- Für die Entwicklung: Werkzeug für Bilder der Bedienoberfläche, Smoke-Test in gleichzeitig laufenden Teilen.

## Capabilities

### New Capabilities
- `modell-uebersicht`: Übersichtsseite, schrittweises Rendern und Sortierung.

### Modified Capabilities
- `merkmalskatalog`: Aufnahmedatum der Arten.
- `tierbaukasten`: Eigenes Tier nach der Wahl eines ganzen Tieres zurückholen.
- `projektwissen`: Werkzeuge, Aufbau und Fallstricke.

## Impact

`src/app/` (`gallery.ts`, `renderQueue.ts`, `speciesOrder.ts`, `app.ts`), `src/render/` (`portraits.ts`, `stage.ts`), `src/view/portrait.ts`, `src/catalog/`, `tests/smoke.mjs`, `tools/agent/ui.mjs`. „Nach Qualität“ folgt mit `modell-qualitaet`.
