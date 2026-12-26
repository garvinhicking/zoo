# Design

## Context

Flügel werden gespreizt in drei Dritteln an den Knochen Arm, Hand und Spitze gebaut und für die Ruhe gefaltet. Bisher war die Fläche eben, die Vorderkante ein sichtbares Rohr und der Umriss an Wurzel und Spitze eckig. Köpfe, Rümpfe und Schwänze sind Formen im Feld; dünne Teile zerfallen im groben Netz von „Performance“.

## Entscheidungen

**Federflügel in der gemeinsamen Bauform runden statt je Art.** `OUTLINES.feathers` und `short` bekommen eine gerundete Wurzel (`rounded`) und eine Vorderkante, die zur Spitze zurückläuft. Die Fläche ist entlang der Flügeltiefe gewölbt (`CAMBER`), Schwungfedern hängen leicht, Deckfedern liegen auf. Schwungfedern sind in der Länge gestaffelt. Das Rohr an der Vorderkante bleibt nur bei Lederflügeln (Drache): Bei Federn wirkte es als Gestänge. Die gefaltete Spitze dreht nur noch wenig (`TIP_TURN`), dadurch liegt der Flügel als runder Schild am Körper. Alternative war, nur einzelne Arten umzustellen; dann blieben Huhn, Pfau, Flamingo und Strauß eckig. Alle acht Arten mit Federflügeln wurden in beiden Modi, in Ruhe und im Flug angesehen.

**Weißer Pegasus.** Sehr helle Flügel (alle Farbkanäle über 232) dunkeln jede zweite Feder nur um 2,5 % statt 10 % ab. Die dem Licht abgewandte Fläche bleibt hellgrau; das ist Beleuchtung, keine Farbe.

**Lippenrand als Angabe des Mauls.** Der rosa Rand eines geschlossenen Mauls kommt vom Lippenrand `rim` im Feld. `JawDef.lip` (Vorgabe 1) skaliert ihn; `mesh/field.ts` multipliziert nur einmal je Körper. Zebra und Pinguin setzen −0,5, also keinen Rand. Alle Arten ohne Angabe bleiben bitgleich.

**Dünne Teile als Details.** Schnabel des Pinguins (`slimBeak`), Fadenschwanz der Maus (`thread`), Scheibenohr der Maus (`saucer`) und Flosse des Pinguins sind `limb`-Details an einer kurzen Wurzel im Feld. Als Formen im Feld wurden sie in „Performance“ zu Würsten oder Stufen, oder das rote Maulinnere schaute durch.

**Pferdeohren.** Die Ohren von `horseHead` saßen so dicht an der Mitte, dass ihre Wurzeln im groben Netz verschmolzen. Der Anker liegt jetzt weiter außen und tiefer. Hase und Fuchs wurden von vorn und schräg vorn geprüft: zwei getrennte Ohren, kein Mangel.

**Zehn Arten.** Geändert wurden Rumpfmaße, Kopfgröße und -lage, Hals und zusätzliche Formen, nicht einzelne Feinwerte. Das Nashorn wechselt von der Oberfläche `folds` zu `skin` mit vier dunklen Faltenbändern als Details; die feinen Falten überall ließen es wie einen Bären im Fell wirken. Das Hemd des Menschen ist `soft` statt `smooth`, weil es wie Lack glänzte. Die Schere des Hummers bleibt, wie sie war: Höher getragen verdeckte sie Gesicht und Brust, auch in den Teilebildern.

**Freundlicher Schmetterling, massiges Nilpferd (Nachbesserung nach dem Review).** Der Kopf des Schmetterlings war glatt und schwarz mit großen Augen und wirkte aus der Nähe unheimlich; er trägt jetzt braunen Flaum und kleine dunkle Augen mit `glint`, einem weißen Fleck als Geometrie, weil der Glanz des Lichts in „Performance“ fehlt. Die Schnauze des Nilpferds war mit `width` 1,45 schmal geworden; sie hat wieder 1,85, und `heavy` setzt ein hohes, stumpfes Ende davor.

## Nicht übernommen

- Ohren von Hase und Fuchs: kein Verschmelzen, siehe oben.
- Höher getragene Scheren des Hummers: versucht und zurückgenommen.
- Stärker zurückgelegte Flügel des Adlers (`back` 20): schöner, aber der Flügelknochen folgt dann beim Ziehen dem Finger nicht mehr (Test `wingLeft follows the finger`); es bleibt bei 8.
- Schlanker Delfinrumpf mit kurzer Spanne: Der kürzere Rumpf ließ in Mischungen mehr falsche Farbflächen im 2D-Modus entstehen (Grenze 0,4 %); der Rumpf ist deshalb etwas länger als zunächst gebaut.

## Risiken

- Die Prüfung der falschen Farbflächen im 2D-Modus liegt bei 0,398 % von erlaubten 0,4 % (vorher 0,384 %). Jede weitere Formänderung an Arten, die in den geprüften Mischungen vorkommen, kann sie reißen.
- `tests/posture.test.ts` „wild pulling“ startet mit eigenem Startwert, weil gerundet gespeicherte Haltungen bei einzelnen Zufallsfolgen schon vorher über der Grenze lagen (siehe `docs/zu-pruefen.md`).
