## MODIFIED Requirements

### Requirement: Tier teilen
Das System MUST für das gezeigte und für jedes lesbare gespeicherte Tier einen QR-Code und einen Link mit dem vollständigen Tier und seinem Namen anbieten.

#### Scenario: Teilen
- **WHEN** in „Meine Tiere“ „Dieses Tier teilen“ oder das Teilen-Symbol eines gespeicherten Tieres gedrückt wird
- **THEN** erscheinen QR-Code und Link mit Arten, entfernten Teilen, Größen, Haltung und Name, ohne Umgebung und Bewegungsart

#### Scenario: Aufgerufene Adresse
- **WHEN** ein Link entsteht
- **THEN** beginnt er mit der gerade aufgerufenen Adresse samt Pfad und Query, und nur der Teil nach `#` wird ersetzt

#### Scenario: Lesbarer QR-Code
- **WHEN** ein Tier mit lauter verschiedenen Teilen, 20 eigenen Größen und einem Namen aus 40 Buchstaben geteilt wird
- **THEN** passt es in einen QR-Code mit höchstens 61 Modulen je Seite, der so groß ist, wie der Bildschirm neben den Bedienelementen erlaubt

#### Scenario: Link weitergeben
- **WHEN** Kopieren oder Senden im Browser fehlt oder scheitert
- **THEN** bleibt der Link sichtbar und markierbar, und ein Hinweis nennt den Ausweg

#### Scenario: Nur lokal erreichbar
- **WHEN** die Anwendung unter `localhost` läuft
- **THEN** sagt ein Hinweis, dass der Link nur auf diesem Gerät funktioniert
