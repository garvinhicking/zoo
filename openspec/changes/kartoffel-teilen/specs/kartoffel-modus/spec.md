## ADDED Requirements

### Requirement: Boden und Wasser unter dem Wesen
Der Gang MUST sich jedem Boden anpassen, den die Orte des Spiels haben, und MUST Wasserlinie und Umriss des Wesens nennen.

#### Scenario: Steine und Berge
- **WHEN** ein Wesen auf Steinen oder am Hang steht oder läuft
- **THEN** steht jeder tragende Fuß auf dem Boden an seiner Stelle und neigt sich mit ihm, der Körper folgt Höhe und Neigung, und ein Wesen ohne tragende Beine liegt auf

#### Scenario: Wasser
- **WHEN** ein Wesen auf dem Wasser steht oder schwimmt
- **THEN** ist sein Bauch etwa zur Hälfte nass und das Maul möglichst trocken; beim Tauchen verschwindet es ganz und kommt wieder hoch

### Requirement: Bewegung gehört zum Wesen
Bewegungsart, Pause, Aufstehen und das Folgen der Kamera MUST zu einem Wesen gehören und DÜRFEN keinen Spielmodus voraussetzen.

#### Scenario: Auf jeder Bühne
- **WHEN** etwas anderes als die Werkstatt ein Wesen zeigt
- **THEN** genügen `PotatoPerformer`, `PotatoActor` und `Stage.setGuest` für Bewegungen, Pause, alle Orte und den 2D-Modus

## MODIFIED Requirements

### Requirement: Gang für jeden Bau
Das System MUST jedes Wesen in allen 14 Bewegungen der Tiere zeigen: stehend, langsam, normal, trabend, galoppierend, rasend schnell, springend, stolpernd, rollend, fallend, fliegend, schwebend, schwimmend und tauchend. Alle Beine, die den Boden erreichen, MUST mit einer Schrittfolge laufen, ohne dass Füße rutschen; die übrigen zappeln. Der Körper MUST passend auf seinen Beinen liegen und im Gleichgewicht bleiben oder glaubhaft kippen.

#### Scenario: Viele Beine
- **WHEN** ein Bauch mit neun Beinen geht
- **THEN** hebt jedes Bein im Lauf eines Schritts ab, mindestens die Hälfte steht jederzeit, und stehende Füße bleiben am Boden an ihrem Ort

#### Scenario: Bein an Bein
- **WHEN** Beine an Beinen hängen
- **THEN** trägt nur das letzte der Kette, die oberen halten ihre Form

#### Scenario: Zu kurze Beine
- **WHEN** ein Bein den Boden nicht erreicht
- **THEN** trägt es nicht und zappelt

#### Scenario: Ohne tragende Beine
- **WHEN** kein Bein trägt
- **THEN** liegt das Wesen auf dem Bauch, robbt beim Gehen und hüpft beim Hüpfen

#### Scenario: Schwerpunkt neben den Füßen
- **WHEN** das Gewicht weit neben den Füßen liegt
- **THEN** setzt das Wesen die Füße darunter oder kippt, bis ein anderes Teil den Boden berührt

#### Scenario: Fliegen
- **WHEN** ein Wesen mit Flügeln fliegt
- **THEN** schlagen alle Flügel im gemeinsamen Takt paarweise und es bleibt in der Luft; ohne Flügel springt es immer wieder hoch

#### Scenario: Zusammenhalt
- **WHEN** ein beliebiger Plan in einer der Bewegungen gezeigt wird
- **THEN** behält jeder Knochen seinen Abstand zu dem, der ihn trägt, und kein Wert ist ungültig

#### Scenario: Rollen, Fallen, Schweben, Schwimmen, Tauchen
- **WHEN** ein beliebiges Wesen eine dieser Bewegungen macht
- **THEN** rollt es mit angezogenen Beinen über alles, was an ihm hervorsteht, fällt auf den Bauch und springt hoch, treibt, paddelt mit allen Beinen im Wechsel oder taucht mit angelegten Beinen auf und ab

