# Proposal

## Why

Im Skelettmodus lässt sich das Tier bisher verstellen (Gelenke) und als Gummi ziehen (Squishy), aber nichts davon ändert seine Form. Kinder sollen ihr Tier wie Knete dauerhaft verformen können: eine Beule am Rüssel, eine lange Nase, ein Buckel. Die Knete soll überall gleich aussehen, mit dem Tier gespeichert, geteilt und vererbt werden.

## What Changes

- Der Schalter „Squishy“ wird zur Wahl mit drei Stellungen: Aus, Squishy, Fimo. Drei Punkte unter dem Symbol zeigen die Stellung.
- In „Fimo“ verschwinden Knochen und Punkte. Ein Finger auf der Haut knetet, ein Finger neben dem Tier dreht die Kamera, zwei Finger zoomen.
- Vier Werkzeuge als große Symbole: Ziehen (Masse wandert in Wischrichtung mit), Eindrücken (Delle mit leicht erhöhtem Rand), Aufblasen (je länger gedrückt, desto mehr quillt heraus), Glätten (nimmt Knete an der Stelle zurück). Dazu drei Fingergrößen, Rückgängig, Wiederholen und „Glatt machen“ für das ganze Tier.
- Die Verformung ist eine Liste von Strichen in den Koordinaten des Körperteils. Der Worker wendet sie als Raumverformung auf die fertige Haut und ihre Details an; dieselbe Rechnung zeigt den Strich beim Kneten sofort.
- Knete wird mit dem Tier gespeichert, steht im Text (JSON) vollständig und im Link als Abschnitt 11, so weit der QR-Code mit 81 Modulen reicht. Reicht er nicht, weichen erst die Vorfahren, dann die schwächsten Striche; das Fenster „Teilen“ sagt das.
- Wird ein Körperteil getauscht, verschwindet nur seine Knete; das geknetete Tier lässt sich zurückholen. Ein Junges erbt die Knete mit dem Körperteil.
- Ein leises Knetgeräusch nach jedem Strich, wenn die Töne an sind.

Nicht enthalten: Knete im Kartoffel-Modus (`src/potato` bleibt unverändert, siehe Design „Was für Kartoffel-Wesen fehlt“), Knete an Vorfahren im Link, feinere Netze an gekneteten Stellen.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `skelett-bearbeiten`: dritte Stellung „Fimo“ mit Werkzeugen, Grenzen, Rückgängig und Verhalten bei Teiletausch
- `tiere-teilen`: Knete im Link, im QR-Code und im Text
- `paarungsmodus`: Knete wird mit dem Körperteil vererbt
- `projektwissen`: Regeln für die Knete

## Impact

- Neu: `src/clay/` (Daten, Verformung, Kneter, Packen, Vererben, Ton), `src/app/fimo.ts`, `src/share/clayLink.ts`, `tests/clay.test.ts`, `tests/kneading.ts`
- Geändert: `src/worker/meshJob.ts` (Verformung als letzter Schritt, nur bei Knete), `src/render/creature.ts` und `stage.ts` (Teilbereiche der Haut neu hochladen, Strahl, Knochenmatrizen), `src/app/skeletonEditor.ts`, `src/app/app.ts` (wenige Zeilen), `src/save/animal.ts`, `src/share/animalLink.ts`, `src/app/sharePanel.ts`, `src/breeding/mix.ts`, `src/app/potatoSound.ts` (`playOwn`), `tools/agent/ui.mjs` (`knead=`), `tools/agent/bars.mjs`, `tests/smoke.mjs`
- Tiere ohne Knete: Netze, Bilder und Kosten bleiben Byte für Byte gleich; `src/catalog` und `src/potato` sind unberührt.
