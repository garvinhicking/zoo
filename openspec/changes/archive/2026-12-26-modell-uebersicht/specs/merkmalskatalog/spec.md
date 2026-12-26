## ADDED Requirements

### Requirement: Aufnahmedatum der Arten
Der Katalog MUST für jede Art den Tag angeben, an dem sie ins Spiel kam, in der Zeitzone Europe/Berlin.

#### Scenario: Erste Arten
- **WHEN** die Angaben gelesen werden
- **THEN** steht bei Elefant und Hund der 25.12.2026 und bei den 39 Arten aus Build 24 der 26.12.2026

#### Scenario: Neue Art
- **WHEN** eine Art ohne eigenes Datum beschrieben wird
- **THEN** meldet die Typprüfung die fehlende Angabe
