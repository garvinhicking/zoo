## Context

Die Werkstatt hält genau ein Wesen im Speicher des Browsers, der Gang kennt fünf Bewegungen auf ebenem Boden. „Meine Tiere“, das Teilen-Fenster, die Bewegungsleiste, Orte und der 2D-Modus gibt es für Tiere. Parallel entsteht das dauerhafte Kneten (Abschnitt 11 im Link); als Nächstes folgt `kartoffel-uebernehmen`.

## Goals / Non-Goals

**Goals:** Behalten, Weitergeben und Bewegen wie bei Tieren, mit den vorhandenen Knöpfen. Datenmodell und Bewegung so, dass sie nicht am Modus hängen.

**Non-Goals:** Paaren von Wesen. Das Wesen im normalen Modus mit Punkten, Skelett und Squishy (`kartoffel-uebernehmen`).

## Decisions

| Thema | Entscheidung | Warum, und was verworfen wurde |
|---|---|---|
| Speicherplatz | Eintrag mit `potato` in derselben Liste `zoo.animals` | Ein Ort für ein Kind, ein Namensraum. Ältere Versionen behalten unbekannte Einträge und nennen sie unlesbar. Eine eigene Liste wäre für sie unsichtbar und für das Kind ein zweiter Ort |
| Ersetztes | Eigenes Regal `PotatoShelf` mit acht Plätzen, dazu ein Schritt im Verlauf | Im gemeinsamen Vorrat würden Wesen Tiere verdrängen |
| Werkstatt | Nur „Meine Tiere“ kommt in die Symbolleiste; Speichern und Teilen stehen darin | Speichern und Teilen als eigene Werkzeuge hätten auf 320 Pixeln keinen Platz |
| Link | Abschnitt 12 mit Unterabschnitten; der Plan als Bits: Teilart 5, Art 8 oder Stelle in einer Tabelle, Träger so viele wie nötig, Ort 5 mm, Richtung 2 × 9 (aufgefaltetes Oktaeder) oder 10 in der Mittelebene, Größe und Drehung nur, wenn vorhanden | Rund 9 Byte je Teil. JSON mit Kompression bräuchte etwa das Fünffache |
| Ältere Versionen | Abschnitt 1 mit der Art 255, die es nie gibt | Ohne ihn hieße der Link „beschädigt“. Eine höhere Nummer am Anfang (`tier2-`) hätte dasselbe gesagt, aber den Zähler für Tiere verbraucht |
| Runden | Eigener Schritt `compactPlan` vor dem Packen; `turn` gleicht aus, wo Runden ein Teil drehen würde | So ist prüfbar, dass Runden nicht zu sehen ist und Packen verlustfrei |
| Text | `zoo: tier`, `version: 2`, `potato` | Ältere Versionen sagen „neuere Version“ statt „kein Tier“ |
| Fremde Daten | Kreise, fehlende Träger, doppelte Kennungen: ablehnen. Unbekannte Arten: ersetzen. 500 gebaute Teile, Tiefe 100 | 1000 Teile brauchen in der Sandbox 0,5 s gesteckt, auf dem Tablet das Zehnfache. Beim Bauen selbst gibt es weiter keine Grenze |
| Bewegungen | `PotatoFigure` nach dem Vorbild von `Figure`: jede Bewegung addiert gewichtete Wünsche. `PotatoPoser` erfüllt sie | `Figure` selbst rechnet mit vier Beinen, Körperstellen und Armen |
| Boden | Der Umriss (`Footing`) aus Kugeln, Ellipsoiden und wenigen Randpunkten je Knochen, auch für Stand und Kippen | Vorher ragten Rüssel 2,5 m und Zehen 25 cm in den Boden, weil Stand und Bewegung verschieden maßen |
| Nachgiebiges | Schwänze, Rüssel, Flügel, Ohren und hängende Beine biegen sich am Boden, mit 30 ms Verzug | Ohne Verzug springt ein langer Schwanz um 2 m, wenn seine Wurzel über den Tiefpunkt geht. Deshalb hat der Gang ein kurzes Gedächtnis; nach Sprüngen der Zeit gilt sofort die neue Haltung |
| Bewegungsleiste | Die der Tiere (`#motion`, `#motions`) mit „Bauen“ davor statt eigener Leiste | 14 Knöpfe nebeneinander passen auf kein Handy. Dieselben Symbole und Worte wie bei Tieren |
| Orte | `Stage.setGuest`: Das Wesen nennt Wasserlinie, Umriss, Haltung und Haut je Knochen; die Bühne macht daraus Wasser, Schatten und 2D | Kein Wissen über Wesen in der Bühne |
| 2D | Ja: `CreatureGeometry` und `FlatLook` kennen nur Netz, Knochen und Oberflächen | |
| Pause | Anhalten in der Bewegung, weiter drehbar | Das Pausenbild der Tiere (`drawProfile`) braucht `Poser`, `SoftBody` und Körperstellen. Es für Wesen nachzubauen wäre groß; angehalten sieht man außerdem den lustigen Moment von allen Seiten. Kosten: Die 3D-Bilder laufen weiter |
| Weiche Haut | Je Teil zwischengespeichert, Raster vom Bauch aus und in Stufen | Eine Änderung an 25 Teilen kostet 14 bis 58 statt 113 ms, in „High Quality“ rund 40 statt 640 ms |
| Rennen | Körper schaukelt nur so weit, wie Beine und Boden erlauben (`nod`, `clear`); lebhafter wird vor allem, was nicht auf dem Boden steht | Stärkeres Schaukeln des Rumpfs ließ Füße kurzer Beine rutschen |

