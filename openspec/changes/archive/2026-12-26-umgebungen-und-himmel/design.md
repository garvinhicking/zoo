# Design

## Context

`Stage` zeigte eine feste Wiese aus Scheibe und Grasbüscheln. Der `Poser` stellte alle Füße auf Y = 0. Das Fire HD 10 von 2021 ist das Zielgerät.

## Goals / Non-Goals

**Goals:** Viele Umgebungen mit wenigen Draw Calls, genauer Bodenkontakt, eine Quelle für 3D-Bild, 2D-Bild und Tests.

**Non-Goals:** Schwimm- und Flugbewegungen (`bewegungsarten`), Umgebung im gespeicherten oder geteilten Tier, Geräusche.

## Decisions

### 1. Landschaft als Daten ohne Browser
`src/scenery/` baut jede Landschaft als einfache Dreiecksliste mit Farben. Jedes Stück hat einen Anker entlang des Weges. Alles liegt in einem einzigen Mesh. Der Vertex-Shader schiebt die Anker am Tier vorbei und wiederholt sie nach einer festen Länge. `placeVertex` rechnet dasselbe auf der CPU, für das 2D-Bild und die Tests.

### 2. Höchstens fünf Draw Calls in „Performance“
Tier, Himmel, Landschaft, dazu bei Bedarf Wasser und Niederschlag. Der Himmel ist ein Mesh aus Farbverlauf, Himmelskörper, Sternen und Wolken und wird nach allen undurchsichtigen Teilen gezeichnet. Der weiche Schatten unter dem Tier steckt im Shader des Bodens, so passt er auch auf Steine.

### 3. Boden als Funktion
`Terrain.height(x, along)` liefert die Höhe exakt so, wie die Dreiecke gezeichnet werden: Steine sind Vielecke mit schrägem Rand, der Berghang ist ein Gitter. Die Welt sinkt um `base(travel)`, damit das Tier beim Bergaufgehen im Bild bleibt.

### 4. Füße
Eine Sohle tastet neun Punkte ab, neigt sich mit dem Boden und liegt auf dem höchsten Punkt. In der Luft geht die Höhe weich vom verlassenen zum nächsten Auftrittspunkt über. Der Rumpf liegt auf der Geraden durch die mittlere Höhe vorderer und hinterer Füße. Schultern und Hüften gleiten höchstens 24 cm, den Rest gleicht das Knie aus. Lange Mittelfüße wie beim Pferd neigen sich nur wenig, sonst risse das Bein ab.

### 5. Kamera bleibt im Raum der Ruhehaltung
Alle Ansichten werden weiter für ebenen Boden geplant. Erst beim Zeichnen wandert das Ziel mit Höhe und Neigung des Tieres mit (`Poser.settle`).

### 6. Wasser steigt zum Tier
Das Tier bleibt an seinem Platz, der Wasserspiegel richtet sich nach seinem Rumpf. So passen Kamera und Bildausschnitt ohne Sonderfälle. Tier, Füße und Wellen heben sich gemeinsam.

### 7. Räume wie ein Puppenhaus
Wände sind nur von innen sichtbar, Fenster sind echte Öffnungen zum Himmel. Häuser, Bäume und Möbel zwischen Kamera und Tier schrumpfen weg.

### 8. Getrennte Angaben für den Himmel
Wolken, Wetter und Himmelskörper sind frei kombinierbar. In Räumen sieht man sie durch die Fenster. Unter Wasser und vor der einfarbigen Wand sind sie ausgeblendet.

### 9. Tier bleibt der Star
Nachts und in der Dämmerung wird die Landschaft über einen Farbton abgedunkelt, das Licht auf dem Tier bleibt heller. Landschaften sind grob und flächig, das Tier trägt die feinen Texturen.

### 10. Pause aus denselben Daten
Das 2D-Bild sortiert die Dreiecke der Landschaft nach Tiefe und malt sie einmal als Farbflächen.

## Risks / Trade-offs

- [Himmelskörper steht hinter dem Tier, das Licht kommt von vorn] → bewusst, sonst wäre das Tier dunkel
- [Bildrate auf dem Fire-Tablet ist nicht gemessen] → Budget im Test, offener Punkt in `docs/zu-pruefen.md`
- [2D-Bild kostet beim ersten Mal Zeit] → einmalig, kleine und unsichtbare Dreiecke entfallen
