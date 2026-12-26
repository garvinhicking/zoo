# kartoffel-modus Specification

## Purpose

Frei gebaute Wesen: Bauplan, Skelett, Haut, Gang und Abfragen für den Modus „Kartoffel“, in dem Kinder Körperteile aller Arten an beliebigen Stellen zusammenstecken.

## Requirements

### Requirement: Bauplan als Daten
Das System MUST ein Wesen als Baum aus Teilen beschreiben, dessen Wurzel ein Bauch ist. Jedes Teil MUST Art, Körperstelle, Größe, das Loch am tragenden Teil mit Richtung, seine Drehung und die Wahl eines gespiegelten Paars tragen. Der Plan MUST sich prüfen, reparieren und verlustfrei als JSON schreiben und lesen lassen. Es gibt keine Obergrenze für Teile.

#### Scenario: JSON und Reparatur
- **WHEN** ein reparierter Plan als JSON geschrieben, gelesen und erneut repariert wird
- **THEN** ist er unverändert

#### Scenario: Unbrauchbare Eingabe
- **WHEN** ein Plan unbekannte Arten, Teile ohne Träger oder Zahlen außerhalb der Grenzen enthält
- **THEN** entfallen diese Teile samt allem, was an ihnen hängt, Zahlen werden begrenzt, und der Rest lässt sich bauen

#### Scenario: Stabile Kennungen
- **WHEN** ein Teil abgezogen und an anderer Stelle wieder angesteckt wird
- **THEN** behalten es und alles, was an ihm hängt, ihre Kennungen, und keine Kennung wird zweimal vergeben

#### Scenario: Loch bleibt am Teil
- **WHEN** das tragende Teil wächst, gedreht oder umgesetzt wird
- **THEN** liegt das Loch an derselben Stelle dieses Teils

#### Scenario: Hinweis
- **WHEN** ein Plan 25 oder mehr gebaute Teile hat, gespiegelte Kopien mitgezählt
- **THEN** meldet das System, dass ein Hinweis fällig ist, und baut weiter

### Requirement: Skelett aus dem Bauplan
Das System MUST aus jedem Plan ein Skelett bauen, in dem jedes Teil seine Knochen und Gelenke mitbringt und mit seinem Stecker am Loch ausgerichtet ist. Es MUST dafür die vorhandenen Teile des Katalogs unverändert verwenden und die Grenzen der Darstellung einhalten.

#### Scenario: Nachgebautes Tier
- **WHEN** ein Tier aus seinen eigenen Teilen an ihren natürlichen Stellen zusammengesetzt wird
- **THEN** liegen seine Knochen auf 2 mm dort, wo der Katalog sie baut, und es steht auf dem Boden

#### Scenario: Viele Teile
- **WHEN** ein Plan mehr Knochen oder Oberflächen bräuchte, als die Darstellung fasst
- **THEN** werden zuerst kleine Teile starr und ähnliche Farben zusammengelegt, und das Wesen wird trotzdem gebaut

#### Scenario: Art ohne Körperstelle
- **WHEN** eine Art eine Körperstelle nicht hat
- **THEN** bietet das System dieses Teil nicht an

### Requirement: Haut in zwei Arten
Das System MUST die Haut wahlweise weich verwachsen oder sichtbar gesteckt mit einem Ring an jedem Stecker bauen. Die Detailstufe MUST mit der Teilezahl sinken, sodass das Dreiecksbudget eingehalten wird.

#### Scenario: Budget
- **WHEN** ein Wesen mit bis zu 25 Teilen in „Performance“ gebaut wird
- **THEN** hat es höchstens 650 Dreiecke je Teil, mindestens aber sind 15.000 erlaubt, „High Quality“ höchstens 150.000

#### Scenario: Teil versetzen
- **WHEN** bei gesteckten Teilen nur der Ort eines Teils wechselt
- **THEN** wird kein Teil neu vernetzt

#### Scenario: Loses Teil
- **WHEN** ein Teil mit allem, was an ihm hängt, ohne Bauch gebaut wird
- **THEN** entsteht sofort ein eigenes Netz mit sichtbarem Stecker

### Requirement: Gang für jeden Bau
Das System MUST jedes Wesen stehen, gehen, rennen, hüpfen und fliegen lassen. Alle Beine, die den Boden erreichen, MUST mit einer Schrittfolge laufen, ohne dass Füße rutschen; die übrigen zappeln. Der Körper MUST passend auf seinen Beinen liegen und im Gleichgewicht bleiben oder glaubhaft kippen.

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
- **WHEN** ein beliebiger Plan in einer der fünf Bewegungen gezeigt wird
- **THEN** behält jeder Knochen seinen Abstand zu dem, der ihn trägt, und kein Wert ist ungültig

### Requirement: Abfragen für die Werkstatt
Das System MUST für ein gebautes Wesen beantworten: den Punkt auf der Haut unter einem Finger samt Teil und Richtung, die Orte aller Löcher und Stecker am Bildschirm, den besten Platz zum Einrasten, das Teil unter dem Finger und was beim Abziehen mitkommt.

#### Scenario: Einrasten im Loch
- **WHEN** ein Finger näher als 30 cm an einem freien Loch loslässt
- **THEN** ist dieses Loch der Platz

#### Scenario: Einrasten auf der Haut
- **WHEN** kein freies Loch in der Nähe ist und der Finger auf Haut zeigt
- **THEN** entsteht dort ein Loch, dessen Richtung das Teil möglichst natürlich hält, etwa ein Bein nach unten

#### Scenario: Abziehen
- **WHEN** nach einem Teil gefragt wird
- **THEN** nennt das System es mit allem, was an ihm hängt, gespiegelte Kopien eingeschlossen

### Requirement: Bildwerkzeug
Das Projekt MUST ein Werkzeug haben, das Baupläne als Bild und Bildfolge in beiden Modi, beiden Hautarten und allen fünf Bewegungen zeigt.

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
- **THEN** springt es beim Rennen um 70 % höher, und jedes weitere tragende Bein erweitert den sicheren Stand um 12 %; ein gekipptes Wesen wackelt beim Gehen

### Requirement: Haut außerhalb der Seite
Die Haut eines Wesens MUST in einem Worker gebaut werden können, ohne dass das Skelett übertragen wird.

#### Scenario: Antwort des Workers
- **WHEN** `runSkinJob` einen Plan baut
- **THEN** kommen Netze, Besitzer und Ruhelagen der Knochen als übertragbare Felder zurück, und `adoptSkin` setzt sie mit dem Skelett der Seite zu demselben Bau zusammen wie `buildPotato`

#### Scenario: Nur der neueste Wunsch
- **WHEN** mehrere Wünsche gestellt werden, während einer läuft
- **THEN** wird nur der letzte noch gebaut und beantwortet

### Requirement: Vorschau ohne Neubau
Ein gebautes Wesen MUST Größe und Drehung eines Teils zeigen können, ohne neu gebaut zu werden.

#### Scenario: Größe eines Teils
- **WHEN** `PotatoActor.adjust(Teil, Größe, Drehung)` gesetzt ist
- **THEN** zeigt das Teil samt Anhang diese Größe und Drehung um seinen Stecker, bis `settle` oder ein neuer Bau sie aufhebt
