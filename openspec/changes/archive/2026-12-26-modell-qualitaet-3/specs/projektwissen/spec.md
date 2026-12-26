## MODIFIED Requirements

### Requirement: Regeln für Rümpfe, Köpfe und Muster der Säugetiere
Das Projektwissen MUST festhalten, wie Rumpf, Hals, Maul, Nase, Ohren, abgespreizte Beine, Vlies und Streifen einer Art ihren Umriss bestimmen und welche Fallstricke dabei auftraten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change das Aussehen einer Art verbessert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Vergleich aller Arten | Vor der ersten Änderung eine Kopie von `src/` und ein Build nach außerhalb des Projekts (`npx vite build --outDir <Ordner>`, Bilder mit `ZOO_DIST=<Ordner>`). Ein Messskript baut jede Art mit `runMeshJob` und vergleicht Dreiecke, Zeit und einen Fingerabdruck aus Positionen und Farben. So ist sicher, welche Arten sich mitgeändert haben. Muster im Shader erfasst der Fingerabdruck nicht |
| Neue Angaben | Neue Angaben einer Bauform sind wahlfrei und haben den alten Wert als Vorgabe; so ändern sich nur Arten, die sie nennen |
| Beuliger Rumpf | Dellen zwischen Brust, Bauch und Po kommen von drei kurzen Ellipsoiden und dem 10 cm tiefer hängenden Bauch. `depth` mit etwa [0.8, 1.05, 0.75] und `tuck` um 0.05 ergeben eine Walze mit geradem Rücken |
| Hals | Länge und Richtung sind `HeadDef.at` (hoch, vor). Vierbeiner mit Kopf auf Rückenhöhe brauchen etwa [0, 0.1 bis 0.25, 0.5] |
| Höcker im Feld | Höcker unter etwa 25 cm verschleift die Haut (`BODY_BLEND` 0,3). Wolle, Schilde und Zacken deshalb als Haar oder `sheet` bauen, nicht als Formen |
| Halswolle und Hörner | Eine Form am Knochen `nape` wandert bei kurzem Hals an den Kopf und verschluckt Hörner neben dem Kopf |
| Nasen | `leather` und `nostrils` sind Kugeln vor der Schnauze. `button` liegt flach im Gesicht (Katzen, Hase), `broad` breit über dem ganzen Maul (Kuh), `disc` ist die Rüsselscheibe, deren dunklere Stirnfläche ein Detail ist |
| Maul | `pads` gibt das kurze Katzengesicht, `flare` ein vorn breites Maul, `chin` unter 1 einen flachen Unterkiefer. `open` darf negativ sein: Das Maul öffnet sich dann nur an den Spitzen von `amplitude`. Der rosa Spalt eines geschlossenen Mauls kommt nicht von `open`, sondern vom Lippenrand `rim` in `mesh/field.ts`, den das Feld als Maulinneres färbt; er gilt für alle Arten |
| Ohren | `flop` kippt nach vorn (Schwein): im Feld nur die Wurzel, das Blatt ist ein flaches `limb`-Detail. `spoon` ist der Löffel des Hasen. Übrige Ohren sind Formen im Feld und mindestens eine Rasterweite dick. Das fünfte Element von `ears` in `recipe.ts` (`EarLining`) legt bei `round`, `cat` und `pointed` ein flaches Futter vorn und einen Fleck hinten auf das Ohr |
| Abgespreiztes Bein | Stil `sprawl`: gewöhnliches Bein, dessen Knie und Fußgelenk um `out` seitlich liegen. `buildSkeleton` zieht den Versatz des Knies vom Platzbedarf an der Hüfte ab. Das Knie muss in der Ruhehaltung offener als etwa 120° sein, sonst kann das Bein nicht einfedern und sinkt beim Stolpern ein (`shortest` im Poser). Unterschenkel als Detail oder `slim` scheitern an Fuß, Beinhaaren und Haltung |
| Zacken | `saw` in `recipe.ts` für den Rücken, `TailOptions.saw` für den Schwanz (eine Reihe je Knochen, damit der Kamm mitbiegt), `TailOptions.thick` für dickere Schwänze |
| Vlies | `wool`, `woolCollar`, `fleece` und `fleeceRump` in `build/hair.ts` sind Haare mit `puff`: wenige große runde Büschel statt vieler Locken. Locken zerfallen in „Performance“ in verstreute Punkte, weil das Budget sie ausdünnt. Wollformen im Feld gibt es nicht mehr; 25 zusätzliche Ellipsoide hatten die Bauzeit des Schafs verdoppelt |
| Streifen | `stripes` mischt Rumpfstreifen (entlang Z) und Beinstreifen (entlang Y) als fertige Muster. Ein gemischter Ort zeichnet in der Übergangshöhe feine Ringe. Die Schwelle `lean` lässt Streifen an- und abschwellen. Die vier Kanäle von `patternMix` sind belegt; ein fünftes Muster braucht ein weiteres Vertex-Attribut |
| Bauchfarbe und Muster | `paintBody` vergleicht `entry.under === entry.top` als Objekte; der Vergleich ist nie wahr, deshalb verblassen Muster am Bauch auch bei Arten ohne helle Unterseite (Zebra) |
| Bilder an falschem Ort | `photo.mjs` und `moves.mjs` wechseln in das Projektverzeichnis. Ausgabepfade absolut angeben, sonst landen Bilder im Projekt |
| Wollbüschel | `HairDef.puff` ist die Höhe eines Büschels im Verhältnis zu seiner halben Breite. `mesh/hair.ts` baut daraus eine Kuppel mit fünf Ringen und einer Ecke mehr (`cornersOf`), `Writer.lock` in `mesh/details.ts` gibt ihr Normalen wie einer Kugel. Die Wurzel sinkt nur 1,2 cm ein, sonst verwirft `growHair` das Büschel in „Hohe Qualität“ als im Körper liegend |
| Ringelschwanz | `curl` ist eine kurze Wurzel im Feld und eine Spirale als `limb`-Detail. `TailOptions.taper` verjüngt einen Schwanz zur Spitze |
| Ohröffnung | Ohrstil `none` zeichnet eine 1,8 cm große Scheibe im abgedunkelten Hautton. Eine dunkle Kugel dort wirkt wie ein drittes Auge |
| Schnäbel | Der Unterschnabel von `slimBeak` läuft bis an den Oberschnabel. Geknickte und Hakenschnäbel bestehen aus zwei Hälften an zwei Knochen; eine feine Naht bleibt, in „Performance“ beim Flamingo zwei Zinken |
| Zierbeine | `idleLegs` in `newcomers.ts`: `limb`-Details am Knochen `spine` vom Bauch zum Boden, für Schmetterling und Hummer. Sie tragen nicht (`legSlots` bleibt bei vier) und gehören zum Bauch; an einem höheren fremden Körper hängen sie in der Luft |
| Schere | Stil `pincer`: Nur das Handgelenk berührt den Boden, die Schere steigt davor an. Ihre Mitte liegt deshalb höher als die eines Fußes (Grenze der Kamera im Test `thin legs`) |
| Niedrige Körper | Die Hüfthöhe folgt der Beinlänge (`reach`). Unter etwa 0,36 versinken Hände und Scheren fremder Arten im Boden |
| Maul und Haltungsprüfsumme | `open` geht in die Prüfsummen von `tests/fixtures/poses.json` ein. Ändert sich `open` einer dort geprüften Art, die Werte mit `poseChecksums` neu erzeugen und begründen. Der Fingerabdruck der Netze erfasst `open` nicht |
| Hohe Flügel im Bild | `photo.mjs` schneidet Schmetterlingsflügel in der Vorgabe oben ab; Zoom 0,6 im Job zeigt sie ganz |
