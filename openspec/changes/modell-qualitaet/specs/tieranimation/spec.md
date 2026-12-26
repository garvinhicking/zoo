## ADDED Requirements

### Requirement: Flügel falten und öffnen
Das System MUST Flügel, die sich falten lassen, im Stand und bei allen Gangarten gefaltet zeigen, je nach Art am Körper anliegend oder halb gefaltet über dem Rücken aufgestellt, und für Fliegen, Schweben, Springen, Stolpern, Fallen, Schwimmen und Tauchen weich öffnen.

#### Scenario: Stand
- **WHEN** ein Adler steht oder geht
- **THEN** liegen seine Flügel in drei Abschnitten übereinander gefaltet am Rumpf und zucken nur leicht

#### Scenario: Aufgestellte Flügel
- **WHEN** ein Drache, Pegasus oder Greif steht oder geht
- **THEN** stehen die Flügel halb geschlossen in einer Ebene längs der Flanke über dem Rücken, Arm nach oben hinten, Hand und Spitze wie ein Fächer geschlossen

#### Scenario: Flug
- **WHEN** der Adler zu fliegen beginnt
- **THEN** öffnen sich die Flügel im weichen Übergang und schlagen ausgebreitet

#### Scenario: Flügel von Hand bewegen
- **WHEN** im Skelett-Modus ein Flügel oder seine Spitze gezogen wird
- **THEN** öffnet sich der Flügel mit dem Zug und folgt dem Finger

#### Scenario: Breiter Körper
- **WHEN** ein gefalteter Flügel an einem breiten oder aufrechten Körper sitzt
- **THEN** hängt er nur so weit herab, dass er nicht in den Körper eintaucht

### Requirement: Gefaltete Beine
Das System MUST ein Bein, das gefaltet gebaut ist, in seiner Faltung stehen und gehen lassen: Das Knie zeigt in seine natürliche Richtung, auch seitlich, und darf sich so weit beugen wie in der Ruhehaltung.

#### Scenario: Frosch steht
- **WHEN** der Frosch steht
- **THEN** entspricht die Haltung seiner Hinterbeine der gebauten Hockstellung, und die Füße rutschen nicht
