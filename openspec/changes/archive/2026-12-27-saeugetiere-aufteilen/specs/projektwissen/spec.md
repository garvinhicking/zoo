## MODIFIED Requirements

### Requirement: Regeln für die bestellten Arten
Neue Arten der bestellten Gruppen MUST nach diesen Regeln gebaut werden.

#### Scenario: Ablage
- **WHEN** eine Gruppe neuer Arten entsteht
- **THEN** stehen ihre Kennungen in `ARRIVAL_IDS` (`src/catalog/types.ts`, am Ende von `SPECIES_IDS`), ihre Beschreibungen in `src/catalog/arrivalsN.ts`, Haare und Zungen in `arrivalExtras.ts`, neue Bauformen in eigenen Dateien unter `build/`; die Nummern im Link werden in `SPECIES_CODES` fortlaufend angehängt, und `tests/animalLink.test.ts`, `tests/gallery.test.ts` und `QUALITY_ORDER` werden ergänzt

#### Scenario: Bauformen der ersten Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `chainTail` (Kette aus Stücken, dicke als Haut, dünne als Detail, mehrere Stränge, Saugnäpfe), `tentacleLeg`, `tentacleFoot`, `mouthArms`, `funnel`, `flatBill`, `curlFeathers`, `ovalNose`, `ballEar`, `snakeBody` und `snakeTail`; ein Rezept nimmt als Fuß auch ein fertiges Teil, und Teile ohne Stil im Rezept ersetzt man nach `species()` am fertigen `SpeciesDef`

#### Scenario: Fallstricke
- **WHEN** eine neue Art gebaut wird
- **THEN** gilt: die Nase sitzt am `noseAnchor` des Mundes, eine große Nase verdeckt deshalb einen kleinen Mund samt Zunge (dann keine Zunge vergeben, sonst scheitert `pictures.mjs` mit „the part is hidden“); eine flache Ohrscheibe ist von der Seite ein Strich, dicke Ohren brauchen einen Körper; `paws(form, thick, reach)` nimmt die Dicke vor der Länge; ein Säulenfuß mit kleinem `round` schwebt an fremden Beinen; abstehendes helles Haar (`lift` über etwa 0,15) wirkt wie Stacheln; ein Landtier ohne Beine ist in `tests/species.test.ts` eigens benannt

#### Scenario: Vorhandene Arten bleiben gleich
- **WHEN** gemeinsamer Code für neue Arten geändert wird
- **THEN** wird vorher und nachher der Fingerabdruck aller Netze in beiden Modi verglichen, und bestehende Bauformen bekommen Neues nur als Option mit dem alten Wert als Vorgabe

#### Scenario: Engstellen bei wachsender Zahl
- **WHEN** weitere Gruppen folgen
- **THEN** tragen Bilder, Listen und Übersicht 112 Arten (gemessen mit `tools/agent/crowd.mjs`); die Säugetiere sind seit `saeugetiere-aufteilen` auf drei Gruppen verteilt, mit allen Bestellungen höchstens 16 Arten je Gruppe dieser drei. In welche Gruppe eine bestellte Art kommt, steht im `merkmalskatalog` unter „Säugetiere in drei Gruppen“

### Requirement: Regeln für lange Listen
Das Projektwissen MUST festhalten, wie Listen vieler Arten gebaut sind und was Änderungen und neue Listen dabei beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change die Teileauswahl, eine Tierliste oder eine neue Liste baut oder ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Neue Art | Erscheint von selbst in allen Listen, am Ende ihrer Gruppe. Dafür genügt `group` in ihrer Beschreibung; in `src/app/` ist nichts zu tun |
| Beschreibung `traits.form` | Drei Zeilen zu etwa 20 Zeichen sind zu sehen, der Rest endet mit Punkten. Das Wichtigste zuerst nennen |
| Neue Liste | `GroupedList(Reihe, Liste, 'x' oder 'y')`, dann `fill(Name, Abschnitte, Überschriften)`, `choose(Kennung)` und `reveal()`, sobald die Liste sichtbar ist. `reveal` stellt den gemerkten Ort her. Abschnitte liefert `sectionsOf`, Kacheln `symbolOf` und `pictureOf` |
| Modus „Kartoffel“ | Kann `GroupedList` unverändert nehmen: Es kennt keine Arten und keine Klicks. Das Ziehen hängt der Modus an seine eigenen Elemente |
| Bilder in Listen | Nur über `data-file` und `PartPictures`: Es setzt das Bild in der Nähe und nimmt es außerhalb wieder weg. Ein festes Hintergrundbild für alle hielte alle Dateien im Speicher |
| Versteckte Liste | Verliert ihre Scrollposition und meldet 0. Deshalb zählt der Ort nur zwischen `reveal` und dem Verstecken |
| Pfeile an der Gruppenreihe | `GroupedList.hint` setzt `data-more` (`before`, `after`), die Pfeile sind `::before` und `::after` von `.groups`, haftend und ohne eigene Breite. Steht die Reihe senkrecht, brauchen sie eine eigene Regel wie bei `.animal-list` und im flachen Querformat von `#potato`. `bars.mjs` prüft, ob sie zur Lage passen und jede Schaltfläche antippbar ist |
| Neue oder geteilte Gruppe | `SpeciesGroup` in `types.ts`, `group` der Arten, `GROUP_FACES` in `groups.ts`, `crowd.mjs`, Listen in `tests/sections.test.ts`; danach `pictures.mjs` (nur `groups.webp` ändert sich) und `catalog.mjs <Change>`, das auch geänderte Gruppen in das Delta schreibt. Gespeichert wird eine Gruppe nirgends |
| Raster der Leiste | `#part` ordnet seine Teile über `grid-template-areas` je Format. Neues bekommt einen Bereich in jedem davon; danach `bars.mjs part` |
| Prüfen mit 112 Arten | `node tools/agent/crowd.mjs <Ordner>` baut das Spiel mit 54 Kopien unter den Namen der bestellten Arten nach `<Ordner>/dist`; ansehen und messen mit `ZOO_DIST=<Ordner>/dist` und `ui.mjs` oder `bars.mjs`. Die Bilder entstehen nur beim ersten Mal (rund zwei Minuten). Sind Gruppen gebaut, ihre Namen aus `NAMES` streichen |
| Übersicht im Test | Sie zeichnet nur nahe Karten: Wer alle Bilder braucht, muss scrollen. `busy` heißt, dass gerade gezeichnet wird, `held`, dass Kontext und Worker noch da sind |
