# skelett-bearbeiten Specification

## Purpose

Lässt Nutzer die Gelenke eines Tieres verschieben und Körperteilen ein Gewicht geben, das ihre Bewegung prägt.

## Requirements

### Requirement: Modus Skelett bearbeiten
Das System MUST einen Modus bieten, der Knochen und Griffe deutlich über dem zurücktretenden Tier zeigt.

#### Scenario: Öffnen und schließen
- **WHEN** das Strichmännchen in der unteren Leiste gedrückt wird
- **THEN** kommt das Tier zum Stehen, Knochen und Griffe erscheinen, und „Fertig“ führt mit der gewählten Bewegungsart zurück

#### Scenario: Antippbare Griffe
- **WHEN** Griffe auf dem Bildschirm eng beieinander lägen
- **THEN** sind nur so viele zu sehen, dass sie mindestens 44 CSS-Pixel Abstand haben, und Heranzoomen oder Drehen zeigt die übrigen

#### Scenario: Jeder Körper
- **WHEN** das Tier Arme, Flossen, Flügel, einen Rüssel oder fehlende Beine hat
- **THEN** bietet der Modus genau die Griffe an, die dieser Körper hat

### Requirement: Gelenke ziehen
Das System MUST Gelenke per Maus und Touch verschieben und die übrigen mit inverser Kinematik folgen lassen, ohne die Haut neu zu berechnen.

#### Scenario: Griff ziehen
- **WHEN** ein Griff gezogen wird
- **THEN** bleibt er unter dem Finger, solange die Gelenke reichen, und Knie, Hals, Rüssel, Schwanz, Flügel oder Arme folgen

#### Scenario: Fuß versetzen und heben
- **WHEN** ein Fuß gezogen wird
- **THEN** steht er danach an der neuen Stelle auf dem Boden oder bleibt deutlich angehoben, und genug andere Füße tragen das Tier

#### Scenario: Kamera daneben
- **WHEN** neben den Griffen gezogen oder ein zweiter Finger aufgesetzt wird
- **THEN** dreht oder zoomt die Kamera

#### Scenario: Tastatur
- **WHEN** ein Griff den Fokus hat und eine Pfeiltaste gedrückt wird
- **THEN** bewegt er sich in diese Richtung

### Requirement: Anatomische Grenzen
Das System MUST Haltungen verhindern, bei denen Haut reißt, Gelenke umklappen, Teile ineinander wachsen oder im Boden verschwinden.

#### Scenario: Zu weit ziehen
- **WHEN** ein Griff über die Grenze hinaus gezogen wird
- **THEN** bleibt das Tier in der weitesten Haltung stehen, die noch passt

#### Scenario: Kopf senken
- **WHEN** ein Elefant den Kopf senkt und sein Rüssel den Boden berühren würde
- **THEN** rollt der Rüssel sich ein

### Requirement: Haltung in jeder Bewegung
Das System MUST die veränderte Haltung als neue Ruhehaltung in allen Bewegungsarten, auf zwei bis vier Beinen und an jedem Ort erkennbar lassen.

#### Scenario: Bodenkontakt
- **WHEN** ein Tier mit veränderter Haltung steht, geht, rennt oder springt
- **THEN** stehen tragende Füße ohne sichtbares Rutschen auf dem Boden

#### Scenario: Pause, Schatten und Haare
- **WHEN** das Tier pausiert, einen Schatten wirft oder Haare trägt
- **THEN** zeigen sie dieselbe Haltung

#### Scenario: Ohne Bearbeitung
- **WHEN** weder Haltung noch Gewicht geändert sind
- **THEN** sieht und bewegt sich das Tier exakt wie ohne diesen Modus

### Requirement: Gewichte
Das System MUST Körperteilen über ihre Griffe ein Gewicht in neun Stufen von „federleicht“ bis „bleischwer“ geben, das ihre Bewegung physikalisch plausibel verändert.

#### Scenario: Wirkung
- **WHEN** ein Teil schwerer oder leichter wird
- **THEN** gilt:

| Teil | Schwer | Leicht |
|---|---|---|
| Kopf, Rüssel, Ohren, Flügel, Arme | hängt, schwingt langsam nach | hebt sich, zittert schnell nach |
| Schwanz | hängt träge | peitscht weit und schnell |
| Beine und Füße | langsamer Takt, flache Schritte, der Rumpf sackt beim Auftreten | schneller Takt, hohe Schritte |
| Bauch, Brust, Po | sackt und wabbelt | bleibt straff |

#### Scenario: Einseitig schwer
- **WHEN** eine Seite, der Kopf oder der Po deutlich schwerer ist
- **THEN** neigt sich das ganze Tier dorthin, und die Füße bleiben stehen

#### Scenario: Sichtbar am Griff
- **WHEN** ein Teil ein Gewicht hat
- **THEN** sind seine Griffe größer und rotbraun oder kleiner und hellblau

### Requirement: Zurücknehmen
Das System MUST einzelne Schritte, einen Punkt und alles zurücknehmen können.

#### Scenario: Rückgängig
- **WHEN** „Rückgängig“ gedrückt wird
- **THEN** verschwindet die letzte Änderung an Haltung oder Gewicht, auch nach „Alles zurücksetzen“

#### Scenario: Punkt zurücksetzen
- **WHEN** ein Griff gewählt ist und „Punkt zurücksetzen“ gedrückt wird
- **THEN** werden nur seine Gelenke und sein Gewicht natürlich

### Requirement: Ausprobieren
Das System MUST die Bewegung zeigen können, ohne den Modus zu verlassen.

#### Scenario: Probelauf
- **WHEN** „Ausprobieren“ gedrückt wird
- **THEN** verschwinden Knochen und Griffe, das Tier zeigt die gewählte Bewegungsart oder geht, falls es sonst steht, und „Weiter bearbeiten“ führt zurück

#### Scenario: Bewegungsart wechseln
- **WHEN** beim Ausprobieren über „Bewegung“ eine andere Art gewählt wird, auch „Stehend“
- **THEN** zeigt das Tier sie sofort, und sie gilt auch nach „Fertig“

### Requirement: Haltung beim Teiletausch
Das System MUST Haltung und Gewichte beim Tausch von Körperteilen behalten, soweit das neue Teil passende Gelenke hat.

#### Scenario: Schwanz tauschen
- **WHEN** ein hochgebogener Schwanz gegen einen mit anderer Knochenzahl getauscht wird
- **THEN** ist auch der neue hochgebogen

#### Scenario: Passt nicht ganz
- **WHEN** die Haltung für den neuen Körper zu weit geht
- **THEN** nimmt er sie so weit ein, wie er kann, und die ursprüngliche Haltung bleibt für den Rücktausch gespeichert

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
