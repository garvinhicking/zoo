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
Der Katalog legt je Maul ein Kiefergelenk mit Ruhewinkel fest. Der Keil zwischen beiden Lippen wird vom Distanzfeld abgezogen. Vermascht wird mit weit offenem Kiefer (34°), denn nur so liegen Punkte auf beiden Lippen. Geschlossen wird durch Drehen des Unterkiefers; beide Lippen treffen sich dann genau in der waagerechten Ebene des Gelenks. *Alternative:* zwei getrennte Meshes für die Kiefer; sie bräuchten an den Mundwinkeln eine sichtbare Naht.

### 2. Harte Trennung der Knochengewichte
Zwischen Ober- und Unterkiefer wird nicht weich überblendet, sonst zieht der Unterkiefer den Oberkiefer mit. Nur im Bereich der Mundwinkel gehen die Gewichte ineinander über.

### 3. Zähne aus einer Zahnreihe
Eine Zahnreihe ist eine Kurve mit Anzahl, Größe und Form je Abschnitt. Daraus entstehen Kegel und abgerundete Quader als Details am Knochen. Im Modus „Performance“ werden Schneide- und Backenzähne zu Leisten zusammengefasst, Eckzähne bleiben einzeln.

### 4. Zunge als Kette
Die Zunge ist wie der Schwanz eine Kette aus drei Knochen, aber ein eigenes Mesh, damit sie nicht mit dem Kiefer verschmilzt.

### 5. Feineres Raster an der Schnauze
Bei grobem Raster würde die Schnauze schrumpfen und das Gebiss überstehen. Die Gitterabstände sind deshalb im Bereich der Schnauze kleiner (Faktor 0,55 im Modus „Performance“, 0,8 in „High Quality“) und wachsen nach außen allmählich. Zum Ausgleich sind die übrigen Abstände etwas größer, damit das Dreiecksbudget eingehalten wird. Bei grobem Raster rücken die Zähne zusätzlich leicht nach innen. *Alternative:* größere Mindestöffnung je Rasterweite; das löst nur den Spalt, nicht die schrumpfende Schnauze.

## Risks / Trade-offs

- [Grobe Raster zeichnen unruhige Lippen] → Schnauze wird feiner vermascht; Dreiecksbudget wird per Test geprüft
- [Zähne stechen durch die Lippen] → Test misst bei geschlossenem Maul den Abstand jedes Zahns zur Außenfläche
- [Überschneidung mit dem Change `weiche-haut-und-muskeln`] → Maul zuerst umsetzen, die weiche Haut nimmt den Kiefer danach als weiteres Gelenk auf
