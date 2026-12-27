## MODIFIED Requirements

### Requirement: Fimo
Das System MUST in der Stellung „Fimo“ die Haut des Tieres mit Finger oder Maus dauerhaft verformen wie Knete, sofort sichtbar und in jeder Darstellung gleich.

#### Scenario: Kneten statt Gelenke
- **WHEN** „Fimo“ gewählt ist
- **THEN** sind Knochen, Punkte, Name und Gewicht ausgeblendet, das Tier ist unverschleiert zu sehen, und in der Leiste stehen die Werkzeuge „Ziehen“, „Eindrücken“, „Aufblasen“, „Glätten“ und die Fingergröße als große Symbole

#### Scenario: Haut knetet, Leere dreht
- **WHEN** ein Finger auf dem Tier aufsetzt
- **THEN** knetet er dort, und ein Ring zeigt seine Größe; setzt er neben dem Tier auf, dreht er die Kamera, und zwei Finger zoomen

#### Scenario: Ziehen
- **WHEN** mit „Ziehen“ über die Haut gewischt oder von ihr weggezogen wird
- **THEN** wandert die Masse unter dem Finger in diese Richtung mit, hinter ihr bleibt eine flache Mulde, und das Gezogene endet rund

#### Scenario: Weit ziehen
- **WHEN** der Finger beim Ziehen weiter geht, als die Knete an dieser Stelle folgen kann, oder noch einmal am Ende des Gezogenen anfasst
- **THEN** zieht ein schmaleres Stück weiter, bis zu zweimal: Nase, Ohr oder Beule werden zur Spitze hin dünner und reichen an glatten Stellen des Körpers mindestens doppelt so weit wie ein einzelner Zug bis Build 105 (dort etwa eine Fingerbreite), in High Quality und mit mittlerem oder großem Finger auch im Performance-Modus


#### Scenario: Eindrücken
- **WHEN** mit „Eindrücken“ gedrückt gehalten wird
- **THEN** entsteht eine Delle, die mit der Zeit tiefer wird, mit leicht erhöhtem Rand

#### Scenario: Aufblasen
- **WHEN** mit „Aufblasen“ gedrückt gehalten wird
- **THEN** quillt dort Masse heraus, je länger, desto mehr, bis zu einer Grenze

#### Scenario: Glätten
- **WHEN** mit „Glätten“ über eine geknetete Stelle gefahren wird
- **THEN** geht die Knete dort Stück für Stück zurück; „Glatt machen“ nimmt alle Knete des Tieres auf einmal

#### Scenario: Weiche Grenzen
- **WHEN** an einer Stelle immer weiter geknetet wird
- **THEN** folgt die Masse immer weniger: kein Punkt entfernt sich mehr als 1,45 m von seinem gebauten Ort, gezogene Haut wird höchstens 6-fach gedehnt (an scharfen Kanten wie dem Rand eines Ohrs, beim Eindrücken und beim Aufblasen höchstens 3,5-fach) und 4,5-fach gestaucht, kein Dreieck der Haut wird gegen die Richtung geknickt, in die die Knete die Haut dort dreht, nichts dringt in den Boden, und es entstehen keine Spitzen, Löcher oder umgestülpten Flächen

#### Scenario: Wildes Kneten
- **WHEN** ein Tier oder Wesen mit 160 Strichen kreuz und quer geknetet wird, mit langen Zügen in alle Richtungen
- **THEN** bleibt die Haut weich und geschlossen: Im Mittel liegt weniger als ein Zehntel der Fläche umgestülpt, die es bis Build 105 war

#### Scenario: Schon Geknetetes
- **WHEN** ein Tier oder Wesen geladen, geöffnet oder über einen Link empfangen wird, das vor dieser Änderung geknetet wurde
- **THEN** hat es genau die Form von damals, und sein Link wird gelesen wie zuvor


#### Scenario: Füße
- **WHEN** an einem Fuß geknetet wird
- **THEN** bleibt die Sohle flach auf dem Boden

#### Scenario: Augen und Krallen
- **WHEN** die Haut unter Augen, Zähnen, Krallen oder Haaren geknetet wird
- **THEN** wandern sie mit der Haut mit und drehen sich mit ihr, behalten aber ihre Form

#### Scenario: Überall gleich
- **WHEN** ein geknetetes Tier in Performance, High Quality, 2D, als Pausenbild, als Bild in „Meine Tiere“, mit Schatten, als Gummi oder in einer Bewegung gezeigt wird
- **THEN** hat es dieselbe geknetete Form

#### Scenario: Zurücknehmen und Wiederholen
- **WHEN** „Rückgängig“ oder „Wiederholen“ gedrückt wird
- **THEN** verschwindet der letzte Strich oder die letzte Änderung der Haltung exakt, oder kommt wieder; eine neue Änderung verwirft das Wiederholbare

#### Scenario: Abgebrochene Geste
- **WHEN** innerhalb von 0,3 s ein zweiter Finger dazukommt oder das Gerät die Berührung abbricht
- **THEN** bleibt von dem begonnenen Strich nichts; ein länger gehaltener Strich bleibt, wie er ist

#### Scenario: Ausprobieren und Verlassen
- **WHEN** „Ausprobieren“ gedrückt oder der Modus verlassen wird
- **THEN** bewegt sich das Tier in seiner gekneteten Form; geknetet wird nur am stehenden Tier

#### Scenario: Volles Tier
- **WHEN** das Tier 160 Striche trägt
- **THEN** nimmt es keinen weiteren an und sagt das

#### Scenario: Ton
- **WHEN** ein Strich fertig ist und die Töne eingeschaltet sind
- **THEN** erklingt ein leises, kurzes Knetgeräusch

#### Scenario: Langsames Gerät
- **WHEN** das Gerät zehnmal langsamer ist als der Entwicklungsrechner
- **THEN** folgt die Haut im Performance-Modus dem Finger weiterhin innerhalb eines Bildes, weil nur die Punkte im Ring neu gerechnet werden
