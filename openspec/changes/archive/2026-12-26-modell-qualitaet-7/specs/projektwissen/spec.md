## ADDED Requirements

### Requirement: Regeln aus der siebten Qualitätsrunde
Das Projektwissen MUST die Regeln und Fallstricke festhalten, die beim Umbau von Mensch, Krake, Nashorn, Delfin, Koala, Hummer, Erdmännchen und Nilpferd gefunden wurden.

#### Scenario: Gefaltete Beine
- **WHEN** ein Bein gefaltet gebaut werden soll, etwa zum Sitzen
- **THEN** ist bekannt, dass es sich nur um 3 % weiter falten darf (`shortest` in `src/animation/poser.ts`), die Füße deshalb einsinken oder rutschen und `PoseCheck` jede Haltung ablehnt; eine sitzende Art braucht einen Change an der Animation und ist allein im Katalog nicht zu bauen

#### Scenario: Sohle aus den Maßen des Fußes
- **WHEN** die Glieder eines Fußes als Details umgebaut werden
- **THEN** ist bekannt, dass `soleOf` in `src/scenery/terrain.ts` die Sohle aus den Punkten und Radien aller `limb`-Details und Formen am Fußknochen ableitet; schmalere oder kürzere Glieder verkleinern die Sohle, und der Fuß rutscht auf Steinen und im Gebirge über die Grenze von 4 mm

#### Scenario: Zählbare Haare
- **WHEN** ein Haarwuchs mit `soft: 0` gebaut wird
- **THEN** ist bekannt, dass `tests/hair.test.ts` Locken an der Beweglichkeit ihrer Wurzel trennt und dann nur eine einzige zählt; auch anliegende Haare brauchen einen kleinen Wert wie 0,05

#### Scenario: Feine Zeichnung auf dem Fell
- **WHEN** eine Art feine Linien nur an einer Stelle des Körpers braucht
- **THEN** ist bekannt, dass Muster einer Oberfläche rund 26 cm breit sind und um den ganzen Körper laufen, und dass einzelne Haare mit `fine`, quer gekämmt und anliegend, eine Linie auf der Haut zeichnen, die dem Körper folgt und die Haut nicht färbt

#### Scenario: Dunkle Kleinteile im groben Gitter
- **WHEN** eine kleine dunkle Form wie eine Nase auf einem hellen Kopf sitzt
- **THEN** ist bekannt, dass sie in „Performance“ die ganze Umgebung färbt, und dass ein starres Detail (`ball`) vor einer kleinen Form in der Farbe des Kopfs in jeder Darstellungsart gleich aussieht

#### Scenario: Linien auf der Haut
- **WHEN** ein Mund oder eine Falte als Linie auf der Haut liegen soll
- **THEN** ist bekannt, dass eine Reihe von `stud`-Details, die sich überlappen, der Haut folgt, dass jeder Punkt Dreiecke kostet (17 Punkte je Seite brachten das Nilpferd über das Budget) und dass nur die Punkte zählen, die nicht im Maulspalt verschwinden

#### Scenario: Erste Form eines Kopfs
- **WHEN** ein Kopf aus mehreren Formen neu aufgebaut wird
- **THEN** ist bekannt, dass Kopfhaar um die erste Form wächst, die keine Kapsel ist, und Bart und Schnurrhaare an der ersten Kapsel von Schnauze oder Kiefer; die Reihenfolge der Formen ist deshalb Teil des Entwurfs

#### Scenario: Teile je Körperseite
- **WHEN** die linke und die rechte Seite einer Art verschieden sein sollen
- **THEN** ist bekannt, dass ein Teil je Körperstelle im Katalog überschrieben werden kann (wie `footFrontRight` des Hummers), ohne dass Skelett oder Netz davon wissen müssen

#### Scenario: Bildausschnitt der Werkzeuge
- **WHEN** mit `tools/agent/photo.mjs` ganze Tiere von der Seite aufgenommen werden
- **THEN** ist bekannt, dass ein kleinerer Wert für den Ausschnitt weiter weg zeigt: 0,8 zeigt aufrechte Arten ganz, der Hummer mit seinen Scheren braucht 0,6
