## MODIFIED Requirements

### Requirement: Bewegungsart bedienen
Das System MUST alle Bewegungsarten über einen Knopf anbieten, der die aktuelle nennt und ein Tier in Bewegung zeigt.

#### Scenario: Touch
- **WHEN** die Auswahl auf einem schmalen Bildschirm im Hochformat geöffnet ist
- **THEN** sind alle 14 Bewegungsarten ohne Scrollen zu sehen (ab 700 Pixeln Höhe), jede Schaltfläche ist mindestens 44 CSS-Pixel hoch, und das Tier bleibt darüber ganz sichtbar

#### Scenario: Ausprobieren
- **WHEN** eine Bewegungsart gewählt wird
- **THEN** wirkt sie sofort, und die Auswahl bleibt offen

#### Scenario: Bilder der Bewegungen
- **WHEN** die Auswahl offen ist
- **THEN** steht über jedem Namen ein kleines Tier in der passenden Haltung, und der Knopf zeigt das der gewählten Bewegung, bei „Stehend“ ein laufendes

### Requirement: Pause
Das System MUST neben den Bewegungsarten eine „Pause“ anbieten, die das Tier als unbewegtes, flaches 2D-Bild im Profil zeigt.

#### Scenario: Pause einschalten
- **WHEN** „Pause“ gewählt wird
- **THEN** schwenkt die Ansicht zur Seite und geht innerhalb von zwei Sekunden in ein flaches 2D-Profilbild derselben Tierkombination über

#### Scenario: Passende Haltung
- **WHEN** ein laufendes, fliegendes, tauchendes oder anders bewegtes Tier pausiert
- **THEN** zeigt das Profilbild einen typischen Moment dieser Bewegung vollständig im Bild

#### Scenario: Flacher Stil
- **WHEN** das Profilbild eines stehenden oder gehenden Tieres gezeigt wird
- **THEN** besteht das Tier aus wenigen einheitlichen Farbflächen mit Umrisslinie, und alle vier Beine sind erkennbar

#### Scenario: Umgebung im Profilbild
- **WHEN** das Profilbild gezeigt wird
- **THEN** zeigt es Ort, Tageszeit und Himmel der gewählten Umgebung, und die Füße stehen auf deren Boden

#### Scenario: Zeichen
- **WHEN** der Knopf für die Pause zu sehen ist
- **THEN** zeigt er zwei senkrechte Striche und während der Pause ein Abspieldreieck, auf Bildschirmen ab 481 CSS-Pixeln Breite mit dem Wort „Pause“ oder „Weiter“
