# Proposal

## Why

Beim Beugen fallen die Flächen an Gelenken bisher ineinander und verlieren Volumen, weil jeder Hautpunkt nur starr zwischen Knochen gemittelt wird. Echte Haut trifft an Falten aufeinander, staucht sich und wird von Muskeln darunter geformt. Das soll die Tiere lebendig und weich wirken lassen.

## What Changes

- Haut an Gelenken durchdringt sich nicht mehr: Beide Seiten einer Falte stoßen aneinander, stauchen sich und weichen seitlich aus
- Auf der Außenseite eines gebeugten Gelenks spannt sich die Haut, statt einzufallen
- Muskelschicht unter der Haut: Muskeln werden beim Anspannen kürzer und dicker, ihre Gegenspieler länger und flacher
- Weiche Partien wie Bauch und Ohren schwingen bei Bewegung leicht nach
- Muskeln und Weichheit werden je Körperteil im Merkmalskatalog geführt
- Beide Render-Modi zeigen den Effekt, im Modus „Performance“ mit weniger Muskeln

Nicht enthalten: Kollision zwischen verschiedenen Körperteilen (etwa Rüssel gegen Bein), Muskeln für Gesichtsausdrücke, Regler für Muskelstärke.

## Capabilities

### New Capabilities
- `weichgewebe`: Verhalten von Haut, Falten, Muskeln und nachschwingenden Partien bei Bewegung

### Modified Capabilities

Keine. Der Change `prototype-elefant-hund` ist noch nicht archiviert; seine Specs bleiben gültig und werden hier nur ergänzt.

## Impact

- Baut auf dem Change `prototype-elefant-hund` auf und sollte erst nach dessen Abnahme umgesetzt werden
- Betroffen: Merkmalskatalog, Körperberechnung im Worker, Animation, Materialien beider Modi
- Mehr Rechenaufwand auf der GPU je Hautpunkt, besonders wichtig auf dem Fire-Tablet
- Keine neuen Abhängigkeiten
