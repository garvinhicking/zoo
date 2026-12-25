# Spec Delta

## ADDED Requirements

### Requirement: Stand auf zwei oder vier Beinen
Das System MUST jedes Tier mit Hinterbeinen über seine Beine zwischen dem Stand auf zwei und auf vier Beinen umschalten können.

#### Scenario: Aufrichten
- **WHEN** ein vierbeiniges Tier auf zwei Beine gestellt wird
- **THEN** richtet sich der Rumpf auf, die Vorderbeine hängen als Arme von den Schultern und der Kopf blickt nach vorn

#### Scenario: Ohne Hinterbeine
- **WHEN** das Tier keine Hinterbeine besitzt
- **THEN** bleibt es in der Haltung für vier Beine

### Requirement: Tiere ohne tragende Beine
Das System MUST Tiere mit Flossen schwebend und Tiere ganz ohne Beine liegend zeigen.

#### Scenario: Fisch
- **WHEN** ein ganzer Fisch gewählt wird
- **THEN** schwebt er über dem Boden und seine Flossen bewegen sich
