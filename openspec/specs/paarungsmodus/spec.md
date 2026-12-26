# paarungsmodus Specification

## Purpose

Im Paarungsmodus bekommen zwei Tiere ein Junges, das ihre Körperteile mischt. Sein Stammbaum bleibt gespeichert und wandert beim Teilen mit.

## Requirements

### Requirement: Zwei Tiere gegenüber
Das System MUST einen Spielmodus „Paaren“ bieten, in dem sich zwei Tiere gegenüberstehen, die sich einzeln umbauen und austauschen lassen.

#### Scenario: Modus öffnen
- **WHEN** unter „Modus“ „Paaren“ gewählt wird
- **THEN** steht das gerade gezeigte Tier als Tier 1 links und ein zweites rechts, beide vollständig im Bild und einander zugewandt

#### Scenario: Umbauen
- **WHEN** ein Tier oder sein Name angetippt wird
- **THEN** steht es allein da und lässt sich mit allen Werkzeugen ändern, und „Zurück zum Paar“ stellt es geändert wieder neben das andere

#### Scenario: Austauschen
- **WHEN** der Knopf mit den Pfeilen neben einem Namen gedrückt wird
- **THEN** stehen „Meine Tiere“ mit dem Symbol der Art ihres Kopfes und alle Arten nach Gruppen in derselben Bauform wie in der Tierliste zur Wahl, und ein ersetztes eigenes, nicht gespeichertes Tier findet sich unter „Zuletzt ersetzt oder gelöscht“

#### Scenario: Beenden
- **WHEN** „Beenden“, die Zurück-Taste oder unter „Modus“ „Basteln“ gewählt wird
- **THEN** steht Tier 1 allein da, das zweite Tier erscheint beim nächsten Öffnen wieder, und Grafikspeicher und Rechenprozess des Modus sind freigegeben

#### Scenario: Erklärung
- **WHEN** der Text „Tippe ein Tier an …“ oder „Du baust an Tier …“ 5 Sekunden zu lesen war
- **THEN** verblasst er, und der Knopf daneben („Beenden“, „Zurück zum Paar“ oder „Abbrechen“) bleibt an seiner Stelle

### Requirement: Junges
Das System MUST auf Knopfdruck beide Tiere aufeinander zulaufen und mit dem Zauberstaub des Teiletauschs zu einem Jungen verschmelzen lassen.

#### Scenario: Zulaufen und verschmelzen
- **WHEN** „Junges“ gedrückt wird
- **THEN** treffen sich beide innerhalb von etwa zwei Sekunden, ohne dass ihre Füße rutschen, verschwinden im Staub, und an ihrer Stelle hüpft das Junge, sobald es berechnet ist

#### Scenario: Abbrechen
- **WHEN** währenddessen „Abbrechen“ oder die Zurück-Taste gedrückt wird
- **THEN** stehen beide wieder an ihren Plätzen

#### Scenario: Weniger Bewegung
- **WHEN** im Betriebssystem reduzierte Bewegung eingestellt ist
- **THEN** steigen keine Herzen auf, und der Staub leuchtet nur ruhig

#### Scenario: Ein gewöhnliches Tier
- **WHEN** das Junge da ist
- **THEN** ist es so groß wie die Eltern, trägt einen änderbaren Namen aus beiden Namen und lässt sich speichern, teilen, umbauen und mit „Weiter paaren“ zum nächsten Elternteil machen

### Requirement: Mischung
Jedes Körperteil des Jungen MUST ganz von einem Elternteil stammen; der Regler bestimmt den Anteil, und Größen, Gelenke und Gewichte liegen dazwischen.

#### Scenario: Enden des Reglers
- **WHEN** der Regler auf 100 % eines Tieres steht
- **THEN** gleicht das Junge genau diesem Tier

#### Scenario: Dazwischen
- **WHEN** der Regler dazwischen steht
- **THEN** stammt etwa der eingestellte Anteil der Teile vom jeweiligen Tier, und von beiden ist mindestens ein Teil zu sehen, sofern sie sich unterscheiden

#### Scenario: Noch eins
- **WHEN** „Noch eins“ gedrückt wird
- **THEN** erscheint ein anderes Junges derselben Eltern, und das vorige, nicht gespeicherte findet sich unter „Zuletzt ersetzt oder gelöscht“

#### Scenario: Was zusammengehört
- **WHEN** ein Junges entsteht
- **THEN** stammen Fuß und Bein sowie Maul, Bart und Zunge vom selben Elternteil, linke und rechte Seite meist auch, und eine Stelle ohne Teil wird ebenso vererbt

