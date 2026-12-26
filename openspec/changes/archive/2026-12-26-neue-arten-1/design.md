# Design: Neue Arten, Gruppe 1

## Maße: echtes Tier, Modell, Ergebnis

Gemessen am schwarzen Umriss von der Seite und an den Körperstellen des Netzes (Meter im Spiel; es zählen die Verhältnisse). Erste Fassung, dann Umbau, dann erneute Messung.

| Art | Maß des echten Tiers | erste Fassung | jetzt |
|---|---|---|---|
| Erdmännchen | steht aufrecht, Höhe etwa 1,5 × Tiefe mit Schwanz; Kopf etwa ein Fünftel der Höhe; Schwanz dünn, so lang wie der Rumpf, stützt | Kopf ein Sechstel, Augenflecken kaum zu sehen | H/L 1,48; Kopf 0,97 von 3,37 hoch; Schwanz liegt als Stütze am Boden; Flecken größer |
| Wombat | Walze, Länge etwa 2,3 × Höhe; Beine höchstens ein Viertel der Höhe sichtbar; Kopf so breit wie hoch; Ohren klein | Ohren unsichtbar, rosa Mundspalt | L/H 2,27; Rumpf 1,38 hoch auf 0,26 freiem Bein; Kopf 1,16 × 1,16; Ohren 0,47 hoch |
| Wolf | Schulterhöhe etwa 0,65 × Länge mit hängendem Schwanz; Kopf unter der Rückenlinie getragen; breiter Kopf, Brust tiefer als beim Hund; Schwanz hängt gerade | dürr (Rumpf 0,9 breit), Schwanz stand ab, Krause wie Stacheln | H/L 0,68; Kopf 1,0 breit (Hund 0,76), Rumpf 1,0 breit und 1,36 tief (Hund 0,88 und 1,24); Kopfgelenk 0,29 tiefer als beim Hund; Schwanz 1,45 lang nach unten |
| Koala | gedrungen, Kopf fast so groß wie der Rumpf hoch; Ohren je halb so hoch wie der Kopf, stehen seitlich weit ab; Nase etwa ein Drittel der Kopfhöhe; kein Schwanz | stand als heller, hoher Bär auf zwei Beinen, Ohren dünne Scheiben | auf vier Beinen, L/H 1,38; Kopf 1,18 hoch bei Rumpf 1,23; Ohr 0,72 hoch, Breite über beide Ohren 1,74 bei Kopfbreite 1,0; Nase 0,34 hoch |
| Ente | Stockente: Rumpf wie ein Boot, etwa doppelt so lang wie hoch; Schnabel so lang wie der Kopf, flach und breit; Beine kurz und weit hinten | passte | Rumpf 2,29 × 1,18; Beine 0,87 hoch, hinter der Mitte; Schnabel breiter als hoch |
| Krake | Mantel etwa ein Viertel bis ein Drittel der Gesamtlänge, größer als der Rest des Körpers; Arme mehrfach so lang wie der Mantel breit | passte | Mantel 2,08 hoch und 1,64 lang bei 4,19 Gesamtlänge; acht Arme |
| Schlange | Länge mindestens 15 × Dicke; Kopf kaum breiter als der Hals; liegt in Windungen | Hals zu flach, Kopf zu klein | Umriss 6,2 lang bei 0,48 Dicke (13 ×, gestreckt entlang der Windungen mehr); Kopf 0,46 breit; Kopf 1,7 hoch getragen |
| Eisbär | Länge etwa 1,9 × Schulterhöhe; Hals lang, Kopf klein und schmal; Kruppe höher als die Schultern; sehr große Tatzen | Beinfell wie Stacheln, schwere dunkle Lippen | L/H 1,91; Kopf reicht 1,42 vor die Brust (Bär 0,94); Kruppe 2,6, Schultern etwa 2,2; Ohren 0,24 (Bär 0,34) |

## Krake: acht Arme auf die Körperstellen verteilt

| Körperstelle | Arme | Wirkung an einem anderen Tier |
|---|---|---|
| vier Beine | je ein tragender Arm (`tentacleLeg`), als schlankes Bein gebaut | läuft auf Fangarmen; fremde Füße werden daran zu Details |
| vier Füße | eingerollte Spitze mit Saugnäpfen (`tentacleFoot`) | passt an jedes Bein |
| Schwanz | zwei Arme, die nach hinten schleppen (`chainTail` mit zwei Strängen) | zwei Fangarme als Schwanz |
| Mund | zwei kurze, eingerollte Arme vor dem Mund (`mouthArms`), ohne Kiefer und ohne Zunge | Bart aus Fangarmen |
| Nase | Trichter | kleiner Stutzen |
| Kopf | trägt den Mantel; der Rumpf ist nur die kleine Mitte, aus der die Arme wachsen | großer Mantelkopf |

