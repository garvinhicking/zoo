# weichgewebe Specification

## Purpose

Lässt Haut und Gewebe bei Bewegung weich und glaubwürdig reagieren, mit Falten an Gelenken und Muskeln, die sich sichtbar an- und entspannen.

## Requirements

### Requirement: Haut durchdringt sich nicht
Das System MUST verhindern, dass sich die Hautflächen beiderseits eines gebeugten Gelenks durchdringen.

#### Scenario: Starke Beugung
- **WHEN** ein Bein bis zur größten Beugung einer Bewegungsart gebeugt wird
- **THEN** berühren sich die Hautflächen an der Falte, durchdringen sich aber höchstens um 2 % des Beindurchmessers

### Requirement: Stauchung an Falten
Das System MUST Haut, die an einer Falte zusammengedrückt wird, seitlich ausweichen lassen.

#### Scenario: Innenseite des Gelenks
- **WHEN** ein Gelenk stark gebeugt wird
- **THEN** wölbt sich die Haut neben der Falte sichtbar nach außen

#### Scenario: Gestrecktes Gelenk
- **WHEN** das Gelenk wieder gestreckt ist
- **THEN** hat die Haut ihre Ausgangsform

### Requirement: Volumen bleibt erhalten
Das System MUST das Volumen eines Beins beim Beugen weitgehend erhalten.

#### Scenario: Volumen beim Gehen
- **WHEN** ein Tier einen vollständigen Schrittzyklus geht
- **THEN** weicht das Volumen jedes Beins höchstens um 8 % vom Stand ab

### Requirement: Muskeln spannen sich an
Das System MUST Muskeln unter der Haut darstellen, die beim Anspannen dicker und beim Dehnen flacher werden.

#### Scenario: Beuger und Strecker
- **WHEN** ein Gelenk gebeugt wird
- **THEN** wölbt sich der beugende Muskel stärker und sein Gegenspieler flacht ab

#### Scenario: Bein trägt Gewicht
- **WHEN** ein Bein in der Standphase das Tier trägt
- **THEN** sind seine tragenden Muskeln stärker angespannt als in der Schwungphase

### Requirement: Weiches Nachschwingen
Das System MUST weiche Körperpartien der Bewegung leicht verzögert folgen und wieder zur Ruhe kommen lassen.

#### Scenario: Anhalten
- **WHEN** das Tier vom Gehen zum Stehen wechselt
- **THEN** schwingt der Bauch kurz nach und ist nach höchstens zwei Sekunden ruhig

#### Scenario: Stärkere Bewegung
- **WHEN** ein Tier trabt oder springt
- **THEN** schwingen Bauch und lose Haut stärker als beim Gehen, aber höchstens etwa 17 cm

#### Scenario: Schwankende Bildrate
- **WHEN** die Bildrate zwischen 20 und 120 Bildern pro Sekunde schwankt
- **THEN** bleibt das Nachschwingen stabil und ähnlich stark

### Requirement: Artspezifisches Gewebe
Der Merkmalskatalog MUST je Art und Körperteil Muskeln und Weichheit festlegen.

#### Scenario: Elefant und Hund
- **WHEN** ein Tier Beine beider Arten trägt
- **THEN** zeigt das Hundebein deutliche Muskelbewegung und das Elefantenbein vor allem weiche Hautfalten

### Requirement: Übergänge bleiben nahtlos
Das System MUST auch mit weichem Gewebe geschlossene Übergänge zwischen Körperteilen verschiedener Arten zeigen.

#### Scenario: Gemischtes Tier in Bewegung
- **WHEN** ein gemischtes Tier geht
- **THEN** entstehen an den Übergängen weder Risse noch sichtbare Kanten

### Requirement: Leistung bleibt erhalten
Der Modus „Performance“ MUST die Zielbildrate auch mit weichem Gewebe erreichen.

#### Scenario: Fire-Tablet
- **WHEN** ein Tier auf dem Fire HD 10 von 2021 mit mittlerem Detailgrad geht
- **THEN** erreicht die Darstellung im Mittel mindestens 30 Bilder pro Sekunde

### Requirement: Haare fallen und schwingen
Das System MUST lange Haare der Schwerkraft folgen, nachschwingen und an der Haut entlanggleiten lassen, im 3D-Bild, im Schatten und im 2D-Bild der Pause gleich.

#### Scenario: Stand
- **WHEN** ein Pferd steht
- **THEN** fallen Mähne und Schweif weich nach unten und liegen am Körper an

#### Scenario: Galopp und Sprung
- **WHEN** das Tier galoppiert oder springt
- **THEN** wehen lange Haare nach hinten und schwingen nach, bei jeder Bildrate zwischen 20 und 120 Bildern pro Sekunde ähnlich stark

#### Scenario: Rolle
- **WHEN** das Tier kopfüber ist
- **THEN** hängen lange Haare weiterhin zum Boden

#### Scenario: Unter Wasser
- **WHEN** das Tier unter Wasser ist
- **THEN** schweben die Haare und treiben langsam

#### Scenario: Körper
- **WHEN** Haare gegen den Körper gedrückt werden
- **THEN** gleiten sie an der Haut entlang, statt in sie einzudringen

#### Scenario: Steife Haare
- **WHEN** ein Tier Schnurrhaare, Augenbrauen, Borsten oder eine Stehmähne trägt
- **THEN** federn sie kaum

### Requirement: Dehnung des ganzen Körpers
Das System MUST Körperteile zusätzlich zur Haltung dehnen und stauchen können, wobei Haut, Schatten, Details, Haare und der 2D-Modus gemeinsam folgen.

#### Scenario: Volumen
- **WHEN** ein Körperteil gedehnt wird
- **THEN** wird es dünner, und gestaucht wird es dicker

#### Scenario: Starre Teile
- **WHEN** der Körper gedehnt wird
- **THEN** behalten Kopf, Füße und Hände ihre Form, und Augen, Zähne und Krallen wandern unverzerrt mit

#### Scenario: Ohne Dehnung
- **WHEN** kein Körperteil gedehnt ist
- **THEN** sind Bilder, Bewegungen und Rechenzeit dieselben wie ohne diese Fähigkeit
