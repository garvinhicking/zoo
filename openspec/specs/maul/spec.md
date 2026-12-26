# maul Specification

## Purpose

Gibt Tieren ein glaubwürdiges Maul, das sich öffnen und schließen kann und dabei Zähne, Zunge und Mundraum zeigt.

## Requirements

### Requirement: Getrennte Kiefer
Das System MUST Ober- und Unterkiefer als getrennte Flächen darstellen, die nur an den Mundwinkeln verbunden sind.

#### Scenario: Geöffnetes Maul
- **WHEN** das Maul geöffnet ist
- **THEN** ist zwischen den Kiefern ein dunkler Mundraum zu sehen und keine Haut spannt sich über die Öffnung

#### Scenario: Geschlossenes Maul
- **WHEN** das Maul geschlossen ist
- **THEN** liegen die Lippen ohne Lücke aneinander und durchdringen sich nicht

### Requirement: Gebiss
Das System MUST je Art wenige markante Zähne einzeln und die übrigen als grobe Zahnreihe im Ober- und Unterkiefer zeigen.

#### Scenario: Gebiss des Hundes
- **WHEN** das Maul eines Hundes geöffnet ist
- **THEN** sind vier deutlich längere Eckzähne und in jedem Kiefer eine Zahnreihe in rosa Zahnfleisch zu sehen

#### Scenario: Gebiss des Elefanten
- **WHEN** das Maul eines Elefanten geöffnet und nicht vom Rüssel verdeckt ist
- **THEN** sind neben den beiden Stoßzähnen eine grobe Zahnreihe und die Zunge zu erkennen

#### Scenario: Zähne bei geschlossenem Maul
- **WHEN** das Maul geschlossen ist
- **THEN** ragt kein Zahn durch Lippen oder Haut, ausgenommen Stoßzähne

### Requirement: Zunge
Das System MUST die gewählte Zunge passend zur Größe des Mauls zeigen und sie nach Art ihrer Herkunft bewegen.

#### Scenario: Hecheln
- **WHEN** ein Hundemaul an einem stehenden Tier hechelt
- **THEN** bewegt sich die Zunge im Takt des Kiefers und ragt leicht über die vordere Zahnreihe hinaus

#### Scenario: Ruhende Zunge
- **WHEN** die Zunge ruht
- **THEN** liegt sie auf dem Unterkiefer hinter den Schneidezähnen, auch eine lange Zunge in einem kleinen Maul

#### Scenario: Gelegentliche Bewegung
- **WHEN** ein Tier eine Weile zu sehen ist
- **THEN** öffnet sich alle paar Sekunden kurz das Maul, und die Zunge leckt, hechelt, züngelt, schnellt heraus oder greift weit hinaus, je nach Art

#### Scenario: Zunge auswählen
- **WHEN** die Zunge ausgewählt ist
- **THEN** hält das Tier das Maul offen und zeigt sie

### Requirement: Kieferbewegung je Art
Das System MUST Öffnungswinkel und Rhythmus des Kiefers der Art im Merkmalskatalog entnehmen.

#### Scenario: Hund und Elefant
- **WHEN** beide Maularten im Stand verglichen werden
- **THEN** ist das Hundemaul beim Hecheln deutlich geöffnet und das Elefantenmaul fast geschlossen

### Requirement: Nase am Oberkiefer
Das System MUST jede Nase fest am Oberkiefer führen, sodass sie sich beim Öffnen des Mauls nicht verformt.

#### Scenario: Rüssel an Hundeschnauze
- **WHEN** ein Rüssel an einer hechelnden Hundeschnauze sitzt
- **THEN** bewegt sich der Rüsselansatz nicht mit dem Unterkiefer