Höchstens vier Beine tragen, wie überall. Die vier übrigen Arme sind bewegte Zier: Der Schwanz schwingt als Kette, die Mundarme rollen sich wie andere Münder ohne Kiefer.

## Schlange: Leib ohne Beine an Land

- Bisher waren Leiber ohne Beine Fische (`swims`). Ohne Beine und ohne `swims` legt `buildSkeleton` den Körper bereits auf den Boden, und die Bewegung nutzt das vorhandene Kriechen. Dafür war keine Änderung nötig.
- Brust, Bauch und Po sind je eine halbe Windung desselben Schlauchs (`snakeBody`). Jedes Stück beginnt und endet in der Mitte, deshalb passt jedes einzeln an fremde Nachbarn. Der Bauch liegt 0,1 höher, weil sein Ursprung im Skelett 0,1 tiefer hängt.
- Bekommt die Schlange Beine, steht sie wie jedes Tier auf ihnen. Ihr eigenes „Bein“ ist ein leeres Teil, ihr „Fuß“ ein runder Schuppenstumpf, damit die Auswahl an jedem Bein etwas zeigt.
- Trägt ein anderes Tier den Schlangenleib, sitzen dessen Beine an `legX` der Schlange und tragen den Schlauch.
- Flügel an der liegenden Schlange liegen als Klumpen am Boden. Das bleibt so und steht in `docs/zu-pruefen.md`.

## Wiederverwendung für die folgenden Gruppen

- `chainTail`: jede Kette aus Stücken, auch für Skorpion, Seepferdchen, Qualle (mehrere Stränge), Rochen.
- `tentacleLeg`, `mouthArms`: Qualle, Schnecke (Fühler am Mund).
- `flatBill`: Schwan, Schnabeltier, Pelikan (mit `length`, `width`). `ballEar`: Roter Panda, Hamster. `ovalNose`: Tapir, Wombatverwandte.
- `snakeBody`: Schnecke, Robbe und Walross (liegender Leib ohne Hinterbeine) als Ausgangspunkt.
- Ablage: je Gruppe `arrivalsN.ts`, Haare und Zungen gesammelt in `arrivalExtras.ts`, Kennungen in `ARRIVAL_IDS`.

## Entscheidungen

- Der Koala steht auf vier Beinen. Sitzend am Ast wäre er typischer, aber ohne Ast kippt die aufrechte Fassung zum „kleinen Bären“.
- Der Koala hat keine Zunge, weil sein Mund unter der Nase verborgen liegt und das Bild der Auswahl leer bliebe.
- Schwanzstücke ohne Form richten sich nach dem nächsten Gelenk. Keine vorhandene Art hat solche Stücke (geprüft), gespeicherte Haltungen und Fixtures bleiben gleich.
- `tests/species.test.ts` erwartet für die Schlange null Beine statt der Zahl aus `stance`: Ein Landtier ohne Beine gab es bisher nicht.

## Engstellen auf dem Weg zu 112 Arten

Stand mit 58 Arten, hochgerechnet auf 112:

| Stelle | heute | bei 112 | Urteil |
|---|---|---|---|
| Bilder der Teileauswahl, größtes Blatt (`feet.webp`) | 137 KB bei Grenze 150 KB im Test | etwa 260 KB | **wird zuerst eng**, schon mit Gruppe 2 |
| Bilder der Teileauswahl, Summe | 1,6 MB bei Grenze 2,0 MB | etwa 3,1 MB | reißt mit Gruppe 3 oder 4 |
| Blatthöhe | bis 1408 Pixel | bis etwa 2800 Pixel | unter 4096, unkritisch |
| Teileauswahl beim Wischen | 58 Bilder in einer Reihe | 112 | zu lang zum Durchwischen; braucht Gruppen oder Sprungmarken |
| Tierliste | 58 Einträge, vier Sortierungen | 112 | Gruppen tragen; eine Suche wäre hilfreich |
| Paket | `index.js` 1012 KB (293 KB gepackt), Worker 239 KB | je etwa +2 KB pro Art, zweimal enthalten | unkritisch |
| Modellübersicht | baut jedes Tier, 0,1 bis 0,4 s je Tier in hoher Qualität | etwa 25 s für alle | Warteschlange vorhanden; Vorschaubilder wären besser |
| Testdauer | 13 s für 673 Tests | etwa 25 s | unkritisch; Stichprobe der Mischungen bleibt bei 1024 und deckt dann weniger Paare ab |
| Dreiecksbudget | Wolf 14 163, Eisbär 13 556 von 15 000 auf Stufe 5 | – | Arten mit viel Fell liegen knapp; Mischungen im Test bleiben darunter |

Nichts davon wurde in diesem Change geändert. Vorschlag: vor Gruppe 2 die Grenzen der Bildblätter sachlich neu festlegen (Blätter teilen oder je Körperstelle erst beim Öffnen laden) und die Teileauswahl nach Gruppen gliedern.
