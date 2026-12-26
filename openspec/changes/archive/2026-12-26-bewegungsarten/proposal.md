# Bewegungsarten

## Why

Tiere können bisher nur stehen und gehen. Gewünscht sind 14 Bewegungs-Presets, die mit jedem Tier und an jedem Ort funktionieren.

## What Changes

- Presets: Stehend, Langsam, Normal, Trabend, Galoppierend, Rasend schnell, Springend, Stolpernd, Rollend, Fallend, Fliegend, Schwebend, Schwimmend, Tauchend.
- Eigene Schrittfolgen für Schritt, Trab, Galopp und Rennen, mit Schwebephase, Rumpfbewegung und Kopfnicken, ohne rutschende Füße.
- Funktionieren mit keinem bis vier tragenden Beinen, Armen, Flossen und Flügeln, auch mit unpassenden Kombinationen (Elefant fliegt).
- Weiche Übergänge zwischen allen Presets, weiche Haut reagiert auf stärkere Bewegungen.
- Passend zu Land, Wasseroberfläche und Unterwasser.
- Kamera folgt ruhig; beim Bearbeiten eines Teils steht das Tier still.
- Auswahl über einen Knopf mit Fläche, bleibt nach dem Neuladen erhalten; „Bewegung reduzieren“ wird beachtet.
- Pause zeigt einen typischen Moment der gewählten Bewegung.
- Arme verwachsen nicht mehr mit dem Rumpf.

## Capabilities

### Modified Capabilities
- `tieranimation`: Bewegungsarten, Übergänge, Bedienung und Pause.
- `weichgewebe`: Nachschwingen bei stärkerer Bewegung.
- `kamera-und-auswahl`: Bewegtes Tier im Bild, Ruhe beim Bearbeiten.
- `render-modi`: Geschwindigkeitstest misst immer den Schritt.
- `projektwissen`: Regeln für Bewegungen.

## Impact

`src/animation/`, `src/render/`, `src/skeleton/build.ts`, Bedienoberfläche. Keine neuen Abhängigkeiten.
