# skelett-bearbeiten Specification

## Purpose

Lässt Nutzer die Gelenke eines Tieres verschieben und Körperteilen ein Gewicht geben, das ihre Bewegung prägt.

## Requirements

### Requirement: Modus Skelett bearbeiten
Das System MUST einen Modus bieten, der Knochen und Griffe deutlich über dem zurücktretenden Tier zeigt.

#### Scenario: Öffnen und schließen
- **WHEN** das Strichmännchen in der unteren Leiste gedrückt wird
- **THEN** kommt das Tier zum Stehen, Knochen und Griffe erscheinen, und „Fertig“ führt mit der gewählten Bewegungsart zurück

#### Scenario: Antippbare Griffe
- **WHEN** Griffe auf dem Bildschirm eng beieinander lägen
- **THEN** sind nur so viele zu sehen, dass sie mindestens 44 CSS-Pixel Abstand haben, und Heranzoomen oder Drehen zeigt die übrigen

#### Scenario: Jeder Körper
- **WHEN** das Tier Arme, Flossen, Flügel, einen Rüssel oder fehlende Beine hat
- **THEN** bietet der Modus genau die Griffe an, die dieser Körper hat

### Requirement: Gelenke ziehen
Das System MUST Gelenke per Maus und Touch verschieben und die übrigen mit inverser Kinematik folgen lassen, ohne die Haut neu zu berechnen.

#### Scenario: Griff ziehen
- **WHEN** ein Griff gezogen wird
- **THEN** bleibt er unter dem Finger, solange die Gelenke reichen, und Knie, Hals, Rüssel, Schwanz, Flügel oder Arme folgen

#### Scenario: Fuß versetzen und heben
- **WHEN** ein Fuß gezogen wird
- **THEN** steht er danach an der neuen Stelle auf dem Boden oder bleibt deutlich angehoben, und genug andere Füße tragen das Tier

#### Scenario: Kamera daneben
- **WHEN** neben den Griffen gezogen oder ein zweiter Finger aufgesetzt wird
- **THEN** dreht oder zoomt die Kamera

#### Scenario: Tastatur
- **WHEN** ein Griff den Fokus hat und eine Pfeiltaste gedrückt wird
- **THEN** bewegt er sich in diese Richtung

### Requirement: Anatomische Grenzen
Das System MUST Haltungen verhindern, bei denen Haut reißt, Gelenke umklappen, Teile ineinander wachsen oder im Boden verschwinden.

#### Scenario: Zu weit ziehen
- **WHEN** ein Griff über die Grenze hinaus gezogen wird
- **THEN** bleibt das Tier in der weitesten Haltung stehen, die noch passt

#### Scenario: Kopf senken
- **WHEN** ein Elefant den Kopf senkt und sein Rüssel den Boden berühren würde
- **THEN** rollt der Rüssel sich ein

### Requirement: Haltung in jeder Bewegung
Das System MUST die veränderte Haltung als neue Ruhehaltung in allen Bewegungsarten, auf zwei bis vier Beinen und an jedem Ort erkennbar lassen.

#### Scenario: Bodenkontakt
- **WHEN** ein Tier mit veränderter Haltung steht, geht, rennt oder springt
- **THEN** stehen tragende Füße ohne sichtbares Rutschen auf dem Boden

#### Scenario: Pause, Schatten und Haare
- **WHEN** das Tier pausiert, einen Schatten wirft oder Haare trägt
- **THEN** zeigen sie dieselbe Haltung

#### Scenario: Ohne Bearbeitung
- **WHEN** weder Haltung noch Gewicht geändert sind
- **THEN** sieht und bewegt sich das Tier exakt wie ohne diesen Modus

### Requirement: Gewichte
Das System MUST Körperteilen über ihre Griffe ein Gewicht in neun Stufen von „federleicht“ bis „bleischwer“ geben, das ihre Bewegung physikalisch plausibel verändert.

#### Scenario: Wirkung
- **WHEN** ein Teil schwerer oder leichter wird
- **THEN** gilt:

| Teil | Schwer | Leicht |
|---|---|---|
| Kopf, Rüssel, Ohren, Flügel, Arme | hängt, schwingt langsam nach | hebt sich, zittert schnell nach |
| Schwanz | hängt träge | peitscht weit und schnell |
| Beine und Füße | langsamer Takt, flache Schritte, der Rumpf sackt beim Auftreten | schneller Takt, hohe Schritte |
| Bauch, Brust, Po | sackt und wabbelt | bleibt straff |

#### Scenario: Einseitig schwer
- **WHEN** eine Seite, der Kopf oder der Po deutlich schwerer ist
- **THEN** neigt sich das ganze Tier dorthin, und die Füße bleiben stehen

#### Scenario: Sichtbar am Griff
- **WHEN** ein Teil ein Gewicht hat
- **THEN** sind seine Griffe größer und rotbraun oder kleiner und hellblau

### Requirement: Zurücknehmen
Das System MUST einzelne Schritte, einen Punkt und alles zurücknehmen können.

#### Scenario: Rückgängig
- **WHEN** „Rückgängig“ gedrückt wird
- **THEN** verschwindet die letzte Änderung an Haltung oder Gewicht, auch nach „Alles zurücksetzen“

#### Scenario: Punkt zurücksetzen
- **WHEN** ein Griff gewählt ist und „Punkt zurücksetzen“ gedrückt wird
- **THEN** werden nur seine Gelenke und sein Gewicht natürlich

### Requirement: Ausprobieren
Das System MUST die Bewegung zeigen können, ohne den Modus zu verlassen.

#### Scenario: Probelauf
- **WHEN** „Ausprobieren“ gedrückt wird
- **THEN** verschwinden Knochen und Griffe, das Tier zeigt die gewählte Bewegungsart oder geht, falls es sonst steht, und „Weiter bearbeiten“ führt zurück

#### Scenario: Bewegungsart wechseln
- **WHEN** beim Ausprobieren über „Bewegung“ eine andere Art gewählt wird, auch „Stehend“
- **THEN** zeigt das Tier sie sofort, und sie gilt auch nach „Fertig“

### Requirement: Haltung beim Teiletausch
Das System MUST Haltung und Gewichte beim Tausch von Körperteilen behalten, soweit das neue Teil passende Gelenke hat.

#### Scenario: Schwanz tauschen
- **WHEN** ein hochgebogener Schwanz gegen einen mit anderer Knochenzahl getauscht wird
- **THEN** ist auch der neue hochgebogen

#### Scenario: Passt nicht ganz
- **WHEN** die Haltung für den neuen Körper zu weit geht
- **THEN** nimmt er sie so weit ein, wie er kann, und die ursprüngliche Haltung bleibt für den Rücktausch gespeichert
