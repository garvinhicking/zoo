## MODIFIED Requirements

### Requirement: Echtes Rendering nacheinander
Das System MUST jedes Bild im Browser mit dem 3D-Rendering der Hauptansicht aus genau einem Frame erzeugen, ein Modell nach dem anderen und nur für Karten, die zu sehen oder höchstens eine Bildschirmhöhe entfernt sind.

#### Scenario: Platzhalter
- **WHEN** ein Modell noch nicht gerendert ist
- **THEN** steht an der Stelle seines Bildes sein Name

#### Scenario: Nur Sichtbares
- **WHEN** die Seite geöffnet, gescrollt oder umsortiert wird
- **THEN** entstehen die Bilder der nahen Karten von oben nach unten, danach ruht die Arbeit, bis weitere Karten in die Nähe kommen

#### Scenario: Darstellung
- **WHEN** die Seite geöffnet wird
- **THEN** gelten Modus und Detailgrad der Hauptansicht; nach deren Änderung entstehen beim nächsten Öffnen neue Bilder, sonst bleiben fertige Bilder bis zum Neuladen erhalten

#### Scenario: Neutraler Hintergrund
- **WHEN** eine andere Umgebung gewählt ist
- **THEN** stehen die Modelle trotzdem alle auf derselben schlichten Wiese

#### Scenario: Sparsam
- **WHEN** die Modelle gerendert werden
- **THEN** dienen ein WebGL-Kontext und ein Worker für alle, der Speicher jedes Modells wird nach seinem Bild freigegeben, fertige Bilder werden komprimiert gehalten, und nach dem letzten Modell oder beim Verlassen der Seite werden auch Kontext und Worker frei

#### Scenario: Hauptansicht ruht
- **WHEN** die Übersicht offen ist
- **THEN** rendert die Hauptansicht keine Frames

#### Scenario: Abbruch
- **WHEN** die Seite während des Renderns verlassen wird
- **THEN** enden Berechnung und Rendern sofort, und beim nächsten Öffnen geht es mit den fehlenden Modellen weiter

#### Scenario: Fehler bei einem Modell
- **WHEN** ein Modell nicht berechnet werden kann oder der WebGL-Kontext verloren geht
- **THEN** wird bei verlorenem Kontext mit einem neuen wiederholt, ein endgültig fehlgeschlagenes Modell behält seinen Platzhalter mit dem Hinweis „nicht darstellbar“, und die übrigen folgen trotzdem

### Requirement: Reihenfolge der Modelle
Das System MUST per Dropdown die Reihenfolgen „Alphabetisch“, „Nach Gattung“, „Nach Erstellungsdatum“ und „Nach Qualität“ anbieten und alphabetisch beginnen.

#### Scenario: Alphabetisch
- **WHEN** alphabetisch sortiert ist
- **THEN** gilt das deutsche Alphabet, „Bär“ steht also vor „Brachiosaurus“

#### Scenario: Nach Gattung
- **WHEN** nach Gattung sortiert wird
- **THEN** stehen die Arten unter den Überschriften der Tiergruppen aus der Tierliste, innerhalb jeder Gruppe alphabetisch

#### Scenario: Nach Erstellungsdatum
- **WHEN** nach Erstellungsdatum sortiert wird
- **THEN** stehen die neuesten Arten zuerst, unter dem Tag ihrer Aufnahme und innerhalb eines Tages alphabetisch

#### Scenario: Nach Qualität
- **WHEN** nach Qualität sortiert wird
- **THEN** stehen alle Arten ohne Überschrift in der Rangfolge des Katalogs, die am besten aussehende zuerst und die am wenigsten realistische zuletzt

#### Scenario: Umsortieren
- **WHEN** die Reihenfolge geändert wird, auch mitten im Rendern
- **THEN** wird kein fertiges Bild neu gerendert und die fehlenden Modelle in der Nähe folgen in der neuen Reihenfolge
