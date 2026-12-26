## MODIFIED Requirements

### Requirement: Pause beenden
Das System MUST die Pause beenden, sobald eine Bewegungsart oder ein Körperteil gewählt wird, und in den zuletzt aktiven Modus zurückkehren, 3D oder 2D.

#### Scenario: Weiter in 3D
- **WHEN** der 2D-Modus aus ist und in der Pause „Weiter“ oder eine Bewegungsart gewählt wird
- **THEN** erscheint das Tier wieder in 3D und die Kamera kehrt zur Ansicht vor der Pause zurück

#### Scenario: Körperteil wählen
- **WHEN** in der Pause ein Körperteil aus der Teileliste gewählt wird
- **THEN** endet die Pause und die Körperstelle wird wie gewohnt herangezoomt

#### Scenario: Weiter in 2D
- **WHEN** der 2D-Modus an ist und in der Pause „Weiter“ oder eine Bewegungsart gewählt wird
- **THEN** bewegt sich das Tier im flachen Stil weiter, und der Zoom vor der Pause gilt wieder

#### Scenario: Modus während der Pause umschalten
- **WHEN** der Umschalter „2D“ in der Pause gedrückt wird
- **THEN** bleibt das Pausenbild ohne neue 3D-Bilder stehen, und „Weiter“ führt in den neu gewählten Modus
