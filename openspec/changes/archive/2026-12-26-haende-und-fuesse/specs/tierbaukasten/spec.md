## ADDED Requirements

### Requirement: Fuß oder Hand je Bein
Das System MUST an jedem der vier Beine Fuß oder Hand einzeln und unabhängig vom Bein tauschen können, mit allen Formen aller Arten.

#### Scenario: Fremder Fuß
- **WHEN** ein Elefantenbein einen Vogelfuß, einen Huf oder eine menschliche Hand bekommt
- **THEN** ändert sich nur dieser Fuß, er ist als solcher erkennbar, geht ohne Lücke und Stufe in das Bein über und steht auf dem Boden

#### Scenario: Hand am Hinterbein
- **WHEN** ein Hinterbein eine Hand oder ein Arm einen Huf bekommt
- **THEN** ist beides möglich, und die Hand liegt am Boden flach auf

#### Scenario: Fuß folgt dem Bein
- **WHEN** ein Bein getauscht wird, dessen Fuß noch zu ihm gehört
- **THEN** wechselt der Fuß mit

#### Scenario: Eigene Wahl bleibt
- **WHEN** ein Bein getauscht wird, dessen Fuß von einer anderen Art stammt
- **THEN** behält das Tier diesen Fuß

#### Scenario: Kein Bein
- **WHEN** ein Bein fehlt oder eine Flosse ist
- **THEN** ist sein Fuß in der Teileliste als „ohne Bein“ gekennzeichnet und nicht wählbar

## MODIFIED Requirements

### Requirement: Einzelner Teiletausch
Das System MUST jede Körperstelle unabhängig von allen anderen zwischen den Arten im Katalog tauschen können.

#### Scenario: Ein Bein tauschen
- **WHEN** für das linke Vorderbein des Elefanten „Hund“ gewählt wird
- **THEN** wird nur das linke Vorderbein samt seinem Fuß zum Hundebein und alle anderen Teile bleiben unverändert

#### Scenario: Zurücktauschen
- **WHEN** danach wieder „Elefant“ gewählt wird
- **THEN** entspricht das Tier wieder dem Ausgangszustand
