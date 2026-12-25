# Spec Delta

## ADDED Requirements

### Requirement: Teile richten sich nach Rumpf und Kopf
Das System MUST Beine, Schwanz, Ohren, Augen, Maul und Nase am jeweils gewählten Rumpf und Kopf passend ansetzen.

#### Scenario: Schmaler Rumpf
- **WHEN** Brust, Bauch und Po vom Elefanten zum Hund wechseln
- **THEN** rücken die Beine enger zusammen, bleiben mit dem Rumpf verbunden und stehen auf dem Boden

#### Scenario: Anderer Kopf
- **WHEN** ein Elefantenohr oder Elefantenauge an einem Hundekopf sitzt
- **THEN** sitzt es auf der Haut dieses Kopfes und schwebt nicht daneben

### Requirement: Ganzes Tier wählen
Das System MUST alle Körperstellen auf einmal auf eine Art umstellen können.

#### Scenario: Vollständiger Hund
- **WHEN** in der Teileliste der ganze Hund gewählt wird
- **THEN** stammen alle Körperstellen vom Hund, entfernte Teile sind wieder da und alle Längen und Breiten sind zurückgesetzt
