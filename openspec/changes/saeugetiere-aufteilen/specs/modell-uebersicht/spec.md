## MODIFIED Requirements

### Requirement: Reihenfolge der Modelle
Das System MUST per Dropdown die Reihenfolgen „Alphabetisch“, „Nach Gattung“, „Nach Erstellungsdatum“ und „Nach Qualität“ anbieten und alphabetisch beginnen.

#### Scenario: Alphabetisch
- **WHEN** alphabetisch sortiert ist
- **THEN** gilt das deutsche Alphabet, „Bär“ steht also vor „Brachiosaurus“

#### Scenario: Nach Gattung
- **WHEN** nach Gattung sortiert wird
- **THEN** stehen die Arten unter den Überschriften der Tiergruppen aus der Tierliste und in deren Reihenfolge, innerhalb jeder Gruppe alphabetisch

#### Scenario: Nach Erstellungsdatum
- **WHEN** nach Erstellungsdatum sortiert wird
- **THEN** stehen die neuesten Arten zuerst, unter dem Tag ihrer Aufnahme und innerhalb eines Tages alphabetisch

#### Scenario: Nach Qualität
- **WHEN** nach Qualität sortiert wird
- **THEN** stehen alle Arten ohne Überschrift in der Rangfolge des Katalogs, die am besten aussehende zuerst und die am wenigsten realistische zuletzt

#### Scenario: Umsortieren
- **WHEN** die Reihenfolge geändert wird, auch mitten im Rendern
- **THEN** wird kein fertiges Bild neu gerendert und die fehlenden Modelle in der Nähe folgen in der neuen Reihenfolge
