# 2D-Modus zum Spielen und einklappbare Symbolleiste

## Why

Der Nutzer möchte im flachen Stil der Pause auch spielen können und die Leiste der runden Knöpfe rechts oben mit einem kleinen Pfeil ein- und ausklappen. Das Pausenbild rechnet der Prozessor Bildpunkt für Bildpunkt; bewegt wäre es auf dem Fire-Tablet unbrauchbar langsam.

## What Changes

- Neuer Umschalter „2D“ in der Symbolleiste: Das Tier bewegt sich weiter, ist aber im Profil mit flachen Farben, Umrisslinien und flacher Umgebung zu sehen. Umbauen, Bewegungsarten, Skelett und Heranzoomen gehen weiter, Drehen ist aus.
- Die Grafikkarte zeichnet diesen Stil nach denselben Regeln wie das Pausenbild.
- „Pause“ friert in 2D wie bisher ein und kehrt in den zuletzt aktiven Modus zurück.
- Ein kleiner Pfeil klappt die Symbolleiste ein, bis nur er übrig ist, und wieder aus.
- Die Leiste passt mit acht Knöpfen auf niedrige und schmale Bildschirme und liegt nicht mehr über der Teileauswahl.

## Capabilities

### New Capabilities
- `zwei-d-modus`: Aussehen, Bedienung und Grenzen des 2D-Modus.

### Modified Capabilities
- `kamera-und-auswahl`: Symbolleiste einklappen, Knöpfe mit Worten.
- `tieranimation`: Rückkehr aus der Pause in den zuletzt aktiven Modus.
- `projektwissen`: Bauweise und Fallstricke des 2D-Modus.

## Impact

Neu: `src/render/flatLook.ts`, `src/render/flatInk.ts`, `src/view/flatWindow.ts`. Geändert: `stage.ts`, `creature.ts`, `surroundings.ts`, `pattern.ts` (nur Ergänzung), `profile.ts` (gemeinsame Konstanten), `camera.ts`, `motion.ts`, eine Zeile in `poser.ts`, `app.ts`, `device.ts`, `index.html`, `style.css`, Werkzeuge `bars.mjs`, `moves.mjs`, `photo.mjs`. Das 3D-Bild bleibt Bildpunkt für Bildpunkt gleich. Speicherformat und Links bleiben unverändert.
