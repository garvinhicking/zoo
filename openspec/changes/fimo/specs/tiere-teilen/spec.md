## ADDED Requirements

### Requirement: Knete im Link
Links und QR-Codes MUST die Knete des geteilten Tieres enthalten, soweit der Code höchstens 81 Module je Seite braucht, und der Text (JSON) MUST sie vollständig enthalten.

#### Scenario: Wenig Knete
- **WHEN** ein Tier mit wenigen Strichen geteilt wird
- **THEN** kommt es beim Empfänger mit genau dieser Form an

#### Scenario: Vorfahren weichen zuerst
- **WHEN** Knete und Vorfahren zusammen nicht in den Code passen
- **THEN** werden zuerst die Vorfahren gekürzt, wie es ohne Knete bei zu vielen Vorfahren geschieht; die Knete der Vorfahren steht nie im Link

#### Scenario: Zu viel Knete
- **WHEN** das Tier allein mit aller Knete nicht in den Code passt
- **THEN** enthält der Link nur die stärksten Striche in ihrer Reihenfolge, und das Fenster „Teilen“ sagt, dass das Tier etwas glatter ankommt und der Text alles enthält

#### Scenario: Alte Spielversion
- **WHEN** eine ältere Version des Spiels einen Link mit Knete öffnet
- **THEN** zeigt sie dasselbe Tier ohne Knete

#### Scenario: Kaputte Knete
- **WHEN** die Knete in einem Link oder Text beschädigt, zu lang oder außerhalb der erlaubten Werte ist
- **THEN** wird das Tier ohne Knete oder mit den gültigen Strichen gezeigt, höchstens 160, und nichts stürzt ab oder wird unendlich
