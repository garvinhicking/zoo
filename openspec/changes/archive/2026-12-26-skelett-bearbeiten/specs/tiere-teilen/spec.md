## MODIFIED Requirements

### Requirement: Tier teilen
Das System MUST für das gezeigte und für jedes lesbare gespeicherte Tier einen QR-Code und einen Link mit dem vollständigen Tier und seinem Namen anbieten.

#### Scenario: Teilen
- **WHEN** in „Meine Tiere“ „Dieses Tier teilen“ oder das Teilen-Symbol eines gespeicherten Tieres gedrückt wird
- **THEN** erscheinen QR-Code und Link mit Arten, entfernten Teilen, Größen, Haltung, Gewichten und Name, ohne Umgebung und Bewegungsart

#### Scenario: Aufgerufene Adresse
- **WHEN** ein Link entsteht
- **THEN** beginnt er mit der gerade aufgerufenen Adresse samt Pfad und Query, und nur der Teil nach `#` wird ersetzt

#### Scenario: Lesbarer QR-Code
- **WHEN** ein Tier mit lauter verschiedenen Teilen, 29 eigenen Größen und einem Namen aus 40 Buchstaben geteilt wird
- **THEN** passt es in einen QR-Code mit höchstens 61 Modulen je Seite, der so groß ist, wie der Bildschirm neben den Bedienelementen erlaubt

#### Scenario: QR-Code mit Haltung
- **WHEN** ein Tier mit bewegten Gelenken und Gewichten geteilt wird
- **THEN** braucht sein QR-Code höchstens 61 Module je Seite, auch wenn alle Gelenke bewegt sind; nur zusammen mit lauter verschiedenen Teilen und Größen sind es bis zu 77

#### Scenario: Link weitergeben
- **WHEN** Kopieren oder Senden im Browser fehlt oder scheitert
- **THEN** bleibt der Link sichtbar und markierbar, und ein Hinweis nennt den Ausweg

#### Scenario: Nur lokal erreichbar
- **WHEN** die Anwendung unter `localhost` läuft
- **THEN** sagt ein Hinweis, dass der Link nur auf diesem Gerät funktioniert

### Requirement: Alte Links bleiben lesbar
Das System MUST jeden einmal veröffentlichten Link dauerhaft lesen können.

#### Scenario: Neue Arten und Körperstellen
- **WHEN** der Katalog wächst oder umsortiert wird
- **THEN** ergeben die festen Beispiel-Links in den Tests weiterhin dieselben Tiere

#### Scenario: Links ohne Haltung
- **WHEN** ein Link aus der Zeit vor Haltung und Gewichten geöffnet wird
- **THEN** erscheint das Tier in seiner natürlichen Haltung
