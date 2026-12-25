# tieranimation Specification

## Purpose

Lässt das zusammengesetzte Tier lebendig wirken, indem jedes Körperteil sich gemäß den Bewegungseigenschaften seiner Art bewegt.

## Requirements

### Requirement: Bewegungsart wählen
Das System MUST die Bewegungsarten „stehend“ und „gehend“ anbieten und weich zwischen ihnen überblenden.

#### Scenario: Startzustand
- **WHEN** die Anwendung geladen ist
- **THEN** ist „stehend“ aktiv

#### Scenario: Wechsel
- **WHEN** „gehend“ gewählt wird
- **THEN** beginnt das Tier ohne sichtbaren Sprung zu gehen

### Requirement: Stehend
Das System MUST das stehende Tier ohne Vorwärtsbewegung leicht bewegen.

#### Scenario: Leben im Stand
- **WHEN** „stehend“ aktiv ist
- **THEN** atmet das Tier, blinzelt und bewegt Nase, Ohren und Schwanz leicht, während die Füße am Ort bleiben

### Requirement: Gehend
Das System MUST einen Schrittgang zeigen, bei dem das Tier im Bild bleibt und der Boden sich passend bewegt.

#### Scenario: Bodenkontakt
- **WHEN** ein Fuß in der Standphase ist
- **THEN** rutscht er nicht sichtbar über den Boden und sinkt nicht ein

#### Scenario: Gemischte Beine
- **WHEN** ein Tier mit Elefanten- und Hundebeinen geht
- **THEN** bleiben alle Beine im gemeinsamen Schrittrhythmus

### Requirement: Artspezifische Bewegung
Das System MUST jedes Körperteil nach den Bewegungseigenschaften seiner Art im Merkmalskatalog bewegen.

#### Scenario: Hundeschwanz am Elefanten
- **WHEN** der Elefant einen Hundeschwanz trägt
- **THEN** wedelt dieser schneller, als der Elefantenschwanz pendeln würde
