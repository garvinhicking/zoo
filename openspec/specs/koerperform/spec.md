# koerperform Specification

## Purpose

Erlaubt es, einzelne Körperteile zu entfernen, zu verlängern und zu verbreitern, um eigene Tiere jenseits der natürlichen Vorbilder zu formen.

## Requirements

### Requirement: Teile entfernen
Das System MUST jedes Körperteil außer Brust, Bauch, Po und Kopf entfernen und wieder einsetzen können.

#### Scenario: Dreibeiniges Tier
- **WHEN** ein Bein entfernt wird
- **THEN** steht das Tier auf den übrigen drei Beinen, der Körper ist an der Stelle geschlossen und das Tier kann weiter gehen

#### Scenario: Ohne Vorderbeine
- **WHEN** beide Vorderbeine entfernt sind
- **THEN** liegt die Brust auf dem Boden und die Hinterbeine tragen den hinteren Teil

#### Scenario: Wieder einsetzen
- **WHEN** ein entferntes Teil über die Teileliste gewählt und eingesetzt wird
- **THEN** hat es seine vorherige Art, Länge und Breite

### Requirement: Länge und Breite ändern
Das System MUST für jedes Körperteil einzeln Länge und Breite über Slider zwischen 50 % und 170 % anbieten, soweit beides für das Teil sinnvoll ist.

#### Scenario: Ein Bein verlängern
- **WHEN** nur ein Vorderbein verlängert wird
- **THEN** ändert sich nur dieses Bein, und alle Füße stehen weiterhin auf dem Boden

#### Scenario: Langer Hals
- **WHEN** beim Kopf die Länge erhöht wird
- **THEN** wird der Hals länger, der Kopf behält seine Größe und trägt weiterhin alle seine Teile

### Requirement: Vorschau beim Ziehen
Das System MUST die Form schon während des Ziehens an einem Slider in grober Auflösung zeigen und danach fein nachrechnen.

#### Scenario: Slider ziehen
- **WHEN** ein Slider bewegt wird
- **THEN** folgt das Tier ohne Feenstaub und mit weniger Dreiecken, und nach dem Loslassen erscheint die volle Auflösung

### Requirement: Form zurücksetzen
Das System MUST Länge und Breite eines Teils mit einem Tipp auf 100 % zurücksetzen.

#### Scenario: Zurücksetzen
- **WHEN** „Zurücksetzen“ gewählt wird
- **THEN** hat das Teil wieder seine ursprüngliche Form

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

### Requirement: Länge und Fülle der Haare
Das System MUST Haare in Länge und Fülle und die Zunge in Länge und Breite einzeln ändern.

#### Scenario: Langer Schweif
- **WHEN** die Länge der Schwanzhaare erhöht wird
- **THEN** werden nur sie länger und enden spätestens am Boden

#### Scenario: Lange Zunge
- **WHEN** die Zunge verlängert wird
- **THEN** passt sie in Ruhe weiter ins Maul und reicht beim Herausstrecken weiter hinaus
