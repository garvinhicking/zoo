## ADDED Requirements

### Requirement: Bilder in der Auswahl
Das System MUST in der Auswahl der Körperteile über jeder Box das Symbolbild des Tieres und in der Box ein statisches Bild seines Körperteils zeigen, für alle Arten und alle Körperstellen.

#### Scenario: Körperstelle gewählt
- **WHEN** eine Körperstelle gewählt ist
- **THEN** steht über jeder Box das Symbol der Art neben ihrem Namen, und die Box zeigt groß und in Farbe das Teil dieser Art samt Beschreibung, während der Rest des Tieres im Bild zurücktritt

#### Scenario: Sinnvoller Blick
- **WHEN** Po, Zunge oder Bauch gewählt ist
- **THEN** zeigen die Bilder den Po von hinten, die Zunge im offenen Maul und den Bauch am ganzen Rumpf

#### Scenario: Hände und Füße
- **WHEN** eine Art an einem Bein sowohl Hand als auch Fuß anbietet
- **THEN** zeigt jede der beiden Boxen die passende Form

#### Scenario: Rechte Seite
- **WHEN** ein rechtes Bein, ein rechter Fuß oder das rechte Ohr gewählt ist
- **THEN** sind die Bilder gespiegelt

#### Scenario: Art ohne dieses Teil
- **WHEN** eine Art an der Stelle nichts hat, zum Beispiel ein Hund ohne Hörner
- **THEN** steht in der Box statt eines Bildes ein durchgestrichener Kreis

#### Scenario: Unterscheidbare Symbole
- **WHEN** Symbole in 40 bis 48 CSS-Pixeln Größe nebeneinander stehen
- **THEN** sind sie einheitlich gestaltet, und auch schwarze, weiße und graue Tiere heben sich vom Hintergrund ab

### Requirement: Auswahl ohne Wartezeit
Die Auswahl MUST ohne Bilder voll bedienbar sein und Bilder erst laden, wenn sie gebraucht werden.

#### Scenario: Laden bei Bedarf
- **WHEN** eine Körperstelle gewählt wird
- **THEN** lädt die Seite nur die Symbole und das Sammelbild dieser Stelle, und nichts in der Auswahl verschiebt sich, wenn sie ankommen

#### Scenario: Bilder fehlen
- **WHEN** Bilder nicht geladen werden können
- **THEN** bleiben ihre Plätze leer, Name und Beschreibung sind lesbar, jede Art ist wählbar, und beim nächsten Öffnen wird erneut geladen

#### Scenario: Neuer Build
- **WHEN** sich Bilder mit einem neuen Build ändern
- **THEN** zeigt die neu geladene Seite die neuen Bilder, auch wenn der Browser die alten gespeichert hat

#### Scenario: Vorlesen
- **WHEN** ein Hilfsmittel die Auswahl vorliest
- **THEN** nennt es Art und Beschreibung, aber keine Bilder

#### Scenario: Art wechseln
- **WHEN** in der Auswahl eine andere Art gewählt wird
- **THEN** behält die Liste ihre Position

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
