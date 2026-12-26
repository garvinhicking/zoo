# Paarungsmodus mit Kind und Stammbaum

## Why

Der Nutzer möchte zwei Tiere ein Junges bekommen lassen, das ihre Bestandteile mischt, weiter gepaart werden kann und seinen Stammbaum kennt. Der Stammbaum soll gespeichert, als JSON weitergegeben und im QR-Code enthalten sein.

## What Changes

- Neuer Modus „Paaren“: Zwei Tiere stehen sich gegenüber, lassen sich einzeln umbauen oder austauschen; ein Regler bestimmt den Anteil, ein Knopf erzeugt ein Junges. Beide laufen aufeinander zu und verschmelzen im Zauberstaub.
- Neuer Knopf „Modus“ in der Symbolleiste mit einer Auswahl aller Spielmodi. Ein weiterer Modus („Kartoffel“) ist nur noch ein Eintrag.
- Stammbaum als eigene Seite mit gezeichneten Tieren, jedes vollständig bekannte lässt sich laden.
- Links und QR-Codes tragen Eltern und Großeltern vollständig, ältere Vorfahren mit Namen, soweit der Code gut lesbar bleibt.
- Im Fenster „Teilen“ lässt sich das Tier samt Stammbaum als JSON-Text kopieren und ein anderes einlesen.
- Einstellung „Mischung beim Paaren“, deren zweite Art noch gesperrt ist.

## Capabilities

### New Capabilities
- `paarungsmodus`: Ablauf, Mischung, Stammbaum, Speicherung.

### Modified Capabilities
- `tiere-teilen`: Familie im Link, JSON-Text.
- `kamera-und-auswahl`: Knopf „Modus“, Symbolleiste mit neun Knöpfen, Zurück-Taste.
- `zwei-d-modus`: zwei Tiere im flachen Stil.
- `projektwissen`: Aufbau, Speicherform und Fallstricke.

## Impact

Neu: `src/breeding/` (`mix.ts`, `names.ts`, `pair.ts`), `src/save/ancestry.ts`, `src/save/animalText.ts`, `src/share/familyCode.ts`, `src/render/couple.ts`, `src/view/coupleView.ts`, `src/worker/meshClient.ts`, `src/app/` (`breeding.ts`, `familyTree.ts`, `modes.ts`). Geändert: `app.ts`, `sharePanel.ts`, `savedPanel.ts`, `stage.ts`, `flatLook.ts`, `surroundings.ts`, `softSkin.ts`, `library.ts`, `stash.ts`, `animalLink.ts`, `qr.ts`, `dustParticles.ts`, `index.html`, `style.css`. `src/catalog`, `src/skeleton` und `src/mesh` bleiben unverändert. Gespeicherte Tiere und alte Links bleiben gültig, alte Versionen lesen neue Links als Tier ohne Stammbaum.
