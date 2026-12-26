## ADDED Requirements

### Requirement: Bilder der eigenen Tiere
Das System MUST in „Meine Tiere“ zu jedem gespeicherten und jedem zuletzt ersetzten oder gelöschten Tier ein kleines Bild zeigen, ohne die Hauptansicht spürbar anzuhalten.

#### Scenario: Erstes Öffnen
- **WHEN** „Meine Tiere“ mit vielen Tieren geöffnet wird
- **THEN** entstehen nacheinander nur die Bilder der sichtbaren Einträge, und bis dahin steht dort das Symbol der Art ihres Kopfes

#### Scenario: Erneutes Öffnen
- **WHEN** die Liste danach wieder geöffnet wird, auch nach dem Neuladen
- **THEN** sind die Bilder sofort da, solange dieselbe Version des Spiels läuft

#### Scenario: Platz für Tiere
- **WHEN** Bilder zwischengespeichert werden
- **THEN** belegen sie keinen Platz im Speicher der Tiere, und ohne Datenbank des Browsers bleiben sie nur bis zum Schließen der Seite

#### Scenario: Nicht darstellbar
- **WHEN** ein Bild nicht gezeichnet werden kann
- **THEN** bleibt das Symbol stehen, und alles andere funktioniert

## MODIFIED Requirements

### Requirement: Ersetzte Tiere aufheben
Das System MUST jedes eigene, so nicht gespeicherte Tier aufheben, das durch ein anderes ersetzt wird, auf jedem Weg und auch über das Neuladen hinweg. Aufgehoben werden die letzten acht.

#### Scenario: Tausch hin und zurück
- **WHEN** nach dem Ersetzen das neue Tier umgebaut und dann „Zurückholen“ gedrückt wird
- **THEN** erscheint das frühere Tier, das umgebaute wird aufgehoben, und erneutes „Zurückholen“ tauscht beide wieder

#### Scenario: Mehrere ersetzte Tiere
- **WHEN** Tier A ersetzt, das nächste zu Tier B umgebaut und dieses ebenfalls ersetzt wird
- **THEN** holt der Hinweis Tier B zurück, und A steht in „Meine Tiere“ unter „Zuletzt ersetzt oder gelöscht“

#### Scenario: Hinweis geschlossen
- **WHEN** der Hinweis geschlossen wird oder verblasst
- **THEN** bleibt das Tier in „Meine Tiere“ und im Menü „Modus“ erreichbar, auch nach dem Neuladen, und der Hinweis erscheint erst nach dem nächsten Ersetzen wieder

#### Scenario: Neuladen mitten im Umbau
- **WHEN** die Seite neu geladen wird, bevor ein zurückgeholtes Tier fertig berechnet ist
- **THEN** erscheint dieses Tier, und keines ist verloren

#### Scenario: Letztes Tier lässt sich nicht darstellen
- **WHEN** die Berechnung des zuletzt gebauten Tieres beim Start scheitert
- **THEN** erscheint der Elefant, und das Tier lässt sich für einen neuen Versuch zurückholen
