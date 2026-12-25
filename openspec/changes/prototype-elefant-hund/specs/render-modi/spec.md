# Spec Delta

## Purpose

Passt die Darstellung an starke und schwache Geräte an und macht die Rendergeschwindigkeit beider Modi messbar und vergleichbar.

## ADDED Requirements

### Requirement: Zwei Render-Modi
Das System MUST die Modi „High Quality“ und „Performance“ anbieten, die jederzeit ohne Neuladen umschaltbar sind.

#### Scenario: Modus wechseln
- **WHEN** der Modus gewechselt wird
- **THEN** bleiben Tierkombination, Bewegungsart und Kameraansicht erhalten

### Requirement: Modus High Quality
Der Modus „High Quality“ MUST auf aktuelle iPhones und Macs ausgelegt sein und feine Geometrie, Oberflächendetails sowie weiche Schatten zeigen.

#### Scenario: Zielwert
- **WHEN** der Modus auf einem aktuellen iPhone oder Mac mit mittlerem Detailgrad läuft
- **THEN** erreicht die Darstellung eines Tieres im Mittel mindestens 55 Bilder pro Sekunde

### Requirement: Modus Performance
Der Modus „Performance“ MUST auf ein Fire-Tablet der 4. Generation ausgelegt sein und aufwendige Effekte weglassen.

#### Scenario: Zielwert
- **WHEN** der Modus auf dem Fire-Tablet mit mittlerem Detailgrad läuft
- **THEN** erreicht die Darstellung eines Tieres im Mittel mindestens 30 Bilder pro Sekunde

#### Scenario: Geometriebudget
- **WHEN** ein Tier in diesem Modus mit höchstem Detailgrad gebaut wird
- **THEN** besteht es aus höchstens 15.000 Dreiecken

### Requirement: Startmodus
Das System MUST beim ersten Start einen zum Gerät passenden Modus wählen und eine spätere Wahl des Nutzers beibehalten.

#### Scenario: Schwaches oder unbekanntes Gerät
- **WHEN** das Gerät als schwach oder nicht einschätzbar gilt
- **THEN** startet die Anwendung im Modus „Performance“

#### Scenario: Eigene Wahl
- **WHEN** der Nutzer den Modus gewechselt hat und die Anwendung neu lädt
- **THEN** ist der selbst gewählte Modus aktiv

### Requirement: Detailgrad
Das System MUST in jedem Modus einen Slider mit fünf Detailstufen anbieten.

#### Scenario: Stufe erhöhen
- **WHEN** der Detailgrad erhöht wird
- **THEN** hat das Tier mehr Dreiecke als auf der vorherigen Stufe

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

### Requirement: Laufende Leistungsanzeige
Das System MUST eine ein- und ausblendbare Anzeige der aktuellen Bildrate und Dreieckszahl bieten.

#### Scenario: Anzeige einschalten
- **WHEN** die Anzeige eingeschaltet wird
- **THEN** aktualisiert sie ihre Werte mindestens einmal pro Sekunde

### Requirement: Nicht unterstützte Geräte
Das System MUST eine verständliche Meldung zeigen, wenn der Browser die nötige 3D-Darstellung nicht unterstützt.

#### Scenario: Fehlende Unterstützung
- **WHEN** die 3D-Darstellung nicht gestartet werden kann
- **THEN** nennt eine Meldung den Grund und die erkannte Browserversion statt einer leeren Seite
