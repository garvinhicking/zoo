## ADDED Requirements

### Requirement: Regeln aus der fünften bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Krabbe, Clownfisch, Velociraptor, Flugsaurier, Schimpanse, Wildschwein, Elch und Biber entstanden sind.

#### Scenario: Bauformen der fünften Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `crabLeg` (`build/crabs.ts`), `lobe`, `roundFin`, `roundTail` und `bandLens` (`build/reefFish.ts`), `sickleFoot`, `armFeathers` und `tailFan` (`build/raptors.ts`), `pteroWings` und `headCrest` (`build/pterosaurs.ts`), `palmAntlers` und `tusks` (`build/moose.ts`), `paddleTail` und `incisors` (`build/beavers.ts`) sowie `chimpHead` (`build/apes.ts`); `ANKLE`, `UNIT` und `standing` aus `build/spiders.ts` sind dafür exportiert

#### Scenario: Zierde am Bein über der Hüfte
- **WHEN** eine große Form wie eine Schere an einem Bein sitzt
- **THEN** liegt sie über der Hüfte und wird ohne `standing()` gebaut, denn zwischen Hüfte und Knöchel streckt der Rahmen jede Form auf die Beinlänge; der Oberschenkel hebt sie im Stand höher als in der Ruhelage (Krabbe: 1,35 zu 1,66), und `tests/gallery.test.ts` prüft, dass das Tier im Stand im Porträt bleibt (Grenze 0,97)

#### Scenario: Scharfe Farbgrenzen in „Performance“
- **WHEN** eine Zeichnung wie die Binden des Clownfischs in beiden Modi scharf sein soll
- **THEN** wird sie als geschlossene Manschette gebaut (`bandLens`: zwei Hüllen als `sheet`, jede der Rand einer flachen Linse durch den Körper, die helle ragt wenige Zentimeter aus der Haut, die dunkle dickere endet knapp darunter und bildet den Rand); Hautfarbe allein genügt nicht, weil das Gitter in „Performance“ 11 bis 17 cm Abstand hat; Noppen (`stud`) drehen sich nur um die Hochachse und stehen ab, wo die Haut nach oben oder unten zeigt, und kosten je 80 bis 90 Dreiecke; eine Kugel als Detail (`ball`) hat in „Performance“ zu wenige Ecken; die Achsen der Manschette werden an der Haut gemessen, nicht geschätzt

#### Scenario: Übergang einer Hautfarbe
- **WHEN** eine Hautfarbe an einer anderen enden soll statt zu verlaufen
- **THEN** bekommt ihre Oberfläche ein kleines `fade` (`surface(id, { …, fade: 0.07 })`); ohne Angabe verlaufen Fell und Haut über 35 cm, nur `wet` und `smooth` über 5 cm; so endet das helle Gesicht des Schimpansen als Maske am schwarzen Fell

#### Scenario: Dünne Formen aus Haut nebeneinander
- **WHEN** zwei dünne Formen aus Haut dicht nebeneinander stehen, wie die Augenstiele der Krabbe
- **THEN** werden sie in „Performance“ auf die Gitterweite verdickt und verschmelzen; sie brauchen mehr Abstand als ihre Dicke im gröbsten Gitter (0,16 m) oder werden als Detail gebaut

#### Scenario: Achsen der Flügelfaltung
- **WHEN** ein Flügel gefaltet wird
- **THEN** dreht `x` um die Spannweite, `y` um die Flügelnormale (Schwenk in der Fläche) und `z` um die Flügeltiefe (heben und senken); der Flugsaurier nutzt `arm: z −64, x 12`, `hand: y 128`, `tip: y 10`

#### Scenario: Haar unter dem Fell
- **WHEN** ein Haarteil im Teilebild leer bleibt oder als verborgen gemeldet wird
- **THEN** liegt es unter Formen des Kopfs oder Rumpfs und wird weggelassen oder höher gesetzt (Mähne des Elchs)

#### Scenario: Dünne Schnauze in der gröbsten Stufe
- **WHEN** eine schmale Schnauze (`muzzle`, Breite 0,56) länger als 0,95 wird
- **THEN** löst sich in Stufe 1 von „Performance“ ein Stück des dünnen Kiefers als eigene Insel und das Netz zerfällt; der Velociraptor nutzt deshalb die Länge 0,92, und jede neue Art wird in allen fünf Stufen auf ein zusammenhängendes Netz geprüft

#### Scenario: Zufallstests mit neuen Arten
- **WHEN** nach neuen Arten ein Test mit zufälligen Mischungen oder Kartoffel-Wesen reißt
- **THEN** wird geprüft, ob derselbe Fehler mit alten Arten und den Quellen vor dem Change auftritt, die Ursache behoben und mit einer Zufallsprobe aus mehreren hundert Fällen vorher und nachher belegt; Grenzen und Startwerte bleiben, wie sie sind

#### Scenario: Gehobener Fuß beim Nachgeben
- **WHEN** eine gespeicherte Haltung nicht ganz passt und `PoseCheck.fit` (`src/animation/fit.ts`) sie abschwächt
- **THEN** bleibt ein gehobener Fuß zuerst gehoben (mindestens `LIFT_OFF`); erst wenn das nicht passt, darf er wie früher herunterkommen; sonst setzt eine Rundung um ein halbes Grad einen Fuß ab

#### Scenario: Arm eines niedrigen Zweibeiners
- **WHEN** ein Zweibeiner auf sehr kurzen Beinen einen langen Arm trägt
- **THEN** baut `src/skeleton/build.ts` den Arm kürzer, bis seine Details über dem Boden bleiben (`lowestBuilt`); gemessen wird die gebaute, abgespreizte Form, damit Gorilla, Affe und Faultier ihre Arme behalten

#### Scenario: Kartoffel-Wesen bleibt im Stand auf seinen Füßen
- **WHEN** ein Kopf, Schwanz oder Rüssel eines stehenden Kartoffel-Wesens beim Umschauen oder Pendeln in den Boden reichen würde
- **THEN** pendelt er weniger, statt den Körper von den Füßen zu heben (`src/potato/poser.ts`, in `update` bei der Hebung über den Boden), und ein Teil, an dem ein tragendes Bein hängt, pendelt gar nicht von selbst (`bears` in `driverFor`); offen bleibt, dass `settle` mit der gebauten Form rechnet: hängt ein Teil schon in der Standhaltung tiefer, erreichen einzelne Beine den Boden nicht (11 von 1.667 Beinen in 750 Zufallsplänen, vorher 40)

#### Scenario: Engpässe mit 90 Arten
- **WHEN** weitere Arten geplant werden
- **THEN** gilt als Stand: die Teilebilder der Gruppe liegen in `src/pictures/sheets/arrivals5/` (24 Dateien, rund 217 KB); am nächsten an der Grenze von 15.000 Dreiecken liegen Schimpanse (12.113) und Wildschwein (9.667); `tools/agent/crowd.mjs` hält noch 22 freie Namen für künftige Arten
