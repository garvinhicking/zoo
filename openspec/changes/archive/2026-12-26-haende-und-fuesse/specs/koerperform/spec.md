## ADDED Requirements

### Requirement: Stumpf statt Fuß
Das System MUST Füße und Hände entfernen können, ohne dass das Bein aufhört zu tragen.

#### Scenario: Fuß entfernen
- **WHEN** ein Fuß entfernt wird
- **THEN** endet das Bein in einem geschlossenen, runden Stumpf, auf dem das Tier steht und läuft

#### Scenario: Hand entfernen
- **WHEN** die Hand eines Arms entfernt wird
- **THEN** endet der Arm in einem Stumpf in der Nähe des Handgelenks

### Requirement: Größe von Füßen und Händen
Das System MUST Länge und Breite jedes Fußes einzeln ändern, zusätzlich zur Breite seines Beins.

#### Scenario: Langer Fuß
- **WHEN** nur ein Fuß verlängert wird
- **THEN** werden seine Zehen und seine Sohle länger, Bein und Körper bleiben unverändert und der Fuß steht auf dem Boden
