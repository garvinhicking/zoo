# Skelett bearbeiten

## Why

Der Nutzer möchte Gelenke selbst verschieben und festlegen, wie schwer Körperteile sind.

## What Changes

- Modus „Skelett bearbeiten“: Gelenke ziehen, der Rest folgt mit inverser Kinematik. Zurücksetzen einzeln und ganz.
- Jeder Punkt bekommt ein Gewicht, das Schwingen, Nachfedern und Trägheit in der Animation beeinflusst.
- Haltung und Gewichte werden mitgespeichert.
- Dabei prüfen: Ellenbogen des Hundes taucht 1 bis 2 cm in die Bauchhaut ein (`docs/zu-pruefen.md`).

## Capabilities

### New Capabilities
- `skelett-bearbeiten`: Gelenke verschieben und Gewichte setzen.

## Impact

`src/skeleton/`, `src/animation/`, `src/view/gestures.ts`, Speicherformat. Reihenfolge: `docs/backlog.md`.
