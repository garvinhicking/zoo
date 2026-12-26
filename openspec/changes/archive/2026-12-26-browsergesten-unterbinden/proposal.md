## Why

Der Nutzer meldet, dass beim Spielen Text markiert wird und ein Doppeltipp die Seite zoomt. Bisher war nur die 3D-Fläche vor Browsergesten geschützt.

## What Changes

- Seitenzoom durch zwei Finger oder Doppeltipp, Textmarkierung, Kontextmenü nach langem Druck und das Wegziehen von Bildern sind im ganzen Spiel abgeschaltet.
- Eingabefelder, Textfelder und die Build-Nummer bleiben markierbar, Listen lassen sich weiter wischen.

## Capabilities

### Modified Capabilities

- `kamera-und-auswahl`: neue Anforderung „Browsergesten“

## Impact

`src/app/style.css`, `src/app/browserGestures.ts`, `src/main.ts`.
