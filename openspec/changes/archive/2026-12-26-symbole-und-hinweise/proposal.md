# Symbole auf allen Knöpfen und vergängliche Hinweise

## Why

Der Nutzer wünscht sich mehr Symbole, damit Kinder die Knöpfe ohne Lesen finden, Bilder der gespeicherten Tiere in „Meine Tiere“ und schwarze Hinweise, die nach fünf Sekunden verschwinden, ohne dass „Rückgängig“ dabei verloren geht.

## What Changes

- „Körperteile“ zeigt einen Elefanten, „2D“ eine Weltkugel, die in 3D rund und schattiert und in 2D flach ist, „Vollbild“ zwei Pfeile nach außen, im Vollbild nach innen.
- „Bewegung“ zeigt ein laufendes Tier, das zur gewählten Bewegung passt; alle 14 Bewegungen haben ein eigenes Bild. „Pause“ zeigt zwei Striche, „Weiter“ ein Abspieldreieck.
- Alle übrigen Knöpfe, die Wahl der Umgebung und die kurzen Wege zu Nachbarstellen bekommen Symbole; „Entfernen“ hat einen Daumen nach unten, „OK“ und „Fertig“ einen Daumen nach oben.
- „Meine Tiere“ zeigt jedes gespeicherte, ersetzte und gelöschte Tier als kleines Bild.
- Hinweise verblassen nach 5 Sekunden, Probleme nach 20. Was sie angeboten haben, steht danach im Menü „Modus“; ein Punkt am Knopf weist darauf hin.
- Im Paarungsmodus verblasst nur der erklärende Text, der Knopf daneben bleibt.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `kamera-und-auswahl`: Symbole, Vollbild, Hinweise, Menü „Modus“.
- `zwei-d-modus`: Weltkugel als Umschalter.
- `tieranimation`: Bilder der Bewegungen, Zeichen für Pause und Weiter.
- `tierprofile`: Bilder der Tiere, Verbleib nach dem Verblassen.
- `tierbaukasten`: Hinweis auf ein ersetztes Tier, Symbole der Teileauswahl.
- `tiere-teilen`: „Speichern“ nach dem Verblassen.
- `paarungsmodus`: Text verblasst, Knopf bleibt.
- `projektwissen`: Regeln für Symbole, Hinweise und Bilder.

## Impact

Neu: `src/app/icons.ts`, `hint.ts`, `snapshots.ts`, `pictureStore.ts`, `tests/hint.test.ts`, `tests/icons.test.ts`. Geändert: `index.html`, `style.css`, `app.ts`, `modes.ts`, `motionPanel.ts`, `savedPanel.ts`, `breeding.ts`, `familyTree.ts`, `sceneryPanel.ts`, `skeletonEditor.ts`, `save/stash.ts`, `render/portraits.ts`, `render/stage.ts`. `src/catalog` bleibt unverändert, gespeicherte Tiere und Links ebenso.
