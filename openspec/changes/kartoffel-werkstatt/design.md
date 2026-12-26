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
| Zwei Darstellungen | Das gesteckte Netz entsteht sofort auf der Seite (25 Teile 16 ms) und bleibt immer da. Das weiche kommt 450 ms nach der letzten Änderung aus einem eigenen Worker und blendet ein; jede Berührung schaltet auf das gesteckte zurück | Weich kostet 110 ms bis 0,8 s und stünde auf dem Tablet sekundenlang |
| Ziehen | Ein gezogenes Teil ist ein eigenes kleines Netz (`fragment`). Abgenommene Teile werden im stehenden Netz nur über ihren Kernknochen auf null verkleinert; neu gebaut wird erst beim Loslassen | Abnehmen kostet so 2 bis 3 ms statt eines Neubaus |
| Einrasten | `bestSnap` unter dem Finger, dazu zwölf Stellen im Umkreis von 40 px; freie Löcher fangen ein Teil in 48 px um ihren Ring. Das Teil steht 46 px über dem Finger und 16 cm vor dem Loch, bis losgelassen wird | Großzügig und sichtbar. Löcher hinter anderen Teilen zählen nicht |
| Mitte | Was ein Tier einmal hat (Kopf, Schwanz, Nase …), rückt in die Mitte, wenn es weniger als 24 cm daneben landet | Schiefe Köpfe waren die häufigste Folge ungenauen Loslassens |
| Beide Seiten | Nur Teile, die Tiere doppelt haben (Beine, Füße, Augen, Ohren, Flügel), bekommen von selbst ein Gegenstück; der Schalter gilt sonst für das gewählte Teil. Rechts nimmt ein Teil die Form der rechten Seite an | Ein Kopf knapp neben der Mitte wurde sonst zu zwei Köpfen |
| Bauch | Der erste Bauch wird nicht gezogen: Ziehen daran dreht die Kamera, Tippen wählt ihn. Weg kommt er über „Weglegen“ oder „Neu anfangen“ | Er ist die größte Fläche; ein Kind dreht sein Wesen dort |
| Zwei Finger | Auf einem Teil ändern sie dessen Größe und drehen es (ab 12° Unterschied), auf der Wiese zoomen sie. Ein zweiter Finger während des Ziehens tut nichts | Klare Trennung von Kamera und Teilen |
| Vorschau | Größe und Drehung zeigt `PotatoActor.adjust` über Knochen; gebaut wird am Ende der Geste | Kein Neubau je Bild |
| Töne | Proben mit 32 kHz aus `sounds.ts`, abgespielt als `AudioBuffer`; zehn Größenstufen | Als Zahlenreihen im Unit-Test prüfbar: Dauer, Ränder, Pegel, Spektrum |
| Speicher | `zoo.potato` (Plan, beide Seiten, Hinweis), `zoo.potato.joint`, `.sound`, `.open` | JSON wie im Folgeschritt gebraucht |
| Ausprobieren | `PotatoPoser.rising` führt jeden Knochen in 0,9 s aus der Bauhaltung in den Stand | Vorher sprang das Wesen |

## Risks / Trade-offs

- [Rechenzeit auf dem Tablet ist nur hochgerechnet] → Zeiten stehen in `debug.potato.times`; Prüfpunkt in `docs/zu-pruefen.md`.
- [Der Bauch lässt sich nicht umstecken] → bewusst; steht in den Entscheidungen.
- [Auf sehr vollen Wesen verdecken Teile einander] → Kamera drehen; Löcher fangen Teile über ihren Ring.
- [Die Vorschau einer Drehung stimmt nur in der Bauhaltung] → dort wird gebaut.
- [`GroupedList.axis` wird von außen gesetzt] → eine Zeile in `potatoList.ts`; sauberer wäre ein Setter in `groupedList.ts`, das diesem Change nicht gehört.
