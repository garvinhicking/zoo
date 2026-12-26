## MODIFIED Requirements

### Requirement: Squishy
Das System MUST im Skelettmodus eine Wahl mit den drei Stellungen „Aus“, „Squishy“ und „Fimo“ bieten; in „Squishy“ wird das Tier wie Gummi gezogen und schnellt beim Loslassen zurück, ohne dass Haltung, Schritte zum Zurücknehmen, Speicherstand oder Link sich ändern.

#### Scenario: Einschalten
- **WHEN** der Knopf mit dem Gummiband gedrückt wird
- **THEN** ist er als gedrückt erkennbar, und gestrichelte Pfeile an einem Punkt zeigen, dass man dort ziehen kann

#### Scenario: Drei Stellungen
- **WHEN** der Knopf wiederholt gedrückt wird
- **THEN** wechselt er von „Aus“ zu „Squishy“, zu „Fimo“ und wieder zu „Aus“, zeigt jeweils sein eigenes Symbol, und drei Punkte darunter zeigen die Stellung

#### Scenario: Ziehen
- **WHEN** ein Punkt weit weggezogen wird
- **THEN** folgt er sofort dem Finger weit über die Gelenkgrenzen hinaus; erst dehnt sich die Stelle selbst, dann geben die Nachbargelenke nach, dann der Rumpf, zuletzt lösen sich die Füße

#### Scenario: Widerstand
- **WHEN** das Tier stark gezogen wird
- **THEN** kneift es die Augen zusammen und zittert leicht, und der Punkt kommt dem Finger immer weniger nach

#### Scenario: Flitschen
- **WHEN** der Punkt losgelassen wird
- **THEN** schnellt alles zurück, schwingt über und pendelt aus, nach weiterem Zug stärker und länger, und steht danach exakt in der Haltung von vorher

#### Scenario: Mehrmals hintereinander
- **WHEN** ein Punkt gegriffen wird, während das Tier noch schwingt
- **THEN** wird er dort genommen, wo er gerade ist, und der Rest schwingt weiter

#### Scenario: Ausschalten, Verlassen, Ausprobieren
- **WHEN** eine andere Stellung gewählt, der Modus verlassen oder „Ausprobieren“ gedrückt wird
- **THEN** steht das Tier ohne weiteres Schwingen in seiner Haltung

#### Scenario: Weniger Bewegung
- **WHEN** das Gerät um weniger Bewegung bittet
- **THEN** gleitet das Tier nach dem Loslassen ohne Überschwingen zurück

#### Scenario: Tastatur
- **WHEN** ein Punkt den Fokus hat und eine Pfeiltaste gedrückt wird
- **THEN** wird er in diese Richtung gezogen und sofort losgelassen

#### Scenario: Jeder Körper
- **WHEN** das Tier ein Fisch, eine Schlange, ein Oktopus, ein Vogel oder eines mit fehlenden Teilen ist
- **THEN** lässt es sich ebenso ziehen, und nichts wird unendlich, zerreißt oder bleibt verformt

#### Scenario: Boing
- **WHEN** ein gezogener Punkt losgelassen wird und die Töne eingeschaltet sind
- **THEN** macht das Spiel ein selbst erzeugtes „Boing“, das bei weiterem Zug tiefer und länger klingt

## ADDED Requirements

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
- **THEN** folgt die Masse immer weniger: kein Punkt entfernt sich mehr als 0,8 m von seinem gebauten Ort, die Haut wird höchstens 3,5-fach gedehnt und 4,5-fach gestaucht, nichts dringt in den Boden, und es entstehen keine Spitzen, Löcher oder umgestülpten Flächen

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

### Requirement: Knete beim Teiletausch
Das System MUST beim Tausch eines Körperteils nur die Knete dieses Teils entfernen und das geknetete Tier erreichbar halten.

#### Scenario: Anderes Teil
- **WHEN** an einem gekneteten Körperteil eine andere Art oder Form gewählt wird
- **THEN** ist das neue Teil glatt, alle anderen Teile behalten ihre Knete, und ein Hinweis bietet „Zurückholen“ an, auch später im Menü „Modus“

#### Scenario: Größe und Entfernen
- **WHEN** ein geknetetes Teil vergrößert, verkleinert oder entfernt und wieder angesetzt wird
- **THEN** bleibt seine Knete erhalten und wächst mit dem Teil
