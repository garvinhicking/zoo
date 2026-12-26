# Tiere per QR-Code und Link teilen

## Why

Der Nutzer möchte jedes Tier an andere weitergeben. Wer den QR-Code scannt oder den Link öffnet, soll dasselbe Tier sehen.

## What Changes

- Das gerade gebaute und jedes gespeicherte Tier lässt sich in „Meine Tiere“ als QR-Code und als Link teilen.
- Das ganze Modell samt Name steckt hinter `#` in der URI. Es gibt keinen Server und kein Konto.
- Grundlage ist die gerade aufgerufene URL. Ein alter Tier-Anteil oder `#modelle` wird ersetzt.
- Beim Öffnen eines Links erscheint das Tier, auch wenn die Anwendung schon läuft. Es lässt sich speichern.
- Das eigene Tier bleibt über „Zurückholen“ erreichbar, auch nach dem Neuladen.
- Beschädigte und zu neue Links ergeben eine Meldung.
- Umgebung und Bewegungsart werden nicht mitgeteilt.

## Capabilities

### New Capabilities
- `tiere-teilen`: QR-Code und Link erzeugen, Tier aus der URL laden.

### Modified Capabilities
- `tierprofile`: Beim Start hat ein Link Vorrang vor dem letzten Tier.
- `tierbaukasten`: Das Angebot „Zurückholen“ übersteht das Neuladen.
- `projektwissen`: Regeln zum Erweitern des Linkformats.

## Impact

`src/share/animalLink.ts`, `src/share/qr.ts`, `src/app/`, `src/save/library.ts`. Spätere Changes, die Tiere erweitern (Hände, Haare, Skelett), müssen alte Links lesbar halten.
