# Design

## Context

Der Körper entsteht aus einem Distanzfeld, in dem alle Formen eines Teils weich verschmelzen. Ober- und Unterkiefer der Hundeschnauze sind dadurch ein einziges geschlossenes Mesh. Kleine Details wie Augen und Krallen sind bereits eigene Meshes, die starr einem Knochen folgen.

## Goals / Non-Goals

**Goals:**
- Öffnung direkt im Distanzfeld, damit Mesh und Übergänge weiterhin automatisch entstehen
- Gebisse als Katalogdaten, damit spätere Arten keine neue Logik brauchen

**Non-Goals:**
- Mimik und Lippenbewegung über den Kiefer hinaus

## Decisions

### 1. Mundraum als abgezogene Form
Der Katalog erhält Formen, die vom Körper abgezogen werden. Das Maul wird leicht geöffnet vermascht, denn nur so liegen Punkte auf beiden Lippen. Geschlossen wird es durch Drehen des Unterkiefers. *Alternative:* zwei getrennte Meshes für die Kiefer; sie bräuchten an den Mundwinkeln eine sichtbare Naht.

### 2. Harte Trennung der Knochengewichte
Zwischen Ober- und Unterkiefer wird nicht weich überblendet, sonst zieht der Unterkiefer den Oberkiefer mit. Nur im Bereich der Mundwinkel gehen die Gewichte ineinander über.

### 3. Zähne aus einer Zahnreihe
Eine Zahnreihe ist eine Kurve mit Anzahl, Größe und Form je Abschnitt. Daraus entstehen Kegel und abgerundete Quader als Details am Knochen. Im Modus „Performance“ werden Schneide- und Backenzähne zu Leisten zusammengefasst, Eckzähne bleiben einzeln.

### 4. Zunge als Kette
Die Zunge ist wie der Schwanz eine Kette aus drei Knochen, aber ein eigenes Mesh, damit sie nicht mit dem Kiefer verschmilzt.

### 5. Mindestöffnung nach Rasterweite
Bei grobem Raster würde ein schmaler Spalt zuwachsen. Der abgezogene Raum erhält daher eine Mindesthöhe von zwei Rasterweiten, der Ruhewinkel des Kiefers gleicht das aus.

## Risks / Trade-offs

- [Grobe Raster zeichnen unruhige Lippen] → Kopfbereich feiner vermaschen, falls Mindestöffnung und Lippenform nicht reichen; Dreiecksbudget wird per Test geprüft
- [Zähne stechen durch die Lippen] → Test misst bei geschlossenem Maul den Abstand jedes Zahns zur Außenfläche
- [Überschneidung mit dem Change `weiche-haut-und-muskeln`] → Maul zuerst umsetzen, die weiche Haut nimmt den Kiefer danach als weiteres Gelenk auf
