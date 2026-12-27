## Context

Stand vor dem Change: 90 Arten, elf Gruppen (Build 106). Die Arten sind Daten in `src/catalog/`, die Haut ist ein Abstandsfeld aus Formen, dünne Dinge sind Details. Aus Gruppe 5 galten von Anfang an: nackte Haut neben Fell bekommt ein kleines `fade`; Zeichnungen und Bänder nie aus vielen Noppen; dünne Formen aus Haut werden in „Performance“ auf Gitterweite verdickt und verschmelzen; flache Schwänze sind von der Seite ein Strich.

## Goals / Non-Goals

**Goals:** Jede der acht Arten ist an Umriss und Kopf auf einen Blick erkennbar, in beiden Modi, im 2D-Modus und im Pausenbild. Ihre Teile funktionieren an fremden Körpern, in der Zucht, in der Kartoffel-Werkstatt und mit allen Bewegungen. Die 90 alten Arten bleiben unverändert, das Budget von 15.000 Dreiecken in „Performance“ hält auch in Stufe 5.

**Non-Goals:** Keine neuen Bewegungen (das Gürteltier rollt wie jedes Tier, kugelt sich aber nicht ein; das Stinktier hebt den Schwanz nicht eigens zur Warnung). Kein Rad schlagen des Truthahns auf Wunsch: das Rad steht immer.

## Decisions

### Die Arten

| Art | Erkennungsmerkmal | Gebaut als |
|---|---|---|
| Truthahn | Rad, kahler blauer Kopf mit roten Lappen | `fanTail`: 15 Federn als Trichter, jede aus drei `sheet` (Feder, dunkle Binde, heller Saum); Kopf mit Oberfläche `turkeyHead` (`fade` 0,08); `wattles`: Zapfen (`limb`), Kehllappen (Blatt), vier Warzen (`ball`); Brustbart als Haar |
| Tukan | riesiger bunter Schnabel, schwarz, helle Kehle | `toucanBeak`: nur die Wurzel ist Haut, beide Hälften geschlossene `limb`, Grat, Band und Spitze als Kappen darüber; Kehle und Augenring als Formen unter der Haut mit `fade` 0,06 und 0,04; Kletterfuß |
| Schnabeltier | breiter flacher Schnabel, Kelle, Schwimmhäute | `leatherBill`: zwei flache Blätter mit Stirnschild und Nasenlöchern; `paddleTail` mit `thick: 2.4` und `scales: false` (behaart, glatt); `webPaw` |
| Axolotl | rosa, breiter lächelnder Kopf, je drei Kiemenbüschel, Flossensaum | `gills` als Ohren (je drei Stiele aus `limb` mit gezacktem `sheet`), damit jedes Tier sie tragen kann; `finTail`: `chainTail` mit Saum oben und unten, der den Knochen folgt; `wideMouth` |
| Walross | massig, lange Stoßzähne, Schnurrbart, Flossen | Bau der Robbe, größer und schwerer; `longTusks`: zwei runde `limb` am Maul; helles Schnauzenpolster (`fade` 0,08); Schnurrbart als feines Haar (`fine`, fünf Spalten) |
| Ameisenbär | sehr lange Röhrenschnauze, lange Zunge, buschiger Schwanz, Schulterstreifen | `tubeMuzzle`: Wurzel als Haut, Röhre und kleiner Unterkiefer als `limb`, Gelenk bei 72 % der Länge, dunkle Spitze als `ball`; Keil und weiße Linie als Formen unter der Haut; Schwanzfahne als ein dichter, hängender Haarwuchs; Zunge `flick` mit Reichweite 0,5 |
| Gürteltier | Panzer mit Bändern, spitze Schnauze, lange Ohren | Panzer als Ellipsoid in `armadilloShell` (Schuppen, `fade` 0,06) über weicher Haut; `shellBands`: neun dunkle Röhrenbögen, halb in der Haut; Stirnschild; Schwanz mit `ringsAlong` |
| Stinktier | schwarz, zwei weiße Rückenstreifen, großer buschiger Schwanz | Streifen als zwei Kapseln in `skunkWhite` (`fade` 0,07) entlang des Rückens, Kappe und Blesse als Formen unter der Haut; `chainTail`, der sich über den Rücken wölbt, mit langem Haar und weißer Spitze |

