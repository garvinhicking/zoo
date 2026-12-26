## MODIFIED Requirements

### Requirement: Punkte ausblenden
Das System MUST in der unteren Leiste direkt neben dem Strichmännchen einen Schalter bieten, der alle Punkte am Tier ein- und ausblendet und seine Einstellung beibehält.

#### Scenario: Punkte ausgeblendet
- **WHEN** die Punkte ausgeblendet sind
- **THEN** ist das Tier ohne Punkte zu sehen, ein Tipp darauf wählt nichts aus und Körperstellen bleiben über die Teileliste wählbar

#### Scenario: Neu laden
- **WHEN** die Anwendung danach neu geladen wird
- **THEN** bleiben die Punkte ausgeblendet

#### Scenario: Zustand erkennen
- **WHEN** die Punkte ausgeblendet sind
- **THEN** ist das Symbol des Schalters grau und durchgestrichen, und ein Tipp blendet die Punkte wieder ein
