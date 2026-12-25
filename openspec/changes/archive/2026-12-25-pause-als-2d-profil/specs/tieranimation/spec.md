# Spec Delta

## ADDED Requirements

### Requirement: Pause
Das System MUST neben den Bewegungsarten eine „Pause“ anbieten, die das Tier als unbewegtes, flaches 2D-Bild im Profil zeigt.

#### Scenario: Pause einschalten
- **WHEN** „Pause“ gewählt wird
- **THEN** schwenkt die Ansicht zur Seite und geht innerhalb von zwei Sekunden in ein flaches 2D-Profilbild derselben Tierkombination über

#### Scenario: Flacher Stil
- **WHEN** das Profilbild gezeigt wird
- **THEN** besteht das Tier aus wenigen einheitlichen Farbflächen mit Umrisslinie, und alle vier Beine sind erkennbar

### Requirement: Keine Grafiklast in der Pause
Das System MUST während der Pause keine 3D-Bilder berechnen und nichts animieren.

#### Scenario: Stillstand
- **WHEN** das Profilbild vollständig zu sehen ist
- **THEN** werden bis zum Ende der Pause keine weiteren Bilder gezeichnet

### Requirement: Pause beenden
Das System MUST die Pause beenden, sobald eine Bewegungsart oder ein Körperteil gewählt wird.

#### Scenario: Weiter in 3D
- **WHEN** in der Pause „Stehend“ oder „Gehend“ gewählt wird
- **THEN** erscheint das Tier wieder in 3D und die Kamera kehrt zur Ansicht vor der Pause zurück

#### Scenario: Körperteil wählen
- **WHEN** in der Pause ein Körperteil aus der Teileliste gewählt wird
- **THEN** endet die Pause und die Körperstelle wird wie gewohnt herangezoomt

### Requirement: Änderungen während der Pause
Das System MUST das Profilbild aktuell halten, wenn sich Fenstergröße, Modus oder Detailgrad in der Pause ändern.

#### Scenario: Gerät drehen
- **WHEN** sich in der Pause die Fenstergröße ändert
- **THEN** wird das Profilbild passend neu gezeichnet und die Pause bleibt bestehen
