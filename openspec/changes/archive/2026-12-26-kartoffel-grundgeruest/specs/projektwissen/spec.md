## ADDED Requirements

### Requirement: Regeln für den Kartoffel-Modus
Das Projektwissen MUST festhalten, wie frei gebaute Wesen entstehen und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change den Kartoffel-Modus, den Katalog oder Bauformen ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Ablage | Alles in `src/potato/`: `plan` (Daten), `donor` (Teile aus Spendern), `skeleton`, `field` und `skin` (Haut), `poser` (Gang), `holes`, `query` (Abfragen), `render`, `creatures` (17 Testwesen, `randomPlan`, `rebuilt`). Tests in `tests/potato.test.ts` |
| Spender | Teile sind Ausschnitte normal gebauter Tiere. Formen des Spenders nie kopieren, sonst wird `shapeDistance` polymorph. Wer eine Bauform oder Art ändert, ändert alle Wesen mit diesen Teilen; gespeicherte Pläne bleiben gültig, sehen aber anders aus |
| Dünne Teile | Vogelbeine, Fangarme, Flügel bestehen aus Details ohne Form. Bodenkontakt und Größe immer auch über `PieceDef.outline` rechnen, sonst versinkt das Wesen (Flamingo stand 1,4 m zu tief) |
| Plan | `POTATO_KINDS` nur anhängen. Löcher zählen ab dem Stecker des Trägers bei Größe 1, ungespiegelt. `repairPlan` muss beim zweiten Mal nichts ändern: Richtungen nicht erneut normieren, kein −0 |
| Drehungen | Richtungen aus dem Plan sind gerundet; vor jeder Drehung normieren, sonst strecken sich Knochen |
| Grenzen | 240 Knochen (`STIFFENS`), 32 Oberflächen, `triangleLimit`: 15.000 bis 25 Teile, danach 600 je Teil, 150.000 in „High Quality“ |
| Bauzeit (Sandbox, Stufe 3) | Gesteckt erst/versetzt: 5 Teile 36/4 ms, 10: 40/5, 25: 114/13, 50: 98/14 („Performance“); 100/14, 154/20, 765/66, 606/74 („High Quality“). Weich baut immer ganz: 31, 74, 247, 135 ms und 0,2, 0,34, 1,5, 1,0 s. Fire-Tablet rund das Zehnfache. Gang 0,02 ms je Bild |
| Ziehen | Gezogenes als `fragment` gesteckt zeigen; weich erst nach dem Loslassen und im Worker |
| Gleichgewicht | `STEADY` 1,2 Rumpfradien lässt alle 58 nachgebauten Arten stehen (Frosch 1,0, T-Rex 0,78). Kleiner gewählt, fallen Ente und Huhn um |
| Stand | Wunschhöhe eines Beins ist seine gebaute Länge; nur über 52° Spreizung wird gekürzt. Sonst neigen sich nachgebaute Tiere |
| Werkzeug | `node tools/agent/potato.mjs <Wesen, Art oder plan.json> --joint= --look= --motion= --times= --frozen --sheet=`; Arten werden aus eigenen Teilen nachgebaut |
| Unverändert | Kein vorhandener Quelltext wurde geändert; der Fingerabdruck aller Netze ist gleich |
