# Neue Arten, Gruppe 4: Lama bis Spinne

## Why

Die vierte bestellte Gruppe (`docs/backlog.md`). Es gilt derselbe Maßstab wie in den Gruppen 1 bis 3 und in den Qualitätsrunden: echte Maße zuerst, jede Art am schwarzen Umriss von der Seite und am Kopf sofort erkennbar, freundlich, in „Hohe Qualität“ wie in „Performance“.

## What Changes

- Acht neue Arten am Ende der Listen, Nummern 74 bis 81 im Link: Lama, Leopard, Schwarzer Panther, Fledermaus, Seepferdchen, Schwan, Schnecke, Spinne.
- Neues Muster `rosettes` (ringförmige Flecken) für Leopard und Panther. Es reist wie `bars` als negativer Anteil auf einem belegten Kanal und gilt in beiden Modi, im 2D-Modus und im Pausenbild.
- Neue Bauformen, alle wiederverwendbar und in eigenen Dateien unter `src/catalog/build/`.
- Vorhandene Arten bleiben unverändert (Fingerabdruck der Netze in beiden Modi).
- Keine neuen Funktionen, keine Änderung der Bedienung, kein neues Speicher- oder Linkformat.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `merkmalskatalog`: Merkmale der acht Arten, 82 Arten.
- `koerperform`: Erkennbarkeit der acht Arten, Rosetten, aufrecht schwebender Körper, Schneckenhaus und Spinnenbeine auf fremden Körpern.
- `projektwissen`: neue Bauformen, Fallstricke, Stand der Engstellen.

## Impact

Neu: `src/catalog/arrivals4.ts`, Bauformen unter `src/catalog/build/`, `tests/arrivals4.test.ts`, `src/pictures/sheets/arrivals4/`. Geändert: `src/catalog/types.ts` (`ARRIVAL_IDS`), `index.ts`, `arrivalExtras.ts`, `quality.ts`, `surfaces.ts` und `src/render/pattern.ts` (Muster), `src/share/animalLink.ts` (Nummern), `tools/agent/crowd.mjs`, `tools/agent/pictures/views.ts`, Listen in Tests.
