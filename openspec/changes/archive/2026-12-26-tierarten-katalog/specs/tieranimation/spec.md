# Spec Delta

## ADDED Requirements

### Requirement: Arme, Flügel und Flossen bewegen sich
Das System MUST Arme beim Gehen gegengleich schwingen, Flügel leicht flattern und Flossen rudern lassen.

#### Scenario: Aufrechter Gang
- **WHEN** ein Tier auf zwei Beinen geht
- **THEN** schwingen seine Arme im Schritttakt und die Füße rutschen nicht

#### Scenario: Schrittlänge
- **WHEN** ein Tier mit kurzen Beinen geht
- **THEN** macht es entsprechend kleinere Schritte und der Boden bewegt sich langsamer
