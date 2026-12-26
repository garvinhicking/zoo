## ADDED Requirements

### Requirement: Regeln für den Gummikörper
Das Projekt MUST beim Gummikörper des Skelettmodus (`src/animation/squish.ts`) diese Regeln einhalten.

#### Scenario: Nur Auslenkungen
- **WHEN** der Gummikörper erweitert wird
- **THEN** rechnet er weiter nur die Auslenkung gegenüber der Haltung des Posers und fügt in Ruhe nichts hinzu: `active` ist dann `false`, und weder Poser noch Knochenmatrizen werden angefasst

#### Scenario: Kräfte im Maß des Körpers
- **WHEN** Halt oder Sehnen eingestellt werden
- **THEN** stehen sie in `KINDS` je Art des Körperteils in der Einheit „Masse des ganzen Körpers mal 1 m/s²“ (zehn davon sind etwa das Körpergewicht), damit Maus und Elefant gleich schnell schwingen

#### Scenario: Form über Knochenmatrizen
- **WHEN** Dehnung sichtbar werden soll
- **THEN** geschieht das über die affine Abbildung je Knochen in `AnimalBones.update()`, nie über neue Vertex-Attribute oder Shader; passive Knochen übernehmen die Abbildung ihres führenden Knochens

#### Scenario: Kurze Hebel
- **WHEN** ein starres Teil gedreht wird
- **THEN** bekommen Füße, Hände und Köpfe unter 25 cm kein eigenes Ende und drehen mit dem tragenden Knochen; das Ende eines langen Kopfes wird gegen sein Gelenk gehalten, nicht gegen seinen Ort, und hat keine Sehne zum Hals

#### Scenario: Boden
- **WHEN** an einem Punkt nach unten gezogen wird
- **THEN** wird schon das Ziel des Fingers auf den Boden begrenzt; ein Ziel im Boden erzeugt sonst Scheinkräfte von über 80 Einheiten

#### Scenario: Prüfen
- **WHEN** der Gummikörper geändert wird
- **THEN** zeigen `node tools/agent/squish.mjs` Bildfolgen aus dem gebauten Spiel mit gesteuerter Uhr, und `tests/squish.test.ts` prüft Energie, Endlage, Reihenfolge der Gelenke und wildes Ziehen aller Arten

#### Scenario: Bildvergleich
- **WHEN** zwei Stände pixelgenau verglichen werden sollen
- **THEN** ist zu beachten, dass Bilder aus `photo.mjs` und `moves.mjs` schon zwischen zwei Läufen desselben Stands abweichen, weil vor dem ersten Bild Zeit in echter Uhr vergeht; Gleichheit ohne Squishy sichern deshalb Tests auf Zahlen
