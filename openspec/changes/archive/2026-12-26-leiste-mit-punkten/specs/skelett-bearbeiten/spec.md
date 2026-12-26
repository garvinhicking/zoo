## MODIFIED Requirements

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
