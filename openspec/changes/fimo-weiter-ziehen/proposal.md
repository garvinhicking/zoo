# Fimo: weiter ziehen

## Why

Beim Kneten endet ein Zug nach etwa einer Fingerbreite, und ein zweiter Zug an derselben Stelle bringt nichts mehr. Der Nutzer möchte stärker ziehen können (27.12.2026): Ein Kind soll eine Nase, ein Ohr oder eine Beule am Rücken deutlich sichtbar lang herausziehen. Die bisherige Grenze, höchstens 3,5-fach gedehnte Haut, war ein Notbehelf gegen zerknitterte Haut; mit 5 sah wildes Kneten deutlich schlechter aus.

## What Changes

- Die Ursache des Zerknitterns wird dort behoben, wo sie entsteht: Ein Strich endet, bevor ein Dreieck der Haut anders liegt, als die Knete die Haut an seinen Ecken gedreht hat (Knickwächter). Damit darf gezogene Haut 6-fach statt 3,5-fach gedehnt werden.
- Kein Punkt entfernt sich mehr als 1,45 m statt 0,8 m von seinem gebauten Ort.
- Kann die Knete dem Finger nicht weiter folgen, zieht das nächste Stück mit schmalerer Kugel weiter (zweimal je 0,55-fach): Weit Gezogenes wird zur Spitze hin dünner, wie echte Knete. Das wirkt auch, wenn man noch einmal am Ende des Gezogenen anfasst.
- Der Kneter sucht den längsten Weg, den die Knete noch mitgeht, in Hälften statt in Schritten von einem Fünftel. Die Knete folgt bis dicht an die Grenze und bleibt bei langen Wischern nicht mehr ganz stehen; im Mittel rechnet ein Bild dabei schneller.
- Eindrücken, Aufblasen und Glätten behalten ihre Grenzen und ihre Form. Squishy ist nicht berührt.
- Die Verformung selbst (`warp.ts`), das Speicherformat und der Link bleiben Byte für Byte gleich: Gespeicherte, geteilte und verlinkte Tiere und Wesen sehen aus wie vorher.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `skelett-bearbeiten`: Reichweite und Grenzen des Ziehens in „Fimo“.
- `projektwissen`: Wo die Grenzen der Knete liegen, warum Haut zerknittert und wie man es misst.

## Impact

Geändert: `src/clay/knead.ts` (Grenzen, Knickwächter, Suche des Wegs, `startPull`, `pullTo`), `src/app/fimo.ts` (Ziehen nutzt `pullTo`), `tests/kneading.ts`, `tests/clay.test.ts`. Unverändert: `src/clay/warp.ts`, `clay.ts`, `code.ts`, Worker, Link, Speicher, `src/potato`, Squishy. Ein weiter Zug besteht aus bis zu vier statt ein bis zwei Strichen; die Grenze von 160 Strichen und die Kürzung für den QR-Code bleiben. Die Zahl der Dreiecke ändert sich nicht.
