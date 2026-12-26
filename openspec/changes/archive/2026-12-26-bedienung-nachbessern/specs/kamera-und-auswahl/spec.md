## MODIFIED Requirements

### Requirement: Punkte für Haare und Zunge
Das System MUST für jede Haarstelle und die Zunge einen eigenen Punkt bieten, auch wenn das Merkmal gerade fehlt, ohne die Gesamtansicht zu überladen.

#### Scenario: Gesamtansicht
- **WHEN** das ganze Tier zu sehen und nichts ausgewählt ist
- **THEN** sind diese Punkte ausgeblendet

#### Scenario: Nahansicht
- **WHEN** eine Körperstelle gewählt oder die Kamera deutlich herangezoomt ist
- **THEN** erscheinen sie und weichen anderen Punkten aus

#### Scenario: Kurzer Weg
- **WHEN** eine Körperstelle gewählt ist
- **THEN** führen Schaltflächen neben ihrem Namen zu benachbarten Stellen, zum Beispiel vom Kopf zu Kopfhaaren und Augenbrauen, und ein Plus kennzeichnet, was noch fehlt; alle sind in jedem Bildschirmformat ohne Scrollen vollständig zu sehen

#### Scenario: Teileliste
- **WHEN** die Teileliste geöffnet ist
- **THEN** stehen diese Stellen in einem eigenen Abschnitt „Haare und Zunge“

## ADDED Requirements

### Requirement: Bildschirm drehen
Das System MUST das Tier nach jeder Änderung des Bildschirmformats so weit im Bild halten wie vorher.

#### Scenario: Quer auf hoch
- **WHEN** ein Gerät während der Gesamtansicht, einer Nahansicht oder im Modus „Skelett“ gedreht wird
- **THEN** passt sich der Abstand der Kamera an, sodass kein Teil und kein Griff aus dem Bild gerät, und Blickrichtung und gewählter Zoom bleiben erhalten

#### Scenario: Hin und zurück
- **WHEN** das Gerät wieder zurückgedreht wird
- **THEN** ist die Ansicht dieselbe wie zuvor

### Requirement: Zurück im Browser
Das System MUST mit der Zurück-Taste des Browsers zuerst schließen, was offen ist, und den Nutzer danach das Spiel verlassen lassen.

#### Scenario: Etwas ist offen
- **WHEN** ein Dialog, die Modellübersicht, ein Menü, der Modus „Skelett“ oder die Auswahl eines Körperteils offen ist und die Zurück-Taste gedrückt wird
- **THEN** schließt sich genau das Oberste, und das Tier bleibt, wie es ist

#### Scenario: Nichts ist offen
- **WHEN** nichts offen ist, auch nachdem vieles über die Oberfläche geöffnet und geschlossen oder ein Link geöffnet wurde
- **THEN** verlässt ein einziges Zurück das Spiel

#### Scenario: Neu geladen
- **WHEN** die Seite bei offenem Menü oder gewähltem Teil neu geladen wird
- **THEN** ist alles geschlossen, und ein einziges Zurück verlässt das Spiel

#### Scenario: Vorwärts
- **WHEN** nach dem Schließen die Vorwärts-Taste gedrückt wird
- **THEN** ändert sich nichts, außer dass die Modellübersicht wieder erscheint, wenn sie es war

### Requirement: Knöpfe mit Worten
Die runden Symbolknöpfe MUST auf Bildschirmen ab 700 × 521 CSS-Pixeln ein Wort unter dem Symbol tragen.

#### Scenario: Tablet
- **WHEN** der Bildschirm 1280 × 800 oder 800 × 1280 CSS-Pixel hat
- **THEN** steht unter jedem Symbol, was der Knopf öffnet

#### Scenario: Handy
- **WHEN** der Bildschirm schmaler oder niedriger ist
- **THEN** bleiben es Symbole, damit das Tier genug Platz behält, und Hilfsmittel lesen ihren Namen vor

### Requirement: Menü schließen durch Tippen ins Bild
Das System MUST ein offenes Menü schließen, wenn daneben ins Bild getippt wird, auch während der Pause.

#### Scenario: Pause
- **WHEN** während der Pause ein Menü offen ist und auf das flache Bild getippt wird
- **THEN** schließt sich das Menü, und die Pause bleibt
