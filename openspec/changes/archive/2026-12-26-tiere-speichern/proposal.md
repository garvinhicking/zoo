# Tiere speichern und laden

## Why

Selbst gebaute Tiere gehen beim Neuladen verloren. Der Nutzer möchte sie speichern und als Profil laden.

## What Changes

- Neuer Knopf „Meine Tiere“: gebautes Tier unter einem Namen im Browser speichern, Liste mit Laden, Umbenennen und Löschen. Überschreiben und Löschen lassen sich rückgängig machen.
- Das zuletzt gebaute Tier ist nach dem Neuladen wieder da.
- Gespeichert werden Auswahl, entfernte Teile, Größen, Haltung und eine Versionsnummer. Unbekannte Arten, fehlende Felder, beschädigte Daten und voller oder gesperrter Speicher werden abgefangen.
- Nicht enthalten: Weitergabe als Text oder QR-Code. Dafür gibt es den Change `tiere-teilen`.

## Capabilities

### New Capabilities
- `tierprofile`: Speichern, Laden und Verwalten gebauter Tiere.

### Modified Capabilities
- `tierbaukasten`: Der Elefant erscheint nur noch, wenn es kein zuletzt gebautes Tier gibt.
- `projektwissen`: Speicherformat und Regeln für seine Erweiterung.

## Impact

Neues Modul `src/save/` ohne Browserabhängigkeit, `src/app/`, `index.html`. Keine neuen Abhängigkeiten.
