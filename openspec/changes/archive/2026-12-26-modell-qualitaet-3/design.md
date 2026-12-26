# Design

## Context

Stand davor: Commit 709793e (Build 42). Die Mängel stehen in `openspec/changes/archive/2026-12-26-modell-qualitaet-2/review.md`, Abschnitte 3 und 4. Jeder Mangel wurde zuerst am Bild geprüft.

## Entscheidungen

### Wolle aus runden Büscheln
- Ein Haar mit `puff` ist kein flacher Streifen, sondern eine Kuppel: Dicke `halfWidth * puff`, Breite nach einem Halbkreisprofil, fünf Ringe, eine Ecke mehr, Ringe zum Ende hin dichter. Die Normalen zeigen wie bei einer Kugel nach außen, deshalb wirkt ein Büschel schon mit wenigen Dreiecken rund.
- Das Schaf trägt etwa 140 solcher Büschel statt mehrerer hundert Locken. Die 25 Wollformen im Feld entfallen, der Rumpf selbst ist dicker. Das halbiert die Bauzeit, weil das Feld weniger Formen prüft.
- Die Wurzel eines Büschels sinkt nur 1,2 cm unter die Haut. Mit der alten Tiefe (35 % der Dicke) lag sie in „Hohe Qualität“ tiefer als die Grenze, ab der `growHair` Haare im Körper verwirft.
- Verworfen: Wolle nur aus dem Körper (Buckel unter 25 cm verschleift `BODY_BLEND`), und mehr Locken (zerfallen in „Performance“ in Punkte, weil das Budget sie ausdünnt).

### Köpfe und Rümpfe
- Katze und Tiger: runder Kopf mit kurzer heller Schnauze. Der Tiger behält die gestreifte Kopfhaut; helle Flecken über den Augen und am Maul mit schmalem Übergang (`fade` 0,1), sonst wird der ganze Kopf hell.
- Ohrfutter: flache `ball`-Details am Knochen `tip` für die Stile `round`, `cat` und `pointed`, vorn (rosa) und hinten (weißer Fleck des Tigers).
- Kippohr `flop`: im Feld nur die Wurzel, das Blatt ist ein flaches `limb`-Detail. So ist es dünn und kostet keine Formen.
- Ringelschwanz `curl`: kurze Wurzel im Feld, die Spirale ist ein `limb`-Detail.
- Eule: aufrechter (`upright` 74), größerer Kopf ohne sichtbaren Hals, Flügelstil `short` liegt an.
- Chamäleon: Beinstil `sprawl`, Muster `stripes` als Querbänder.
- Delfin: Rumpf als Spindel, Kopf ohne zusätzlichen Block, schmaler Schnabel.

### Zierbeine
- `idleLegs` in `newcomers.ts`: `limb`-Details am Knochen `spine`, die vom Bauch seitlich zum Boden reichen. Sie tragen nicht und bewegen sich nur mit dem Rumpf. Schmetterling ein Paar, Hummer drei Paare.
- Sie gehören zum Bauch. An einem höheren Körper hängen sie in der Luft; das ist festgehalten, nicht gelöst.
- Der Körper von Schmetterling und Hummer liegt tiefer (`reach` 0,4 und 0,36). Die Schere steigt vor dem Handgelenk an, statt wie ein Fuß flach zu liegen.

### Gemeinsame Fehler
- Ohröffnung `none`: hautfarbene Scheibe von 1,8 cm statt dunkler Kugel.
- Schnäbel: Der Unterschnabel von `slimBeak` läuft bis an den Oberschnabel; `bentBeak` und der Hakenschnabel von Adler und Greif ruhen weiter geschlossen (`open`).
- Lippenrand: `rim` in `mesh/field.ts` von `0.006 + 0.1 r` auf `0.002 + 0.05 r`, Übergang 1 statt 2 cm. Der rosa Spalt kam vom Rand, den das Feld als Maulinneres färbt, nicht nur von `open`. Zusätzlich `open` 0 bei Arten ohne Grund für ein offenes Maul.

## Nicht übernommen
- Hummerkörper direkt am Boden: Die Hüfthöhe hängt an der Beinlänge; kürzere Beine als 0,36 lassen die Scheren im Boden versinken.
- Flamingoschnabel als ein Stück: Der Knick braucht zwei Hälften; die Lücke ist kleiner, im Modus „Performance“ bleiben zwei Zinken sichtbar.
- Naht am Hakenschnabel von Adler und Greif: schmaler, aber sichtbar, weil der Unterschnabel ein eigener Knochen ist.
- Übrige Punkte aus Abschnitt 4 (Fellkanten, Zunge, Muster am Bauch) nur in `docs/zu-pruefen.md` festgehalten.

## Risiken
- Gespeicherte Tiere mit Teilen der elf Arten bleiben gültig, sehen aber anders aus (Eulenrumpf aufrechter, Chamäleonbeine abgespreizt).
- Der schmalere Lippenrand ändert jedes Maul. Bilder aller Arten in beiden Modi verglichen.
