# Umgebungen, Tageszeit und Himmel

## Why

Bisher steht jedes Tier auf derselben Wiese. Gewünscht sind wählbare Hintergründe, Tageszeiten und Himmel, auf deren Untergrund die Füße glaubhaft stehen.

## What Changes

- Elf Orte: einfarbig mit Farbwahl, Wiese, Wüste, Steppe, Stadt, Stall, Wohnung, auf dem Wasser, unter Wasser, auf Steinen, auf den Bergen.
- Vier Tageszeiten: Morgendämmerung, Tag, Abenddämmerung, Nacht, jeweils mit eigenem Licht.
- Drei unabhängige Angaben für den Himmel: Wolken (keine, wenige, viele), Wetter (trocken, Blätter, Regen, Schnee) und Himmelskörper (je nach Zeit, Sonne, Mond, Mars, Atompilz, nichts).
- Füße stehen auf Steinen und am Hang auf dem Boden unter ihnen. Das Tier neigt sich mit dem Hang, die Kamera folgt.
- Auf dem Wasser schwimmt jedes Tier mit einer Wasserlinie am Rumpf, unter Wasser schweben Schwimmer und Landtiere stehen auf dem Grund.
- Eigener Knopf „Umgebung“. Die Wahl bleibt nach dem Neuladen erhalten und gehört nicht zum gespeicherten Tier.
- Das 2D-Bild der Pause zeigt dieselbe Umgebung.
- Geschwindigkeitstest und Modellübersicht behalten die bisherige schlichte Wiese.

## Capabilities

### New Capabilities
- `umgebung`: Orte, Tageszeiten, Himmel, Bedienung und Kosten.

### Modified Capabilities
- `tieranimation`: Bodenkontakt auf unebenem Grund, Schwimmen an der Oberfläche, Pause mit Umgebung.
- `render-modi`: Vergleichbare Messung unabhängig von der Umgebung.
- `kamera-und-auswahl`: Kamera über unebenem Boden und Wasser.
- `modell-uebersicht`: Neutraler Hintergrund.
- `projektwissen`: Aufbau, Regel zum Bodenkontakt, Fallstricke.

## Impact

Neu `src/scenery/`, `src/render/surroundings.ts`, `src/render/flatScenery.ts`, `src/app/sceneryPanel.ts`. Geändert `stage.ts`, `flatView.ts`, `profile.ts`, `poser.ts`, `camera.ts`, `app.ts`. Keine neuen Abhängigkeiten und keine Downloads.
