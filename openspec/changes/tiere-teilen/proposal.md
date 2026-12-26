# Tiere per QR-Code und Link teilen

## Why

Der Nutzer möchte jedes Tier an andere weitergeben. Wer den QR-Code scannt oder den Link öffnet, soll dasselbe Tier sehen.

## What Changes

- Jedes Tier, gerade gebaut oder gespeichert, lässt sich als QR-Code und als Link teilen.
- Das ganze Modell steckt in der URI. Es gibt keinen Server und kein Konto.
- Grundlage ist die URL, die gerade aufgerufen ist, nicht eine fest eingebaute Adresse.
- Beim Öffnen eines solchen Links wird das Tier geladen und angezeigt.

## Vorschläge für die Umsetzung

- Daten hinter `#` anhängen: Sie werden dann nicht an den Webserver übertragen. Ein schon vorhandener Tier-Anteil der URL wird ersetzt, nicht verlängert.
- Speicherformat aus `tiere-speichern` kompakt kodieren, mit Version. Auch ein Tier mit allen Teilen und Formänderungen muss in einen QR-Code passen, den Handykameras zuverlässig vom Tablet lesen. `src/share/` enthält bereits QR-Erzeugung und Kodierung für Messwerte.
- Links sind fremde Eingaben: Werte streng prüfen und begrenzen, Namen nur als Text anzeigen. Beschädigte oder zu neue Links ergeben eine verständliche Meldung, die Anwendung startet trotzdem.
- Das eigene, zuletzt gebaute Tier geht beim Öffnen eines Links nicht verloren.
- Ein Link, der geöffnet wird, während die Anwendung schon läuft, funktioniert ebenfalls.
- Tests: Hin- und Rückweg für alle Arten und wilde Mischungen, größte Länge, beschädigte Eingaben.

## Capabilities

### New Capabilities
- `tiere-teilen`: QR-Code und Link erzeugen, Tier aus der URL laden.

## Impact

`src/share/`, `src/app/`, Speicherformat. Setzt `tiere-speichern` voraus. Spätere Changes, die das Format erweitern (Hände, Haare, Skelett), müssen alte Links lesbar halten.
