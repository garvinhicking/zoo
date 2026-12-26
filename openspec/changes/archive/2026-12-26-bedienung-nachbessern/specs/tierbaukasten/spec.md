## MODIFIED Requirements

### Requirement: Auswahl aus vielen Arten
Das System MUST alle Arten nach Gruppen geordnet für ganze Tiere und je Körperstelle zur Wahl stellen.

#### Scenario: Ganzes Tier
- **WHEN** die Tierliste geöffnet und eine Art angetippt wird
- **THEN** erscheint dieses Tier mit allen natürlichen Teilen in seiner natürlichen Haltung

#### Scenario: Einzelnes Teil
- **WHEN** eine Körperstelle gewählt ist
- **THEN** lassen sich alle Arten seitlich durchblättern und die gewählte Art ist sichtbar markiert

#### Scenario: Eigenes Tier wird ersetzt
- **WHEN** ein ganzes Tier gewählt wird, während ein eigenes, so nicht gespeichertes Tier zu sehen ist
- **THEN** erscheint ein Hinweis, mit dem sich das eigene Tier zurückholen lässt, bis er geschlossen wird, auch nach dem Neuladen; danach steht es in „Meine Tiere“

### Requirement: Platz für das Tier
Die Leiste der Auswahl MUST in jedem Format mindestens ein Drittel der Bildschirmhöhe für das Tier frei lassen und Tippziele von mindestens 44 CSS-Pixeln bieten.

#### Scenario: Querformat
- **WHEN** der Bildschirm 1280 × 800 CSS-Pixel hat
- **THEN** stehen Name, Regler und Schaltflächen in einer Zeile und über der Leiste bleiben mindestens 60 % der Höhe frei

#### Scenario: Niedriges Querformat
- **WHEN** der Bildschirm 844 × 390 CSS-Pixel hat
- **THEN** steht das Bild neben der Beschreibung, und die Leiste ist höchstens 200 CSS-Pixel hoch

#### Scenario: Hochformat
- **WHEN** der Bildschirm nur 360 CSS-Pixel breit ist
- **THEN** ist die nächste Box angeschnitten sichtbar, und alles bleibt erreichbar

#### Scenario: Hinweis auf dem Handy
- **WHEN** auf einem höchstens 600 CSS-Pixel breiten oder 520 hohen Bildschirm ein Körperteil gewählt ist
- **THEN** tritt der Hinweis auf ein ersetztes oder empfangenes Tier zurück und erscheint nach „OK“ wieder

#### Scenario: Name und Wert der Regler
- **WHEN** ein Regler in einem beliebigen Format zu sehen ist
- **THEN** stehen Bezeichnung und Wert mit Abstand nebeneinander in einer Zeile
