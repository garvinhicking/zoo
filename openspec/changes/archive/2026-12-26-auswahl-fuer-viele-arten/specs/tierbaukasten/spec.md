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
- **THEN** erscheint ein Hinweis, mit dem sich das eigene Tier zurückholen lässt, bis er geschlossen wird, auch nach dem Neuladen; danach steht es in „Meine Tiere“

### Requirement: Auswahl ohne Wartezeit
Die Auswahl MUST ohne Bilder voll bedienbar sein und Bilder erst laden, wenn sie gebraucht werden, unabhängig von der Zahl der Arten.

#### Scenario: Laden bei Bedarf
- **WHEN** eine Körperstelle gewählt oder die Tierliste geöffnet wird
- **THEN** lädt die Seite nur Bilder, die zu sehen oder höchstens eine Bildschirmbreite entfernt sind, für eine Stelle höchstens 250 KB, und nichts verschiebt sich, wenn sie ankommen

#### Scenario: Speicher
- **WHEN** die ganze Liste durchgewischt wird
- **THEN** behalten nur Kästen in der Nähe ihr Bild, und es wird nie mehr dekodiert gehalten als für den sichtbaren Bereich und je eine Bildschirmbreite davor und dahinter

#### Scenario: Bilder fehlen
- **WHEN** Bilder nicht geladen werden können
- **THEN** bleiben ihre Plätze leer, Name und Beschreibung sind lesbar, jede Art ist wählbar, und beim nächsten Öffnen wird erneut geladen

#### Scenario: Neuer Build
- **WHEN** sich Bilder mit einem neuen Build ändern
- **THEN** zeigt die neu geladene Seite die neuen Bilder, auch wenn der Browser die alten gespeichert hat

#### Scenario: Vorlesen
- **WHEN** ein Hilfsmittel die Auswahl vorliest
- **THEN** nennt es Art und vollständige Beschreibung, den Namen jeder Gruppe an ihrer Schaltfläche, aber keine Bilder

#### Scenario: Art wechseln
- **WHEN** in der Auswahl eine andere Art gewählt wird
- **THEN** behält die Liste ihre Position

### Requirement: Platz für das Tier
Die Leiste der Auswahl MUST in jedem Format mindestens ein Drittel der Bildschirmhöhe für das Tier frei lassen und Tippziele von mindestens 44 CSS-Pixeln bieten.

#### Scenario: Querformat
- **WHEN** der Bildschirm 1280 × 800 CSS-Pixel hat
- **THEN** stehen Name, Gruppen, Regler und Schaltflächen in einer Zeile und über der Leiste bleiben mindestens 60 % der Höhe frei

#### Scenario: Niedriges Querformat
- **WHEN** der Bildschirm 844 × 390 CSS-Pixel hat
- **THEN** steht das Bild neben der Beschreibung, das Symbol sitzt auf der oberen Kante seines Kastens, und die Leiste ist für jede Körperstelle höchstens 200 CSS-Pixel hoch

#### Scenario: Hochformat
- **WHEN** der Bildschirm nur 360 CSS-Pixel breit ist
- **THEN** ist die nächste Box angeschnitten sichtbar, und alles bleibt erreichbar

#### Scenario: Lange Beschreibung
- **WHEN** die Beschreibung eines Teils mehr Zeilen bräuchte, als der Kasten hat
- **THEN** endet sie mit Auslassungspunkten, damit die Leiste nicht wächst

#### Scenario: Hinweis auf dem Handy
- **WHEN** auf einem höchstens 600 CSS-Pixel breiten oder 520 hohen Bildschirm ein Körperteil gewählt ist
- **THEN** tritt der Hinweis auf ein ersetztes oder empfangenes Tier zurück und erscheint nach „OK“ wieder

#### Scenario: Name und Wert der Regler
- **WHEN** ein Regler in einem beliebigen Format zu sehen ist
- **THEN** stehen Bezeichnung und Wert mit Abstand nebeneinander in einer Zeile
