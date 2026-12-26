## MODIFIED Requirements

### Requirement: Zwei Tiere gegenüber
Das System MUST einen Spielmodus „Paaren“ bieten, in dem sich zwei Tiere gegenüberstehen, die sich einzeln umbauen und austauschen lassen.

#### Scenario: Modus öffnen
- **WHEN** unter „Modus“ „Paaren“ gewählt wird
- **THEN** steht das gerade gezeigte Tier als Tier 1 links und ein zweites rechts, beide vollständig im Bild und einander zugewandt

#### Scenario: Umbauen
- **WHEN** ein Tier oder sein Name angetippt wird
- **THEN** steht es allein da und lässt sich mit allen Werkzeugen ändern, und „Zurück zum Paar“ stellt es geändert wieder neben das andere

#### Scenario: Austauschen
- **WHEN** der Knopf mit den Pfeilen neben einem Namen gedrückt wird
- **THEN** stehen „Meine Tiere“ mit dem Symbol der Art ihres Kopfes und alle Arten nach Gruppen in derselben Bauform wie in der Tierliste zur Wahl, und ein ersetztes eigenes, nicht gespeichertes Tier findet sich unter „Zuletzt ersetzt oder gelöscht“

#### Scenario: Beenden
- **WHEN** „Beenden“, die Zurück-Taste oder unter „Modus“ „Basteln“ gewählt wird
- **THEN** steht Tier 1 allein da, das zweite Tier erscheint beim nächsten Öffnen wieder, und Grafikspeicher und Rechenprozess des Modus sind freigegeben

#### Scenario: Erklärung
- **WHEN** der Text „Tippe ein Tier an …“ oder „Du baust an Tier …“ 5 Sekunden zu lesen war
- **THEN** verblasst er, und der Knopf daneben („Beenden“, „Zurück zum Paar“ oder „Abbrechen“) bleibt an seiner Stelle
