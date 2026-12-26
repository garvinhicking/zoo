## ADDED Requirements

### Requirement: Tiere aus der Zeit vor den Füßen
Das System MUST gespeicherte Tiere und Links ohne Angaben zu Füßen mit den Füßen ihrer Beine laden.

#### Scenario: Älteres Tier
- **WHEN** ein gespeichertes Tier oder Link ein Hundebein, aber keinen Fuß nennt
- **THEN** trägt dieses Bein eine Hundepfote, und es erscheint kein Hinweis auf ersetzte Teile

#### Scenario: Hand am Hinterbein
- **WHEN** ein Tier mit der Hand einer Art an einem Hinterbein gespeichert oder geteilt wird
- **THEN** erscheint es wieder mit dieser Hand
