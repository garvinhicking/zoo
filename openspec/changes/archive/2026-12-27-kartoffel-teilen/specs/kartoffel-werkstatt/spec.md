## MODIFIED Requirements

### Requirement: Einstieg in die Werkstatt
Das Spiel MUST unter „Modus“ den Eintrag „Kartoffel“ anbieten. Eine leere Werkstatt MUST ohne Lesen dazu einladen, einen Bauch aus der Liste in die Welt zu ziehen, und MUST bis dahin nur Bäuche anbieten.

#### Scenario: Leere Werkstatt
- **WHEN** jemand den Modus zum ersten Mal öffnet
- **THEN** zeigt die Wiese einen pulsierenden Kreis mit Pfeil, die Liste nur Bäuche aller Arten
- **AND** Teileliste, Tiere, Punkte und Skelett sind ausgeblendet, 2D-Modus, Umgebung, Bewegungen und Pause erscheinen erst beim Ausprobieren; „Meine Tiere“ bleibt in der Symbolleiste

#### Scenario: Erster Bauch
- **WHEN** ein Bauch irgendwo auf der Wiese losgelassen wird
- **THEN** steht er in der Mitte, ein Plopp erklingt, und die Reiter aller übrigen Teilarten erscheinen

### Requirement: Ausprobieren
Ein Knopf MUST das Wesen aufstehen lassen und dieselbe Leiste wie bei Tieren zeigen: alle 14 Bewegungen mit denselben Symbolen und die Pause; ein weiterer MUST zum Bauen zurückführen. Beim Ausprobieren MUST der gewählte Ort samt Tageszeit und Wetter und der 2D-Modus gelten.

#### Scenario: Aufstehen
- **WHEN** „Los!“ gedrückt wird
- **THEN** richtet sich das Wesen in 0,9 s aus seiner Bauhaltung auf, die Liste weicht der Bewegungsleiste mit „Bauen“, und die Wiese dem gewählten Ort

#### Scenario: Ort und 2D-Modus
- **WHEN** beim Ausprobieren Ort, Tageszeit, Wetter oder 2D-Modus geändert werden
- **THEN** wirkt das sofort und bleibt für Tiere und Wesen gemeinsam gewählt

#### Scenario: Pause
- **WHEN** „Pause“ gedrückt wird
- **THEN** hält das Wesen mitten in der Bewegung still, lässt sich weiter von allen Seiten ansehen, in 2D wie in 3D, und macht mit „Weiter“ genau dort weiter

#### Scenario: Zurück
- **WHEN** „Bauen“ oder Escape gedrückt wird
- **THEN** steht das Wesen in 3D auf der ebenen Wiese wieder in der Bauhaltung, und die Liste ist da
