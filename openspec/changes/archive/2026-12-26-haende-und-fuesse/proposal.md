# Hände und Füße einzeln wählen

## Why

Füße und Hände sollen für jedes Bein einzeln tauschbar sein, unabhängig vom Bein. Bisher gehört der Fuß fest zum Bein, Zehen verschmelzen zu Klumpen und die Hand des Menschen sieht wie ein Fuß aus.

## What Changes

- Vier neue Körperstellen für Fuß oder Hand, je mit eigenem Punkt, Länge und Breite.
- Alle 41 Arten bieten Füße an, auch Fische und Vögel für vordere Beine. Unterscheiden sich Vorder- und Hinterfuß, zum Beispiel Hand und Fuß des Menschen, stehen an jedem Bein beide zur Wahl.
- Neue, erkennbare Formen: Pfoten, Tatzen, runde und gespaltene Hufe, Vogelfüße, Fänge, Schwimmfüße, Flossen, Hände mit Daumen, Füße mit Zehen.
- Ohne eigene Wahl folgt der Fuß der Art des Beins. Ein entfernter Fuß lässt einen Stumpf zurück, auf dem das Tier steht und läuft.
- Der Mensch steht barfuß statt in Schuhen.
- Gespeicherte Tiere und alte Links bleiben lesbar.

## Capabilities

### Modified Capabilities
- `tierbaukasten`: Hände und Füße als eigene Körperstellen.
- `merkmalskatalog`: Hände und Füße je Art.
- `koerperform`: Stumpf nach dem Entfernen.
- `kamera-und-auswahl`: Punkte der Füße weichen anderen Punkten aus.
- `tieranimation`: Hände an Armen.
- `tierprofile`, `tiere-teilen`: neue Angaben, alte Daten bleiben lesbar.
- `projektwissen`: Regeln für Füße und Hände.

## Impact

`src/catalog/`, `src/skeleton/`, `src/mesh/details.ts`, `src/scenery/terrain.ts`, `src/save/`, `src/share/`, `src/view/`, `src/app/`. Kein neues Format, nur neue Körperstellen und eine optionale Angabe.