### Nachbesserungen nach dem Ansehen

| Art | Erste Fassung | Jetzt |
|---|---|---|
| Tukan | Schnabel dünn und kurz, Körper steil und lang | Schnabel Länge 0,98, Höhe 2,2-fach; `upright` 28, Rumpf kürzer |
| Schnabeltier | Schnabel von der Seite ein Strich | Blätter dicker (bis 0,42 der Breite), Kelle mit `thick: 2.4` |
| Axolotl | Kiemen zu klein | Größe 1,5 |
| Ameisenbär | Schwanzhaar wie ein Kamm, Streifen zu breit; Nase aus Haut verschwand als eigene Insel | ein dichter hängender Wuchs, schmale Linie; dunkle Spitze als `ball`, Nase nur als Nasenlöcher |
| Gürteltier | Panzer hob sich kaum ab, Ohren verschmolzen in „Performance“ | dunklerer Panzer, neun dickere Bänder, Ohren weiter auseinander |
| Stinktier | Blesse aus Noppen stand als Stacheln ab | Blesse als schmale Form unter der Haut |
| Tukan | `t ** 2.6` mit negativem `t` gab `NaN` im Band an der Schnabelwurzel | `Math.max(0, t)`; Test auf endliche Punkte in beiden Modi |

### Maße

Gemessen am gebauten Netz in „Hohe Qualität“ (Breite × Höhe × Länge in Metern des Spiels, Schwanz und Schnabel eingeschlossen):

| Art | Echtes Tier | Modell |
|---|---|---|
| Truthahn | Rad etwa so hoch wie der Rücken über dem Boden | Höhe 3,05, Brust bei 1,73 |
| Tukan | Schnabel etwa ein Drittel der Gesamtlänge | Schnabel 1,27 von 3,55 (36 %) |
| Schnabeltier | Länge zu Höhe etwa 4 : 1 | 5,09 : 1,39 (3,7 : 1) |
| Axolotl | Länge zu Höhe etwa 4 : 1, Kopf breiter als hoch | 5,14 : 1,58 (3,3 : 1) |
| Walross | deutlich schwerer als eine Robbe | 2,23 × 2,13 × 5,13 gegen 1,79 × 1,78 × 4,80 |
| Ameisenbär | Schnauze länger als der Schädel, Schwanz ein Drittel bis die Hälfte | 1,34 vor dem Kopfgelenk, 2,66 hinter dem Becken von 6,69 |
| Gürteltier | niedrig, Länge zu Höhe etwa 3 : 1 | 4,97 : 1,69 |
| Stinktier | Schwanz so hoch wie der Körper lang | Höhe 3,19 bei Länge 4,32 |

### Einordnung in `QUALITY_ORDER`

Nach den Bildern in „Performance“: Walross hinter der Robbe, Stinktier hinter dem Biber, Axolotl hinter dem Leoparden, Ameisenbär hinter dem Elch, Schnabeltier hinter der Ziege, Gürteltier hinter der Fledermaus, Tukan hinter dem Clownfisch, Truthahn hinter dem Pinguin (sein Schnabel wird im groben Gitter klobig).

### Budget

Dreiecke in „Performance“, Stufe 1 bis 5, und in „Hohe Qualität“:

| Art | Stufe 1 | Stufe 5 | Hohe Qualität |
|---|---|---|---|
| Truthahn | 5.024 | 6.744 | 30.410 |
| Tukan | 4.288 | 5.616 | 23.028 |
| Schnabeltier | 4.540 | 6.376 | 31.548 |
| Axolotl | 4.904 | 6.836 | 32.144 |
| Walross | 4.670 | 7.414 | 41.954 |
| Ameisenbär | 8.532 | 11.416 | 67.691 |
| Gürteltier | 7.024 | 9.704 | 36.076 |
| Stinktier | 6.829 | 9.381 | 53.014 |

Alle fünf Stufen ergeben bei jeder Art ein zusammenhängendes Netz. Acht Kinder aus `breed()` liegen bei 5.528 bis 10.439 Dreiecken in Stufe 5.

### Gemeinsamer Code

