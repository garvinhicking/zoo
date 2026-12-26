## MODIFIED Requirements

### Requirement: Tier speichern
Das System MUST das gezeigte Tier mit Arten, entfernten Teilen, Größen, Zahl der Standbeine, bewegten Gelenken und Gewichten unter einem Namen im Browser speichern.

#### Scenario: Ohne Tippen speichern
- **WHEN** „Meine Tiere“ geöffnet und „Speichern“ gedrückt wird
- **THEN** steht das Tier unter einem vorgeschlagenen, noch freien Namen in der Liste

#### Scenario: Name schon vergeben
- **WHEN** der eingegebene Name schon in der Liste steht
- **THEN** heißt der Knopf „Überschreiben“, und nach dem Drücken lässt sich das vorherige Tier mit „Rückgängig“ zurückholen

### Requirement: Tier laden
Das System MUST jedes lesbare gespeicherte Tier vollständig wiederherstellen.

#### Scenario: Laden
- **WHEN** ein Tier in der Liste angetippt wird
- **THEN** erscheint es mit denselben Arten, entfernten Teilen, Größen, derselben Haltung und denselben Gewichten wie beim Speichern, und die Kamera zeigt es ganz
