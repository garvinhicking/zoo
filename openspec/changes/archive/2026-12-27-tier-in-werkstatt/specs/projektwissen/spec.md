## ADDED Requirements

### Requirement: Regeln für Tiere in der Werkstatt
Das Projekt MUST beim Weg vom Tier in die Werkstatt diese Regeln einhalten.

#### Scenario: Eine reine Funktion
- **WHEN** etwas an der Übersetzung geändert wird
- **THEN** bleibt `planOfAnimal` in `src/potato/fromAnimal.ts` eine reine Funktion ohne Tabellen je Art: Sie baut das Tier und ein Modelltier, das der Bauplan zeigen kann (Rumpf einer Art, deren natürlicher Stand, eine Größe), und steckt jedes Teil dorthin, wo das Modell es hat; die Sitze rechnet sie wie `seat` in `src/potato/skeleton.ts` aus dem gerundeten Loch nach

#### Scenario: Maßstab ist das fertige Wesen
- **WHEN** eine Art ohne Arme übersetzt wird
- **THEN** ist der Bauplan gleich `rebuilt(species)`; `tests/fromAnimal.test.ts` prüft das für alle solchen Arten, und eine Abweichung heißt, dass Übersetzung und `rebuilt` auseinandergelaufen sind

#### Scenario: Der Bauplan bleibt, wie er ist
- **WHEN** die Übersetzung etwas nicht zeigen kann
- **THEN** kommt es in `lost` (`LOSSES`) und in den Satz von `lossText`, statt den Bauplan um Felder zu erweitern: Je Teil stehen im Link feste Bits, ein neues Feld bräuchte eine neue Fassung des Linkformats

#### Scenario: Stand der Wesen
- **WHEN** ein übersetztes Tier anders steht als auf der Wiese
- **THEN** liegt das am `PotatoPoser`, der jedes Bein tragen lässt, das den Boden erreicht: Arme werden hängend eingesteckt, und lange Arme (Affe, Gorilla, Schimpanse, Faultier, Velociraptor) tragen in der Werkstatt mit, wie bei den fertigen Wesen dieser Arten; Schwimmer liegen am Boden

#### Scenario: Knopf
- **WHEN** der Weg in die Werkstatt angeboten oder gesperrt werden soll
- **THEN** entscheidet `PotatoHost.offers` in `src/app/app.ts`, und `Potato.offer()` wird aus `syncControls` gerufen; der Knopf ist `#potato-build` in `#potato-try`, derselbe wie „Bauen“ beim Ausprobieren und „Werkstatt“ am übernommenen Wesen, und `App.benchAnimal` legt das Wesen mit `Potato.take` auf den Tisch

#### Scenario: Prüfen
- **WHEN** die Übersetzung oder der Stand der Wesen geändert wird
- **THEN** zeigt `node tools/agent/bench.mjs <bild.png> <performance|highQuality> <art>...` Tier und Wesen nebeneinander samt genannten Verlusten, und `node tools/agent/toBench.mjs <ordner> <breite>x<höhe>` spielt den Ablauf mit Fingern; beide brauchen vorher `npx vite build`
