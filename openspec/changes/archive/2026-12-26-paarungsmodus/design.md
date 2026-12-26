# Design

## Context

Zielgerät ist ein langsames Fire-Tablet. `App` baut genau ein Tier, alle Werkzeuge hängen daran. Alte Links und Speicherstände müssen lesbar bleiben.

## Goals / Non-Goals

**Goals:** Paaren, Kind, Stammbaum, Speicher, Link, JSON, eine Symbolleiste mit Platz für „Kartoffel“.
**Non-Goals:** Farben und Muster mischen, Kartoffel-Tiere paaren.

## Decisions

### Umbauen mit den vorhandenen Werkzeugen
Zum Umbauen steht ein Tier allein auf der Bühne und ist das gewöhnliche Tier von `App`. So gehen Teile, Skelett, Bewegung, Pause, „Tiere“ und „Meine Tiere“ ohne eigenen Code. Verworfen: beide sichtbar lassen und alle Werkzeuge an zwei Koordinatensysteme gewöhnen; beim Heranzoomen wäre das zweite Tier ohnehin nicht zu sehen und würde Rechenzeit kosten.

### Zwei Tiere auf einer Bühne
`Stage.setCouple` zeigt statt des einen Tieres ein `Couple`. Tier 1 steht vorn (+Z) und ist um die Hochachse gedreht, die Kamera sieht beide von der Seite; so stimmt die Ansicht auch im 2D-Modus. Jedes Tier hat einen eigenen `MotionState`; der zurückgelegte Weg ist sein Ort in der Welt, deshalb rutscht kein Fuß und auch unebener Boden stimmt. Das gedrehte Tier bekommt einen gespiegelten `Terrain`.

### Mischung
Körperstellen sind zu Einheiten mit Gewicht gebündelt (Beinpaar mit Füßen, Kopf, Maul mit Bart und Zunge und so weiter). Sie werden gemischt und so lange dem zweiten Elternteil gegeben, bis dessen Anteil am besten zum Regler passt. Ein Wurf je Teil würde bei 25 % auch einmal 60 % ergeben. Ein Paar trennt sich mit 12 %, Haare bleiben mit 75 % bei ihrem Teil. Tragen nicht alle Beine beider Eltern gleich, kommen alle vier von einem.

| Frage | Festlegung |
|---|---|
| Fehlt ein Teil bei einem Elternteil | Wer die Stelle vererbt, vererbt auch das Fehlen |
| Größen | je Stelle zwischen beiden, bis zu 25 % des Abstands gestreut, in Schritten von 5 % |
| Gelenke, Gewichte | genau nach Anteil dazwischen |
| Haltung auf zwei oder vier Beinen | die des Elternteils, von dem der Po kommt; mit nur zwei Hinterbeinen immer aufrecht |
| Zwei gleiche Eltern | das Kind ist wie sie, dazwischen gibt es nichts |

### Stammbaum speichern
Ein gemeinsamer Vorrat `zoo.ancestors` hält jeden Vorfahren einmal. Der Schlüssel ist ein Hash aus Name, Tier und den Schlüsseln der Eltern: Gleiche Tiere fallen zusammen, Kreise sind unmöglich, ein weiteres Geschwister kostet nichts. Gespeicherte Tiere, das aktuelle, ersetzte und das Paar tragen nur `parents` mit zwei Schlüsseln. Verworfen: der ganze Baum in jedem Tier, weil er sich mit jedem Kind verdoppelt. Der Vorrat wird vor den Tieren geschrieben und dabei aufgeräumt; ist eine Liste nicht lesbar, wird nichts gelöscht. Je Tier zählen die nächsten 254 Vorfahren.

### Familie im Link
Abschnitt 9, den alter Code überspringt. Vorfahren stehen einmal in einer Liste und verweisen aufeinander. Sind beide Eltern eines Vorfahren enthalten, sagt ein Bit je Körperstelle, von wem sie stammt; ein reines Tier braucht zwei Bytes. Abschnitt 10 ist für Farben von Kindern reserviert.

Grenze des Codes ist Version 16 (81 Module). Gemessen mit nachgestellten Handyfotos (1080 Bildpunkte breit, bis 25° gekippt, unscharf, Rauschen, schwacher Kontrast, JPEG), Anteil richtig gelesener Codes mit OpenCV, dem schwächeren Leser:

| Größe des Codes im Foto | 61 | 77 | 81 | 85 | 97 | 117 Module |
|---|---|---|---|---|---|---|
| 540 Bildpunkte | 88 % | 77 % | 83 % | 72 % | 38 % | 16 % |
| 700 Bildpunkte | 94 % | 61 % | 61 % | 61 % | 16 % | 5 % |

ZXing liest alle Größen zu mindestens 94 %. Ab etwa 90 Modulen bricht der schwächere Leser ein; 81 lässt Abstand. Ist mehr da, entfallen zuerst die ältesten Namen, dann werden Großeltern und Eltern auf Namen gekürzt.

### JSON-Text
Das Tier wie im Speicher, dazu `ancestors` als Liste und `parents` als Plätze darin. Gelesen werden nur bekannte Felder, über `readAnimal`. Grenzen: eine Million Zeichen, 254 Vorfahren, keine Kreise.

### Symbolleiste
Neun Knöpfe passen auf 640 × 360 nicht in eine Spalte. Alle Spielmodi stecken hinter einem Knopf, und der Pfeil steht auf niedrigen Bildschirmen neben statt über der Spalte. So bleiben darin acht Knöpfe mit 44 Pixeln, und die Teileauswahl behält ihre Breite.

### Neuladen, Zurück, Pause, Test

| Lage | Verhalten |
|---|---|
| Neuladen im Modus | Beide Tiere stehen wieder da, auch mitten im Zulaufen oder Umbauen |
| Neuladen nach der Geburt | Das Kind steht allein da |
| Zurück | Auswahl, Umbau, Zulaufen, Modus: immer eins zurück |
| Pause, Skelett, Bewegung | nur beim Umbauen eines Tieres |
| Geschwindigkeitstest | beendet den Modus und misst wie sonst ein Tier |

## Risks / Trade-offs

- Zwei Geometrien und ein zweiter Worker nur im Modus. Gemessen in „Performance“ ein Draw Call mehr und rund 10 % mehr Zeit je Bild; auf dem Fire-Tablet nicht gemessen.
- Kinder aus sehr verschiedenen Eltern sehen wild aus. Das ist gewollt.
- Alte Versionen des Spiels verlieren beim Überschreiben des aktuellen Tieres dessen Eltern; Einträge in „Meine Tiere“ behalten sie.
