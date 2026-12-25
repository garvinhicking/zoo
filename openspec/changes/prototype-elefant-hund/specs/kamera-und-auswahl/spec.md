# Spec Delta

## Purpose

Regelt, wie Körperstellen per Maus oder Touch gewählt werden und wie die Kamera zwischen Gesamtansicht und Nahansicht wechselt.

## ADDED Requirements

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

### Requirement: Heranzoomen
Das System MUST nach der Auswahl weich an die gewählte Körperstelle heranzoomen.

#### Scenario: Stelle wird fokussiert
- **WHEN** eine Körperstelle gewählt wird
- **THEN** ist sie nach höchstens einer Sekunde vollständig und vergrößert im Bild

### Requirement: Auswahl abschließen
Das System MUST bei aktiver Auswahl einen grünen „OK“-Button zeigen, der zur Gesamtansicht zurückführt.

#### Scenario: OK drücken
- **WHEN** „OK“ gedrückt wird
- **THEN** endet das Glühen, die Auswahl schließt sich und die Kamera zeigt wieder das ganze Tier

### Requirement: Kamera drehen
Das System MUST das Drehen und Zoomen der Kamera per Maus und Touch erlauben.

#### Scenario: Ziehen statt Auswählen
- **WHEN** eine Ziehbewegung auf einem Punkt beginnt
- **THEN** dreht sich die Kamera und es wird keine Körperstelle gewählt

#### Scenario: Grenzen der Kamera
- **WHEN** die Kamera nach unten oder an das Tier heran bewegt wird
- **THEN** gelangt sie weder unter den Boden noch in das Tier hinein
