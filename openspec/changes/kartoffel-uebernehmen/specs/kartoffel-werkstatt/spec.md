## ADDED Requirements

### Requirement: Übernehmen in den normalen Modus
Die Werkstatt MUST einen Knopf „Übernehmen“ mit eigenem Symbol zeigen, in der Werkzeugleiste und in der Leiste beim Ausprobieren, der das Wesen in den normalen Modus stellt (siehe `kartoffel-uebernehmen`).

#### Scenario: Aus der Werkstatt
- **WHEN** bei einem Wesen mit mindestens einem Teil „Übernehmen“ gedrückt wird
- **THEN** steht es in der gewählten Umgebung mit den Leisten des normalen Modus, und die Werkstatt ist nicht mehr zu sehen

#### Scenario: Leere Werkstatt
- **WHEN** nichts gebaut ist
- **THEN** ist der Knopf gesperrt

#### Scenario: Beim Ausprobieren
- **WHEN** das Wesen ausprobiert wird
- **THEN** steht „Übernehmen“ neben „Bauen“ in der Bewegungsleiste
