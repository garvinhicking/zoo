## MODIFIED Requirements

### Requirement: Tier laden
Das System MUST jedes lesbare gespeicherte Tier vollständig wiederherstellen.

#### Scenario: Laden
- **WHEN** ein Tier in der Liste angetippt wird
- **THEN** erscheint es mit denselben Arten, entfernten Teilen, Größen, derselben Haltung und denselben Gewichten wie beim Speichern, und die Kamera zeigt es ganz

#### Scenario: Ungespeichertes Tier auf der Bühne
- **WHEN** beim Laden ein eigenes, so nicht gespeichertes Tier zu sehen ist
- **THEN** bietet ein Hinweis „Zurückholen“ an

### Requirement: Tiere verwalten
Das System MUST das Umbenennen und Löschen gespeicherter Tiere erlauben.

#### Scenario: Umbenennen
- **WHEN** ein Tier einen neuen, freien Namen bekommt
- **THEN** steht es an derselben Stelle unter dem neuen Namen

#### Scenario: Umbenennen auf vergebenen Namen
- **WHEN** der neue Name schon einem anderen Tier gehört
- **THEN** bleibt alles unverändert und ein Hinweis nennt den Grund

#### Scenario: Löschen
- **WHEN** ein Tier gelöscht wird
- **THEN** verschwindet es aus der Liste und lässt sich mit „Rückgängig“ an dieselbe Stelle zurückholen

#### Scenario: Touch
- **WHEN** die Liste per Touch bedient wird
- **THEN** ist jede Schaltfläche mindestens 44 × 44 CSS-Pixel groß

#### Scenario: Doch noch gebraucht
- **WHEN** ein gelöschtes oder überschriebenes Tier erst nach dem Schließen von „Meine Tiere“ vermisst wird
- **THEN** steht es dort unter „Zuletzt ersetzt oder gelöscht“, sofern es kein unverändertes ganzes Tier war

## ADDED Requirements

### Requirement: Ersetzte Tiere aufheben
Das System MUST jedes eigene, so nicht gespeicherte Tier aufheben, das durch ein anderes ersetzt wird, auf jedem Weg und auch über das Neuladen hinweg. Aufgehoben werden die letzten acht.

#### Scenario: Tausch hin und zurück
- **WHEN** nach dem Ersetzen das neue Tier umgebaut und dann „Zurückholen“ gedrückt wird
- **THEN** erscheint das frühere Tier, das umgebaute wird aufgehoben, und erneutes „Zurückholen“ tauscht beide wieder

#### Scenario: Mehrere ersetzte Tiere
- **WHEN** Tier A ersetzt, das nächste zu Tier B umgebaut und dieses ebenfalls ersetzt wird
- **THEN** holt der Hinweis Tier B zurück, und A steht in „Meine Tiere“ unter „Zuletzt ersetzt oder gelöscht“

#### Scenario: Hinweis geschlossen
- **WHEN** der Hinweis geschlossen wird
- **THEN** bleibt das Tier in „Meine Tiere“ erreichbar, und der Hinweis erscheint erst nach dem nächsten Ersetzen wieder

#### Scenario: Neuladen mitten im Umbau
- **WHEN** die Seite neu geladen wird, bevor ein zurückgeholtes Tier fertig berechnet ist
- **THEN** erscheint dieses Tier, und keines ist verloren

#### Scenario: Letztes Tier lässt sich nicht darstellen
- **WHEN** die Berechnung des zuletzt gebauten Tieres beim Start scheitert
- **THEN** erscheint der Elefant, und das Tier lässt sich für einen neuen Versuch zurückholen
