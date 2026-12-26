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
| Zwei Netze | `main` (gesteckt, immer da) und `soft` (aus dem Worker). Jede Berührung ruft `harden()`. Neu bestellt wird von selbst: `SoftTimer.tick` in `frame` setzt die Wartezeit, sobald nichts gehalten wird (`busy`), keine weiche Haut da ist und der Worker nicht gerade dieses Wesen rechnet. Wer einen neuen Zustand für Finger einführt, nimmt ihn in `busy` auf |
| Weiche Haut | Ein Netz je Teil (`PotatoField.family`, `meshFamily`): nur mit dem Träger verschmolzen, nie mit Geschwistern. Ein Netz über alles verklebt eng stehende Teile, und die Haut reißt in der Bewegung |
| Gegenstücke | `twinned(plan, id)` sagt, ob ein Teil oder ein Vorfahr ein Gegenstück hat. An solche Träger kommt nie ein weiteres `mirror` (`dropHeld`, `mirrored`), sonst verdoppelt jede Stufe einer Kette |
| Zeitgeber | Keine `setTimeout` für Schritte des Bauplans. Offenes wie die Raddrehung liegt in einem Objekt (`WheelTurn`), wird in `frame` fällig und vor jedem Griff, Knopf, Tastendruck und in `close()` abgeschlossen. `show()` und `changed()` tun bei geschlossenem Modus nichts |
| Abnehmen | Kein Neubau: `actor.adjust(Teil, 0,0001)` versteckt, `bestSnap(..., except)` übergeht die Teile. Gebaut wird beim Loslassen |
| Koordinaten | Beim Bauen steht das Wesen um `lift` höher als gebaut. Strahlen (`ray`) und Punkte (`project`) rechnen das heraus; Abfragen aus `query.ts` gelten in Baukoordinaten |
| Zeiger | Der Modus hört am Fenster in der Capture-Phase und schluckt, was ihm gehört. Der erste Bauch und die Wiese gehen an die Kamera durch. `letGo()` leert alle Zeigerzustände beim Öffnen, Verlassen und bei `blur`; Enden von Fingern werden auch bei geschlossenem Modus ausgetragen. Im Test hebt `touchMove` mit weniger Punkten einen Finger; `touchEnd` nimmt alle weg |
| Ziehbare Knöpfe | Was mit dem Finger gezogen wird, braucht `touch-action: none` und fängt den Zeiger schon bei `pointerdown` ein; Mausbewegungen prüfen `buttons`. Sonst bricht der Browser mit `pointercancel` ab, oder eine schnelle Maus verlässt den Knopf vor dem Einfangen |
| Liste | `PotatoList` setzt `GroupedList.axis` zur Laufzeit (`reveal`), weil die Liste bei höchstens 520 px Höhe quer links steht. Kacheln haben `touch-action: none`: Die Liste folgt dem Finger selbst und läuft mit Schwung aus (`Swing`), `pullOrScroll` entscheidet zwischen Wischen und Herausziehen (65°). Mit `pan-x` übernimmt der Browser bei schrägen Wegen und bricht das Ziehen ab |
| Reine Entscheidungen | `src/potato/gestures.ts` (`SoftTimer`, `WheelTurn`, `Fingers`, `pullOrScroll`, `Swing`) hat keinen Bildschirm und ist in `tests/gestures.test.ts` geprüft. Neue Regeln für Gesten gehören dorthin |
| Arten je Teilart | `pieceDef` baut das Spendertier. `Potato.warm` baut alle in Scheiben von 6 ms vor, sonst stockt das erste Öffnen der Reiter |
| Zeiten (Sandbox, „Performance“) | Ziehen: 16,7 ms je Bild bei 5, 25 und 50 Teilen, Suche nach dem Loch 0,7 ms, Abnehmen 2 bis 3 ms, Neubau gesteckt 11/16/24 ms, weich im Worker 50/109/164 ms. „High Quality“ mit 25 Teilen: 71 ms und 0,8 s, 83 ms je Bild in der Sandbox ohne Grafikkarte |
| Speicher | 40 Umbauten lassen die Zahl der Geometrien gleich; nach dem Verlassen ist sie wie vorher. Der Haufen bleibt um etwa 7 MB größer, weil die Spendertiere im Speicher bleiben |
| Werkzeug | `node tools/agent/workshop.mjs <Ordner> <BxH> flow|plug|touch|look|speed=<Teile>|memory [--mode= --joint=]`. `touch` prüft gut 60 Schritte in allen sechs Formaten. Fingerstellen werden gesucht (`find` für ein Teil, `meadow` für freie Wiese), nie angenommen: Feste Stellen lagen je nach Format und Kamerafahrt auf einem anderen Teil oder einem Knopf |
| Prüfen | `tests/workshop.test.ts`, `tests/gestures.test.ts`, `tests/sounds.test.ts`, `node tests/smoke.mjs potato`, `node tools/agent/bars.mjs potato potato-try` |
| Folgeschritt | `kartoffel-teilen`: Speichern unter Namen, Teilen, übrige Bewegungen. `workshopToJson` ist das Format |
