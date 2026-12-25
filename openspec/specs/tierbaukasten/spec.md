# tierbaukasten Specification

## Purpose

Ermöglicht das Zusammensetzen eines Tieres aus Körperteilen verschiedener Arten, wobei stets ein zusammenhängend wirkender Körper entsteht.

## Requirements

### Requirement: Basistier
Das System MUST beim Start einen vollständigen Elefanten anzeigen.

#### Scenario: Erster Start
- **WHEN** die Anwendung geladen ist
- **THEN** steht ein Elefant auf dem Boden und alle Körperstellen verwenden Elefantenteile

### Requirement: Einzelner Teiletausch
Das System MUST jede Körperstelle unabhängig von allen anderen zwischen den Arten im Katalog tauschen können.

#### Scenario: Ein Bein tauschen
- **WHEN** für das linke Vorderbein „Hund“ gewählt wird
- **THEN** wird nur das linke Vorderbein zum Hundebein und alle anderen Teile bleiben unverändert

#### Scenario: Zurücktauschen
- **WHEN** danach wieder „Elefant“ gewählt wird
- **THEN** entspricht das Tier wieder dem Ausgangszustand

### Requirement: Nahtlose Übergänge
Das System MUST Rumpf und angesetzte Körperteile ohne sichtbare Lücken verbinden und Form sowie Oberfläche am Übergang ineinander überblenden.

#### Scenario: Gemischte Kombination
- **WHEN** eine beliebige Kombination aus Elefanten- und Hundeteilen gebaut wird
- **THEN** ist die Körperoberfläche geschlossen und zusammenhängend

#### Scenario: Übergang in Bewegung
- **WHEN** ein gemischtes Tier geht
- **THEN** reißt die Oberfläche an den Übergängen nicht auf

### Requirement: Passende Proportionen
Das System MUST Körperteile an die Größe des Basistiers anpassen, sodass im Stand alle Füße den Boden berühren.

#### Scenario: Gemischte Beine
- **WHEN** das Tier Beine von Elefant und Hund gemischt trägt
- **THEN** stehen alle vier Füße auf dem Boden, mit höchstens 1 % der Schulterhöhe Abweichung

### Requirement: Bedienbar während des Umbaus
Das System MUST während der Neuberechnung bedienbar bleiben und das bisherige Tier zeigen, bis das neue fertig ist.

#### Scenario: Schnelle Folge von Änderungen
- **WHEN** mehrere Teile schnell nacheinander getauscht werden
- **THEN** wird am Ende die zuletzt gewählte Kombination angezeigt

### Requirement: Umbau wird überdeckt
Das System MUST die betroffene Körperstelle während des Umbaus mit einer Feenstaub-Animation überdecken.

#### Scenario: Langsamer Teiletausch
- **WHEN** ein Teil getauscht wird und die Berechnung länger dauert
- **THEN** glitzert Feenstaub an dieser Körperstelle, bis das neue Teil sichtbar ist, und löst sich danach innerhalb von zwei Sekunden auf

#### Scenario: Reduzierte Bewegung
- **WHEN** im Betriebssystem reduzierte Bewegung eingestellt ist
- **THEN** erscheint nur ein ruhiges Leuchten ohne umherfliegende Funken
