## ADDED Requirements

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
- **THEN** reißen zuerst die Grenzen der Bildblätter in `tests/pictures.test.ts` (150 KB je Blatt, 2 MB in Summe; mit 58 Arten 137 KB und 1,6 MB), danach wird die Teileauswahl zu lang zum Wischen; die Grenzen werden nur mit sachlichem Grund und eigener Entscheidung geändert
