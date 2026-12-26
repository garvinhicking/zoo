## Why

Der Nutzer möchte die Punkte am Tier ein- und ausblenden, ohne die Einstellungen zu öffnen, und den Skelett-Modus an einem Strichmännchen erkennen.

## What Changes

- Schalter „Punkte ein/aus“ in der unteren Leiste direkt neben dem Skelett-Button; er ersetzt das Kästchen in den Einstellungen.
- Der Skelett-Button zeigt nur noch ein Strichmännchen, die Beschriftung bleibt für Vorleseprogramme.

## Capabilities

### Modified Capabilities

- `kamera-und-auswahl`: Ort und Aussehen des Schalters
- `skelett-bearbeiten`: Einstieg über das Strichmännchen

## Impact

`index.html`, `src/app/app.ts`, `src/app/style.css`. Die gespeicherte Einstellung `zoo.showMarkers` bleibt gültig.
