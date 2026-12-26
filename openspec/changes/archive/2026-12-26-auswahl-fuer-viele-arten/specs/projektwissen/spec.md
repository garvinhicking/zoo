## ADDED Requirements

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
| Raster der Leiste | `#part` ordnet seine Teile über `grid-template-areas` je Format. Neues bekommt einen Bereich in jedem davon; danach `bars.mjs part` |
| Prüfen mit 112 Arten | `node tools/agent/crowd.mjs <Ordner>` baut das Spiel mit 54 Kopien unter den Namen der bestellten Arten nach `<Ordner>/dist`; ansehen und messen mit `ZOO_DIST=<Ordner>/dist` und `ui.mjs` oder `bars.mjs`. Die Bilder entstehen nur beim ersten Mal (rund zwei Minuten). Sind Gruppen gebaut, ihre Namen aus `NAMES` streichen |
| Übersicht im Test | Sie zeichnet nur nahe Karten: Wer alle Bilder braucht, muss scrollen. `busy` heißt, dass gerade gezeichnet wird, `held`, dass Kontext und Worker noch da sind |

## MODIFIED Requirements

### Requirement: Aufbau der Anwendung
Neue Funktionen MUST sich in die bestehende Aufteilung einfügen, in der Kernlogik ohne Browser testbar bleibt.

#### Scenario: Orientierung im Code
- **WHEN** eine Funktion erweitert wird
- **THEN** gilt diese Zuständigkeit:

| Ort | Aufgabe |
|---|---|
| `src/catalog/` | Alle Arten als Daten. `species.ts` und `newcomers.ts` beschreiben sie mit den Bauformen aus `build/`, `recipe.ts` setzt jede Beschreibung zusammen; `surfaces.ts` hält Farben, Muster und Oberflächenarten; `types.ts` alle Datentypen, Körperstellen (`SLOT_IDS`) und Formänderungen (`Shaping`); `pose.ts` Gelenke, Grenzen und Gewichte einer Haltung |
| `src/skeleton/` | `build.ts` setzt aus Auswahl und Formänderung ein Skelett zusammen (Knochen, Formen, Details, Ansatzpunkte, Haltung); `frame.ts` rechnet Teil- in Weltkoordinaten um; `joints.ts` Gelenke der Beine; `handles.ts` Griffe und Knochenlinien des Modus „Skelett“, `ends.ts` Ende eines Knochens |
| `src/mesh/` | Distanzfeld (`field.ts`), Vermaschung (`surfaceNets.ts`), Farben, Details, weiches Gewebe (`tissue.ts`), CPU-Referenz der Verformung (`deform.ts`), Detailstufen (`quality.ts`) |
| `src/worker/` | Berechnung eines Tieres abseits der Oberfläche; `meshBuilder.ts` hält nur den neuesten Auftrag |
| `src/animation/` | `motion.ts` Bewegungsarten, Zustand und Übergänge, `gait.ts` Schrittfolgen, `figure.ts` was jede Bewegungsart vom Körper will, `poser.ts` Gelenkwinkel mit inverser Kinematik, `softBody.ts` Muskeln und Federn, `posture.ts` überträgt eine Haltung auf die Knochen, `heft.ts` Gewichte, `fit.ts` prüft und begrenzt Haltungen, `reach.ts` inverse Kinematik für Griffe |
| `src/scenery/` | Umgebung ohne Browser: Auswahl (`scenery.ts`), Licht (`atmosphere.ts`), Bodenhöhe, Sohlen und Wasserlinie (`terrain.ts`), Landschaften als Dreieckslisten (`landscapes.ts`, `builder.ts`), Himmel und Niederschlag. `placement.ts` enthält Shader und CPU-Fassung derselben Verschiebung |
| `src/render/` | Three.js-Bühne (`stage.ts`, auch ohne Seite für Einzelbilder), Bilder der Übersicht (`portraits.ts`), Materialien, weiche Haut und Muster im Shader, Umgebung (`surroundings.ts`), schlichte Wiese für Messung und Übersicht (`ground.ts`), 2D-Profilbild ohne GPU (`profile.ts`, Hintergrund in `flatScenery.ts`) |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub; `posed.ts` das Tier in seiner Haltung, `declutter.ts` Ausdünnen enger Punkte |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier, `stash.ts` ersetzte und gelöschte Tiere. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken (`code.ts`), QR-Codes (`qr.ts`), Tiere als Link kodieren und streng lesen (`animalLink.ts`) |
| `src/pictures/` | Vorab erzeugte Bilder der Teileauswahl: `sheets/<Ordner>/<Stelle>.webp` zu je acht Arten mit Fingerabdrücken in `sheets/<Ordner>/index.json`, Zuordnung von Körperstelle und Art zu Datei und Zelle in `cells.ts`, Bilder und Reihenfolge der Tiergruppen in `groups.ts` |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), lange Listen nach Tiergruppen (`groupedList.ts`, Rechnung in `sections.ts`), Liste ganzer Tiere (`animalList.ts`), Bilder der Auswahl (`partPictures.ts`), Teilen (`sharePanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Modus „Skelett“ (`skeletonEditor.ts`), Bewegungsarten (`motionPanel.ts`), Zurück-Taste (`trail.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

### Requirement: Regeln für Bilder der Teileauswahl
Jede Änderung am Aussehen von Tieren MUST die Bilder der Teileauswahl aktuell halten.

#### Scenario: Wann Bilder neu entstehen
- **WHEN** ein Change Modelle, Arten oder die Darstellung ändert
- **THEN** gilt:

| Änderung | Was zu tun ist |
|---|---|
| Form, Haar, Oberfläche oder Bauform einer Art, neue Art, neue Körperstelle | Am Ende des Changes `node tools/agent/pictures.mjs` ausführen. Es erneuert genau die Dateien, in denen der Test ein veraltetes Bild meldet, und zwar ganz |
| Neue Körperstelle | Vorher in `SHEETS`, bei Bedarf in `SHARED` (`src/pictures/cells.ts`) und in `VIEWS` (`tools/agent/pictures/views.ts`) eintragen |
| Material, Muster im Shader, Vermaschung, Haarwuchs in `mesh/hair.ts`, Ruhepose | Der Fingerabdruck merkt das nicht: `STYLE` in `tools/agent/pictures/fingerprint.ts` erhöhen und das Werkzeug ausführen |
| Neue Gruppe von acht Arten | `pictures.mjs` legt den Ordner `arrivalsN` an und ändert keinen anderen. Wichtig dafür: `ARRIVAL_IDS` nur am Ende ergänzen und jede Gruppe mit genau acht Arten abschließen, bevor die nächste beginnt |
| Neue Tiergruppe (`SpeciesGroup`) | Ihr Tier in `GROUP_FACES` (`src/pictures/groups.ts`) eintragen: klarer Umriss und eigene Farbe in 38 Pixeln. Die Reihenfolge dort gilt für alle Listen |

#### Scenario: Werkzeug
- **WHEN** Bilder erzeugt werden
- **THEN** gilt: ohne Angabe nur fehlende und veraltete, `lion,tiger` nur diese Arten, `@ear` nur diese Körperstelle, `check` listet nur, `--out=<Ordner>` für Versuche. Alle Bilder dauern in der Sandbox rund 60 Sekunden, eine Gruppe von acht rund 10, gleiche Eingaben ergeben gleiche Dateien. Neue Bilder immer ansehen; `sheet.py` und Pillow lesen WebP

#### Scenario: Aufnahme ändern
- **WHEN** Blick, Ausschnitt oder Hervorhebung geändert wird
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Ausschnitt | Wird aus einer Maske gemessen; je Sammelbild stehen nur Blickwinkel und Mindesthöhe in Metern in `VIEWS` |
| Maske | Relief, Glanz und Muster sind dafür abgeschaltet, sonst zählt glänzende schwarze Haut mit |
| Zugehörigkeit | Haut gehört zum Teil mit den nächsten Formen; gefärbte Haut unter Haar zur nächsten Haarwurzel, weil sich Haare einer Art eine Oberfläche teilen |
| Verdeckendes | `animalFor` entfernt für einzelne Aufnahmen Flügel, Haare, Schwanz oder Rüssel |

#### Scenario: Grenzen der Bilder
- **WHEN** `tests/pictures.test.ts` eine Grenze meldet
- **THEN** gilt: 30 KB je Datei und 250 KB für alles, was ein Ausschnitt von 21 Arten an einer Stelle braucht. Beide hängen nicht von der Zahl der Arten ab; wer sie reißt, hat zu detailreiche oder zu große Bilder. Eine Gesamtsumme gibt es nicht, mit 112 Arten sind es rund 3,2 MB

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
- **THEN** tragen Bilder, Listen und Übersicht 112 Arten (gemessen mit `tools/agent/crowd.mjs`); eng wird die Gruppe „Säugetiere“ mit dann rund 37 Arten, sie ließe sich im Katalog teilen