#### Scenario: Stehen und laufen
- **WHEN** nur ein Elternteil Beine hat, die tragen
- **THEN** hat das Junge entweder alle seine Beine oder keines

#### Scenario: Art der Mischung
- **WHEN** die Einstellungen geöffnet werden
- **THEN** steht dort „Mischung beim Paaren“ mit „Ganze Körperteile, Größen dazwischen“ und gesperrt „Auch Farben und Muster, kommt später“

### Requirement: Stammbaum
Das System MUST zu jedem Tier mit Eltern einen Stammbaum mit gezeichneten Tieren und Namen zeigen, aus dem sich jedes vollständig bekannte Tier laden lässt.

#### Scenario: Ansehen
- **WHEN** „Stammbaum“ gedrückt wird
- **THEN** steht das Tier unten, seine Eltern darüber und so weiter; auf niedrigen Bildschirmen links mit den Eltern rechts daneben

#### Scenario: Weiter zurück
- **WHEN** ein Vorfahre mit eigenen Eltern gewählt und „Vorfahren ansehen“ gedrückt wird
- **THEN** beginnt der Baum bei ihm, und ein Knopf führt zurück

#### Scenario: Laden
- **WHEN** bei einem Vorfahren „Dieses Tier laden“ gedrückt wird
- **THEN** erscheint er mit Namen und eigenen Vorfahren, und das bisherige Tier lässt sich zurückholen

#### Scenario: Mehrfach vorhanden
- **WHEN** ein Tier in beiden Linien vorkommt
- **THEN** steht es an jeder dieser Stellen und trägt die Zahl seiner Kinder in diesem Baum

#### Scenario: Nur der Name
- **WHEN** von einem Vorfahren nur der Name bekannt ist
- **THEN** steht statt eines Bildes ein Fragezeichen, und er lässt sich nicht laden

#### Scenario: Nach der Geburt geändert
- **WHEN** ein Junges umgebaut wird
- **THEN** bleibt sein Stammbaum, und die Eltern bleiben darin so, wie sie bei der Geburt waren

### Requirement: Dauerhaft gespeichert
Das System MUST Tiere und alle ihre Vorfahren vollständig als JSON im lokalen Speicher halten, jeden Vorfahren nur einmal.

#### Scenario: Neu laden
- **WHEN** die Seite im Paarungsmodus neu geladen wird, auch mitten im Umbauen oder Zulaufen
- **THEN** stehen beide Tiere mit allen Änderungen und dem Regler wieder da

#### Scenario: Neu laden mit Junges
- **WHEN** nach der Geburt neu geladen wird
- **THEN** steht das Junge mit Namen und Stammbaum allein da

#### Scenario: Ältere Speicherstände
- **WHEN** Tiere aus früheren Versionen gespeichert sind
- **THEN** bleiben sie lesbar und haben keinen Stammbaum

#### Scenario: Speicher voll
- **WHEN** der Speicher keinen Platz mehr hat
- **THEN** sagt ein Hinweis, was bis zum Schließen bleibt und wie Platz entsteht, und nichts bereits Gespeichertes geht verloren

#### Scenario: Sehr alte Familie
- **WHEN** ein Tier mehr als 254 Vorfahren hat
- **THEN** bleiben die nächsten 254 erhalten

### Requirement: Kosten nur im Modus
Zwei sichtbare Tiere MUST nur im Paarungsmodus Rechenzeit und Speicher kosten.

#### Scenario: Aufwand
- **WHEN** beide Tiere in „Performance“ zu sehen sind
- **THEN** kommt höchstens ein Draw Call hinzu

#### Scenario: Geschwindigkeitstest
- **WHEN** der Geschwindigkeitstest im Paarungsmodus gestartet wird
- **THEN** endet der Modus, und der Test misst dasselbe wie sonst

#### Scenario: Umgebungen
- **WHEN** eine andere Umgebung, Darstellung oder ein anderer Detailgrad gewählt oder der Bildschirm gedreht wird
- **THEN** bleiben beide Tiere stehen, auf unebenem Boden mit den Füßen auf dem Grund und im Wasser an derselben Oberfläche

### Requirement: Knete wird vererbt
Das System MUST einem Jungen mit jedem Körperteil auch die Knete geben, die der Elternteil in dieses Teil geknetet hat.

#### Scenario: Geknetetes Teil
- **WHEN** ein Junges ein Körperteil von einem Elternteil bekommt, der es geknetet hat
- **THEN** trägt das Teil beim Jungen dieselbe Knete, und Teile vom anderen Elternteil tragen dessen Knete oder keine
