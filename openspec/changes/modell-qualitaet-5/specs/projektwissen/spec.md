## ADDED Requirements

### Requirement: Regeln aus der fünften Qualitätsrunde
Das Projektwissen MUST festhalten, wie Federflügel, Lippenrand und dünne Teile gebaut werden und welche Prüfungen auf Formänderungen empfindlich reagieren.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Flügel, Mäuler, Ohren oder Schwänze einer Art ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Umriss der Federflügel | `OUTLINES.feathers` und `short` in `build/wings.ts` sind über `rounded` an der Wurzel gerundet (`ROOT`), die Vorderkante läuft zur Spitze zurück. Der Umriss gilt für alle Arten mit Federflügeln; jede Änderung an allen acht Arten in beiden Modi, in Ruhe und im Flug ansehen |
| Wölbung | `CAMBER` wölbt die Fläche entlang der Flügeltiefe; Schwungfedern hängen um einen Anteil davon, Deckfedern liegen auf. Lederflügel bleiben eben |
| Gestänge | Das Rohr an der Vorderkante gibt es nur bei `leather`. An Federflügeln wirkte es als sichtbarer Rahmen |
| Faltung | `FAN` fächert die Federn je Drittel, `TIP_TURN` dreht die gefaltete Spitze nur wenig; so liegt der Flügel als runder Schild an. Die angehobene Faltung (Greif, Pegasus) bleibt bei 76° um Z: Bei 92° verdeckt der Körper die Flügel von vorn |
| `back` der Flügel | Der sechste Wert von `wings(...)` legt den gefalteten Flügel zurück. Über etwa 8 folgt der Flügelknochen des Adlers beim Ziehen dem Finger nicht mehr (Test `wingLeft follows the finger`) |
| Helle Flügel | Sind alle Farbkanäle über 232 (`pale`), dunkelt jede zweite Feder nur um 2,5 % ab. Die dem Licht abgewandte Seite bleibt trotzdem hellgrau; das ist die Beleuchtung |
| Schwanzfächer | `fan` in `featherTail` ist ein gewölbtes Dach; `up` der Federn zeigt nach oben und außen. Mit falschem Vorzeichen stehen die Federn hochkant und erscheinen als dunkle Stäbe |
| Paddelflosse | Der Stil `flipper` ist ein gerundetes `limb` (schmale Wurzel, breiteste Stelle vor der Mitte, rundes Ende), keine Klinge mehr |
| Lippenrand | `JawDef.lip` (Vorgabe 1) skaliert den Lippenrand `rim` in `mesh/field.ts`; Werte ≤ 0 schalten den rosa Rand ab (Zebra, Pinguin). `beak`, `slimBeak` und `softMouth` reichen `lip` durch |
| Roter Schnabel in „Performance“ | Beim Pinguin war nicht der Rand rot, sondern der zerrissene Unterschnabel ließ das Maulinnere durchscheinen. Dünne Schnäbel als `slimBeak` (Details) bauen |
| Schweres Maul | `MuzzleOptions.heavy` baut den Unterkiefer als eine breite Platte (Nilpferd) statt aus zwei Ästen und setzt ein hohes, stumpfes Schnauzenende vor das Maul. Die Masse der Schnauze kommt aus `width` (Nilpferd 1,85): Mit 1,45 wurde sie schmal und spitz wie bei einem Tapir |
| Glanzpunkt im Auge | `EyeDef.glint` setzt einen kleinen weißen Fleck knapp unter dem Lid auf das Auge (`mesh/details.ts`, `GLINT_TURN`, `GLINT_RISE`). Der Glanz des Lichts allein fehlt in „Performance“; dunkle Augen ohne Weiß wirken ohne ihn unheimlich. Liegt der Fleck zu hoch, verdeckt ihn das Lid |
| Insektenkopf | Ein glatter schwarzer Kopf mit großen dunklen Augen wirkt aus der Nähe unheimlich. Der Schmetterling trägt braunen Flaum (`fur`) und kleine Augen mit `glint` |
| Hakenschnabel | Die Kralle am Ende von `beak` ist seit Runde 5 dicker und stumpfer. Das trifft jeden Schnabel mit `hook`, auch den des Triceratops |
| Scheibenohr | Ohrstil `saucer` (Maus): kleine Wurzel im Feld, die Scheibe ist ein `limb`-Detail, 36° zur Seite gedreht. Als Form im Feld brach ihr Rand in „Performance“ in Stufen. Jede Drehung hat eine Blickrichtung, aus der das ferne Ohr als Strich erscheint; bei 36° liegt sie weit seitlich |
| Fadenschwanz | Schwanzstil `thread`: kurze Wurzel im Feld und ein langer dünner `limb` am letzten Knochen. Ein dünner Schwanz als Form wird in „Performance“ zur Wurst |
| Pferdeohren | Der Ohranker von `horseHead` liegt bei `p(0.11, 0.125, -0.04)`. Näher an der Mitte verschmelzen die Wurzeln im groben Netz zu einem Block. Ob Ohren verschmelzen oder sich nur überdecken, zeigt erst der Blick von vorn |
| Falten als Details | Die Oberfläche `folds` über den ganzen Körper wirkt wie Fell. Das Nashorn trägt `skin` und vier dunkle Faltenbänder (`skinFolds`, `limb`-Details am Knochen `spine`); in „Performance“ sind sie harte Linien |
| Stoff | Kleidung als `soft` mit kleinem `fade` (0,05); `smooth` glänzt wie Lack, die Vorgabe von `fade` lässt die Farbe in die Haut laufen |
| Gesenkter Kopf und Wasser | Ein tief getragener Kopf kann die Prüfung der Wassertiefe reißen (`tests/scenery.test.ts`, Kopf über Wasser). Der Stegosaurus trägt ihn deshalb bei −0,16 |
| Scheren vor dem Gesicht | Höher getragene Scheren des Hummers verdecken Gesicht und Brust; `pictures.mjs` meldet dann „the part is hidden“. Die Schere bleibt am Boden |
| Falsche Farbflächen im 2D-Modus | `tests/flatInk.test.ts` erlaubt 0,4 % und steht bei 0,398 %. Der Wert reagiert auf jede Formänderung von Arten in den geprüften Mischungen, vor allem dort, wo viele Flächen zusammentreffen (Haare am Arm, Bauch des Delfins). Abhilfe: weniger verschiedene Flächen an einer Stelle (Federohren der Eule tragen die Körperfläche) und weichere Übergänge der Rumpfmaße; die Grenze nicht lockern |
| Wildes Ziehen | `wild pulling at any point of any body never leaves the limits` hängt vom Startwert des Zufalls ab: Die gerundet gespeicherte Haltung weicht bei einzelnen Folgen um mehr als 6 cm ab, vor Runde 5 in 8 von 112 Fällen, danach in 11 von 112. Der Test hat seither einen eigenen Startwert |
| Haltungsprüfsummen | Ändern sich Rumpf oder Flügel einer in `tests/fixtures/poses.json` geprüften Art, ihre Prüfsumme neu erzeugen und begründen (Runde 5: Mensch und Adler) |
| Bild des Hummers | In `photo.mjs` schneidet die Vorgabe die Scheren von der Seite ab; Zoom 0,66 zeigt das ganze Tier |
