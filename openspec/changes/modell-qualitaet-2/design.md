# Design: Zweite Qualitätsrunde

## Context

Die Mängel stehen in `openspec/changes/archive/2026-12-26-modell-qualitaet/review.md`. An Bildern von Build 39 bestätigten sich alle, mit zwei Abweichungen: Die Kuh hatte bereits ein Euter, es lag aber verdeckt zwischen den Hinterbeinen. Die „Ringe wie Holzmaserung mit Flimmern am Bauch“ der Katze kamen nicht aus der Bauform, sondern aus dem Streifenmuster.

## Goals / Non-Goals

- Ziel: Jede der zehn Arten ist in Seitenansicht, schräg von vorn und am Kopf an Umriss und Kopf erkennbar, in beiden Render-Modi.
- Ziel: Keine der übrigen 40 Arten sieht schlechter aus. Teile bleiben frei tauschbar, Speicherstände und Links gültig.
- Kein Ziel: neue Arten, neue Funktionen, neue Rangfolge.

## Decisions

- **Wahlfreie Angaben statt geänderter Vorgaben.** Jede neue Angabe einer Bauform hat den alten Wert als Vorgabe. So ändern sich nur Arten, die sie nennen. Geprüft mit einem Fingerabdruck der Netze aller 50 Arten vor und nach dem Change: Genau die zehn Arten weichen ab. Alternative „Vorgaben der Schnauze für alle ändern“ verworfen, weil dabei in der ersten Runde Drache und Pegasus unbemerkt schlechter wurden.
- **Beuliger Rumpf.** Die Dellen entstehen, weil Brust, Bauch und Po drei Ellipsoide sind und der Bauch 10 cm tiefer hängt. `depth` (längere Ellipsoide) und `tuck` (Bauch anheben) ergeben eine Walze mit geradem Rücken: Schwein, Kuh, Nilpferd, Krokodil.
- **Langer, vorgestreckter Hals.** Der Hals ist der Weg `HeadDef.at`. Kürzer und flacher bei Kuh, Schaf, Hase, Tiger und Affe.
- **Kugelnase.** `leather` und `nostrils` sind Ellipsoide vor der Schnauze. Tiger und Hase nehmen `button` (flaches Dreieck im Gesicht), die Kuh die neue `broad` (breit und flach über das ganze Maul), das Schwein eine größere `disc` mit dunklerer Stirnfläche als Detail, weil die Haut eine Scheibe rund schleift.
- **Offenes Lippenmaul.** Die Lippenlinie ist Teil des Kiefers und bleibt. Kleinere Ruheöffnung (`open`) bei Pflanzenfressern; Katze, Tiger und Hase mit `pads` statt langer Lippen; beim Nilpferd `chin` für einen flachen Unterkiefer und eine Öffnung, die nur noch beim Gähnen über null steigt.
- **Abgespreiztes Bein (`sprawl`).** Ein gewöhnliches Bein mit Oberschenkel und Unterschenkel im Feld, dessen Knie seitlich liegt. Der Poser liest die Richtung wie beim Frosch aus der Ruhehaltung. Verworfen: Unterschenkel als Detail wie beim Frosch (Fuß wäre eine Insel im Feld, Haare am Bein fänden keine Haut) und ein dünnes Bein mit `slim` (Fesselhaare wachsen nicht, Haltung nach dem Laden wich ab). Der Unterschenkel steht 10 cm schräg, damit das Knie offen genug gebaut ist: Mit senkrechtem Unterschenkel blieb dem Bein nur 5 cm zum Einfedern, und das Krokodil sank beim Stolpern 2,4 cm ein.
- **Rückenschilde und Schwanzkamm.** `saw` ist ein `sheet` mit Zacken, auf dem Rücken in vier Reihen, am Schwanz als Angabe von `tail` mit einer Reihe je Knochen, damit der Kamm mitbiegt.
- **Wolle.** Höcker im Feld verschleift die Haut. Das Vlies ist deshalb Haar (`fleece`, `fleeceRump`) in den Stellen Bauchhaare und Po-Haare, dazu ein Wollkragen am Hals.
- **Widderhorn.** `coil` rollt das Horn in der Ebene neben dem Kopf, hinter und unter dem Auge.
- **Streifen.** Zwei Änderungen im Muster `stripes`, in `patternAt` und im Shader gleich: Die Schwelle schwankt entlang jedes Streifens (an- und abschwellend, nie unterbrochen), und Rumpf- und Beinstreifen werden als fertige Muster gemischt statt über einen gemischten Ort. Der gemischte Ort zeichnete in Bauchhöhe feine Ringe. Ein eigenes Tigermuster verworfen: Die vier Kanäle von `patternMix` sind belegt, ein weiteres Vertex-Attribut sprengt die Grenze von 16.
- **Affe.** Bleibt Zweibeiner (`stance: 2`), steht aber mit `upright: 44` vornübergebeugt, mit Armen bis zum Boden. Ein Wechsel auf vier Beine hätte gespeicherte Tiere mit Affenpo verändert.

## Mitgeänderte Arten

- Zebra und T-Rex durch das Streifenmuster. Bilder vorher und nachher verglichen: Streifen unregelmäßiger, keine Ringe mehr an den Oberschenkeln, sonst gleich.
- Keine weitere Art: Netze und Farben der übrigen 38 Arten sind unverändert.

## Geänderte Prüfungen

- Keine Testgrenze und keine Fixture geändert. `tests/fixtures/poses.json` enthält keine der zehn Arten.
- `STYLE` der Bilder der Teileauswahl von 3 auf 4, weil das Streifenmuster im Shader liegt; alle Bilder neu.

## Risks / Trade-offs

- Das Vlies kostet Rechenzeit beim Bau des Schafs → einmalig je Tier, Messwerte in den Tasks; das Budget von 15.000 Dreiecken bleibt eingehalten, weil `growHair` kürzt.
- Abgespreizte Beine an sehr hohen Körpern lassen den Bauch auf dem Boden liegen → wie bisher bei kurzen Krokodilbeinen.
- Die Arme des Affen reichen bis zum Boden → beim Gehen schwingt ein Arm gestreckt nach vorn; Sichtprüfung.