## Für den Folge-Change `kartoffel-uebernehmen`

Er findet vor:
- **Daten:** `PotatoPlan` mit stabilen Kennungen je Teil; `Piece.id` nennt auch das Gegenstück (`id~1`). Reserviert sind die Felder `pose`, `weights` und `kneading` neben `parts` und die Unterabschnitte 2, 3 und 4 (`BLOCK`) in Abschnitt 12. Ältere Leser lassen sie weg, `version` und `FORMAT` bleiben.
- **Bewegung, Orte, 2D, Pause:** `PotatoPerformer` (Zustand, Bewegung, Pause, Kamera), `PotatoActor`, `guestOf` und `Stage.setGuest` ohne Bezug zur Werkstatt.
- **Speichern und Teilen:** `AnimalLibrary.savePotato`, `PotatoShelf`, `SharePanel.openPotato`, `Snapshots.ofPotato`. Das Panel fragt über `PotatoDesk`, was gerade „dieses Wesen“ ist.

Ihm fehlt:
- **Zustand der Anwendung:** `App` kennt nur `selection` und `shaping`. Es braucht ein gezeigtes Etwas, das Tier oder Wesen ist; bis dahin öffnet jedes Laden die Werkstatt.
- **Punkte an jedem Teil:** `projectBone`, Verdeckung und Auswahl hängen an `SlotId`.
- **Haltung und Gewichte:** `PotatoPoser` hat keinen Eingriff je Gelenk vor der Bewegung wie `PostureRig` und keine Federn wie `Heft`. Gelenke sind nach Spender benannt (`id:legFrontLeft.upper`), nicht nach `JOINT_IDS`; Grenzen je Gelenk ließen sich aus dem Slot des Spenders ableiten.
- **Squishy:** `Squish` liest Körperstellen und Gewichte eines Tieres.
- **Mitnehmen beim Umbauen:** `removePart`, `attachParts`, `compactPlan`, `readPlan` und `isSamePlan` müssen die neuen Felder tragen und vergleichen.
- **Pausenbild:** `drawProfile` für Wesen, falls die Pause dort wie bei Tieren aussehen soll.

## Risks / Trade-offs

- [Der Gang hängt über Biegung und Knieseite schwach an der Zeit davor] → Einzelbilder mit Zeitsprung sind eindeutig; Tests für beide Fälle.
- [Beim Aufprall und Rollen sinken dünne Beine einige Bilder lang bis 32 cm ein] → der Preis dafür, dass nichts springt.
- [Beim Übergang vom Tauchen zum Rennen auf dem Wasser schnellen Beine unter Wasser schnell nach] → kaum zu sehen.
- [Wer ein Wesen aus einem Link speichert, hat die gerundete Fassung] → nicht sichtbar, und `isSamePlan` erkennt beide als gleich.
- [Zahlen für Tablets sind hochgerechnet] → Prüfpunkt.
