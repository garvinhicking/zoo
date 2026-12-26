## ADDED Requirements

### Requirement: Symbole auf Knöpfen
Jeder Knopf mit einer festen Bedeutung MUST ein Symbol tragen, das ohne Lesen verständlich ist. Gleiche Bedeutung hat überall dasselbe Symbol, verschiedene Bedeutungen haben verschiedene.

#### Scenario: Körperteile und Tiere
- **WHEN** die Symbolleiste zu sehen ist
- **THEN** zeigt „Körperteile“ einen Elefanten von der Seite mit einem Punkt am Körper und „Tiere“ eine Pfote

#### Scenario: Zurück ist nicht gleich zurück
- **WHEN** „Rückgängig“, „Zurück“ und „Zurücksetzen“ zu sehen sind
- **THEN** tragen sie einen gebogenen Pfeil, einen geraden Pfeil und einen Radiergummi, im Modus „Skelett“ einen Knochen oder ein Strichmännchen mit Pfeil

#### Scenario: Wenig Platz
- **WHEN** ein Wort neben dem Symbol nur winzig oder abgeschnitten Platz hätte
- **THEN** steht nur das Symbol da, und Hilfsmittel lesen den Namen weiterhin vor

### Requirement: Hinweise verschwinden von selbst
Das System MUST die schwarzen Hinweise nach 5 Sekunden sanft ausblenden, ohne dass eine Möglichkeit verloren geht, die sie angeboten haben.

#### Scenario: Verblassen
- **WHEN** ein Hinweis 5 Sekunden zu lesen war
- **THEN** verblasst er, seine Aktionen stehen im Menü „Modus“, und ein Punkt an dessen Knopf weist darauf hin, bis es geöffnet wird; bei eingeklappter Leiste sitzt der Punkt am Pfeil

#### Scenario: Jemand ist noch dabei
- **WHEN** ein Finger, die Maus oder der Tastaturfokus auf dem Hinweis ruht oder etwas anderes ihn verdeckt
- **THEN** steht die Zeit still, danach bleibt er noch mindestens 1,5 Sekunden, und eine Berührung während des Verblassens holt ihn zurück

#### Scenario: Problem
- **WHEN** der Hinweis ein Problem meldet, etwa einen vollen Speicher
- **THEN** bleibt er 20 Sekunden, und sein voller Text steht danach im Menü „Modus“, von wo er sich noch einmal zeigen lässt

#### Scenario: Bildschirmleser
- **WHEN** ein Hinweis erscheint
- **THEN** wird er vollständig vorgelesen, auch wenn er vorher verschwindet, samt dem Ort, an dem seine Aktionen bleiben

## MODIFIED Requirements

### Requirement: Vollbild
Das System MUST einen Button bieten, der die Anwendung im Vollbild zeigt und wieder zurückkehrt.

#### Scenario: Vollbild umschalten
- **WHEN** der Button gedrückt wird und der Browser Vollbild unterstützt
- **THEN** füllt die Anwendung den ganzen Bildschirm, bis der Button erneut gedrückt wird; er zeigt zwei Pfeile nach außen, im Vollbild zwei nach innen

#### Scenario: Browser ohne Vollbild
- **WHEN** der Browser kein Vollbild für Webseiten unterstützt
- **THEN** erklärt ein Hinweis, wie die Anwendung über den Home-Bildschirm im Vollbild startet

### Requirement: Spielmodus wählen
Das System MUST in der Symbolleiste einen Knopf „Modus“ bieten, der alle Spielmodi mit Namen und kurzer Beschreibung zeigt und den laufenden kennzeichnet. Darunter MUST stehen, was ein verblasster Hinweis angeboten hat und noch möglich ist.

#### Scenario: Wechseln
- **WHEN** ein Modus angetippt wird
- **THEN** schließt sich die Auswahl, und der Modus beginnt

#### Scenario: Zurückholen
- **WHEN** ein eigenes Tier ersetzt oder gelöscht wurde und weder gespeichert noch zu sehen ist
- **THEN** steht unter den Modi „… zurückholen“ mit seinem Namen und seinem Bild, und ein Tipp darauf holt es zurück

#### Scenario: Nichts zu tun
- **WHEN** es nichts zurückzuholen, zu speichern oder zu lesen gibt
- **THEN** stehen dort nur die Modi
