## ADDED Requirements

### Requirement: Regeln aus der vierten bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Lama, Leopard, Schwarzem Panther, Fledermaus, Seepferdchen, Schwan, Schnecke und Spinne entstanden sind.

#### Scenario: Bauformen der vierten Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `bananaEar` (`build/camelids.ts`), `batWings` und `batEar` (`build/bats.ts`), `uprightBody`, `gillFin`, `finEar`, `tubeSnout` und `coronet` (`build/seahorses.ts`), `snailShell` und `feelers` (`build/snails.ts`) sowie `spiderLeg` (`build/spiders.ts`); `arrivals4.ts` zeigt mit `leopardLike`, wie zwei Arten dieselbe Gestalt mit anderen Farben, anderer Oberfläche und anderer Haltung teilen

#### Scenario: Muster Rosetten
- **WHEN** ein Fell ringförmige Flecken braucht
- **THEN** gibt es das Muster `rosettes`: es reist als negativer Anteil auf dem Kanal von `net` (`patternChannel`), braucht also keinen neuen Kanal und gilt in beiden Modi, im 2D-Modus und im Pausenbild; die Formel steht in `patternAt` (`src/catalog/surfaces.ts`) und Zeile für Zeile gleich im Shader (`src/render/pattern.ts`), `npm run test:shader` vergleicht beide; Rosetten in Rumpfgröße wirken im Gesicht wie Clownsflecken, der Kopf bleibt einfarbig und bekommt kleine flache Marken

#### Scenario: Maße eines Beins
- **WHEN** eine Bauform ein Bein nicht über `leg()` baut
- **THEN** gilt (`src/skeleton/frame.ts`): Punkte über der Hüfte wachsen nur mit der Breite, Punkte zwischen Hüfte und Knöchel werden in der Höhe auf die Länge gestreckt und nach vorn mit der Länge vervielfacht, Punkte unter dem Knöchel wachsen wieder nur mit der Breite; `spiderLeg` gibt Knie und Fuß in Metern an und rechnet sie mit `at()` zurück

#### Scenario: Weit gespreizte Beine
- **WHEN** ein Bein seitlich absteht wie das einer Spinne
- **THEN** gilt: in der Luft streckt die Bewegung jedes Bein auf den Weg von der Hüfte zum Fuß, und ein Knie beugt sich höchstens bis 125 Grad oder 10 Grad über seine Ruhelage; ein tragendes Bein mit weit entferntem Fuß oder stark gefaltetem Knie lässt das Tier beim Schwimmen, Schweben und Fallen einsinken und im Lauf rutschen, deshalb bleiben tragende Beine kurz und körpernah und das Auffällige ist Zierde; die Bewegung schwenkt den Oberschenkel in die Ebene, in der ein Knie nach vorn beugt, und dreht ihn dann um die Linie von der Hüfte zum Fuß nach außen, dabei rollt ein weit gespreizter Oberschenkel um sich selbst, was man nur an Details sieht, die neben ihm hängen; `standing()` in `build/spiders.ts` rechnet diese Rolle für den Stand heraus

#### Scenario: Aufrechter Körper ohne Beine
- **WHEN** eine Art wie das Seepferdchen aufrecht schweben soll
- **THEN** liegen Brust, Bauch und Po als Formen übereinander (`uprightBody`), ein Vorderbein mit genau einem Knochen und ohne Stand macht sie zum Schwimmer; alles, was beim Fallen den Boden berühren soll, gehört zum Po und nicht zum Schwanz, sonst landet das Tier auf dem Schwanz und der Körper bleibt in der Luft

#### Scenario: Großes Teil am Platz des Schwanzes
- **WHEN** ein Teil wie das Schneckenhaus auf jedes Tier passen soll
- **THEN** ist es das Teil „Schwanz“ mit eigenen Knochen `seg0` und `seg1`; Linien auf einer Kuppel liegen eine Spur unter ihrer Fläche, sonst schweben sie in „Performance“ über den sechs Seiten

#### Scenario: Fallstricke der vierten Gruppe
- **WHEN** eine neue Art gebaut wird
- **THEN** gilt: Lider großer, vorgewölbter Augen wirken schläfrig oder grimmig, Lider in der Farbe des Auges sind unsichtbar; `sunk` versenkt ein Auge schon bei 0,3 fast ganz; eine dunkle Zeichnung aus Reihen kleiner Marken (`spot`) wirkt auf Federn wie eine Perlenkette, zwei große flache Marken je Seite sind ruhiger; der Radius einer Marke ist etwa ihr Durchmesser im Bild; Haarreihen am Bein, die an der Hüfte beginnen (`along` ab 0), wurzeln bei kleinen Tieren im Rumpf, drei Reihen ab 0,06 halten; ein kurzer Schwanz hinter gefalteten Flügeln braucht im Teilebild ein Tier ohne Flügel (`FOLDED_OVER_TAIL` in `tools/agent/pictures/views.ts`); das Bild in der Galerie rahmt nach der Ruhelage, was im Stand weiter reicht (Zierbeine), wird abgeschnitten und vom Test in `tests/gallery.test.ts` gemeldet

#### Scenario: Zufällige Wesen nach der vierten Gruppe
- **WHEN** nach einer neuen Gruppe ein Test mit zufälligen Mischungen oder Kartoffel-Wesen scheitert
- **THEN** ist bekannt, dass `randomPlan` mit jeder neuen Art andere Teile zieht; nach Gruppe 4 braucht das Wesen `parts50` 34.828 Dreiecke bei Grenze 32.500, ohne ein Teil der neuen Arten zu enthalten (Ursache in der Begrenzung in `src/potato`, steht in `docs/zu-pruefen.md`)

#### Scenario: Stand der Engstellen mit 82 Arten
- **WHEN** weitere Gruppen folgen
- **THEN** ist bekannt: der Stapel `arrivals4` hat 24 Bilder und rund 210 KB; das Lama braucht auf der feinsten Stufe von „Performance“ 12.786 von 15.000 Dreiecken (Wolle), der Leopard 10.420, alle anderen der Gruppe unter 10.000; `tools/agent/crowd.mjs` führt nur noch die 30 Namen, die noch fehlen
