## MODIFIED Requirements

### Requirement: Körperstellen auswählen
Das System MUST für jede Körperstelle einen sichtbaren Punkt anbieten, der per Maus und Touch wählbar ist.

#### Scenario: Punkt antippen
- **WHEN** ein Punkt angetippt oder angeklickt wird
- **THEN** glüht der Punkt und die verfügbaren Körperteile dieser Stelle werden angeboten

#### Scenario: Große Trefferfläche
- **WHEN** ein Punkt per Touch bedient wird
- **THEN** beträgt seine Trefferfläche mindestens 44 × 44 CSS-Pixel

#### Scenario: Überlappende Trefferflächen
- **WHEN** ein Tipp mehrere Trefferflächen trifft
- **THEN** wird der Punkt gewählt, dessen Mitte dem Tipp am nächsten liegt

#### Scenario: Füße an kurzen Beinen
- **WHEN** der Punkt eines Fußes auf dem Bildschirm zu nah an einem anderen Punkt läge
- **THEN** rückt nur der Punkt des Fußes ein Stück zur Seite, und jeder Punkt lässt sich weiterhin antippen
