## ADDED Requirements

### Requirement: Spielmodus wählen
Das System MUST in der Symbolleiste einen Knopf „Modus“ bieten, der alle Spielmodi mit Namen und kurzer Beschreibung zeigt und den laufenden kennzeichnet.

#### Scenario: Wechseln
- **WHEN** ein Modus angetippt wird
- **THEN** schließt sich die Auswahl, und der Modus beginnt

## MODIFIED Requirements

### Requirement: Zurück im Browser
Das System MUST mit der Zurück-Taste des Browsers zuerst schließen, was offen ist, und den Nutzer danach das Spiel verlassen lassen.

#### Scenario: Etwas ist offen
- **WHEN** ein Dialog, die Modellübersicht, der Stammbaum, der Paarungsmodus, ein Menü, der Modus „Skelett“ oder die Auswahl eines Körperteils offen ist und die Zurück-Taste gedrückt wird
- **THEN** schließt sich genau das Oberste, und das Tier bleibt, wie es ist

#### Scenario: Nichts ist offen
- **WHEN** nichts offen ist, auch nachdem vieles über die Oberfläche geöffnet und geschlossen oder ein Link geöffnet wurde
- **THEN** verlässt ein einziges Zurück das Spiel

#### Scenario: Neu geladen
- **WHEN** die Seite bei offenem Menü oder gewähltem Teil neu geladen wird
- **THEN** ist alles geschlossen, und ein einziges Zurück verlässt das Spiel; nur der Paarungsmodus bleibt offen und schließt sich mit dem ersten Zurück

#### Scenario: Vorwärts
- **WHEN** nach dem Schließen die Vorwärts-Taste gedrückt wird
- **THEN** ändert sich nichts, außer dass die Modellübersicht wieder erscheint, wenn sie es war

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

#### Scenario: Niedriger Bildschirm
- **WHEN** der Bildschirm höchstens 470 CSS-Pixel hoch ist
- **THEN** steht der Pfeil neben dem ersten Knopf, und alle übrigen stehen in einer Spalte
