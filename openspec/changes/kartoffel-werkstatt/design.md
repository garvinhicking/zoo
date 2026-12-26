## Context

Das Fundament (`src/potato/`: Plan, Spender, Skelett, Haut, Gang, Abfragen) ist archiviert. Es fehlte alles, was ein Kind anfasst. Die Werkstatt muss auf einem Fire-Tablet flüssig bleiben, das etwa zehnmal langsamer rechnet als die Sandbox, und darf normale Tiere und den Paarungsmodus nicht verändern.

## Goals / Non-Goals

**Goals:** Bauen ohne Lesen: ziehen, stecken, abnehmen, Größe und Drehung, beide Seiten, Töne, zwei Verbindungsarten, Ausprobieren, Verlauf, Speicher im Browser.

**Non-Goals:** Speichern unter Namen, Teilen, QR-Code, weitere Bewegungen (Change `kartoffel-teilen`). Umgebungen, 2D-Modus und Pause im Modus.

## Decisions

| Thema | Entscheidung | Warum, und was verworfen wurde |
|---|---|---|
| Aufteilung | `Workshop` (`src/potato/workshop.ts`) hält Plan, Verlauf und Hand ohne Bildschirm; `Potato` (`src/app/potato.ts`) zeigt und übersetzt Finger; `PotatoList` ist die Liste | Der Zustand ist so ohne Browser prüfbar. Eine Klasse für alles wäre nur im Browser zu testen |
| Liste | `PotatoList(root, host)` setzt Reiter je Teilart über die gegliederte Liste `GroupedList`. Der Wirt liefert `label`, `face`, `sections`, `picture`, `pick`, `grab`; die Liste kennt weder Arten noch das Spiel | Eine zweite, eigene Liste wurde nach dem Zusammenführen verworfen. Die Richtung von `GroupedList` wird zur Laufzeit gesetzt, weil die Liste auf niedrigen Bildschirmen seitlich steht |
| Anbindung | DOM und CSS des Modus entstehen in `potato.ts` und `potato.css`; `index.html` bleibt unverändert. `app.ts` fragt den Modus an denselben Stellen wie den Paarungsmodus | Kleine Anbindung, keine Berührung der Teileauswahl |
| Bühne | Der Modus leert die Bühne und hängt eigene `PotatoActor` in `stage.workbench.scene`. Ebene Wiese, 3D, keine Pause | Wesen auf Wasser und Hängen bräuchten eigenen Bodenkontakt; ausgeblendet statt halb richtig |
| Zwei Darstellungen | Das gesteckte Netz entsteht sofort auf der Seite (25 Teile 16 ms) und bleibt immer da. Das weiche kommt 450 ms nach der letzten Änderung aus einem eigenen Worker und blendet ein; jede Berührung schaltet auf das gesteckte zurück. `SoftTimer` bestellt in `frame` von selbst neu, sobald nichts gehalten wird und keine weiche Haut da ist | Weich kostet 110 ms bis 0,8 s und stünde auf dem Tablet sekundenlang. Review S2: jede Stelle, die `harden()` rief und nichts änderte, musste selbst neu bestellen und fünf taten es nicht |
| Weiche Haut je Teil | Jedes Teil bekommt ein eigenes Netz aus `PotatoField.family`: seine Formen, mit dem Träger verschmolzen, abgeschnitten, wo der Übergang auf dem Träger ausgelaufen ist (85 % der Übergangsbreite), und 2,5 Zellen unter dessen Haut | Review S6: ein Netz über alles verklebte eng stehende Beine zu einer Schwimmhaut, deren Dreiecke an zwei Beinen hingen und beim Rennen rissen. Verworfen: Gewichte in der Schwimmhaut mischen, das hätte sie nur gedehnt |
| Ziehen | Ein gezogenes Teil ist ein eigenes kleines Netz (`fragment`). Abgenommene Teile werden im stehenden Netz nur über ihren Kernknochen auf null verkleinert; neu gebaut wird erst beim Loslassen | Abnehmen kostet so 2 bis 3 ms statt eines Neubaus |
| Einrasten | `bestSnap` unter dem Finger, dazu zwölf Stellen im Umkreis von 40 px; freie Löcher fangen ein Teil in 48 px um ihren Ring. Das Teil steht 46 px über dem Finger und 16 cm vor dem Loch, bis losgelassen wird | Großzügig und sichtbar. Löcher hinter anderen Teilen zählen nicht |
| Mitte | Was ein Tier einmal hat (Kopf, Schwanz, Nase …), rückt in die Mitte, wenn es weniger als 24 cm daneben landet | Schiefe Köpfe waren die häufigste Folge ungenauen Loslassens |
| Beide Seiten | Nur Teile, die Tiere doppelt haben (Beine, Füße, Augen, Ohren, Flügel), bekommen von selbst ein Gegenstück; der Schalter gilt sonst für das gewählte Teil. Rechts nimmt ein Teil die Form der rechten Seite an | Ein Kopf knapp neben der Mitte wurde sonst zu zwei Köpfen |
| Ketten | Steht der Träger schon auf beiden Seiten (`twinned`: er oder ein Vorfahr hat ein Gegenstück), bekommt ein Teil kein eigenes; es erscheint je Seite einmal. `dropHeld` nimmt das `mirror` beim Anstecken weg, auch bei umgesteckten Teilen; der Schalter kann es dort nicht einschalten. Was an dem Teil hängt (Ohren am Kopf), behält sein Gegenstück | Review B4: neun Beine aneinander ergaben 515 Teile, weil jedes Glied verdoppelte |
| Bauch | Der erste Bauch wird nicht gezogen: Ziehen daran dreht die Kamera, Tippen wählt ihn. Weg kommt er über „Weglegen“ oder „Neu anfangen“ | Er ist die größte Fläche; ein Kind dreht sein Wesen dort |
| Zwei Finger | Sie ändern Größe und Drehung (ab 12° Unterschied) eines Teils, auf der Wiese zoomen sie. Gemeint ist (`pinchTarget`): das gewählte Teil, wenn die Mitte der Finger höchstens 44 px neben seinem Ring liegt; sonst das Teil zwischen den Fingern; sonst das unter einem der Finger. Ein zweiter Finger binnen 280 ms (oder 700 ms bei weniger als 36 px Weg) macht aus einem begonnenen Abnehmen einen Pinch; später tut er nichts | Review S1: Beine und Schwänze sind schmaler als zwei Finger, also lagen beide Finger daneben und die Kamera zoomte. Erste Finger rutschen, bevor der zweite kommt |
| Mausrad | 8 % je Raste. Die Drehungen sammelt `WheelTurn`; der Schritt entsteht in `frame` nach 260 ms Ruhe oder sofort durch `finishWheel` vor jedem Griff, Knopf, Tastendruck und in `close()` | Review B3: ein Zeitgeber feuerte mitten im Ziehen oder nach dem Verlassen und nahm das Teil weg oder stellte das Wesen ins normale Spiel. Ohne Zeitgeber kann nichts nachkommen |
| Liste unter dem Finger | Kacheln haben `touch-action: none`; `potatoList.ts` scrollt selbst und lässt die Liste mit Schwung auslaufen (`Swing`). `pullOrScroll` nimmt das Teil, wenn der Weg weniger als 65° vom geraden Weg aus der Liste abweicht, und sobald ein wischender Finger die Reihe um 12 px verlässt | Review B2: mit `pan-x` übernahm der Browser ab etwa 45° und brach das Herausziehen ab. Kinder ziehen schräg direkt zum Ziel |
| Lochknopf | `touch-action: none`, Zeiger schon bei `pointerdown` eingefangen, Mausbewegung ohne gedrückte Taste beendet das Ziehen, `swallowClick` wird bei jedem `pointerdown` gelöscht. Ein Tippen zählt schon beim Loslassen (`pointerup`), der folgende Klick wird dann übergangen | Review B1: Finger lösten `pointercancel` aus, das nächste Tippen ging verloren, eine schnelle Maus hinterließ ein Geisterloch. Direkt nach einem Zug schickt Chromium für die nächste Berührung manchmal keinen Klick (1 von 14 im Test) |
| Antippen | `autoPlace`: zuerst ein freies Loch (das am gewählten Teil, sonst das neueste), dann `carriersFor`: Beine, Kopf, Schwanz, Flügel an einen Bauch, Füße an ein Bein, Gesichtsteile an einen Kopf. Die Stelle muss frei sein und 5 cm vor der Haut außerhalb aller anderen Teile liegen | Review S4: nach dem Antippen eines Kopfs landeten Beine am Kopf, und Augen am Bauch saßen unsichtbar im Kopf |
| Kamera | `fit` misst das Wesen an seinen Formen statt an Kugeln um jedes Teil. `reframe` folgt in beide Richtungen, solange niemand selbst gezoomt hat (`framed`): zurück ab 10 % zu eng, heran ab 72 %. Nach Größenänderungen und Löchern nur, wenn das Wesen um 30 % aus dem Bild wächst | Review S8: 5,8 auf 14 m nach einem Giraffenkopf und nie wieder heran |
| Vorschau | Größe und Drehung zeigt `PotatoActor.adjust` über Knochen; gebaut wird am Ende der Geste | Kein Neubau je Bild |
| Töne | Proben mit 32 kHz aus `sounds.ts`, abgespielt als `AudioBuffer`; zehn Größenstufen. Der Plopp hat über dem tiefen Ton ein hohles Klopfen bei 500 bis 900 Hz (`knockPitch`) | Als Zahlenreihen im Unit-Test prüfbar: Dauer, Ränder, Pegel, Spektrum. Review S7: 97 % der Energie lagen unter 400 Hz, was kleine Lautsprecher nicht spielen; `measure().small` rechnet die Lautheit über 500 Hz |
| Speicher | `zoo.potato` (Plan, beide Seiten, Hinweis, zuletzt Weggeräumtes), `zoo.potato.joint`, `.sound`, `.open`. Schlägt das Speichern fehl, erscheint einmal ein Hinweis | JSON wie im Folgeschritt gebraucht. Review S5: „Neu anfangen“ war nach dem Neuladen endgültig |
| Verlassen | `close()` schließt eine offene Raddrehung ab und leert alle Zeigerzustände (`letGo`); `show()` und `changed()` tun bei geschlossenem Modus nichts | Review S3 und B3 |
| Symbole und Hinweise | Knöpfe entstehen mit `setButton` und `motionIcon` aus `src/app/icons.ts`; das Wort steht nur bei „Los!“, „Bauen“ und den Bewegungen daneben. Der Hinweis ist ein `FadingHint` (`src/app/hint.ts`) mit der Bauform von `#notice` | Eigene Pfade und ein eigener Zeitgeber wären eine zweite Bildsprache und zweite Regeln gewesen |
| Anderes Tier | `App.showAnimal` und `offerSaving` rufen zuerst `potato.close()` | Sonst hält `showBuild` das neue Tier zurück, bis der Modus endet: „Zurückholen“ sähe wirkungslos aus |
| Boden des Wesens | `lowest` schneidet auch feine Details aufrechter Teile am Boden des Spenders ab | Seit `modell-qualitaet-7` reicht der Schwanz des Kraken unter dessen Boden und hob das nachgebaute Tier um 7 cm an |
| Ausprobieren | `PotatoPoser.rising` führt jeden Knochen in 0,9 s aus der Bauhaltung in den Stand | Vorher sprang das Wesen |

