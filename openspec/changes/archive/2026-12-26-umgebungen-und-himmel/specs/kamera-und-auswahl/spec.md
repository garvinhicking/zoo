## MODIFIED Requirements

### Requirement: Kamera drehen
Das System MUST das Drehen und Zoomen der Kamera per Maus und Touch erlauben.

#### Scenario: Ziehen statt Auswählen
- **WHEN** eine Ziehbewegung auf einem Punkt beginnt
- **THEN** dreht sich die Kamera und es wird keine Körperstelle gewählt

#### Scenario: Grenzen der Kamera
- **WHEN** die Kamera nach unten oder an das Tier heran bewegt wird
- **THEN** gelangt sie weder unter den Boden oder die Wasseroberfläche noch in das Tier hinein

#### Scenario: Hang
- **WHEN** sich das Tier mit dem Boden hebt oder neigt
- **THEN** folgt die Kamera, sodass Gesamtansicht und Nahansicht die gewählte Stelle weiter in der Mitte zeigen
