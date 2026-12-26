## MODIFIED Requirements

### Requirement: Umgebung bedienen
Das System MUST alle Angaben über einen eigenen Knopf „Umgebung“ anbieten und jede Wahl sofort zeigen.

#### Scenario: Touch
- **WHEN** die Umgebung per Touch gewählt wird
- **THEN** ist jede Schaltfläche mindestens 44 × 44 CSS-Pixel groß und die Fläche ohne seitliches Scrollen bedienbar

#### Scenario: Hochformat
- **WHEN** die Fläche auf einem Handy oder Tablet im Hochformat geöffnet ist
- **THEN** liegt sie am unteren Rand, und das ganze Tier rückt in den freien Platz darüber

#### Scenario: Neu laden
- **WHEN** die Anwendung neu geladen wird
- **THEN** gilt die zuletzt gewählte Umgebung; unbekannte oder beschädigte Angaben werden einzeln durch die Grundeinstellung ersetzt

#### Scenario: Gespeichertes Tier laden
- **WHEN** ein gespeichertes oder ganzes Tier gewählt wird
- **THEN** bleibt die Umgebung unverändert