## Risks / Trade-offs

- [Rechenzeit auf dem Tablet ist nur hochgerechnet] → Zeiten stehen in `debug.potato.times`; Prüfpunkt in `docs/zu-pruefen.md`.
- [Der Bauch lässt sich nicht umstecken] → bewusst; steht in den Entscheidungen.
- [Auf sehr vollen Wesen verdecken Teile einander] → Kamera drehen; Löcher fangen Teile über ihren Ring.
- [Die Vorschau einer Drehung stimmt nur in der Bauhaltung] → dort wird gebaut.
- [Die Liste scrollt unter Fingern selbst statt über den Browser] → Schwung und Anhalten sind nachgebaut (`Swing`); das Gummiband am Ende und die Bildlaufleiste fehlen. Mausrad und Tastatur scrollen wie bisher.
- [Die weiche Haut hat verdeckte Flächen, wo Teile ineinanderstecken] → etwas mehr Dreiecke je Wesen; das Budget vergröbert bei Bedarf wie bisher.
- [Antippen setzt Beine nie an einen Kopf] → wer das will, zieht.
- [`GroupedList.axis` wird von außen gesetzt] → eine Zeile in `potatoList.ts`; sauberer wäre ein Setter in `groupedList.ts`, das diesem Change nicht gehört.
