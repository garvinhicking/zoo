# Design

## Context

Arten sind Daten: Rumpfmaße, Kopfgröße und -lage, Beine und zusätzliche Formen. Die Runden 1 bis 5 haben diese Werte nach Bildern verschoben. Zehn Arten blieben trotzdem am Ende. Diese Runde misst zuerst: die Verhältnisse des echten Tiers in der Seitenansicht und dieselben Verhältnisse am Modell.

## Messverfahren

`drawProfile` (`src/render/profile.ts`) zeichnet das Netz von der Seite auf der CPU. Daraus entsteht ein schwarzer Umriss auf Weiß mit 80 Pixeln je Meter. Gemessen werden Länge und Höhe des Umrisses, die dickste Stelle und ihre Lage, dazu die Kästen der Formen je Körperteil (Rumpf, Kopf, Ohr, Beine, Schwanz). Die Kästen enthalten nur Formen im Feld, keine Details: Zehen, Federn und dünne Beine fehlen darin. Der Kopfkasten enthält den Hals. Alle Längen in Metern des Modells.

## Maßtabelle

| Art | Verhältnis | Soll | vorher | nachher |
|---|---|---|---|---|
| Delfin | Rumpfhöhe : Gesamtlänge | 0,20 | 0,27 (1,24 : 4,60) | 0,19 (1,05 : 5,56) |
| Delfin | Umrisshöhe mit Flosse : Länge | 0,28 | 0,47 | 0,27 |
| Delfin | Lage der dicksten Stelle mit Flosse von vorn | 0,45 bis 0,55 | 0,60 | 0,56 |
| Eule | Umrisshöhe : Tiefe | 1,5 | 1,58 | 1,52 |
| Eule | Kopfbreite : Rumpfbreite | 0,9 bis 1,1 | 1,07 | 1,08 |
| Eule | Kopfkasten mit Hals : Gesamthöhe | 0,33 | 0,46 | 0,47 |
| Eule | Breite über beide Schenkel („Rock“) | unter Rumpfbreite 1,04 | 1,93 | 1,05 |
| Mensch | Kopfkasten mit Hals : Gesamthöhe | 0,2 (Kinderfigur) | 0,28 | 0,27 |
| Mensch | Fußgröße | lang wie der Unterarm | 1,2 | 1,45 |
| Mensch | Tiefe des Maulspalts von vorn (aus den Maßen der Formen, etwa) | wenige Zentimeter | 0,15, quer durchs Gesicht | 0,04 |
| Greif | Flügeloberkante über dem Boden | über dem Kopf | 3,14 (Kopf 3,13) | 3,35 (Kopf 3,08) |
| Greif | Schwanz hinter dem Körper, Länge nach hinten | sichtbar, etwa 0,5 Rumpflängen | 0,48, hängt am Bein | 1,46 |
| Nilpferd | Ohrhöhe : Kopfhöhe | 0,15 bis 0,2 | 0,45 (0,60 : 1,34) | 0,20 (0,27 : 1,34) |
| Nilpferd | Rumpfhöhe : Rumpflänge | 0,55 | 0,51 | 0,54 |
| Nilpferd | Bauch über dem Boden | 0,1 bis 0,15 der Rumpfhöhe | 0,23 m | 0,13 m |
| Nilpferd | Kopflänge : Rumpflänge | 0,5 bis 0,6 | 0,61 | 0,60 |
| Affe | Scheitel über dem Boden | etwa Rumpflänge × 1,5 | 3,59 | 3,26 |
| Affe | Rumpfbreite | schmal | 1,04 | 0,92 |
| Affe | Hinterbein, Tiefe des Kastens (gehockt) | über 0,8 | 0,60 | 0,88 |
| Katze | Rumpflänge : Rumpfhöhe | 2,2 | 2,64 | 2,23 |
| Katze | Ohrhöhe : Kopfhöhe | 0,35 bis 0,4 | 0,31 | 0,38 |
| Katze | Abstand der Ohren außen : Kopfbreite | 1,1 bis 1,2 | 1,11 | 1,17 |
| Katze | Beinlänge vorn / hinten | kürzer als Rumpflänge / 2 | 1,37 / 1,48 | 1,24 / 1,35 |
| Triceratops | Kopf mit Schild : Gesamtlänge | 0,33 | 0,34 | 0,34 |
| Triceratops | Höhe des Kopfs mit Schild | etwa Schädellänge | 1,56 | 1,72 |
| Triceratops | höchste Stelle des Umrisses, Lage von vorn | am Schild, 0,3 bis 0,4 | 0,64 (Hüfte, 2,26) | 0,37 (Schild, 2,80) |
| Hummer | Panzerlänge : Panzerhöhe | 2,5 | 1,84 | 2,37 |
| Hummer | Dicke des Scherenarms (Kasten) | dünn | 0,52 | 0,36 |
| Hase | Rumpflänge : Rumpfhöhe | 1,6 | 2,03 | 1,67 |
| Hase | Hinterbein : Vorderbein (Höhe der Kästen) | über 1,5 | 1,36 | 1,70 |
| Hase | Tiefe des Schenkels | über 1,0 | 0,84 | 1,09 |

