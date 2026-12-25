# Tiere speichern und laden

## Why

Selbst gebaute Tiere gehen beim Neuladen verloren. Der Nutzer möchte sie speichern und als Profil laden.

## What Changes

- Tier unter einem Namen im Browser speichern, Liste mit Laden, Umbenennen und Löschen; das zuletzt gebaute Tier ist nach dem Neuladen wieder da.
- Gespeichert werden Auswahl, Formänderungen, Haltung und eine Versionsnummer. Unbekannte oder veraltete Einträge werden sauber abgefangen.
- Als Text oder QR-Code weitergeben (`src/share/` gibt es schon) ist eine mögliche Ergänzung.

## Capabilities

### New Capabilities
- `tierprofile`: Speichern, Laden und Verwalten gebauter Tiere.

## Impact

`src/app/`, neues Modul für das Speicherformat ohne Browserabhängigkeit. Reihenfolge im Backlog: 1.
