## MODIFIED Requirements

### Requirement: Weiches Nachschwingen
Das System MUST weiche Körperpartien der Bewegung leicht verzögert folgen und wieder zur Ruhe kommen lassen.

#### Scenario: Anhalten
- **WHEN** das Tier vom Gehen zum Stehen wechselt
- **THEN** schwingt der Bauch kurz nach und ist nach höchstens zwei Sekunden ruhig

#### Scenario: Stärkere Bewegung
- **WHEN** ein Tier trabt oder springt
- **THEN** schwingen Bauch und lose Haut stärker als beim Gehen, aber höchstens etwa 17 cm

#### Scenario: Schwankende Bildrate
- **WHEN** die Bildrate zwischen 20 und 120 Bildern pro Sekunde schwankt
- **THEN** bleibt das Nachschwingen stabil und ähnlich stark
