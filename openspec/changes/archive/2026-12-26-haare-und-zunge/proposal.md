# Haare, Augenbrauen und Zunge

## Why

Haare, Augenbrauen und Zunge sollen wie alle anderen Körperteile tauschbar und entfernbar sein. Bisher gehören Mähnen zum Kopf, Bärte zum Maul und Quasten zum Schwanz, und Pferdemähnen sehen von der Seite wie eine Leiste aus Zacken aus.

## What Changes

- Neun neue Körperstellen mit eigenem Punkt: Kopfhaare, Gesichtshaare, Augenbrauen, Armhaare, Beinhaare, Bauchhaare, Po-Haare, Schwanzhaare und Zunge, je mit Länge und Fülle oder Breite.
- Jede Art, die so etwas hat, bringt eigene Formen mit. Arten ohne ein Merkmal bieten es nicht an.
- Haare bestehen aus Strähnen, die auf der Haut jedes beliebigen Körpers wachsen, weich an ihm herabfallen und mitschwingen: im Galopp, im Sprung, kopfüber und treibend unter Wasser.
- Zungen passen sich dem Maul an und kommen nach Art ihrer Herkunft heraus: hecheln, lecken, züngeln, greifen, herausschnellen.
- Neue Art Mammut mit Zotteln an allen Stellen. Der Mensch bekommt eine Frisur und einen Vollbart.
- Hinweise in der Nähe: Punkte der neuen Stellen erscheinen erst in der Nahansicht, Schaltflächen führen vom Kopf direkt zu den Kopfhaaren.
- Gespeicherte Tiere und alte Links behalten Mähne, Bart und Schweif.

## Capabilities

### Modified Capabilities
- `tierbaukasten`: Haare, Augenbrauen und Zunge als Körperstellen, Budget.
- `merkmalskatalog`: Merkmale je Art, Mammut.
- `maul`: Zunge unabhängig vom Maul.
- `weichgewebe`: Haare fallen und schwingen.
- `koerperform`: Länge und Fülle.
- `kamera-und-auswahl`: Punkte in der Nahansicht, benachbarte Stellen.
- `tierprofile`, `tiere-teilen`: alte Daten, neue Körperstellen.
- `projektwissen`: Regeln für Haare und Zunge.

## Impact

`src/catalog/`, `src/skeleton/`, `src/mesh/`, `src/animation/`, `src/render/`, `src/view/`, `src/app/`, `src/save/`, `src/share/`. Kein neues Format, nur neue Kennungen.
