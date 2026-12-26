# Design

## Context

Köpfe bestehen aus Schädel (`skull`), Maul, Nase, Augen und Ohren als getrennten Teilen, die frei getauscht werden. Bisher lag jeder Kopf waagrecht, und der Maulkeil im Feld rechnete in Weltachsen. Ein Pferdekopf hängt aber schräg, und sein Maul muss dieser Neigung folgen, auch wenn es von einer fremden Art stammt.

## Entscheidungen

**Neigung als Angabe des Kopfs, nicht des Mauls.** `HeadDef.tilt` dreht den Rahmen des Kopfs um X. Maul und Nase hängen an diesem Rahmen und drehen sich mit; `JawJoint.tilt` gibt die Neigung an Feld und Poser weiter. `mesh/field.ts` dreht die drei Stellen, die relativ zum Kiefergelenk rechnen (Knochentrennung, Maulinneres, Maulspalt), mit zwei Multiplikationen in den Maulraum. Alternative war, den Pferdekopf nur aus schräg gestellten Formen zu bauen; dann hätte der Maulkeil waagrecht durch den schrägen Kopf geschnitten und fremde Mäuler hätten waagrecht aus dem Kopf geragt. Ohne `tilt` sind Kosinus 1 und Sinus 0, alle übrigen Arten bleiben bitgleich (Fingerabdruck von 38 Arten unverändert).

**Zwei neue Bauformen statt Schalter an `snout`.** `horseHead`/`softMouth` und `catMouth` sind eigene Funktionen in `build/head.ts`. Das alte Maul mit `pads` bleibt für die Arten, die es weiter nutzen. So ändert sich keine Art, die nicht umgestellt wurde.

**Kurze Maulspalte über das Gelenk.** Der Maulkeil schneidet vom Gelenk an nach vorn durch den ganzen Kopf. Pferde, Katzen, Panda, Affe und Eule bekommen deshalb ein Gelenk weit vorn und einen Unterkiefer, der erst kurz davor beginnt. Das beseitigt die breite Linie quer über das Gesicht.

**Flecken als Formen, die die Haut durchbrechen.** Augenflecken des Pandas, Wangen des Tigers, Schleier der Eule und der gelbe Halsfleck des Pinguins sind flache Ellipsoide mit eigener Fläche und kleinem `fade`. Das kostet je Fleck eine Form im Feld, bleibt aber in beiden Modi erkennbar.

**Farbgrenzen in „Performance“ (Review Abschnitt 4 Punkt 5).** Geprüft: Die Breite einer Grenze kommt aus `fade` der Fläche und, für die Bauchfarbe, aus einem festen Übergang über die Normale. Beides lässt sich ohne Rechenzeit verkleinern (`fade` je Fläche, neu `SurfaceDef.edge`). Die untere Grenze ist die Maschenweite: Farben liegen je Ecke im Netz und werden über das Dreieck gemischt. Schärfer ginge nur mit Flächengrenzen im Shader oder einem feineren Netz; beides kostet Rechenzeit auf dem Zielgerät und wurde nicht gebaut. Umgestellt wurden Panda und Pinguin; Fuchs, Känguru, Hirsch, Kuh und Pfau bleiben, weil ihre Grenzen weich gemeint oder Muster im Shader sind.

**Paddelflosse.** Die Schulter aller Flügel sitzt oben am Rücken. Eine Flosse, die von dort nach unten klappt, liegt auf dem Rücken oder vor dem Bauch. `WingFold.low` setzt die Schulter auf halbe Brusthöhe an die Flanke; nur der Stil `flipper` nutzt es.

**Gesichtsstreifen des Zebras.** `stripes` staffelt nach Z; am geneigten Kopf wurde ein Streifen um Auge und Maul zur Fläche. Das Gesicht trägt deshalb das neue Muster `bars`: schmale Streifen quer zur Nasenlinie, über die Wange geneigt. Die vier Kanäle von `patternMix` sind belegt, aber nur mit Werten ab 0; `bars` reist als negativer Anteil auf dem Kanal von `spots` (`patternChannel`). Der Shader bekommt dafür einen `else if`-Zweig, kein weiteres Attribut; Fragmente anderer Tiere rechnen nichts zusätzlich. Hals und Rumpf behalten `stripes`, das Maul ist eine eigene dunkle Fläche ohne Muster. Geprüft: `colors.ts` summiert mit Vorzeichen und normiert nur die Musterfarbe über Gewichte, nicht über die Anteile; das Detailmaterial trägt Nullen; die Teilebilder multiplizieren die Anteile nur; das 2D-Bild der Pause ruft `patternAt` mit der Musterart auf.

## Nicht übernommen

- Unregelmäßige Stirnzeichnung der Katze und spitz auslaufende Tigerstreifen: Muster liegen im Shader, dessen vier Kanäle belegt sind.
- Weiß bis ans Kinn beim Pinguin: Stattdessen der gelbe Fleck des Kaiserpinguins, der den Kopf deutlicher absetzt.
- Ohrmuschel mit Rand und Höhlung beim Affen: unter einer Rasterweite, verschwände in „Performance“.
- Bart des Einhorns bleibt als kurzer Kinnbart; er gehört zur Fabelgestalt.

## Risiken

- Zwischen den Gesichtsstreifen des Zebras und den Halsstreifen liegt an der Kehle eine schmale helle Naht, weil dort beide Muster ausblenden.
- Kopfbilder zeigen manchmal die herausschauende Zunge; das ist die Ruhebewegung.
- `tests/hair.test.ts` misst die Reichweite der Zunge jetzt entlang der Maulrichtung, weil das Pferdemaul als Träger im Test nach unten zeigt. Die Grenze selbst ist unverändert.

## Messwerte

Summe der Bauzeit aller 50 Arten in „Performance“: 1697 ms vorher, 1688 ms nachher. Dreiecke aller Arten: 462 344 → 452 823 („Performance“), 1 893 363 → 1 880 696 („Hohe Qualität“). Schwerer wurden Tiger (38,8 → 44,8 ms), Panda (34,8 → 36,9 ms) und Pinguin (13,0 → 14,8 ms), leichter die vier Pferde und der Löwe (50,1 → 41,8 ms).
