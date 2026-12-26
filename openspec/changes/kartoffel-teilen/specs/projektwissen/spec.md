## ADDED Requirements

### Requirement: Regeln für gespeicherte, geteilte und bewegte Kartoffel-Wesen
Das Projektwissen MUST festhalten, wie Wesen gespeichert, geteilt und bewegt werden und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Speicher, Links, Bewegungen, Orte oder den Bauplan der Wesen ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Speicherplatz | Ein Eintrag in `zoo.animals` hat `potato` (Bauplan) statt `animal`; `ANIMAL_VERSION` bleibt gleich. Ersetzte Wesen liegen in `zoo.potato.kept` (`PotatoShelf`), Name und Weggeräumtes in `zoo.potato` |
| Zwei Leser | `readOwnPlan` für den eigenen Speicher (schnell, weil Listen oft gelesen werden), `readPlan` für alles Fremde (streng, baut Spender). Nie `repairPlan` allein auf fremde Daten anwenden: Es lässt Kreise stillschweigend weg und kennt keine Obergrenze |
| Link | Abschnitt 12 hat eigene Unterabschnitte (`BLOCK`); Unbekanntes wird übersprungen. Bits stehen im Kommentar von `potatoLink.ts`; ihr Sinn ändert sich nie, sonst `FORMAT` erhöhen. Abschnitt 1 nennt daneben die Art 255 (`NO_SPECIES`), die es nie geben darf: Ältere Versionen raten deshalb zum Neuladen |
| Runden | `compactPlan` rundet Orte auf 5 mm, Richtungen auf weniger als ein halbes Grad und ist beim zweiten Mal wirkungslos. Nahe der Gegenrichtung (Bein auf dem Rücken) würde ein Teil sich drehen, deshalb gleicht `turn` aus. Vergleiche nur mit `isSamePlan`, das die Rundung verzeiht |
| Größe | Rund 9 Byte je Teil: 10 Teile 80 bis 95 Byte und 49 bis 53 Module, 20 rund 195 und 65, 30 rund 300 und 77. Ab etwa 34 einzelnen Teilen passt es nicht mehr in 81 Module |
| Neue Angabe je Wesen | Freiwilliges Feld neben `parts`, Schlüssel ist `Piece.id` (`id~1` für das Gegenstück), und ein neuer Unterabschnitt, der Teile über ihre Stelle im Plan nennt. Alles, was Teile entfernt oder umbenennt, nimmt es mit |
| Neue Bewegung | Werte in `PotatoFigure.compose`, Beine in der Luft in `limb`. Alles gewichtet mit `mix`, sonst springt der Übergang |
| Boden | `Footing` misst den Umriss Knochen für Knochen; `PotatoPoser` hebt den Körper, bis nichts Hartes im Boden ist, und biegt Nachgiebiges (`isLimp`) hoch. Neue Details am Spender zählen von selbst, wenn ihr Knochen stimmt |
| Kurzes Gedächtnis | Biegungen am Boden und die Seite der Knie folgen mit etwa 30 ms Verzug, weil sie sonst springen. Liegen zwischen zwei Aufrufen mehr als 0,2 s oder läuft die Zeit zurück, gilt sofort die neue Haltung |
| Pause | Hält das Wesen an, statt das 2D-Bild der Tiere zu zeichnen: `drawProfile` braucht `Poser`, `SoftBody` und Körperstellen eines Tieres |
| Weiche Haut | `familyCache` und `detailCache` in `skin.ts`, Schlüssel ist die Lage zu Bauch und Träger. Knochen und Oberflächen stehen darin als Nummern des Spenders (`CARRIER_CODE`). Das Raster wächst in Stufen von 8 %, sonst wäre nach jedem Teil alles neu |
| Bilder | `Snapshots.ofPotato`; gezeichnet in `potatoPortrait.ts` mit dem Studio der Tiere (`PortraitStudio.show`) |
| Prüfen | `tests/potatoShare.test.ts`, `tests/potatoMotion.test.ts` (Einsinken, Rutschen, Sprünge, alle Bewegungen und Böden), `node tests/smoke.mjs potato`, `node tools/agent/potato.mjs <Wesen> --motion=…`. `workshop.mjs … touch` scheitert vereinzelt am Schritt „three legs on a leg“, auch mit dem Stand vor diesem Change: Die gesuchte Stelle liegt dann auf dem Schwanz |

