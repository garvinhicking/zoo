## Why

Wesen aus der Kartoffel-Werkstatt leben bisher nur dort: Es gibt genau eines, es hat keinen Namen, niemand kann es weitergeben, und beim Ausprobieren kennt es fünf Bewegungen auf einer ebenen Wiese. Ein Kind möchte sein Wesen behalten, seiner Schwester zeigen und es im Schnee rollen lassen, wie ein Tier.

## What Changes

- **Behalten:** Wesen lassen sich unter einem Namen speichern und stehen mit Bild in „Meine Tiere“, als Kartoffel-Wesen erkennbar. Umbenennen, löschen, zurückholen und laden wie bei Tieren. Laden öffnet die Werkstatt; was dort lag, wird aufgehoben. In der Werkstatt kommt dafür nur der vorhandene Knopf „Meine Tiere“ dazu.
- **Teilen:** Link, QR-Code und JSON-Text. Der Bauplan steht kompakt in Abschnitt 12 des Links. Passt er nicht in einen gut lesbaren Code (höchstens 81 Module), sagt das Fenster warum, Link und Text gehen weiter. Ältere Versionen des Spiels raten zum Neuladen statt einen beschädigten Link zu melden.
- **Fremde Daten:** Anzahl, Tiefe, Größen, Kreise und unbekannte Arten werden streng geprüft.
- **Bewegungen:** alle 14 Bewegungen der Tiere für beliebige Körper, in derselben Leiste und mit denselben Symbolen, samt Pause.
- **Orte:** Beim Ausprobieren gelten Ort, Tageszeit, Wetter und der 2D-Modus wie bei Tieren; Füße und Bäuche folgen dem Boden. Gebaut wird weiter auf der ebenen Wiese in 3D.
- **Schneller:** Nach einer Änderung entsteht die weiche Haut nur dort neu, wo sich etwas geändert hat.
- **Lebendiger:** Rennen, Aufstehen gekippter Wesen.

Nicht Teil: Paaren von Kartoffel-Wesen. In der Partnerwahl erscheinen sie nicht.

## Capabilities

### New Capabilities
- `kartoffel-teilen`: Kartoffel-Wesen unter Namen speichern, verwalten, als Link, QR-Code und Text weitergeben und fremde streng geprüft öffnen.

### Modified Capabilities
- `kartoffel-modus`: Gang für alle Bewegungen, Boden unter dem Wesen, weiche Haut mit Zwischenspeicher.
- `kartoffel-werkstatt`: Einstieg und Ausprobieren (Meine Tiere, Umgebung, 2D, Pause, Bewegungsleiste).
- `projektwissen`: Regeln für Speicher, Link, Bewegungen und Orte der Wesen.

## Impact

- Neu: `src/potato/compact.ts`, `foreign.ts`, `shelf.ts`, `figure.ts`, `footing.ts`, `performer.ts`, `src/share/potatoLink.ts`, `src/save/potatoText.ts`, `src/app/potatoPortrait.ts`, Tests.
- Geändert: `src/potato/poser.ts`, `field.ts`, `skin.ts`, `workshop.ts`, `store.ts`, `src/app/potato.ts`, `potato.css`; klein in `src/save/library.ts`, `src/share/animalLink.ts`, `src/app/savedPanel.ts`, `sharePanel.ts`, `snapshots.ts`, `app.ts`, `src/render/stage.ts`, `portraits.ts`.
- Speicher: Einträge in `zoo.animals` mit dem Feld `potato` statt `animal`; neuer Schlüssel `zoo.potato.kept`. Normale Tiere, Paaren und ihre Kosten bleiben unverändert; `src/catalog`, `src/skeleton` und `src/mesh` werden nicht angefasst.
