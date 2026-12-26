## MODIFIED Requirements

### Requirement: Links sind fremde Eingaben
Das System MUST Links streng prüfen, begrenzen und bei Fehlern normal weiterlaufen.

#### Scenario: Beschädigter Link
- **WHEN** ein Link abgeschnitten, verändert oder übermäßig lang ist
- **THEN** startet die Anwendung mit dem eigenen Tier und nennt den Grund

#### Scenario: Neuere Version
- **WHEN** ein Link eine neuere Formatversion trägt
- **THEN** rät ein Hinweis zum Neuladen der Seite

#### Scenario: Unbekannte Art
- **WHEN** ein gültiger Link eine hier unbekannte Art enthält
- **THEN** wird sie wie bei gespeicherten Tieren ersetzt und der Hinweis erwähnt es

#### Scenario: Name mit Code
- **WHEN** ein Name HTML enthält
- **THEN** erscheint er unverändert als Text

#### Scenario: Beschädigter Link im Modus Skelett
- **WHEN** ein beschädigter Link eintrifft, während das Skelett bearbeitet wird oder ein Körperteil gewählt ist
- **THEN** erscheint die Meldung sofort, und die Bearbeitung geht weiter