## MODIFIED Requirements

### Requirement: Regeln für den Kartoffel-Modus
Das Projektwissen MUST festhalten, wie frei gebaute Wesen entstehen und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change den Kartoffel-Modus, den Katalog oder Bauformen ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Ablage | Alles in `src/potato/`: `plan` (Daten), `donor` (Teile aus Spendern), `skeleton`, `field` und `skin` (Haut), `figure` (was eine Bewegung will), `footing` (Umriss und Boden), `poser` (Gang), `performer` (Bewegung, Pause, Kamera), `holes`, `query` (Abfragen), `render`, `creatures` (17 Testwesen, `randomPlan`, `rebuilt`). Tests in `tests/potato.test.ts` |
| Spender | Teile sind Ausschnitte normal gebauter Tiere. Formen des Spenders nie kopieren, sonst wird `shapeDistance` polymorph. Wer eine Bauform oder Art ändert, ändert alle Wesen mit diesen Teilen; gespeicherte Pläne bleiben gültig, sehen aber anders aus |
| Dünne Teile | Vogelbeine, Fangarme, Flügel bestehen aus Details ohne Form. Bodenkontakt und Größe immer auch über `PieceDef.outline` rechnen, sonst versinkt das Wesen (Flamingo stand 1,4 m zu tief) |
| Plan | `POTATO_KINDS` nur anhängen. Löcher zählen ab dem Stecker des Trägers bei Größe 1, ungespiegelt. `repairPlan` muss beim zweiten Mal nichts ändern: Richtungen nicht erneut normieren, kein −0 |
| Drehungen | Richtungen aus dem Plan sind gerundet; vor jeder Drehung normieren, sonst strecken sich Knochen |
| Grenzen | 240 Knochen (`STIFFENS`), 32 Oberflächen, `triangleLimit`: 15.000 bis 25 Teile, danach 600 je Teil, 150.000 in „High Quality“ |
| Bauzeit (Sandbox, Stufe 3) | Gesteckt erst/versetzt: 5 Teile 36/4 ms, 10: 40/5, 25: 114/13, 50: 98/14 („Performance“); 100/14, 154/20, 765/66, 606/74 („High Quality“). Weich, erst/nach einer Änderung: 8 Teile 54/9, 25: 113/14 bis 58, 50: 205/14 bis 95 ms („Performance“), 0,41/0,03, 0,64/0,04, 1,5/0,1 s („High Quality“). Fire-Tablet rund das Zehnfache. Gang 0,02 ms je Bild in allen Bewegungen |
| Ziehen | Gezogenes als `fragment` gesteckt zeigen; weich erst nach dem Loslassen und im Worker |
| Gleichgewicht | `STEADY` 1,2 Rumpfradien lässt alle 58 nachgebauten Arten stehen (Frosch 1,0, T-Rex 0,78). Kleiner gewählt, fallen Ente und Huhn um |
| Stand | Wunschhöhe eines Beins ist seine gebaute Länge; nur über 52° Spreizung wird gekürzt. Sonst neigen sich nachgebaute Tiere |
| Werkzeug | `node tools/agent/potato.mjs <Wesen, Art oder plan.json> --joint= --look= --motion= --times= --frozen --sheet=`; Arten werden aus eigenen Teilen nachgebaut |
| Unverändert | Katalog, Skelett und Vermaschung der Tiere bleiben unberührt; der Fingerabdruck aller Netze ist gleich |

