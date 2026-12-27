## MODIFIED Requirements

### Requirement: Auswahl aus vielen Arten
Das System MUST alle Arten nach Gruppen geordnet für ganze Tiere und je Körperstelle zur Wahl stellen und jede Gruppe mit einem Tipp erreichbar machen, auch ohne lesen zu können.

#### Scenario: Ganzes Tier
- **WHEN** die Tierliste geöffnet und eine Art angetippt wird
- **THEN** erscheint dieses Tier mit allen natürlichen Teilen in seiner natürlichen Haltung

#### Scenario: Tierliste
- **WHEN** die Tierliste geöffnet ist
- **THEN** steht jede Art mit Symbolbild und Namen unter der Überschrift ihrer Gruppe, und daneben steht je Gruppe eine runde Schaltfläche mit einem Tierbild

#### Scenario: Einzelnes Teil
- **WHEN** eine Körperstelle gewählt ist
- **THEN** lassen sich alle Arten nach Gruppen seitlich durchblättern, eine Linie trennt die Gruppen, und die gewählte Art ist sichtbar markiert

#### Scenario: Zu einer Gruppe springen
- **WHEN** die Schaltfläche einer Gruppe gedrückt wird
- **THEN** steht der Anfang dieser Gruppe im Bild, und beim Weiterwischen ist immer die Gruppe hervorgehoben, die gerade zu sehen ist

#### Scenario: Reihenfolge der Gruppen
- **WHEN** eine Liste nach Gruppen gezeigt wird
- **THEN** stehen die Gruppen überall in dieser Reihenfolge, jede mit dem Gesicht eines Tiers: Raubtiere (Löwe), Kleine Säugetiere (Hase), Andere Säugetiere (Elefant), Huftiere (Kuh), Menschen und Affen (Affe), Vögel (Ente), Reptilien und Frösche (Frosch), Wassertiere (Goldfisch), Dinosaurier (T-Rex), Fabelwesen (Drache), Insekten und Krebse (Hummer)

#### Scenario: Mehr Gruppen als Platz
- **WHEN** nicht alle Gruppenschaltflächen in die Reihe passen
- **THEN** lässt sie sich wischen, jede Schaltfläche bleibt mindestens 44 CSS-Pixel groß, und an jedem Ende, an dem es weitergeht, zeigt ein Pfeil dorthin; er nimmt keinen Platz weg, fängt keinen Tipp ab und verschwindet am Ende der Reihe

#### Scenario: Gruppe der gewählten Art
- **WHEN** die Liste die gewählte Art in die Mitte stellt
- **THEN** ist deren Gruppe hervorgehoben, bis jemand weiterwischt

#### Scenario: Zurück zum gewählten Teil
- **WHEN** das gewählte Teil nicht mehr zu sehen ist
- **THEN** führt eine Schaltfläche mit dem Symbol seiner Art und einem Haken, die immer am Anfang der Reihe steht, dorthin zurück; ist das Teil entfernt oder nicht vorhanden, fehlt sie

#### Scenario: Ort merken
- **WHEN** eine Körperstelle oder die Tierliste erneut geöffnet wird, ohne dass dort inzwischen eine andere Art gewählt ist
- **THEN** steht die Liste, wo sie verlassen wurde; sonst steht die gewählte Art in der Mitte

#### Scenario: Neue Arten
- **WHEN** Arten hinzukommen
- **THEN** stehen sie am Ende ihrer Gruppe, und alle anderen behalten ihren Platz

#### Scenario: Eigenes Tier wird ersetzt
- **WHEN** ein ganzes Tier gewählt wird, während ein eigenes, so nicht gespeichertes Tier zu sehen ist
- **THEN** erscheint ein Hinweis, mit dem sich das eigene Tier zurückholen lässt, bis er verblasst oder geschlossen wird; danach steht es im Menü „Modus“ und in „Meine Tiere“
