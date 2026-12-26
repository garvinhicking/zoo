## ADDED Requirements

### Requirement: Regeln für die Kartoffel-Werkstatt
Das Projektwissen MUST festhalten, wie die Werkstatt des Modus „Kartoffel“ gebaut ist und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change die Werkstatt, ihre Liste oder die Bühne ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Ablage | Zustand ohne Bildschirm in `src/potato/workshop.ts` (`Workshop`), Speicher in `store.ts`, Töne in `sounds.ts`, Worker in `skinJob.ts`, `skinClient.ts`, `potato.worker.ts`. Bildschirm in `src/app/potato.ts` (`Potato`), `potatoList.ts`, `potatoPictures.ts`, `potatoSound.ts`, `potato.css` |
| Anbindung | `app.ts` fragt `potato` wie `breeding`: `isOpen`, `openThings`, `insets`, `whole`, `seen`, `motionState`, `dustPoint`, `frame`, `restage`, `closeTop`. Das DOM des Modus entsteht in `potato.ts`; `index.html` bleibt unberührt |
| Bühne | `stage.workbench` gibt Szene und Materialien heraus; der Modus leert die Bühne (`stage.clear()`), zeigt die ebene Wiese und hängt eigene `PotatoActor` ein. `Stage.resize` kennt einen linken Rand für die seitliche Liste |
| Zwei Netze | `main` (gesteckt, immer da) und `soft` (aus dem Worker). Jede Berührung ruft `harden()`. Wer `harden()` ruft und den Plan nicht ändert, muss über `show()` wieder `bump()` auslösen, sonst bleibt das Wesen gesteckt |
| Abnehmen | Kein Neubau: `actor.adjust(Teil, 0,0001)` versteckt, `bestSnap(..., except)` übergeht die Teile. Gebaut wird beim Loslassen |
| Koordinaten | Beim Bauen steht das Wesen um `lift` höher als gebaut. Strahlen (`ray`) und Punkte (`project`) rechnen das heraus; Abfragen aus `query.ts` gelten in Baukoordinaten |
| Zeiger | Der Modus hört am Fenster in der Capture-Phase und schluckt, was ihm gehört. Der erste Bauch und die Wiese gehen an die Kamera durch. Im Test hebt `touchMove` mit weniger Punkten einen Finger; `touchEnd` nimmt alle weg |
| Liste | `PotatoList` setzt `GroupedList.axis` zur Laufzeit (`reveal`), weil die Liste bei höchstens 520 px Höhe quer links steht. Kacheln brauchen `touch-action` längs der Liste, sonst bricht der Browser das Herausziehen ab |
| Arten je Teilart | `pieceDef` baut das Spendertier. `Potato.warm` baut alle in Scheiben von 6 ms vor, sonst stockt das erste Öffnen der Reiter |
| Zeiten (Sandbox, „Performance“) | Ziehen: 16,7 ms je Bild bei 5, 25 und 50 Teilen, Suche nach dem Loch 0,7 ms, Abnehmen 2 bis 3 ms, Neubau gesteckt 11/16/24 ms, weich im Worker 50/109/164 ms. „High Quality“ mit 25 Teilen: 71 ms und 0,8 s, 83 ms je Bild in der Sandbox ohne Grafikkarte |
| Speicher | 40 Umbauten lassen die Zahl der Geometrien gleich; nach dem Verlassen ist sie wie vorher. Der Haufen bleibt um etwa 7 MB größer, weil die Spendertiere im Speicher bleiben |
| Werkzeug | `node tools/agent/workshop.mjs <Ordner> <BxH> flow|plug|touch|look|speed=<Teile>|memory [--mode= --joint=]`. `touch` prüft gut 40 Schritte; Schritte mit festen Fingerstellen können fehlschlagen, wenn dort ein anderes Teil liegt |
| Prüfen | `tests/workshop.test.ts`, `tests/sounds.test.ts`, `node tests/smoke.mjs potato`, `node tools/agent/bars.mjs potato potato-try` |
| Folgeschritt | `kartoffel-teilen`: Speichern unter Namen, Teilen, übrige Bewegungen. `workshopToJson` ist das Format |
