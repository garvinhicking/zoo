## ADDED Requirements

### Requirement: Symbolleiste einklappen
Das System MUST die runden Knöpfe rechts oben mit einem kleinen Pfeil ein- und ausklappen und die Wahl beibehalten.

#### Scenario: Einklappen
- **WHEN** der Pfeil bei ausgeklappter Leiste gedrückt wird
- **THEN** bleibt nur der Pfeil stehen und zeigt nach unten, offene Menüs schließen sich, und die Teileauswahl nutzt auf breiten, niedrigen Bildschirmen die frei gewordene Breite

#### Scenario: Neu laden
- **WHEN** die Seite danach neu geladen wird
- **THEN** ist die Leiste weiterhin eingeklappt

#### Scenario: Bedienbarkeit
- **WHEN** die Leiste auf einem Bildschirm ab 320 × 600 oder 640 × 360 CSS-Pixeln ausgeklappt ist
- **THEN** sind alle Knöpfe vollständig zu sehen und mindestens 44 × 44 CSS-Pixel groß, und Hilfsmittel lesen am Pfeil vor, ob sie ausgeklappt ist

#### Scenario: Teil auf einem schmalen Bildschirm gewählt
- **WHEN** auf einem höchstens 480 CSS-Pixel breiten Bildschirm ein Körperteil gewählt ist
- **THEN** tritt die Leiste bis auf den Pfeil zurück, ein Tipp darauf zeigt sie über dem Tier, und nach „OK“ gilt wieder die eigene Wahl

## MODIFIED Requirements

### Requirement: Knöpfe mit Worten
Die runden Symbolknöpfe MUST auf Bildschirmen ab 700 × 521 CSS-Pixeln ein Wort unter dem Symbol tragen. Nur der kleine Pfeil zum Einklappen kommt ohne aus.

#### Scenario: Tablet
- **WHEN** der Bildschirm 1280 × 800 oder 800 × 1280 CSS-Pixel hat
- **THEN** steht unter jedem Symbol, was der Knopf öffnet oder schaltet

#### Scenario: Handy
- **WHEN** der Bildschirm schmaler oder niedriger ist
- **THEN** bleiben es Symbole, damit das Tier genug Platz behält, und Hilfsmittel lesen ihren Namen vor