- `paddleTail`: `thick` (Dicke der Kelle, Standard 1) und `scales` (Schuppenlinien, Standard an). Der Biber bleibt bitgleich.
- `tubeMuzzle` legt eine kleine Kapsel am Kiefer in die Wurzel: ohne Haut am Kieferknochen hat ein Tier keinen Punkt für Gesichtshaare (`spotsOf`).
- `tools/agent/pictures/views.ts`: Truthahn, Tukan, Schnabeltier, Axolotl und Ameisenbär zeigen die Nase zusammen mit dem Maul.

### Offene Tests

Drei Tests sind mit 98 Arten rot. Keiner wurde gelockert, kein Startwert geändert.

1. `tests/motion.test.ts`, „feet do not slip while an animal moves: race“ auf Trittsteinen: „mixture 3 hovers 0,2646 < 0,26“. Die Zufallsmischungen hängen von der Zahl der Arten ab und sind deshalb neu gewürfelt. Mischung 3 trägt vorn rechts ein Eisbärbein mit Gürteltierfuß; mit dem Eisbärfuß und nur alten Arten schwebt sie 0,2643, die neuen Arten sind also nicht die Ursache. Ursache ist `restOn` (`src/scenery/terrain.ts`): die Neigung einer Sohle kommt aus Mittelwerten, und überbrückt eine große Sohle zwei Trittsteine, hebt die Neigung ihre Mitte über den höchsten Boden unter ihr. Eine Behebung (Neigung verringern, bis die Mitte nicht höher liegt als bei waagerechter Sohle, zehn Zeilen) ist erprobt: 319 Mischungen aus den 90 alten Arten, sieben Gangarten, Trittsteine und Bergpfad (4.466 Fälle), größtes Schweben auf Steinen 0,2566 → 0,2484, 224 Fälle besser, keiner schlechter, größtes Einsinken unverändert 0,189, Bergpfad unverändert. Sie ist **nicht** eingebaut, weil sie die Fußhaltung aller Tiere auf Trittsteinen ändert: `tests/posture.test.ts` („moves exactly as before“) verlangt dann neue Prüfsummen für 20 von 112 Einträgen in `tests/fixtures/poses.json`. Das soll der Nutzer entscheiden.
2. `tests/potatoShare.test.ts`, „cannot be seen and is done once and for all“: „random 60/1 u: 0,065 < 0,05“. Auch diese Pläne würfeln aus allen Arten. Mit den Quellen vor dem Change (90 Arten) überschreiten 36 von 400 Zufallsplänen mit 60 Teilen die Grenze (größter Wert 0,102), mit 98 Arten 29 von 400 (0,119), darunter Pläne nur aus alten Arten. Das Runden in `compactPlan` summiert sich über Ketten von Teilen; die 20 Pläne des Tests lagen bisher zufällig darunter. Eine Behebung ändert, wie Kartoffel-Wesen im Link gerundet werden, und ist kein kleiner Eingriff.
3. `tests/pictures.test.ts`, „load quickly wherever somebody looks“: 271 KB statt höchstens 250 KB für die Füße ab dem Elefanten, ebenso Kopf (257 KB) und Augen (254 KB). Ein Fenster von 21 Arten reicht seit der Aufteilung der Säugetiere über zehn Stapel von Bildern; vor diesem Change lag es bei 245 KB, die Dateien der neuen Gruppe (Füße 19,6 KB, Symbole 7,3 KB) heben es über die Grenze, weil der Ameisenbär bei „Andere Säugetiere“ steht. Abhilfe wäre eine andere Aufteilung der Bilddateien oder des Ladens, nicht dieser Change.

## Risks / Trade-offs

- Der Schnabel des Truthahns und der Augenring des Tukans werden im groben Gitter größer als in „Hohe Qualität“ → als Schwäche vermerkt, Einordnung entsprechend.
- Der Tukan hat keine Zunge zur Auswahl: sie läge immer im geschlossenen Schnabel (`pictures.mjs`: „the part is hidden“). Eine fremde Zunge kann in seinem Schnabel sitzen, bleibt dort aber fast immer verborgen.
- Drei Tests bleiben rot (siehe „Offene Tests“) → in `docs/zu-pruefen.md` vermerkt.
