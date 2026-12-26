## ADDED Requirements

### Requirement: Regeln aus der sechsten Qualitätsrunde
Das Projektwissen MUST festhalten, wie eine Art nach Maß umgebaut wird und welche Regeln für Münder, Pfoten, gekippte Formen und Details aus der sechsten Runde gelten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change die Gestalt einer Art ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Erst messen | Vor dem Umbau die Verhältnisse des Vorbilds in der Seitenansicht aufschreiben (Rumpfhöhe zu Länge, Kopf, Hals, Beine, dickste Stelle, Ohren) und dieselben am Modell messen, danach wieder. Die Maßtabelle steht im Design des Changes |
| Umriss messen | `drawProfile` (`src/render/profile.ts`) zeichnet das Netz von der Seite auf der CPU. Als schwarzer Umriss mit fester Pixelzahl je Meter lassen sich Länge, Höhe und dickste Stelle zählen. Kästen der Formen je Körperteil enthalten keine Details (Zehen, Federn, dünne Beine), der Kopfkasten enthält den Hals |
| Gekippte Form | `EllipsoidDef.pitch` (Grad) kippt ein Ellipsoid zusätzlich zur Neigung seines Körperteils nach hinten (`placeShape` in `skeleton/build.ts`). Nackenschild des Triceratops: flaches Ellipsoid, 32° |
| Randzacken | Die Zacken am Schild sind `ball`-Details (`frillRim`), keine Formen: Im Feld verschmelzen sie mit dem Schild |
| Geschlossene Pfote | `FootOptions.closed` in `build/feet.ts` baut `paw` und `longPaw` aus vier kurzen, dicken Zehen ohne Krallen (Katze, Hase, Tiger). Krallenfinger wirken an kleinen runden Tieren wie Hände |
| Anker des Mauls | `HeadDef.anchors.mouth` muss nahe der Haut liegen. Liegt er tief im Kopf, schneidet der Maulspalt vom Gelenk bis zur Haut quer durch das Gesicht, und kleine Mundformen bleiben unsichtbar im Kopf. Beim Menschen lag er 22 cm unter der Haut; Änderungen an den Formen des Mundes zeigten deshalb keine Wirkung |
| Mund des Menschen | `lipMouth` in `build/head.ts`: kurzer Spalt, Mundlinie als Reihe flacher `stud`-Marken in Lippenfarbe, die sich selbst an die Haut legen. Lippen als Formen verschmieren in „Performance“ zu einem dunklen Fleck |
| Kapseln für fremde Haare | Schnurrhaare (`snout`, `lip`) wachsen an der ersten Kapsel am Knochen `mouth.snout`, Bärte (`chin`) an der ersten Kapsel am Kiefer (`mesh/hair.ts`). Ein Mund nur aus Ellipsoiden trägt keine Haare anderer Arten. Der Test `every form of hairFace sits on every kind of body` prüft nur eine Stichprobe von Paarungen; sie verschiebt sich, wenn eine Art ihre Gesichtshaare verliert |
| Bartwurzeln im Hals | Eine Haarwurzel, die mehr als 3 cm tief im Feld von Kopf und Hals liegt, wird verworfen. Ein dicker Hals unter einem kurzen Kinn lässt deshalb keinen Bart wachsen (Mensch: Hals 0,16 statt 0,2) |
| Haare färben die Haut | Haare ohne `fine` färben die Haut unter sich. In „Performance“ wird diese Farbe je Ecke gemischt und ergibt Flecken (Bart und Brauen des Menschen). Brauen als `fine` bauen; der Mensch trägt keinen Bart |
| Zunge und Teilebild | Reicht die Zunge beim Lecken nicht aus dem Maul, meldet `pictures.mjs` „the part is hidden“ (Mensch: `reach` 0,1) |
| Schweres Maul bündig | Bei `heavy` liegen die Kieferplatten mit ihrer breitesten Stelle in der Maulspalte. Die „Tasche“ unter dem Maul des Nilpferds war die runde Oberseite des Kieferellipsoids an der Schnittebene, nicht die Bewegung |
| Federohr | Ohrstil `tuft` (Eule, Greif): kleine Wurzel im Feld und zwei spitze `limb`-Federn. Als Form im Feld wurde es zum Knubbel |
| Rock der Eule | Die Kante am Bauch der Eule waren die Schenkel (`thick` 1,7). Ist der Bauch breiter als die Brust, versinken die Flügel im Körper |
| Porträt der Galerie | Das Porträt hält Abstand zu allem, was zur Kamera zeigt, auch zu gespreizt gebauten Flügeln. Ein kurzer, breiter Körper mit großen Flügeln erscheint darin klein (`tests/gallery.test.ts`, Untergrenze 0,8); bei der Eule halfen Brustbreite 0,52 und Flügelgröße 1,3 |
| Aufgestellte Flügel | Der sechste Wert von `wings(...)` legt auch aufgestellte Flügel (`raised`) zurück; Vorgabe 48 für Federn, 30 für Leder wie bisher. Der Greif nimmt 34, damit die Flügel über der Schulter stehen und den Löwenleib frei lassen |
| Schere | Die Finger von `pincer` liegen übereinander und etwas auseinander. Ab Größe 2,6 verdeckt die Schere des Hummers im Teilebild das Maul; es bleibt bei 2,4 |
| Aufgefächerte Zusatzbeine | `idleLegs` nimmt je Hüfte einen dritten Wert für den Fächer nach vorn oder hinten |
| Affe | Bleibt `stance: 2`, weil Arme und Hände daran hängen. `upright: 36` und gehockte Hinterbeine bringen die Hände an den Boden |
| Sohle am Anschlag | `soleOf` begrenzt die Sohle auf 0,5 m nach vorn. Der Fuß des Menschen (Größe 1,45) erreicht das gestreckt; `tests/feet.test.ts` misst die Wirkung der Länge deshalb von kurz nach natürlich |
| Umgebungsvariable `MODE` | In der Shell des Agenten ist `MODE` gesetzt und leer. Eigene Skripte brauchen einen anderen Namen |
| `photo.mjs` und Kopfbilder | Mehrere Aufträge mit Zoom `head` in einem Aufruf im Modus „Performance“ brechen mit einem Fehler in `syncMotion` ab, auch mit dem Stand vor dieser Runde. Je Auftrag ein Aufruf geht |
| Blinzeln im Bild | Ein Kopfbild kann ein Blinzeln treffen; das Auge wirkt dann wie zugeklebt. Vor einer Wertung ein zweites Bild machen |