#### Scenario: Nichts im Boden
- **WHEN** ein Wesen steht oder sich bewegt
- **THEN** reicht nichts Hartes tiefer als etwa 20 cm in den Boden, beim Aufprall und Rollen kurz bis 32 cm; Schwänze, Rüssel, Flügel und hängende Beine legen sich auf den Boden

#### Scenario: Übergänge
- **WHEN** eine Bewegung in eine andere übergeht
- **THEN** springt kein Knochen, auch nicht, wenn ein Schwanz oder ein Knie unter dem Körper die Seite wechselt

### Requirement: Haut in zwei Arten
Das System MUST die Haut wahlweise weich verwachsen oder sichtbar gesteckt mit einem Ring an jedem Stecker bauen. Die Detailstufe MUST mit der Teilezahl sinken, sodass das Dreiecksbudget eingehalten wird.

#### Scenario: Budget
- **WHEN** ein Wesen mit bis zu 25 Teilen in „Performance“ gebaut wird
- **THEN** hat es höchstens 15.000 Dreiecke; jedes weitere Teil erlaubt 600 mehr, „High Quality“ höchstens 150.000

#### Scenario: Teil versetzen
- **WHEN** bei gesteckten Teilen nur der Ort eines Teils wechselt
- **THEN** wird kein Teil neu vernetzt

#### Scenario: Loses Teil
- **WHEN** ein Teil mit allem, was an ihm hängt, ohne Bauch gebaut wird
- **THEN** entsteht sofort ein eigenes Netz mit sichtbarem Stecker

#### Scenario: Nur Geändertes neu
- **WHEN** bei weich verwachsener Haut ein Teil dazukommt, wächst, umzieht oder wegfällt
- **THEN** entsteht nur die Haut dieses Teils, seines Anhangs und der Teile mit anderem Träger neu, solange das Raster gleich bleibt, und das Ergebnis ist dasselbe wie bei einem ganzen Neubau

### Requirement: Bildwerkzeug
Das Projekt MUST ein Werkzeug haben, das Baupläne als Bild und Bildfolge in beiden Modi, beiden Hautarten und allen Bewegungen zeigt.

#### Scenario: Übersicht
- **WHEN** `node tools/agent/potato.mjs all --sheet=<Datei>` läuft
- **THEN** entsteht eine beschriftete Übersicht aller Testwesen mit Teilezahl, Dreiecken und Bauzeit

### Requirement: Aufstehen und Gang in der Werkstatt
Der Gang MUST ein Wesen aus seiner Bauhaltung in den Stand führen können, und Glieder, die nichts tragen, MUST ruhig hängen.

#### Scenario: Aufstehen
- **WHEN** `PotatoPoser.rising` von 0 auf 1 läuft
- **THEN** geht jeder Knochen stetig von der Bauhaltung in die Pose über; bei 1 ist das Ergebnis unverändert

#### Scenario: Hängende Glieder
- **WHEN** ein Bein oder Arm nicht trägt
- **THEN** schwingt es beim Gehen im Takt der Schritte, links und rechts gegenläufig, und pendelt im Stand kaum; nur in der Luft strampelt es

#### Scenario: Rennen und Gleichgewicht
- **WHEN** ein Wesen rennt oder mehr als zwei Beine hat
- **THEN** springt es beim Rennen um 70 % höher, sein Körper schaukelt, soweit Beine und Bodenabstand es zulassen, Köpfe, Schwänze und Angestecktes schlenkern stärker mit, und jedes weitere tragende Bein erweitert den sicheren Stand um 12 %; ein gekipptes Wesen wackelt beim Gehen

#### Scenario: Aufstehen auf die Seite
- **WHEN** ein Wesen aufsteht, das sich nicht halten kann
- **THEN** kippt es über den Boden hinweg in seine Lage, ohne darin zu versinken, und der Kopf, auf dem es ruht, hält still
