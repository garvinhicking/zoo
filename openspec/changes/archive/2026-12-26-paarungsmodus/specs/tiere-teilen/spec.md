## ADDED Requirements

### Requirement: Familie im Link
Links und QR-Codes MUST Eltern und Großeltern eines Tieres vollständig und ältere Vorfahren mit Namen enthalten, soweit der Code höchstens 81 Module je Seite braucht.

#### Scenario: Drei Generationen
- **WHEN** ein Tier mit Eltern und Großeltern ohne ungewöhnlich viele eigene Größen und Gelenke geteilt wird
- **THEN** lassen sich nach dem Öffnen des Links alle sechs Vorfahren aus dem Stammbaum laden

#### Scenario: Zu viel für einen Code
- **WHEN** die Familie nicht in einen gut lesbaren Code passt
- **THEN** entfallen zuerst die ältesten Vorfahren, danach werden Großeltern und zuletzt Eltern auf ihre Namen gekürzt

#### Scenario: Ältere Version des Spiels
- **WHEN** eine Version ohne Stammbaum einen solchen Link öffnet
- **THEN** zeigt sie das Tier mit seinem Namen

#### Scenario: Beschädigte Familie
- **WHEN** ein gültiger Link eine unlesbare Familie enthält
- **THEN** erscheint das Tier ohne Stammbaum

### Requirement: Tier als Text
Das Fenster „Teilen“ MUST ein Tier mit seinem vollständigen Stammbaum als JSON-Text ausgeben und ein Tier aus einem solchen Text laden.

#### Scenario: Ausgeben
- **WHEN** „Als Text (JSON)“ gewählt ist
- **THEN** steht der Text da und lässt sich mit einem Knopf kopieren

#### Scenario: Einlesen
- **WHEN** ein solcher Text eingefügt und „Tier laden“ gedrückt wird
- **THEN** erscheint dasselbe Tier mit demselben Stammbaum, und das eigene lässt sich zurückholen

#### Scenario: Fremder Text
- **WHEN** der Text kein Tier enthält, abgeschnitten, zu lang oder aus einer neueren Version ist oder sein Stammbaum im Kreis führt
- **THEN** nennt eine Meldung den Grund, und das gezeigte Tier bleibt

#### Scenario: Text mit Code
- **WHEN** Namen oder zusätzliche Felder HTML oder Skripte enthalten
- **THEN** erscheinen Namen als Text, und alles Unbekannte wird verworfen
