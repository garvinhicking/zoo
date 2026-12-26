## ADDED Requirements

### Requirement: Bewegtes Tier im Bild
Das System MUST ein Tier in jeder Bewegungsart im Bild halten und ihm dabei ruhig folgen.

#### Scenario: Sprung, Flug und Rolle
- **WHEN** das Tier springt, fällt, fliegt, taucht oder rollt
- **THEN** folgt die Kamera seiner Mitte verzögert und mit etwas mehr Abstand, ohne sich mitzudrehen

#### Scenario: Punkte
- **WHEN** sich das Tier bewegt
- **THEN** bleiben die Punkte an ihren Körperstellen und sind antippbar

### Requirement: Ruhe beim Bearbeiten
Das System MUST das Tier stehen lassen, solange eine Körperstelle gewählt ist.

#### Scenario: Teil eines rennenden Tieres ändern
- **WHEN** bei „Rasend schnell“ ein Punkt angetippt wird
- **THEN** kommt das Tier weich zum Stehen, die Kamera zeigt die Stelle ruhig, und nach „OK“ rennt es weiter

