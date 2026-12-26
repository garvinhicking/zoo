## MODIFIED Requirements

### Requirement: Zunge
Das System MUST die gewählte Zunge passend zur Größe des Mauls zeigen und sie nach Art ihrer Herkunft bewegen.

#### Scenario: Hecheln
- **WHEN** ein Hundemaul an einem stehenden Tier hechelt
- **THEN** bewegt sich die Zunge im Takt des Kiefers und ragt leicht über die vordere Zahnreihe hinaus

#### Scenario: Ruhende Zunge
- **WHEN** die Zunge ruht
- **THEN** liegt sie auf dem Unterkiefer hinter den Schneidezähnen, auch eine lange Zunge in einem kleinen Maul

#### Scenario: Gelegentliche Bewegung
- **WHEN** ein Tier eine Weile zu sehen ist
- **THEN** öffnet sich alle paar Sekunden kurz das Maul, und die Zunge leckt, hechelt, züngelt, schnellt heraus oder greift weit hinaus, je nach Art

#### Scenario: Zunge auswählen
- **WHEN** die Zunge ausgewählt ist
- **THEN** hält das Tier das Maul offen und zeigt sie
