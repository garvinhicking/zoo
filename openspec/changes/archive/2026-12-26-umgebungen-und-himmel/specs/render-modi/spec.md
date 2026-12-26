## MODIFIED Requirements

### Requirement: Zwei Render-Modi
Das System MUST die Modi „High Quality“ und „Performance“ anbieten, die jederzeit ohne Neuladen umschaltbar sind.

#### Scenario: Modus wechseln
- **WHEN** der Modus gewechselt wird
- **THEN** bleiben Tierkombination, Bewegungsart, Kameraansicht und Umgebung erhalten

### Requirement: Geschwindigkeitstest
Das System MUST einen Test anbieten, der beide Modi nacheinander mit demselben Tier, derselben Bewegung und derselben Kamerafahrt misst.

#### Scenario: Ergebnis
- **WHEN** der Test abgeschlossen ist
- **THEN** zeigt er je Modus mittlere Bildrate, 95-%-Perzentil der Bildzeit, Dreieckszahl und Umbaudauer in kopierbarer Form

#### Scenario: Begrenzte Bildrate
- **WHEN** ein Gerät schon mit einem Tier die Bildrate des Displays erreicht
- **THEN** erhöht der Test die Anzahl der Tiere stufenweise bis höchstens 16 und nennt die größte Anzahl mit mindestens 30 Bildern pro Sekunde

#### Scenario: Abbruch oder Unterbrechung
- **WHEN** der Test abgebrochen wird oder die Seite in den Hintergrund wechselt
- **THEN** wird kein Ergebnis gewertet und der vorherige Zustand wiederhergestellt

#### Scenario: Vergleichbare Umgebung
- **WHEN** der Test läuft
- **THEN** zeigt er unabhängig von der gewählten Umgebung immer dieselbe schlichte Wiese, und danach erscheint die gewählte wieder
