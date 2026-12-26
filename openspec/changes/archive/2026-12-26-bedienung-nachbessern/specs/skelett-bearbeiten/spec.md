## MODIFIED Requirements

### Requirement: Ausprobieren
Das System MUST die Bewegung zeigen können, ohne den Modus zu verlassen.

#### Scenario: Probelauf
- **WHEN** „Ausprobieren“ gedrückt wird
- **THEN** verschwinden Knochen und Griffe, das Tier zeigt die gewählte Bewegungsart oder geht, falls es sonst steht, und „Weiter bearbeiten“ führt zurück

#### Scenario: Bewegungsart wechseln
- **WHEN** beim Ausprobieren über „Bewegung“ eine andere Art gewählt wird, auch „Stehend“
- **THEN** zeigt das Tier sie sofort, und sie gilt auch nach „Fertig“
