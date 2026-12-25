# tieranimation Specification

## Purpose

Lässt das zusammengesetzte Tier lebendig wirken, indem jedes Körperteil sich gemäß den Bewegungseigenschaften seiner Art bewegt.

## Requirements

### Requirement: Bewegungsart wählen
Das System MUST die Bewegungsarten „stehend“ und „gehend“ anbieten und weich zwischen ihnen überblenden.

#### Scenario: Startzustand
- **WHEN** die Anwendung geladen ist
- **THEN** ist „stehend“ aktiv

#### Scenario: Wechsel
- **WHEN** „gehend“ gewählt wird
- **THEN** beginnt das Tier ohne sichtbaren Sprung zu gehen

### Requirement: Stehend
Das System MUST das stehende Tier ohne Vorwärtsbewegung leicht bewegen.

#### Scenario: Leben im Stand
- **WHEN** „stehend“ aktiv ist
- **THEN** atmet das Tier, blinzelt und bewegt Nase, Ohren und Schwanz leicht, während die Füße am Ort bleiben

### Requirement: Gehend
Das System MUST einen Schrittgang zeigen, bei dem das Tier im Bild bleibt und der Boden sich passend bewegt.

#### Scenario: Bodenkontakt
- **WHEN** ein Fuß in der Standphase ist
- **THEN** rutscht er nicht sichtbar über den Boden und sinkt nicht ein

#### Scenario: Gemischte Beine
- **WHEN** ein Tier mit Elefanten- und Hundebeinen geht
- **THEN** bleiben alle Beine im gemeinsamen Schrittrhythmus

### Requirement: Artspezifische Bewegung
Das System MUST jedes Körperteil nach den Bewegungseigenschaften seiner Art im Merkmalskatalog bewegen.

#### Scenario: Hundeschwanz am Elefanten
- **WHEN** der Elefant einen Hundeschwanz trägt
- **THEN** wedelt dieser schneller, als der Elefantenschwanz pendeln würde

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

### Requirement: Arme, Flügel und Flossen bewegen sich
Das System MUST Arme beim Gehen gegengleich schwingen, Flügel leicht flattern und Flossen rudern lassen.

#### Scenario: Aufrechter Gang
- **WHEN** ein Tier auf zwei Beinen geht
- **THEN** schwingen seine Arme im Schritttakt und die Füße rutschen nicht

#### Scenario: Schrittlänge
- **WHEN** ein Tier mit kurzen Beinen geht
- **THEN** macht es entsprechend kleinere Schritte und der Boden bewegt sich langsamer
