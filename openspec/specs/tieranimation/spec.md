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

#### Scenario: Unebener Boden
- **WHEN** ein Tier über Steine oder am Hang geht
- **THEN** tritt jeder Fuß auf den Boden an seiner Stelle, seine Sohle neigt sich mit ihm, und der Rumpf hebt, senkt und neigt sich ohne Sprung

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

#### Scenario: Umgebung im Profilbild
- **WHEN** das Profilbild gezeigt wird
- **THEN** zeigt es Ort, Tageszeit und Himmel der gewählten Umgebung, und die Füße stehen auf deren Boden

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
Das System MUST das Profilbild aktuell halten, wenn sich Fenstergröße, Modus, Detailgrad oder Umgebung in der Pause ändern.

#### Scenario: Gerät drehen
- **WHEN** sich in der Pause die Fenstergröße ändert
- **THEN** wird das Profilbild passend neu gezeichnet und die Pause bleibt bestehen

#### Scenario: Umgebung wechseln
- **WHEN** in der Pause eine andere Umgebung gewählt wird
- **THEN** zeigt das Profilbild sie, ohne dass die Bildschleife anläuft

### Requirement: Arme, Flügel und Flossen bewegen sich
Das System MUST Arme beim Gehen gegengleich schwingen, Flügel leicht flattern und Flossen rudern lassen.

#### Scenario: Aufrechter Gang
- **WHEN** ein Tier auf zwei Beinen geht
- **THEN** schwingen seine Arme im Schritttakt und die Füße rutschen nicht

#### Scenario: Schrittlänge
- **WHEN** ein Tier mit kurzen Beinen geht
- **THEN** macht es entsprechend kleinere Schritte und der Boden bewegt sich langsamer

### Requirement: Stehen auf jedem Untergrund
Das System MUST jeden tragenden Fuß auf die Höhe des Bodens an seiner Stelle setzen, bei zwei bis vier Beinen und verschieden langen Beinen.

#### Scenario: Steine und Berge
- **WHEN** ein Tier auf Steinen oder am Hang steht
- **THEN** berührt jede Sohle den Boden, keine ragt mehr als 1,5 cm hinein, und kein Bein reißt aus dem Körper

#### Scenario: Fehlende Beine
- **WHEN** einem Tier vorn oder hinten beide Beine fehlen
- **THEN** liegt dieses Körperende auf dem Boden an seiner Stelle

### Requirement: Im Wasser
Das System MUST Tiere auf dem Wasser und unter Wasser passend zu ihrem Körper zeigen.

#### Scenario: Landtier auf dem Wasser
- **WHEN** ein Tier mit Beinen auf dem Wasser ist
- **THEN** taucht sein Rumpf etwa zur Hälfte ein, die Augen bleiben über Wasser, die Beine sind durch das Wasser zu sehen, und das Tier hebt und senkt sich mit den Wellen

#### Scenario: Schwimmer
- **WHEN** ein Tier mit Flossen statt Beinen auf dem Wasser ist
- **THEN** ragt nur sein Rücken heraus

#### Scenario: Unter Wasser
- **WHEN** „Unter Wasser“ gewählt ist
- **THEN** schweben Schwimmer sanft über dem Grund, und Tiere mit Beinen stehen darauf
