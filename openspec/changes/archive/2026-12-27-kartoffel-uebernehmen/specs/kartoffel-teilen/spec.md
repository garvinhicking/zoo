## MODIFIED Requirements

### Requirement: Wesen speichern und verwalten
Das System MUST Kartoffel-Wesen unter einem Namen in „Meine Tiere“ speichern, dort mit Bild und als Kartoffel-Wesen erkennbar zeigen und umbenennen, löschen, zurückholen und laden lassen. Tiere und Wesen MUST sich eine Liste und einen Namensraum teilen.

#### Scenario: Ohne Tippen speichern
- **WHEN** in der Werkstatt „Meine Tiere“ geöffnet und „Speichern“ gedrückt wird
- **THEN** steht das Wesen unter seinem Namen oder einem Vorschlag wie „Kartoffel-Pferd“ in der Liste, mit Schnappschuss, einer kleinen Kartoffel am Bild und „Kartoffel-Wesen, 6 Teile: Pferd, Löwe“
- **AND** während die Werkstatt offen ist, gelten Speichern und Teilen dem Wesen, sonst dem Tier; bei leerer Werkstatt fehlen beide

#### Scenario: Laden
- **WHEN** ein Wesen in der Liste angetippt wird
- **THEN** erscheint es ohne Rückfrage dort, wo man gerade ist: in der Werkstatt liegt es auf dem Tisch, im normalen Modus (mit einem Tier oder einem übernommenen Wesen) steht es dort mit den Leisten der Tiere, und die Kamera zeigt es ganz

#### Scenario: Was dort lag, bleibt
- **WHEN** ein geladenes, zurückgeholtes oder empfangenes Wesen ein nicht gespeichertes ersetzt
- **THEN** bringt „Rückgängig“ das frühere samt Namen zurück, und es steht unter „Zuletzt ersetzt oder gelöscht“, auch nach dem Neuladen; aufgehoben werden die letzten acht Wesen, getrennt von den Tieren

#### Scenario: Ältere Version des Spiels
- **WHEN** eine Version ohne diese Funktion die Liste liest
- **THEN** sind alle Tiere wie bisher da, und Wesen stehen als „Nicht lesbar in dieser Version“ darin und bleiben erhalten

#### Scenario: Unlesbares und voller Speicher
- **WHEN** ein gespeichertes Wesen beschädigt oder aus einer neueren Version ist oder der Speicher voll ist
- **THEN** bleibt der Eintrag gesperrt stehen beziehungsweise nennt die Liste den Grund, und nichts geht verloren

#### Scenario: Paaren
- **WHEN** im Paarungsmodus ein Partner ausgesucht wird
- **THEN** werden keine Kartoffel-Wesen angeboten

### Requirement: Fremde Wesen
Das System MUST Wesen aus Links und Texten streng prüfen und bei jedem Fehler normal weiterlaufen.

#### Scenario: Öffnen
- **WHEN** ein Link mit einem Wesen geöffnet wird, beim Start oder im laufenden Spiel
- **THEN** erscheint das Wesen dort, wo man gerade ist (in der Werkstatt auf dem Tisch, sonst stehend im normalen Modus), ein Hinweis nennt es beim Namen, die Adresse ist wieder leer, und ein schon vergebener Name bekommt eine Nummer

#### Scenario: Unsinn
- **WHEN** der Bauplan im Kreis führt, einen fehlenden Träger, doppelte oder ungültige Kennungen, keinen Bauch zuerst oder abgeschnittene Daten enthält
- **THEN** wird er ganz abgelehnt, der Grund genannt, und das Wesen in der Werkstatt bleibt

#### Scenario: Zu viel
- **WHEN** ein Bauplan mehr als 500 gebaute Teile, 100 Teile übereinander oder 200 freie Löcher hat, auch durch gespiegelte Kopien von Kopien
- **THEN** wird er abgelehnt; wer selbst ein größeres Wesen teilt, erfährt vorher, dass es niemand öffnen kann

#### Scenario: Unbekanntes
- **WHEN** Arten oder Teilarten unbekannt sind, Zahlen außerhalb der Grenzen liegen oder Felder Code enthalten
- **THEN** werden Arten ersetzt und unbekannte Teilarten samt Anhang weggelassen, was der Hinweis erwähnt, Zahlen begrenzt, Löcher in die Nähe ihres Trägers geholt und alles übrige verworfen; Namen erscheinen immer als Text

#### Scenario: Spätere Angaben
- **WHEN** ein Link Unterabschnitte oder ein Bauplan Felder enthält, die diese Version nicht kennt, etwa Haltung, Gewichte oder Verformung je Teil
- **THEN** wird das Wesen ohne sie gelesen

## ADDED Requirements

### Requirement: Haltung, Gewichte und Knete reisen mit
Das System MUST Haltung, Gewichte und Knete eines Wesens zusammen mit seinem Bauplan speichern und teilen. Sie stehen als optionale Felder `pose`, `weights` und `kneading` im Bauplan und gehören zu den gebauten Stücken (`Piece.id`).

#### Scenario: Speichern und Neuladen
- **WHEN** ein Wesen mit verstellten Gelenken, Gewichten und Knete gespeichert, überschrieben, in die Ablage gelegt oder die Seite neu geladen wird
- **THEN** kommt es exakt so wieder, und ein gespeichertes Wesen gilt erst dann als dasselbe, wenn auch diese Zusätze gleich sind

#### Scenario: Als Text
- **WHEN** das Wesen als JSON-Text geteilt und wieder eingelesen wird
- **THEN** sind Haltung, Gewichte und alle Striche der Knete dieselben

#### Scenario: Link und QR-Code
- **WHEN** das Wesen als Link geteilt wird
- **THEN** trägt der Link Haltung (auf ganze Grad), Gewichte und Knete in eigenen Blöcken; passt er nicht in einen QR-Code, werden wie bei Tieren die schwächsten Striche zuerst weggelassen, und das Fenster sagt, wie viele fehlen

#### Scenario: Ältere und neuere Versionen
- **WHEN** eine Version ohne diese Blöcke den Link liest, oder ein Block beschädigt oder neuer ist
- **THEN** erscheint das Wesen ohne den betreffenden Zusatz, und der Bauplan bleibt lesbar

#### Scenario: Aufräumen
- **WHEN** ein Teil entfernt, umgesteckt oder der Plan für den Link verdichtet wird
- **THEN** verschwinden Zusätze, die zu keinem Stück mehr gehören, und die übrigen folgen den neuen Kennungen
