## ADDED Requirements

### Requirement: Regeln für übernommene Kartoffel-Wesen
Das Projekt MUST bei Wesen, die im normalen Modus stehen, diese Regeln einhalten.

#### Scenario: Ein Zustand, keine zweite Welt
- **WHEN** etwas am Wesen im normalen Modus geändert wird
- **THEN** bleibt „steht im normalen Modus“ ein Zustand von `Potato` (`isStanding`, schließt `isTrying` ein, gespeichert als `zoo.potato.open = own`); Bewegungen, Umgebung, 2D und Pause kommen vom Ausprobieren, das Tier wartet gebaut dahinter (`heldBack`), und `Potato.change`, `pose` und `kneaded` schreiben jeden Schritt in den Verlauf der Werkstatt

#### Scenario: Gemeinsame Sicht
- **WHEN** Editor, Squishy, Fimo, Punkte oder Bühne etwas vom Tier brauchen
- **THEN** fragen sie `EditRig` (`src/app/editRig.ts`: `animalRig`, `creatureRig`) oder `Guest.touch` (`GuestTouch` in `src/render/stage.ts`, erfüllt von `PotatoActor`), statt nach Tier oder Wesen zu unterscheiden; Punkte und Teileauswahl eines Wesens liegen in `src/app/creatureParts.ts` und benutzen die Leiste `#part` der Tiere

#### Scenario: Zusätze im Bauplan
- **WHEN** Haltung, Gewichte oder Knete eines Wesens gelesen oder geschrieben werden
- **THEN** stehen sie in `plan.pose`, `plan.weights`, `plan.kneading` (`src/potato/posture.ts`), mit Schlüsseln aus `Piece.id` (Kennung des Teils, bei Kopien `~` und die Seitenfolge; ein Kind erbt nur die Folge, die die Kennung seines Trägers zeigt) und dem Gelenk (Knochenname des Spenders, `core`, `step`, `shift`); `pieceIds(plan)` liefert dieselben Kennungen wie das Skelett, `prunePlan` räumt auf, `attachParts` und `compactPlan` benennen um, und ein Test hält beides zusammen

#### Scenario: Haut und Haltung getrennt
- **WHEN** nur Gelenke oder Gewichte sich ändern
- **THEN** wird keine Haut gebaut: `Potato.keyOf` lässt `pose` und `weights` aus dem Schlüssel, `PotatoPoser.setPosture` und `PotatoActor.reweigh` wirken sofort; nur Teile und Knete bestellen eine neue Haut

#### Scenario: Knete am Stück
- **WHEN** ein Wesen geknetet wird
- **THEN** hat jedes Stück eine Box mit eigenen Achsen (`clayParts`, `PartBox.axes`), `buildPotato` knetet als letzten Schritt mit denselben Funktionen wie der Finger, Tiere rechnen ohne Achsen unverändert, und `keptKneading` behält bei einem Tausch nur die Striche der Stücke, die geblieben sind

#### Scenario: Link
- **WHEN** das Linkformat der Wesen erweitert wird
- **THEN** kommen neue Eigenschaften als neuer Block in Abschnitt 12 (`BLOCK`, nur anhängen), `JOINT_NAMES` wird nur verlängert, und der Test „knows every joint“ schlägt an, sobald ein Spender einen Knochen hat, den die Liste nicht kennt (neue Arten mit neuen Knochennamen brauchen dort einen Eintrag)

#### Scenario: Prüfen
- **WHEN** die Übernahme geprüft wird
- **THEN** spielt `node tools/agent/takeover.mjs <Ordner> <Breite>x<Höhe> <Wesen,...> [Schritte]` den ganzen Ablauf mit Fingern durch (Schritte `take part skeleton squishy fimo moves save back memory speed`), und `node tools/agent/bars.mjs potato-own` misst die Leisten

#### Scenario: Fallstricke
- **WHEN** an `CreatureParts`, `Potato.take` oder der Kamera gearbeitet wird
- **THEN** gilt: beim Entfernen zuerst merken, dass das gewählte Teil weg ist, dann den Plan ändern (die neue Haut fragt sofort nach); `take` darf ein stehendes Wesen nicht aus dem Ausprobieren holen; die Kamera misst im normalen Modus die gestellten Knochen, weil ungleiche Beine das Wesen aufrichten; `SavedPanel.missing` zählt das Tier hinter einem offenen Wesen als fehlend, und `restoreAnimal` lässt es dann in der Ablage
