## MODIFIED Requirements

### Requirement: Geteiltes Tier öffnen
Das System MUST ein Tier aus der Adresse laden, beim Start ebenso wie im laufenden Betrieb.

#### Scenario: Link öffnen
- **WHEN** ein gültiger Link geöffnet wird
- **THEN** erscheint das Tier und ein Hinweis mit seinem Namen und „Speichern“, das nach dem Verblassen im Menü „Modus“ steht, solange das Tier unverändert zu sehen und nicht gespeichert ist

#### Scenario: Eigenes Tier
- **WHEN** zuvor ein eigenes, nicht gespeichertes Tier zu sehen war
- **THEN** lässt es sich zurückholen, auch nach dem Neuladen und nach dem Öffnen weiterer Links

#### Scenario: Neu laden
- **WHEN** das empfangene Tier geändert und die Seite neu geladen wird
- **THEN** erscheint das geänderte Tier

#### Scenario: Name schon vergeben
- **WHEN** ein anderes gespeichertes Tier denselben Namen hat
- **THEN** bekommt das empfangene eine Nummer angehängt
