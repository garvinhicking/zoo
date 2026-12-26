## Why

Im Modus „Kartoffel“ bauen Kinder ein Wesen frei aus Körperteilen aller Arten: zuerst ein Bauch, dann beliebig viele Teile an beliebigen Stellen, auch Beine an Beinen oder mehrere Köpfe. Das vorhandene Skelett kennt nur die festen Stellen eines Tiers (`SLOT_IDS`). Bevor es eine Werkstatt zum Ziehen und Stecken geben kann, braucht das Spiel einen Bauplan, ein Skelett, eine Haut und einen Gang für Wesen von beliebigem Bau.

## What Changes

- Neuer Bauplan als Daten: Baum aus Teilen mit Art, Körperstelle, Größe, Loch am tragenden Teil, Drehung und gespiegeltem Paar; prüfen, reparieren, JSON, stabile Kennungen.
- Skelett aus dem Bauplan: Jedes Teil wird aus einem normal gebauten Tier seiner Art herausgeschnitten und mit seinem Stecker am Loch ausgerichtet. Katalog und Bauformen bleiben unverändert.
- Haut in zwei Arten: weich verwachsen (ein Abstandsfeld über alle Teile) und sichtbar gesteckt (jedes Teil einzeln vernetzt, mit farbigem Steckring). Detailstufe sinkt mit der Teilezahl.
- Gang für beliebig viele Beine an beliebigen Stellen: stehen, gehen, rennen, hüpfen, fliegen; Gleichgewicht, zappelnde Beine, Robben ohne Beine.
- Abfragen für die spätere Werkstatt: Haut unter dem Finger, Löcher und Stecker, bester Einrastplatz, was beim Abziehen mitkommt.
- Werkzeug `tools/agent/potato.mjs`, das Baupläne als Bild und Bildfolge zeigt.
- Noch keine Oberfläche. Vorhandene Tiere, ihre Netze, Haltungen und Kosten bleiben unverändert.

## Capabilities

### New Capabilities
- `kartoffel-modus`: Bauplan, Skelett, Haut, Gang und Abfragen frei gebauter Wesen.

### Modified Capabilities
- `projektwissen`: Regeln und Fallstricke für den Kartoffel-Modus.

## Impact

- Neuer Code nur in `src/potato/`, `tools/agent/potato.mjs`, `tools/agent/potato/` und `tests/potato.test.ts`. Kein vorhandener Quelltext wurde geändert.
- Folgeschritte: `kartoffel-werkstatt` (Liste, Ziehen, Löcher, Stecker, Zoomgeste, Töne, Einstellungen, Modus-Knopf) und `kartoffel-speichern` (Bibliothek, Link, QR, JSON).