Zwei Werte bleiben neben dem Soll: Der Kopfkasten von Eule und Mensch enthält den Hals und ist deshalb größer als der Kopf selbst. An der Kopfgröße beider Arten hat sich wenig geändert; bei der Eule ist das Soll von einem Drittel am Kasten nicht nachgewiesen.

## Entscheidungen

**Form kippen statt stapeln (`EllipsoidDef.pitch`).** Das Nackenschild des Triceratops ist ein flaches Ellipsoid, das um 32° nach hinten kippt. Bisher ging das nur über gestapelte Kugeln. `pitch` wirkt zusätzlich zur Neigung des Körperteils; ohne Angabe bleibt alles bitgleich.

**Geschlossene Pfote als gemeinsame Bauform.** `FootOptions.closed` baut `paw` und `longPaw` aus vier kurzen, dicken Zehen ohne Krallen. Katze, Hase und Tiger setzen es. Die Krallenfinger blieben bei Hund, Fuchs, Bär und den anderen, weil sie dort passen.

**Mund des Menschen (`lipMouth`).** Das Maul `muzzle` baute eine Schnauze und schnitt den Spalt 15 cm tief quer durch das Gesicht; der Bart verdeckte das. Der Anker des Mauls lag tief im Kopf. Jetzt liegt er nahe der Haut (`mouth: [0, -0.18, 0.31]`), der Spalt ist 4 cm tief, und die Mundlinie ist eine Reihe von 13 flachen `stud`-Marken in Lippenfarbe, die ein Lächeln bilden. Lippen als Formen verschmierten in „Performance“ zu einem dunklen Fleck. Oberlippe und Kinn sind Kapseln, weil Schnurrhaare und Bärte anderer Arten an der ersten Kapsel von Schnauze und Kiefer wachsen.

**Kein Bart.** Haare ohne `fine` färben die Haut unter sich. In „Performance“ wird die Farbe je Ecke gemischt: Aus Bart und dichten Brauen wurden braune Flecken. Die Brauen sind jetzt `fine`, der Bart entfällt. Ein kurzer Kinnbart wurde versucht: Er wächst unter dem Kinn am Hemdkragen und ist von vorn nicht zu sehen. Folge: „Vollbart“ fehlt in der Auswahl der Gesichtshaare (siehe `docs/zu-pruefen.md`).

**Bündiger Unterkiefer des Nilpferds.** Die „Tasche“ kam nicht von der Bewegung, sondern von der runden Oberseite des Kieferellipsoids, die an der Schnittebene eine Rille ließ. Die Kieferplatten liegen jetzt mit ihrer breitesten Stelle in der Maulspalte.

**Federohr als Detail.** Der Ohrstil `tuft` (Eule, jetzt auch Greif) ist eine kleine Wurzel im Feld und zwei spitze `limb`-Federn. Als Form wurde er zum Knubbel.

**Eule ohne Rock.** Die Kante am Bauch waren die Schenkel mit `thick` 1,7. Mit 0,85 ist der Körper ein Ei. Brust und Bauch sind gleich breit: Ist der Bauch breiter, versinken die Flügel.

**Affe bleibt Zweibeiner.** Die Spielregeln (Haltung, Arme, Hände) hängen an `stance: 2`. Der Affe beugt sich mit `upright: 36` vor, die Hinterbeine sind gehockt, die Hände erreichen den Boden.

**Schere mit Spalt.** Die Finger von `pincer` liegen übereinander und etwas auseinander; der Spalt ist von der Seite und von oben zu sehen. Die Schere bleibt am Boden und hat Größe 2,4.

## Nicht übernommen

- Scherengröße 2,6: Die Schere verdeckte im Teilebild das Maul (`pictures.mjs`: „the part is hidden“). Es bleibt bei 2,4.
- Kurzer Kinnbart des Menschen, siehe oben.
- Ohrstil `cat` (Formen im Feld) für die Katze: wurde zum Klumpen, es bleibt bei `triangle`, größer.
- Brust der Eule 0,56 breit mit Flügeln der Größe 1,4: Das Porträt der Galerie zeigte das Tier dann zu klein (Test „no species is cut off“). Brust 0,52, Flügel 1,3.
- Versetzte Ohren des Hasen: Ohren sind gespiegelt, von der Seite decken sie sich weiter.

## Risiken

- Der Anker des Menschenmauls liegt 11 cm weiter vorn. Schnauzen anderer Arten am Menschenkopf stehen entsprechend weiter vor.
- Ohne den Bart des Menschen gibt es eine Wahl weniger bei den Gesichtshaaren.
- Das Gesicht des Menschen bleibt einfach: große Nase, Mund als Punktreihe aus der Nähe.
