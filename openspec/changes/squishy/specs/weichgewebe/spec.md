## ADDED Requirements

### Requirement: Dehnung des ganzen Körpers
Das System MUST Körperteile zusätzlich zur Haltung dehnen und stauchen können, wobei Haut, Schatten, Details, Haare und der 2D-Modus gemeinsam folgen.

#### Scenario: Volumen
- **WHEN** ein Körperteil gedehnt wird
- **THEN** wird es dünner, und gestaucht wird es dicker

#### Scenario: Starre Teile
- **WHEN** der Körper gedehnt wird
- **THEN** behalten Kopf, Füße und Hände ihre Form, und Augen, Zähne und Krallen wandern unverzerrt mit

#### Scenario: Ohne Dehnung
- **WHEN** kein Körperteil gedehnt ist
- **THEN** sind Bilder, Bewegungen und Rechenzeit dieselben wie ohne diese Fähigkeit