### Requirement: Regeln für die Kartoffel-Werkstatt
Das Projektwissen MUST festhalten, wie die Werkstatt des Modus „Kartoffel“ gebaut ist und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change die Werkstatt, ihre Liste oder die Bühne ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Ablage | Zustand ohne Bildschirm in `src/potato/workshop.ts` (`Workshop`), Speicher in `store.ts`, Töne in `sounds.ts`, Worker in `skinJob.ts`, `skinClient.ts`, `potato.worker.ts`. Bildschirm in `src/app/potato.ts` (`Potato`), `potatoList.ts`, `potatoPictures.ts`, `potatoSound.ts`, `potato.css` |
| Anbindung | `app.ts` fragt `potato` wie `breeding`: `isOpen`, `openThings`, `insets`, `whole`, `seen`, `motionState`, `dustPoint`, `frame`, `restage`, `closeTop`. Das DOM des Modus entsteht in `potato.ts`; `index.html` bleibt unberührt |
| Bühne | `stage.workbench(Oberflächen)` gibt Szene, Materialien und Stil heraus, `setGuest` meldet das Wesen beim Ausprobieren für Wasser, Schatten und 2D an; der Modus leert die Bühne (`stage.clear()`), zeigt beim Bauen die ebene Wiese (`host.outdoors`) und hängt eigene `PotatoActor` ein. `Stage.resize` kennt einen linken Rand für die seitliche Liste |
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
| Symbole und Hinweise | Knöpfe der Werkstatt nur über `setButton`, `iconOf` und `motionIcon` aus `src/app/icons.ts`, gleiche Bedeutung mit demselben Symbol wie im übrigen Spiel. Hinweise über `FadingHint`; `potato.ts` hat keinen eigenen Zeitgeber dafür |
| Anderes Tier | Wer bei offener Werkstatt ein Tier zeigt, geht über `App.showAnimal`; das schließt den Modus zuerst. `showBuild` hält Bauten sonst zurück, bis der Modus endet |
| Katalog ändert Teile | Spender folgen dem Katalog von selbst. Nach Änderungen an Arten `tests/potato.test.ts` laufen lassen: Bodenhöhe (`lowest` in `skeleton.ts`) und die Proben in `creatures.ts` hängen an Maßen der Teile |
| Arten je Teilart | `pieceDef` baut das Spendertier. `Potato.warm` baut alle in Scheiben von 6 ms vor, sonst stockt das erste Öffnen der Reiter |
| Zeiten (Sandbox, „Performance“) | Ziehen: 16,7 ms je Bild bei 5, 25 und 50 Teilen, Suche nach dem Loch 0,7 ms, Abnehmen 2 bis 3 ms, Neubau gesteckt 4/13/18 ms, weich im Worker 25/149/222 ms (je Teil ein eigenes Netz, Build 78). „High Quality“ mit 25 Teilen: 87 ms und 1,4 s, 100 ms je Bild in der Sandbox ohne Grafikkarte; Zeitprüfungen des Finger-Laufs (`timed` in `workshop.mjs`) melden dort „skip“, wenn die Seite die Finger später sieht als gesendet |
| Speicher | 40 Umbauten lassen die Zahl der Geometrien gleich; nach dem Verlassen ist sie wie vorher. Der Haufen bleibt um etwa 7 MB größer, weil die Spendertiere im Speicher bleiben |
| Werkzeug | `node tools/agent/workshop.mjs <Ordner> <BxH> flow|plug|touch|look|speed=<Teile>|memory [--mode= --joint=]`. `touch` prüft gut 60 Schritte in allen sechs Formaten. Fingerstellen werden gesucht (`find` für ein Teil, `meadow` für freie Wiese), nie angenommen: Feste Stellen lagen je nach Format und Kamerafahrt auf einem anderen Teil oder einem Knopf |
| Prüfen | `tests/workshop.test.ts`, `tests/gestures.test.ts`, `tests/sounds.test.ts`, `node tests/smoke.mjs potato`, `node tools/agent/bars.mjs potato potato-try` |
| Folgeschritt | `kartoffel-uebernehmen`: das Wesen im normalen Modus; was es vorfindet, steht im Design von `kartoffel-teilen` |
