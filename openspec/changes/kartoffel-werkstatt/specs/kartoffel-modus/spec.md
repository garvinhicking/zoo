## ADDED Requirements

### Requirement: Aufstehen und Gang in der Werkstatt
Der Gang MUST ein Wesen aus seiner Bauhaltung in den Stand führen können, und Glieder, die nichts tragen, MUST ruhig hängen.

#### Scenario: Aufstehen
- **WHEN** `PotatoPoser.rising` von 0 auf 1 läuft
- **THEN** geht jeder Knochen stetig von der Bauhaltung in die Pose über; bei 1 ist das Ergebnis unverändert

#### Scenario: Hängende Glieder
- **WHEN** ein Bein oder Arm nicht trägt
- **THEN** schwingt es beim Gehen im Takt der Schritte, links und rechts gegenläufig, und pendelt im Stand kaum; nur in der Luft strampelt es

#### Scenario: Rennen und Gleichgewicht
- **WHEN** ein Wesen rennt oder mehr als zwei Beine hat
- **THEN** springt es beim Rennen um 70 % höher, und jedes weitere tragende Bein erweitert den sicheren Stand um 12 %; ein gekipptes Wesen wackelt beim Gehen

### Requirement: Haut außerhalb der Seite
Die Haut eines Wesens MUST in einem Worker gebaut werden können, ohne dass das Skelett übertragen wird.

#### Scenario: Antwort des Workers
- **WHEN** `runSkinJob` einen Plan baut
- **THEN** kommen Netze, Besitzer und Ruhelagen der Knochen als übertragbare Felder zurück, und `adoptSkin` setzt sie mit dem Skelett der Seite zu demselben Bau zusammen wie `buildPotato`

#### Scenario: Nur der neueste Wunsch
- **WHEN** mehrere Wünsche gestellt werden, während einer läuft
- **THEN** wird nur der letzte noch gebaut und beantwortet

### Requirement: Vorschau ohne Neubau
Ein gebautes Wesen MUST Größe und Drehung eines Teils zeigen können, ohne neu gebaut zu werden.

#### Scenario: Größe eines Teils
- **WHEN** `PotatoActor.adjust(Teil, Größe, Drehung)` gesetzt ist
- **THEN** zeigt das Teil samt Anhang diese Größe und Drehung um seinen Stecker, bis `settle` oder ein neuer Bau sie aufhebt
