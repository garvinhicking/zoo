## ADDED Requirements

### Requirement: Regeln für den 2D-Modus und die Symbolleiste
Das Projektwissen MUST festhalten, wie der bewegte 2D-Modus gezeichnet wird und was Änderungen an Tieren, Umgebung, Kamera und Leiste dabei beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Darstellung, Umgebung, Kamera oder Leisten ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Aufbau | `Stage.setFlat` wechselt den Stil und baut Geometrie und Umgebung neu. `src/render/flatLook.ts` zeichnet das Tier ohne Perspektive in ein eigenes Bild (Farbe und Tiefe im Alphakanal) und setzt es mit Umrisslinien in die Szene. Beide Render-Modi nutzen dieselbe Geometrie `flat` ohne `FINE_TISSUE` (13 Attribute) |
| Referenz | Das Pausenbild (`profile.ts`, `flatScenery.ts`) gibt das Aussehen vor. Konstanten für Linie, Töne und ferne Seite stehen in `profile.ts` und gelten für beide. Wer dort Farben oder Landschaft ändert, ändert auch `flatLook.ts` und die `flat…`-Materialien in `surroundings.ts` |
| Farbflächen | `packInk` (`flatInk.ts`) gibt jeder Oberfläche einen von vier Kanälen; Farben stehen in einer Palette. Neue Oberflächen wirken von selbst, Muster über `patternChannel` (auch negative Anteile wie `bars`). Ein Muster mit neuem Weg braucht eine Anpassung in `paletteOf` und `flatLook.ts`, sonst fehlt es in 2D ohne Fehlermeldung. `shareChannels` verteilt nach sichtbarer Stärke; der Test erlaubt höchstens 0,4 % falsche Dreiecke in wilden Mischungen (Build 48: 0,38 %) |
| Reihenfolge | Land, Himmel und hinteres Wasser, Schatten (1), Tier (2,4), vorderes Wasser (2,7), Wetter (3). Das Tier liegt ohne Tiefenprüfung über allem Land, wie in der Pause |
| Rechteck um das Tier | `boxesOfBones` und `outline` grenzen ein, was gezeichnet und abgetastet wird. Verschiebt ein Change Haut weiter als 15 cm über ihre Knochen hinaus, `LOOSE` erhöhen, sonst wird sie abgeschnitten |
| Ansicht | Jede neue Kamerafahrt läuft durch `App.seen`. In 2D zählen nur Ziel und Abstand; `flatWindow` vergrößert den Ausschnitt, die Umgebung bleibt vom Ort der Gesamtansicht (`Stage.setWhole`) gesehen. Bildschirmorte immer über `projectBone`, `locate`, `under` und `metreAt` der Bühne berechnen |
| Stil wechseln | Nur `App.switchLook`. `wantsFlat` ist im Geschwindigkeitstest immer falsch |
| Neuer Ort | `Surroundings` mit `flat` baut die einfache Fassung für beide Modi; Bilder mit `FLAT=1` bei `moves.mjs` und `photo.mjs` |
| Kosten | In der Sandbox (Mesa ohne Grafikkarte) in „Performance“ rund 10 bis 15 % mehr Zeit je Bild als 3D, in „High Quality“ rund ein Drittel; Draw Calls 5 statt 3. Auf dem Fire-Tablet noch nicht gemessen |
| 3D unverändert | Vor und nach einem Change dieselbe Szene mit festem `MotionState` zeichnen und die Bilder vergleichen; das 3D-Bild war nach dem 2D-Modus auf den Bildpunkt gleich |
| Symbolleiste | Neue runde Knöpfe kommen in `#toolbar`. Mehr als acht passen auf 640 × 360 nicht mehr in eine Spalte. `bars.mjs toolbar` misst sie; `part` prüft, dass die Auswahl sie nicht verdeckt |
| Schalter merken | `switchOf` in `device.ts` für jede Wahl zwischen an und aus |
