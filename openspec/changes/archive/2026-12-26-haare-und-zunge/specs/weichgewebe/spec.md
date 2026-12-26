## ADDED Requirements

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
