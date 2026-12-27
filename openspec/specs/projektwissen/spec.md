# projektwissen Specification

## Purpose

Bewahrt alles, was ein Agent mit leerem Kontext über Arbeitsweise, Architektur und Fallstricke dieses Projekts wissen muss. Diese Spec ist das Gedächtnis des Projekts.

## Requirements

### Requirement: Specs sind das Gedächtnis
Der Agent MUST zu Beginn jeder Arbeit mit frischem Kontext diese Spec lesen und alles Wichtige, das er dabei lernt, vor dem Abschluss eines Changes in die Specs schreiben.

#### Scenario: Frischer Kontext
- **WHEN** ein Agent ohne Vorwissen startet
- **THEN** liest er `CLAUDE.md`, diese Spec, `docs/anforderungen.md`, `openspec list` und die Specs, die sein Change berührt

#### Scenario: Neues Wissen
- **WHEN** ein Change eine Architekturentscheidung, einen Fallstrick oder ein Werkzeug hervorbringt, das spätere Arbeiten betrifft
- **THEN** wird es als geänderte oder neue Anforderung in dieser Spec festgehalten

### Requirement: Frischer Kontext je Change
Jeder Change MUST mit frischem Kontext bearbeitet werden. Ein Agent, der seinen Kontext nicht selbst leeren kann, übergibt den nächsten Change an einen neuen Agenten.

#### Scenario: Nächster Change
- **WHEN** ein Change archiviert ist
- **THEN** startet der nächste mit einem Agenten, der nur auf die Specs verwiesen wird

### Requirement: Ablauf je Change
Der Agent MUST jeden Change vorschlagen, umsetzen, selbst prüfen, archivieren, committen und veröffentlichen, ohne auf Rückfragen zu warten.

#### Scenario: Schritte
- **WHEN** ein Change bearbeitet wird
- **THEN** gilt diese Reihenfolge:

| Schritt | Mittel |
|---|---|
| Planung | `openspec new change <name>`, Proposal, Specs, Design, Tasks auf Deutsch; `openspec validate <name> --strict`. Tabellen der Arten schreibt `node tools/agent/catalog.mjs <name>` aus dem Code in das Delta |
| Umsetzung | Code und Bezeichner englisch, Oberfläche deutsch |
| Prüfung | `tools/agent/check.sh` (Typen, Vitest, Shader-Vergleich, Smoke-Test), Bilder von Tieren mit `photo.mjs` und `herd.sh`, Bewegungen als Bildfolge mit `moves.mjs`, Bilder der Bedienoberfläche mit `ui.mjs` ansehen, die Leisten am unteren Rand mit `bars.mjs` messen. Meldet `tests/pictures.test.ts` veraltete Bilder, `node tools/agent/pictures.mjs` ausführen |
| Protokoll | `python3 tools/agent/log.py entscheidungen "Thema\|Text"` und `log.py zu-pruefen "Punkt\|Was zu tun ist"` |
| Abschluss | Tasks abhaken, `python3 tools/agent/archive.py <name>`, Tests, `tools/agent/release.sh` mit Commit-Text auf stdin, `tools/agent/live.sh` im Hintergrund |

#### Scenario: Mehrere Prüfungen
- **WHEN** lange Prüfungen nötig sind
- **THEN** laufen sie gleichzeitig in einem Aufruf und jede einzelne bleibt unter etwa einer Minute

#### Scenario: Smoke-Test erweitern
- **WHEN** eine Funktion im Browser geprüft werden soll
- **THEN** kommt sie in einen der voneinander unabhängigen Teile von `tests/smoke.mjs`, die gleichzeitig in eigenen Browsern laufen; `node tests/smoke.mjs gallery` startet nur den genannten Teil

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

### Requirement: Regeln für Körper
Jede Änderung am Körperbau MUST die folgenden Zusammenhänge einhalten.

#### Scenario: Grundregeln
- **WHEN** Teile, Arten oder Formen geändert werden
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Koordinaten | Y oben, Z nach vorn, X ist die linke Seite des Tieres; Teile werden für links beschrieben und gespiegelt |
| Maßstab | Alle Tiere etwa elefantengroß, Hüfthöhe 1,75 m mal `reach` der Beine; Beine in Beinlängen, Sohle bei -1 |
| Verschmelzen | Nur verbundene Teile verschmelzen; Rumpf und Kopf haben `slot: null`, `part` nennt immer die Körperstelle |
| Dünne Teile | Flügel, Flossen, Kämme, Haare, Hörner, Zehen, Finger und Hufe sind Details (`sheet`, `tube`, `ball`, `stud`, `limb`), keine Formen im Distanzfeld. `limb` ist ein geschlossener Schlauch in Hautfarbe; sein Anfang gehört in den Körper, sonst sieht man die offene Kante |
| Mindestdicke | Formen sind mindestens etwa eine Rasterweite dick, sonst reißt das Mesh |
| Dreiecke | Höchstens 15.000 je Tier im Modus „Performance“, auch auf Stufe 5 und mit allen Details |
| Bodenkontakt | In der Ruhehaltung stehen alle tragenden Füße bei Y = 0, auch bei unterschiedlich langen Beinen. In Bewegung stehen sie auf `Terrain.height` an ihrer Stelle, abzüglich `Terrain.base` |
| Ruhehaltung und Bild | Kameraziele, `clearance` und Punkte aus dem Skelett gelten für ebenen Boden. `Poser.settle` rechnet Kameraziele auf die Bodenhöhe um, `attach` Punkte in die gezeigte Haltung samt Bewegung und `detach` zurück |
| Schwimmer | `skeleton.swims` heißt Flossen statt Beine: schwebt und hält sich nicht an die Bodenhöhe |
| Beine | `legSlots` enthält nur tragende Beine; `legs` enthält auch Arme |

### Requirement: Regeln für Shader
Änderungen an der Darstellung MUST in beiden Modi, im Schattenwurf und im 2D-Bild übereinstimmen.

#### Scenario: Weiche Haut und Muster
- **WHEN** Verformung, Haare oder Muster geändert werden
- **THEN** werden Shader (`render/softSkin.ts`, `render/pattern.ts`) und Referenz (`mesh/deform.ts`, `patternAt`) gemeinsam geändert und `npm run test:shader` besteht

#### Scenario: Daten je Tier
- **WHEN** ein Shader Werte braucht, die je Tier verschieden sind
- **THEN** stehen sie in den ersten Matrizen der Knochentextur (`AnimalBones`), weil Tiere sich Materialien teilen; ein Material nutzt höchstens 16 Vertex-Attribute. Derzeit: Haut in High Quality 15, Details mit Haaren dort 12, das gemeinsame Mesh in „Performance“ 13. Haare gibt es deshalb nur im Material ohne `FINE_TISSUE`

### Requirement: Bekannte Fallstricke
Der Agent MUST die folgenden Erfahrungen berücksichtigen.

#### Scenario: Umgebung
- **WHEN** in der Sandbox gearbeitet wird
- **THEN** gilt:

| Thema | Erfahrung |
|---|---|
| Browser | Chromium unter `/usr/bin/chromium`, WebGL nur mit `--use-gl=angle --use-angle=gl-egl` (Mesa); Bildraten sind hier ohne Aussage |
| Veröffentlichen | GitHub Pages braucht nach `exit 0` noch ein bis drei Minuten |
| Button-Namen | „OK“ steckt auch in „Krokodil“, „Tiere“ in „Meine Tiere“: in Browser-Tests `exact: true` verwenden |
| Startzustand | Nach dem Neuladen erscheint das letzte Tier, nicht der Elefant; Browser-Tests mit `open()` beginnen mit leerem Speicher. Auch die Bewegungsart bleibt erhalten |
| Adresse | `#modelle` öffnet die Übersicht, `#tier1-…` ist ein geteiltes Tier, das `App.openLink` liest und sofort aus der Adresse entfernt. Verlauf und Adresse ändert nur `Trail`; `history.state.depth` nennt die Zahl der offenen Dinge. Ein Eintrag ohne `depth` ist neu getippt oder ein Link. `history.go` wirkt erst mit `popstate`, bis dahin gilt noch die alte Adresse |
| Bildschleife | `App.startLoop()` startet sie, `frame()` beendet sie bei Pause und offener Übersicht; nie selbst `requestAnimationFrame(frame)` aufrufen |
| WebGL-Bild kopieren | `drawImage` direkt nach `render` ohne `await` dazwischen, sonst ist das Bild leer |
| Heimnetz | Über einfaches HTTP fehlen `crypto.randomUUID` und `navigator.clipboard` |
| Fire-Tablet | Fire HD 10 von 2021, rechnet etwa zehnmal langsamer als die Sandbox; „Performance“ schafft 16 Tiere mit 30 FPS (Stand Build 13), „High Quality“ rund 22 FPS (Build 21) |
| Umgebung in Bildern | `photo.mjs`, `herd.sh` und `ui.mjs` nehmen sie als `ort,zeit,wolken,wetter,himmel` (letztes Feld eines Auftrags, `SCENE=` oder `scene=`); Bewegung ist jede Kennung aus `MOTIONS`, `pause` zeigt das 2D-Bild, `TRAVEL=` verschiebt den Boden |
| Erstes 2D-Bild | Kostet in der Sandbox einmalig rund eine Sekunde für die Grafik des Browsers, danach etwa 0,1 s; Browser-Tests müssen auf das Bild warten statt feste Zeiten anzunehmen |
| Radio-Knöpfe in Tests | `check()` klickt nicht, wenn die Bewegungsart schon gewählt ist; eine Pause beendet „Weiter“ |
| High Quality in Bildern | Viele Bilder in kurzer Folge stauen sich in der Sandbox; wenige Aufträge und wenig `LEAD` nehmen |
| QR-Codes prüfen | `uv run --no-project --with opencv-python-headless --with zxing-cpp python …` auf Screenshots. OpenCV scheitert ab etwa 69 Modulen je Seite öfter, ZXing nicht. Ungleich große Module stören, deshalb rundet `SharePanel.fit` auf ganze Bildpunkte |
| Nahaufnahme eines Fußes | `photo.mjs` nimmt als Zoom auch eine Körperstelle wie `footFrontLeft`; `moves.mjs` und `photo.mjs` kennen Umgebungen nur unter den Kennungen aus `BACKDROPS`, zum Beispiel `underwater` |
| Tempo des Distanzfelds | Formen des Skeletts immer über `capsule` oder `placeShape` erzeugen. Schon ein weiteres Objektliteral mit denselben Feldern machte die Vermaschung 40 % langsamer (mehr als vier Objekttypen in `shapeDistance`). Nach Änderungen am Skelett die Zeit von `meshCreature` mit dem alten Stand vergleichen, Kopie des alten `src/` außerhalb des Projekts genügt |
| Zufällige Mischungen in Tests | `manySelections` ändert sich, sobald `SLOT_IDS` wächst. Knappe Grenzwerte können dann an einer neuen Mischung scheitern, ohne dass etwas kaputt ist |
| Namen in der Teileliste | „Schwanz“ steckt auch in „Schwanzhaare“, „Augen“ in „Augenbrauen“: in Browser-Tests `/^Schwanz\b/` |
| Eigene Messungen | `console.log` erscheint nicht in der Ausgabe von Vitest; eigene Messungen als `*.test.ts` außerhalb des Projekts schreiben ihr Ergebnis in eine Datei (`npx vitest run --root / --dir <Ordner>`) |
| Leisten messen | `node tools/agent/bars.mjs` prüft `part`, `skeleton` (samt Ausprobieren) und `motion` in sieben Formaten auf Höhe, Tippziele ab 44 px, abgeschnittenen Text, verdeckte oder hinausgeschobene Schaltflächen und zusammenklebende Regler und endet bei Fehlern mit 1. Neue Leisten dort eintragen |
| Größe des Fensters | Im `resize`-Ereignis sind `innerWidth` und `innerHeight` schon neu. Das alte Format muss gemerkt sein (`App.framed`) |
| Alte Safari-Versionen | Kein Lookbehind in regulären Ausdrücken, sonst startet die ganze Anwendung nicht |
| Skelett in Bildern | `ui.mjs` zieht mit `drag=trunkTip\|-50,-90` an einem Griff und meldet, wie weit er gekommen ist. `moves.mjs` und `photo.mjs` nehmen `pose` und `weights` im Feld für die Formänderung |
| `three` in eigenen Messungen | Außerhalb des Projekts über den vollen Pfad `/Users/garvin/Code/zoo/node_modules/three` einbinden |
| Weiche Trennzeichen | Beschriftungen mit `&shy;` in Browser-Tests mit regulärem Ausdruck suchen, zum Beispiel `/^Rück.?gängig$/` |
| Python-Bilder | `uv run --no-project --with pillow python …` |

### Requirement: Speicherformat erweitern
Jede Änderung an den Angaben eines Tieres MUST bereits gespeicherte Tiere lesbar halten.

#### Scenario: Neue Angabe je Tier
- **WHEN** ein Change Umgebung, Bewegungsart, Gelenkhaltung, Gewichte oder Ähnliches je Tier einführt
- **THEN** bekommt `StoredAnimal` ein optionales Feld, `readAnimal` prüft es einzeln und ersetzt Fehlendes durch natürliche Werte, `ANIMAL_VERSION` bleibt gleich und ein Test in `tests/save.test.ts` liest ein Tier ohne das Feld

#### Scenario: Neue Körperstelle
- **WHEN** `SLOT_IDS` wächst
- **THEN** legt `readAnimal` fest, welche Art alte Tiere dort bekommen, über den Eintrag in `CARRIER`, wie den Fuß die Art seines Beins und die Mähne die des Kopfes; ohne eigene Regel gilt die häufigste Art des Tieres

#### Scenario: Unverträgliche Änderung
- **WHEN** alter Code die neuen Daten falsch verstehen würde
- **THEN** steigt `ANIMAL_VERSION` und `readAnimal` wandelt ältere Versionen um

#### Scenario: Entfernte oder umbenannte Art
- **WHEN** eine Art aus `SPECIES_IDS` verschwindet
- **THEN** wird ihr alter Name beim Lesen auf den neuen abgebildet, weil sie sonst als unbekannt ersetzt wird

### Requirement: Regeln für Umgebungen
Neue oder geänderte Umgebungen MUST Bodenhöhe, Bild und Budget gemeinsam einhalten.

#### Scenario: Landschaft ändern
- **WHEN** ein Ort geändert oder ergänzt wird
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Ein Mesh | Alles entsteht mit `Builder` in einem Mesh. `Kind` bestimmt, ob ein Stück steht, vorbeizieht oder der Kamera weicht; `block` ist der Radius, der das Tier verdecken könnte |
| Periode | Längen entlang des Weges und Frequenzen im Shader teilen die Periode ohne Rest, sonst springt das Bild |
| Bodenhöhe | Unebener Boden braucht eine Höhenfunktion, die genau den Dreiecken entspricht; `tests/scenery.test.ts` vergleicht beide und prüft den Fußkontakt aller Arten |
| Budget | `LAND_BUDGET`, `SKY_BUDGET` und `PARTICLE_BUDGET`; in „Performance“ höchstens vier zusätzliche Draw Calls |
| Weg frei | Neben dem Weg bleiben 2,4 m für das Tier frei |
| Messung | `Stage.setScenery(null)` zeigt die schlichte Wiese. Sie und die Kamerafahrt des Geschwindigkeitstests bleiben unverändert, damit Ergebnisse vergleichbar sind |

### Requirement: Regeln für Bewegungen
Neue oder geänderte Bewegungen MUST für jeden Körper, jeden Ort und jeden Übergang funktionieren.

#### Scenario: Bewegung ändern oder ergänzen
- **WHEN** eine Bewegungsart geändert oder ergänzt wird
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Daten | `MOTIONS` in `motion.ts` nennt alle Arten; Gangarten stehen als Zahlen in `gait.ts`, alles andere als Methode in `figure.ts` |
| Mischen | Jede Art addiert ihre Werte gewichtet auf `Figure`. So sind alle Übergänge stetig, solange jede Art für sich stetig ist. Schwingungen laufen über `phase` oder `beat`, nie über `time * veränderliche Frequenz` |
| Purzelbaum | `turn` läuft bis zur vollen Drehung zu Ende, bevor eine andere Art beginnt |
| Füße | `air = 0` heißt Füße auf dem Boden, `air = 1` heißt Beinhaltung relativ zum Rumpf. Kein Rutschen, weil `advanceMotion` den Boden genau so schnell bewegt wie die tragenden Füße |
| Erreichbarkeit | `Poser.keepReachable` verschiebt den Rumpf, wenn ein kurzes Bein seinen Platz nicht erreicht; `keepAboveGround` hält Körper in der Luft über dem Boden und rollende auf ihm |
| Körper | `planOf` kennt Zweibeiner, Hüpfer (Frosch, Hase), Flügel, Schwimmer, Beinlose und Einbeiner |
| Kniegelenke | Ein gefaltetes Bein dringt ab etwa 65° (Elefant) oder 85° (Hund) Beugung in sich selbst ein; `Figure.folded` bleibt darunter |
| Arme | Werden mit `ARM_SPREAD` abgespreizt gebaut, sonst verwächst ihre Haut mit dem Rumpf. Punkte der gebauten Form rechnet `hang` in die hängende Haltung um |
| Speicher | `MotionState` und `Figure` werden an Ort und Stelle geändert, die Bildschleife legt dafür nichts an |
| Vergleichbar | Geschwindigkeitstest und Übersicht nutzen „walk“ und „stand“; `lift`, `room` und `spin` sind dort 0, 1 und 0 |
| Pause | `MOMENTS` in `profile.ts` legt den Moment im 2D-Bild fest |
| Prüfen | `tests/motion.test.ts` misst Schrittfolgen, Rutschen, Einsinken, Kniewinkel und alle Übergänge; `tools/agent/moves.mjs` zeigt Bewegungen als Kontaktbogen |

### Requirement: Linkformat erweitern
Jede Änderung an den Angaben eines Tieres MUST auch das Linkformat in `src/share/animalLink.ts` erweitern und alte Links lesbar halten.

#### Scenario: Arbeitsschritte
- **WHEN** ein Change Arten, Körperstellen oder Angaben je Tier ergänzt
- **THEN** gilt:

| Änderung | Was zu tun ist |
|---|---|
| Neue Art | In `SPECIES_CODES` die nächste freie Nummer vergeben, höchstens 255 |
| Neue Körperstelle | In `SLOT_CODES` die nächste freie Nummer vergeben. Alte Links nennen sie nicht, `readAnimal` füllt sie wie bei alten gespeicherten Tieren |
| Entfernte oder umbenannte Art | Nummer nie neu vergeben. Beim Lesen auf die Nachfolgerin abbilden, sonst gilt sie als unbekannt |
| Neue Angabe, zum Beispiel Gelenkhaltung oder Gewichte | Neuer Abschnitt in `SECTION` mit eigener Nummer, in `encodeAnimal` schreiben und in `toStored` lesen. Ganzzahlen statt Kommazahlen, Körperstellen über `SLOT_CODES`, natürliche Werte weglassen. Der Abschnitt ist auch für `isSameAnimal` nötig, sonst gelten verschiedene Tiere als gleich |
| Bestehender Abschnitt | Aufbau nie ändern; stattdessen einen neuen Abschnitt anlegen |
| Alter Code verstünde die Daten falsch | `VERSION` erhöhen und die alte Version weiter lesen |

#### Scenario: Prüfung
- **WHEN** das Format erweitert ist
- **THEN** bleiben alle festen Beispiel-Links in `tests/animalLink.test.ts` unverändert und bestehen, ein neuer Link mit den neuen Angaben kommt dazu, und der größte Fall passt noch in einen gut lesbaren QR-Code

### Requirement: Regeln für Füße und Hände
Änderungen an Beinen, Füßen und Händen MUST jede Fußform an jedem Bein möglich halten.

#### Scenario: Fuß ändern oder ergänzen
- **WHEN** eine Fußform, eine Art oder ein Bein geändert oder ergänzt wird
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Aufbau | Formen stehen in `src/catalog/build/feet.ts`, in Beinlängen über der Sohle; +X ist außen, Daumen und großer Zeh liegen bei -X. Jede Art nennt `feet`, auch ohne eigene Beine |
| Trennstelle | Alle drei Knochen gehören zum Bein. `LegEnd` sagt, wo es endet, `FootDef.neck`, wo der Fuß beginnt; `attachFoot` in `build.ts` verbindet beide |
| Gruppe | Formen des Fußes haben `slot` des Beins und `part` des Fußes. Details liegen auf dem Knochen `leg….foot`; Namen immer über `boneName` bilden |
| Im Distanzfeld | Nur Ballen und Ferse. In „Performance“ ist dort alles mindestens 12 cm dick, Zehen müssen darüber hinausragen |
| Teil nachschlagen | Immer über `partAt`, nie direkt im Katalog: `Shaping.swapped` nennt Füße mit der Form des anderen Endes ihrer Art. `hasTwoForms` vergleicht dafür den Wortlaut der Form |
| Wählen | Immer über `choosePart`, damit der Fuß seinem Bein folgt, solange beide dieselbe Art haben |
| Größe | Breite des Beins mal Größe des Fußes mal Anpassung an fremde Knöchel (75 bis 150 %) |
| Hände | `hand: true` baut die Hand an Armen gerade fort (`Frame.wrist`). Andere Füße knickt `Poser` um 62° |
| Boden | `soleOf` misst Formen und `limb`-Details; die Auftrittsstelle bleibt unter dem Knöchel |
| Punkte | `footMiddle` legt den Punkt auf den Fuß, `pushApart` schiebt nur Punkte von Füßen |
| Prüfen | `tests/feet.test.ts` baut alle Formen an acht Beinarten |

### Requirement: Regeln für Haare und Zunge
Änderungen an Haaren und Zungen MUST jede Form auf jedem Körper möglich halten.

#### Scenario: Haare ändern oder ergänzen
- **WHEN** eine Haarform, Zunge oder Art geändert oder ergänzt wird
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Daten | `src/catalog/extras.ts` nennt Haare und Zunge jeder Art, die Bauformen stehen in `src/catalog/build/hair.ts`. Eine Art ohne Eintrag wird dort nicht angeboten (`choicesFor`, `isBare`) |
| Wuchs | `HairDef` beschreibt nur Ort, Richtung und Länge. `src/mesh/hair.ts` schickt Strahlen aus dem Körper bis zur Haut und lässt jede Strähne von dort schrittweise am Distanzfeld entlangfallen. Nie feste Koordinaten verwenden, sie passen nur auf einen Körper |
| Richtungen | gelten für das stehende Tier mit geschlossenem Maul und hängenden Armen; `onJaw` und `onArm` rechnen sie in die gebaute Form um |
| Aussehen | Strähnen höchstens etwa ein Drittel so breit wie lang, sonst sehen sie wie Schuppen aus. Normalen folgen vor allem der Haut darunter. Die Haut an den Wurzeln bekommt die Oberfläche des Haars, das deckt Lücken ohne Dreiecke |
| Budget | `growHair` läuft zuletzt und verringert die Zahl der Strähnen, bis alles unter 15.000 Dreiecken bleibt |
| Bewegung | `SoftBody` rechnet je Region (`hairAnchors`) ein Pendel aus Schwerkraft, Ruck, Fahrtwind und Wasser und gibt den Zug in Ruhekoordinaten des Knochens weiter. Der Shader verschiebt damit vor den Knochen; `hairGuard` und der Abstand zur Haut verhindern das Eindringen. Referenz ist `pullHair` in `mesh/deform.ts` |
| Folgen | `CARRIER` nennt den Träger jeder Stelle, auch für Füße. Neue abhängige Stellen nur dort eintragen: `choosePart`, `readAnimal` und die Namensvorschläge nutzen es |
| Punkte | `src/skeleton/spots.ts` liefert die Punkte auch dort, wo nichts wächst |
| Zunge | Das Maul gibt mit `bed` den Platz vor, die Art der Zunge Form und Gewohnheit. `src/animation/tongue.ts` bestimmt, wann sie herauskommt; `Poser.showTongue` hält sie während der Auswahl draußen |
| Prüfen | `tests/hair.test.ts` lässt jede Haarform auf mehreren Körpern wachsen; `npm run test:shader` vergleicht auch bewegte Haare. Zungen zeigt `PART=tongue STEP=0.35 node tools/agent/moves.mjs …` |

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

### Requirement: Regeln für Haltung und Gewicht
Änderungen an Knochen, Bewegungen oder Teilen MUST Haltung und Gewichte jedes Tieres weiter tragen.

#### Scenario: Knochen, Bewegung oder Teil ändern
- **WHEN** ein Change Knochen, Gelenke, Bewegungen, Kameraziele oder Angaben je Tier ändert
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Daten | `Shaping.pose` und `Shaping.weights`; immer mit `withPosture`, `tidyPose` und `tidyWeights` setzen. Drehungen in Grad, Wege in Prozent der Beinlänge, natürliche Werte fehlen |
| Neues Gelenk | In `JOINT_IDS` und `POSE_LIMITS`, `PostureRig` (Knochen), `handlesOf` (Griff), `groupOf` in `fit.ts` und mit der nächsten freien Nummer in `JOINT_CODES` |
| Wirkung | Die Haltung dreht im `Poser` jeden Knochen vor seiner Bewegung. Die Haut und die Bilder der Teileauswahl bleiben unberührt, `buildSkeleton` kennt sie nicht |
| Gezeigt und gespeichert | `skeleton.shaping.pose` ist der Wunsch, `fittedPosture` das, was dieser Körper halten kann. `new Poser(skeleton)` nimmt das zweite von selbst |
| Schrittlänge und Tempo | `advanceMotion` braucht `poser.stride` und `poser.heft.tempo` statt `skeleton.stride`, sonst rutschen Füße |
| Wo ist das Teil? | Kamera, Staub, Verdeckung und Abstand fragen `inPose(skeleton)`; `skeleton.shapes` ist die gebaute Form |
| Live ändern | `Stage.setPosture` je Bild, `settlePosture` am Ende. `setPosture(…, false)` spart die Messung für `attach` und `detach` |
| Neue Teile, die schwingen | Als Kette in `Heft.set` eintragen, ihre Ruhebewegung mit `ease` und `waves` multiplizieren |
| Unverändert ohne Haltung | `tests/fixtures/poses.json` hält alle Bewegungen von acht Arten fest. Ändert ein Change sie absichtlich, die Zahlen mit `poseChecksums` neu schreiben und das begründen |
| Prüfen | `tests/posture.test.ts` prüft Fußkontakt, Griffe, wildes Ziehen, Gewichte und Rundung an vielen Mischungen |

### Requirement: Regeln für die Bedienoberfläche
Neue Bedienelemente MUST eigene Tiere schützen, sich mit „Zurück“ schließen lassen und die Kamera im Rahmen halten.

#### Scenario: Bedienoberfläche erweitern
- **WHEN** ein Change ein Menü, einen Dialog, einen Modus oder einen Weg zu einem anderen Tier ergänzt
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Anderes Tier zeigen | Vor `showAnimal` immer `keepOwn(neues Tier)`. Es hebt nur auf, was eigen und nicht gespeichert ist. Zurückgeholt wird nur mit `fetchBack` |
| Etwas Offenes | In `openThings` zählen, in `closeTop` schließen (gilt für Escape und Zurück) und beim Öffnen und Schließen `trail.changed()` aufrufen. Nie selbst in den Verlauf schreiben |
| Format und Leisten | `App.layout` nach jeder Änderung an Leisten aufrufen. Es misst den freien Platz und passt den Abstand der Kamera an. Danach erst `glideTo` mit neuem `aspect()` |
| Kurzwege | Höchstens drei je Körperstelle (`RELATED` in `labels.ts`), Beschriftung über `shortLabel` |
| Spalte rechts | Breite steht in `--side`; ab 700 × 521 Pixeln mit Worten |
| Hinweis | `data-kind="problem"` ist immer zu sehen; andere treten im Modus „Skelett“ und auf Handys bei gewähltem Teil zurück |
| Prüfen | `tests/trail.test.ts` und `tests/stash.test.ts`; Drehen des Bildschirms im Browser nachstellen, weil der Fehler zwischen Fenster und Kamera lag |

### Requirement: Regeln für Flügel, Flossen und gefaltete Beine
Das Projektwissen MUST die Bauweise von Flügeln, Flossen, Fischkörpern und gefalteten Beinen und ihre Fallstricke festhalten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Flügel, Flossen, Schnäbel, Mäuler oder Beine baut oder ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Flügel | `src/catalog/build/wings.ts`. Gebaut wird der linke Flügel flach ausgebreitet (x Spannweite, z nach vorn) in Dritteln an den Knochen `arm`, `hand`, `tip`. `fold` am Teil nennt je Knochen die Drehungen (`x` quer, `y` in der Flügelebene, `z` um die Flügeltiefe), mit denen er am Körper liegt; `fit` ist der Winkel, um den der Poser den Arm weniger hängen lässt, wenn ein Körper im Weg ist (`wingRoom`) |
| Ruhehaltung der Flügel | `wings(..., rest)`: `tucked` hängt in drei Lagen an der Flanke (Vögel), `raised` steht halb geschlossen über dem Rücken (Drache, Pegasus, Greif): Arm um die Flügeltiefe nach oben (`z`), dann nach hinten gekippt (`x`), Hand und Spitze schließen in der Flügelebene (`y`). So hängen Federn und Flughaut nach unten und der Flügel bleibt außerhalb des Körpers. Eine flach an die Flanke gelegte Flughaut wirkt wie eine Platte, in Lagen gefaltete Federn wie Lamellen |
| Falten | `Figure.spread` (0 gefaltet, 1 offen) wird je Bewegung gemischt. Ohne `fold` bleibt ein Flügel offen. Ein von Hand gedrehter Flügel öffnet sich linear über 40° Drehung, sonst hätte seine Spitze keinen Hebel; ein weicher Verlauf oder andere Winkel lassen den Löser der Haltung nicht ankommen (`tests/posture.test.ts`) |
| Flügelrahmen | Ursprung knapp unter der Haut der Flanke (`skinOf`), geneigt wie der Rumpf (`pitch`). Kamera-Fokus und Tests messen den gefalteten Flügel, nicht den gebauten |
| Federn | Federn sind `sheet`-Streifen (`feather`), Deckfedern eine Fläche. Schwungfedern fächern je Drittel nur wenige Grad (`fanAt`, `FAN`), damit der Fächer beim Falten schließt. Das Gefieder nutzt den Schuppenkanal der Hauttextur, gestreckt und schräg nach hinten unten gelegt (`lying` im Shader); gleichmäßig skaliert wirkt es wie Fischschuppen, zu fein wie Gewebe |
| Flughaut | Je Drittel eine Fläche und ein Finger, so wenig Dreiecke wie möglich: Die zotteligste Mischung mit Drachenflügeln liegt am Budget, jedes zusätzliche Dreieck nimmt ihr Haare am Schwanz |
| Flossen | `src/catalog/build/fins.ts`. Steife Flossen sind geschlossene `limb`-Blätter (`blade`, mit `widths`, `across`, `tipColor`), weiche Schleier `sheet` (`veil`). Fischschwänze (`fishTail`) haben einen Stiel im Feld und drei Knochen |
| Fischkörper | `torso({ depth, neck, tailAt })`: Körper dürfen höher als breit sein. Maße, die den Boden betreffen, deshalb mit der senkrechten Ausdehnung rechnen, nicht mit dem kleinsten Radius |
| `limb` im Beinrahmen | Beinrahmen stauchen ungleich. Ein runder Gliedabschnitt als Detail braucht `round: true`, sonst wird er zum flachen Band |
| Gefaltetes Bein | Stil `frog`: Knie seitlich neben dem Körper, nur der Oberschenkel im Feld, der Unterschenkel als rundes `limb`. Der Poser liest die seitliche Knierichtung aus der Ruhehaltung (`splay`) und erlaubt die gebaute Faltung als kürzeste Länge. Der Fußrahmen sitzt unter dem Fußgelenk (`ankleX`), `blend` des Beins gilt auch für seinen Rahmen |
| Hakenschnabel | Der Haken liegt im ausgeschnittenen Keil des Mauls und ist deshalb ein Detail (`limb`), nie eine Form im Feld |
| Breite Mäuler | `wideMouth` (Frosch) und `underMouth` (Hai) bauen den Unterkiefer als flaches Ellipsoid; `spotsOf` setzt Bart und Zunge auch daran |
| Rangfolge | `src/catalog/quality.ts` führt alle Arten von der besten zur schwächsten; `tests/gallery.test.ts` prüft, dass jede genau einmal vorkommt. Die Rangfolge ist ein Urteil aus Bildern und wird nach größeren Änderungen an Modellen durch ein unabhängiges Review neu geschrieben |
| Kniegrenze im Test | `tests/motion.test.ts` erlaubt 125° Beugung, für gefaltet gebaute Beine die eigene Ruhefaltung plus 10° |

### Requirement: Regeln für neue Arten und dünne Formen
Das Projektwissen MUST festhalten, wie neue Arten entstehen und wie Formen gebaut werden, die feiner sind als das Raster.

#### Scenario: Art ergänzen
- **WHEN** eine Art hinzukommt
- **THEN** sind diese Stellen zu ergänzen: `SPECIES_IDS` am Ende, `newcomers.ts`, `EXTRAS`, `SPECIES_CODES` (samt Liste und neuem Link in `tests/animalLink.test.ts`), `QUALITY_ORDER`, Artentabelle über `catalog.mjs`, Listen in `tests/gallery.test.ts`, `NOSELESS` in `pictures/views.ts` bei Nasenlöchern ohne eigene Nase, Bilder über `pictures.mjs`. Springt sie mit beiden Hinterbeinen, auch `JUMPERS` in `figure.ts`

#### Scenario: Feine Formen bauen
- **WHEN** ein Teil dünner als etwa 24 cm sein soll
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Dünne Beine | Stile `stilt`, `insect` und `claw`: `LegEnd.slim` legt nur die Hüfte ins Feld, alles darunter sind `limb`-Details. Fremde Füße wandelt `attachFoot` mit `asLimb` und `asPost` um. Ein Fuß hat dort keine Formen; wer Formen eines Fußes sucht, muss Details mitnehmen (`focusOn`) |
| Verlorene Inseln | Das Feld muss ein Stück bleiben (`mesh falls apart`). Ein Fuß im Feld unter einem dünnen Bein wäre eine Insel |
| Sehr kurze Beine | Beine unter etwa 0,4 Beinlängen halten in wilden Mischungen ihre Füße nicht immer am Boden (Krokodil, Hummer); `PoseCheck.fits({})` über `manySelections` zeigt die Quote |
| Stelzen | Fußgelenk nicht tiefer als bei -0,86, sonst gilt der Fuß als ganz nachgiebig (`Sole.give`) und schwebt auf Steinen; längere Beine als 1,12 tauchen beim Fallen in den Boden |
| Boden | `buildDetails` schneidet Details am Fußknochen und Strähnen am Boden ab wie das Feld |
| Gebogener Hals | `HeadDef.neckCurve`: drei Wege [hoch, vor] in Metern. Haare am Hals folgen den Kapseln der Knochen `neck` und `nape` |
| Augen auf Stielen | `EyeDef.stalk`, Facettenaugen mit `plain` |
| Schnabel und Maul | Das Maul schneidet einen Keil ab dem Scharnier durch den ganzen Kopf. Bei breiten Gesichtern (Eule) gehört der Ansatz `mouth` deshalb vor die Haut. Feine Schnäbel sind Details (`slimBeak`, `bentBeak`), sonst werden sie in „Performance“ zum Entenschnabel |
| Maul ohne Kiefer | `palps` hat weder `jaw` noch `bed`; `skeleton.jaw` ist dann `null` und `canCarry` verneint die Zunge |
| Bemalte Flächen | Farbzellen nebeneinander statt aufeinander legen, Flecken 6 mm abheben. `sheet` hat zwei Seiten am selben Ort |
| Hohe Flügel | Stehen gefaltete Flügel höher als gebaut, braucht `fold` den Eintrag `tall`, sonst schneidet die Kamera sie ab. `photo.mjs` und `herd.sh` messen nur Formen: dort `ZOOM=0.6` |
| Stacheln | Haare mit `soft: 0.02`, `droop: 0` und kleinem `stout`. Mit `soft: 0` erkennen Tests die einzelnen Strähnen nicht |
| `limb` mit `flat` | Bei liegenden Gliedern vergleicht `flat` die Höhe mit der Breite: unter 1 ist flach, über 1 hochkant |
| Verborgene Teile | `pictures.mjs` bricht ohne Ergebnis ab, wenn ein Teil in seinem Bild nicht zu sehen ist, etwa eine Zunge in einem geschlossenen Schnabel |
| Zufall in Tests | Weitere Arten verschieben gemeinsame Zufallsfolgen. Tests mit fester Grenze setzen ihren Startwert selbst |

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
| Streifen | `stripes` mischt Rumpfstreifen (entlang Z) und Beinstreifen (entlang Y) als fertige Muster. Ein gemischter Ort zeichnet in der Übergangshöhe feine Ringe. Die Schwelle `lean` lässt Streifen an- und abschwellen. Die vier Kanäle von `patternMix` sind belegt. Ein fünftes Muster reist mit negativem Anteil auf einem belegten Kanal (`patternChannel` in `catalog/surfaces.ts`): `bars`, die schmalen Gesichtsstreifen des Zebras quer zur geneigten Nasenlinie, auf dem Kanal von `spots`. Treffen beide Muster eines Kanals an einem Tier aufeinander, löschen sie sich an der Naht aus. Ein neues Muster braucht je eine Zeile in `patternAt`, im Shader `render/pattern.ts` und im Test `patterns cover a sensible part of the skin`; das 2D-Bild der Pause nutzt `patternAt` |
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
| Hohe Flügel im Bild | `photo.mjs` schneidet Schmetterlingsflügel in der Vorgabe oben ab; Zoom 0,36 im Job zeigt die seit Runde 4 größeren Flügel ganz |
| Geneigter Kopf | `HeadDef.tilt` (Grad, Nase nach unten) dreht Kopf, Maul und Nase gemeinsam um X. `JawJoint.tilt` trägt die Neigung weiter: `mesh/field.ts` rechnet Knochentrennung, Maulinneres und Maulspalt (`jawGap`) im gedrehten Maulraum, der Poser legt die Zunge in diese Richtung. `stripes` staffelt nach Z und wird an einem geneigten Kopf zu Flächen; der Zebrakopf trägt deshalb eine eigene Fläche mit `bars` (`HorseHeadOptions.skin`), der Hals behält `surface`. Auch ein fremdes Maul an einem Pferdekopf zeigt deshalb schräg nach unten. Prüfungen, die „vor dem Maul“ messen, müssen entlang der Maulrichtung messen (`tests/hair.test.ts`) |
| Pferdekopf | `horseHead` in `build/head.ts`: Hirnschädel und Ganasche als Ellipsoide, gerader Nasenrücken und Unterkieferast als Kapseln, Vorgabe `tilt` 38. `softMouth` ist das kurze weiche Maul: Gelenk weit vorn, deshalb kurze Maulspalte. Nasenstil `flared` setzt zwei dunkle Nüstern seitlich an das Maulende. Der gebogene Hals kommt aus `curve` des Rumpfs |
| Raubkatzenkopf | `catMouth` in `build/head.ts`: Kern als erste Form (trägt die Schnurrhaare), Nasenrücken, zwei Schnurrhaarpolster, Unterkiefer nur als kleines Kinn. Unterschiede der Arten über `width`, `length`, `high`, `chin`, `hinge`. Auch Panda und Affe nutzen es mit kurzem `length` |
| Breite Maullinie | Der Maulkeil schneidet vom Gelenk nach vorn durch den ganzen Kopf, und Kieferformen verschmelzen nicht mit dem Schädel. Liegt das Gelenk hinten, zieht sich eine Linie quer über das Gesicht („Froschmaul“). Abhilfe: Gelenk nach vorn (`hinge` bei `catMouth` und `beak`), Unterkiefer erst kurz davor beginnen lassen |
| Flecken im Gesicht | Eine Form im Kopf zeigt ihre Farbe nur, wo sie die Haut durchbricht, also die nächste Form ist. Augenflecken (Panda), Wangen (Tiger) und Schleier (Eule) deshalb bis vor die Schädelfläche schieben |
| Scharfe Farbgrenzen | Die Breite einer Grenze zwischen zwei Flächen ist `fade` der Fläche (`surface(..., { fade })`), die der Bauchfarbe `SurfaceDef.edge` (Vorgabe 0,6; Pinguin 0,14). Kleine Werte kosten keine Rechenzeit. Untere Grenze ist eine Rasterweite des Netzes: In „Performance“ bleibt eine Grenze etwa eine Masche des groben Netzes breit, weil die Farbe je Ecke gespeichert wird. Schärfer ginge nur im Shader |
| Augen im Kopf | `EyeDef.sunk` versenkt den Augapfel um diesen Anteil seines Radius. Hervorquellende Augen an kleinen runden Köpfen (Katze, Affe, Eule) wirken unheimlich; `sunk` um 0,2 und ein kleinerer Radius helfen |
| Dreieckohr | Ohrstil `triangle`: Wurzel im Feld, Blatt und rosa Innenseite als flache `limb`-Details. Bleibt auch in „Performance“ spitz, wo eine Form im Feld verrundet |
| Mähne ums Gesicht | Wuchs `ruff` in `build/hair.ts` wächst als Kranz hinter dem Gesicht und am Hals. Die Mähnenform im Feld muss hinter den Augen liegen, sonst färbt sie in „Performance“ die Stirn |
| Flügelfaltung | Die Achsen einer Faltung sind `x` (Welt), `y` (Flächennormale) und `z` (Flügeltiefe); die zuerst genannte Drehung wirkt zuerst, `fit` verkleinert die erste Armdrehung an schmalen Körpern. `WingFold.low` setzt die Schulter an die Flanke statt an den Rücken; nur so liegt die Flosse des Pinguins seitlich an |
| Zungenbild | In Kopfbildern von `photo.mjs` kann die Zunge gerade herausschauen; das ist die Ruhebewegung, kein Fehler |

### Requirement: Regeln für den 2D-Modus und die Symbolleiste
Das Projektwissen MUST festhalten, wie der bewegte 2D-Modus gezeichnet wird und was Änderungen an Tieren, Umgebung, Kamera und Leiste dabei beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Darstellung, Umgebung, Kamera oder Leisten ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Aufbau | `Stage.setFlat` wechselt den Stil und baut Geometrie und Umgebung neu. `src/render/flatLook.ts` zeichnet das Tier ohne Perspektive in ein eigenes Bild (Farbe und Tiefe im Alphakanal) und setzt es mit Umrisslinien in die Szene. Beide Render-Modi nutzen dieselbe Geometrie `flat` ohne `FINE_TISSUE` (13 Attribute) |
| Referenz | Das Pausenbild (`profile.ts`, `flatScenery.ts`) gibt das Aussehen vor. Konstanten für Linie, Töne und ferne Seite stehen in `profile.ts` und gelten für beide. Wer dort Farben oder Landschaft ändert, ändert auch `flatLook.ts` und die `flat…`-Materialien in `surroundings.ts` |
| Farbflächen | `packInk` (`flatInk.ts`) gibt jeder Oberfläche einen von vier Kanälen; Farben stehen in einer Palette. Neue Oberflächen wirken von selbst, Muster über `patternChannel` (auch negative Anteile wie `bars`). Ein Muster mit neuem Weg braucht eine Anpassung in `paletteOf` und `flatLook.ts`, sonst fehlt es in 2D ohne Fehlermeldung. `shareChannels` verteilt nach sichtbarer Stärke; der Test erlaubt höchstens 0,4 % falsche Dreiecke in wilden Mischungen (Build 48: 0,38 %) |
| Reihenfolge | Land, Himmel und hinteres Wasser, Schatten (1), Tier (2,4), vorderes Wasser (2,7), Wetter (3). Das Tier liegt ohne Tiefenprüfung über allem Land, wie in der Pause |
| Rechteck um das Tier | `boxesOfBones` und `outline` grenzen ein, was gezeichnet und abgetastet wird. Verschiebt ein Change Haut weiter als 15 cm über ihre Knochen hinaus, `LOOSE` erhöhen, sonst wird sie abgeschnitten |
| Ansicht | Jede neue Kamerafahrt läuft durch `App.seen`. In 2D zählen nur Ziel und Abstand; `flatWindow` vergrößert den Ausschnitt, die Umgebung bleibt vom Ort der Gesamtansicht (`Stage.setWhole`) gesehen. Bildschirmorte immer über `projectBone`, `locate`, `under` und `metreAt` der Bühne berechnen |
| Stil wechseln | Nur `App.switchLook`. `wantsFlat` ist im Geschwindigkeitstest immer falsch |
| Neuer Ort | `Surroundings` mit `flat` baut die einfache Fassung für beide Modi; Bilder mit `FLAT=1` bei `moves.mjs` und `photo.mjs` |
| Kosten | In der Sandbox (Mesa ohne Grafikkarte) in „Performance“ rund 10 bis 15 % mehr Zeit je Bild als 3D, in „High Quality“ rund ein Drittel; Draw Calls 5 statt 3. Auf dem Fire-Tablet noch nicht gemessen |
| 3D unverändert | Vor und nach einem Change dieselbe Szene mit festem `MotionState` zeichnen und die Bilder vergleichen; das 3D-Bild war nach dem 2D-Modus auf den Bildpunkt gleich |
| Symbolleiste | Neue runde Knöpfe kommen in `#toolbar`. Mehr als acht passen auf 640 × 360 nicht mehr in eine Spalte. `bars.mjs toolbar` misst sie; `part` prüft, dass die Auswahl sie nicht verdeckt |
| Schalter merken | `switchOf` in `device.ts` für jede Wahl zwischen an und aus |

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
| Falsche Farbflächen im 2D-Modus | `tests/flatInk.test.ts` erlaubt 0,5 % der Dreiecke über 60 Mischungen und steht bei rund 0,38 %. Formen von Tieren nie wegen dieser Zahl ändern; steigt sie deutlich, die Verteilung in `flatInk.ts` verbessern |
| Wildes Ziehen | `wild pulling at any point of any body never leaves the limits` hängt vom Startwert des Zufalls ab: Die gerundet gespeicherte Haltung weicht bei einzelnen Folgen um mehr als 6 cm ab, vor Runde 5 in 8 von 112 Fällen, danach in 11 von 112. Der Test hat seither einen eigenen Startwert |
| Haltungsprüfsummen | Ändern sich Rumpf oder Flügel einer in `tests/fixtures/poses.json` geprüften Art, ihre Prüfsumme neu erzeugen und begründen (Runde 5: Mensch und Adler) |
| Bild des Hummers | In `photo.mjs` schneidet die Vorgabe die Scheren von der Seite ab; Zoom 0,66 zeigt das ganze Tier |

### Requirement: Regeln aus der sechsten Qualitätsrunde
Das Projektwissen MUST festhalten, wie eine Art nach Maß umgebaut wird und welche Regeln für Münder, Pfoten, gekippte Formen und Details aus der sechsten Runde gelten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change die Gestalt einer Art ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Erst messen | Vor dem Umbau die Verhältnisse des Vorbilds in der Seitenansicht aufschreiben (Rumpfhöhe zu Länge, Kopf, Hals, Beine, dickste Stelle, Ohren) und dieselben am Modell messen, danach wieder. Die Maßtabelle steht im Design des Changes |
| Umriss messen | `drawProfile` (`src/render/profile.ts`) zeichnet das Netz von der Seite auf der CPU. Als schwarzer Umriss mit fester Pixelzahl je Meter lassen sich Länge, Höhe und dickste Stelle zählen. Kästen der Formen je Körperteil enthalten keine Details (Zehen, Federn, dünne Beine), der Kopfkasten enthält den Hals |
| Gekippte Form | `EllipsoidDef.pitch` (Grad) kippt ein Ellipsoid zusätzlich zur Neigung seines Körperteils nach hinten (`placeShape` in `skeleton/build.ts`). Nackenschild des Triceratops: flaches Ellipsoid, 32° |
| Randzacken | Die Zacken am Schild sind `ball`-Details (`frillRim`), keine Formen: Im Feld verschmelzen sie mit dem Schild |
| Geschlossene Pfote | `FootOptions.closed` in `build/feet.ts` baut `paw` und `longPaw` aus vier kurzen, dicken Zehen ohne Krallen (Katze, Hase, Tiger). Krallenfinger wirken an kleinen runden Tieren wie Hände |
| Anker des Mauls | `HeadDef.anchors.mouth` muss nahe der Haut liegen. Liegt er tief im Kopf, schneidet der Maulspalt vom Gelenk bis zur Haut quer durch das Gesicht, und kleine Mundformen bleiben unsichtbar im Kopf. Beim Menschen lag er 22 cm unter der Haut; Änderungen an den Formen des Mundes zeigten deshalb keine Wirkung |
| Mund des Menschen | `lipMouth` in `build/head.ts`: kurzer Spalt, Mundlinie als Reihe flacher `stud`-Marken in Lippenfarbe, die sich selbst an die Haut legen. Lippen als Formen verschmieren in „Performance“ zu einem dunklen Fleck |
| Kapseln für fremde Haare | Schnurrhaare (`snout`, `lip`) wachsen an der ersten Kapsel am Knochen `mouth.snout`, Bärte (`chin`) an der ersten Kapsel am Kiefer (`mesh/hair.ts`). Ein Mund nur aus Ellipsoiden trägt keine Haare anderer Arten. Der Test `every form of hairFace sits on every kind of body` prüft nur eine Stichprobe von Paarungen; sie verschiebt sich, wenn eine Art ihre Gesichtshaare verliert |
| Bartwurzeln im Hals | Eine Haarwurzel, die mehr als 3 cm tief im Feld von Kopf und Hals liegt, wird verworfen. Ein dicker Hals unter einem kurzen Kinn lässt deshalb keinen Bart wachsen (Mensch: Hals 0,16 statt 0,2) |
| Haare färben die Haut | Haare ohne `fine` färben die Haut unter sich. In „Performance“ wird diese Farbe je Ecke gemischt und ergibt Flecken (Bart und Brauen des Menschen). Brauen als `fine` bauen; der Mensch trägt keinen Bart |
| Zunge und Teilebild | Reicht die Zunge beim Lecken nicht aus dem Maul, meldet `pictures.mjs` „the part is hidden“ (Mensch: `reach` 0,1) |
| Schweres Maul bündig | Bei `heavy` liegen die Kieferplatten mit ihrer breitesten Stelle in der Maulspalte. Die „Tasche“ unter dem Maul des Nilpferds war die runde Oberseite des Kieferellipsoids an der Schnittebene, nicht die Bewegung |
| Federohr | Ohrstil `tuft` (Eule, Greif): kleine Wurzel im Feld und zwei spitze `limb`-Federn. Als Form im Feld wurde es zum Knubbel |
| Rock der Eule | Die Kante am Bauch der Eule waren die Schenkel (`thick` 1,7). Ist der Bauch breiter als die Brust, versinken die Flügel im Körper |
| Porträt der Galerie | Das Porträt hält Abstand zu allem, was zur Kamera zeigt, auch zu gespreizt gebauten Flügeln. Ein kurzer, breiter Körper mit großen Flügeln erscheint darin klein (`tests/gallery.test.ts`, Untergrenze 0,8); bei der Eule halfen Brustbreite 0,52 und Flügelgröße 1,3 |
| Aufgestellte Flügel | Der sechste Wert von `wings(...)` legt auch aufgestellte Flügel (`raised`) zurück; Vorgabe 48 für Federn, 30 für Leder wie bisher. Der Greif nimmt 34, damit die Flügel über der Schulter stehen und den Löwenleib frei lassen |
| Schere | Die Finger von `pincer` liegen übereinander und etwas auseinander. Ab Größe 2,6 verdeckt die Schere des Hummers im Teilebild das Maul; es bleibt bei 2,4 |
| Aufgefächerte Zusatzbeine | `idleLegs` nimmt je Hüfte einen dritten Wert für den Fächer nach vorn oder hinten |
| Affe | Bleibt `stance: 2`, weil Arme und Hände daran hängen. `upright: 36` und gehockte Hinterbeine bringen die Hände an den Boden |
| Sohle am Anschlag | `soleOf` begrenzt die Sohle auf 0,5 m nach vorn. Der Fuß des Menschen (Größe 1,45) erreicht das gestreckt; `tests/feet.test.ts` misst die Wirkung der Länge deshalb von kurz nach natürlich |
| Umgebungsvariable `MODE` | In der Shell des Agenten ist `MODE` gesetzt und leer. Eigene Skripte brauchen einen anderen Namen |
| `photo.mjs` und Kopfbilder | Mehrere Aufträge mit Zoom `head` in einem Aufruf im Modus „Performance“ brechen mit einem Fehler in `syncMotion` ab, auch mit dem Stand vor dieser Runde. Je Auftrag ein Aufruf geht |
| Blinzeln im Bild | Ein Kopfbild kann ein Blinzeln treffen; das Auge wirkt dann wie zugeklebt. Vor einer Wertung ein zweites Bild machen |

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

### Requirement: Regeln für den Paarungsmodus und den Stammbaum
Das Projektwissen MUST festhalten, wie Paarung, Stammbaum und Spielmodi gebaut sind und was Änderungen dabei beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Spielmodi, Speicher, Links, Bühne oder Körperstellen ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Neuer Spielmodus | Eintrag in `GAME_MODES` (`src/app/modes.ts`) und ein Fall in `App.chooseMode`. Eigene Leisten in `App.inset`, `syncControls` und `blockBackground` berücksichtigen, Offenes in `openThings` und `closeTop` |
| Aufteilung | `src/breeding/` Mischung, Namen, Zustand des Paares ohne Browser; `src/app/breeding.ts` Ablauf und Bedienung; `src/render/couple.ts` zwei Tiere auf der Bühne; `src/view/coupleView.ts` ihre Ansicht; `src/app/familyTree.ts` Stammbaum |
| Wem die Bühne gehört | `Breeding.holdsStage`: Dann zeigt `Stage` ein `Couple`, `App.build` ruht, und `requestBuild` und `showBuild` tun nichts am gezeigten Tier. `App.whole` liefert die Gesamtansicht für beide Fälle |
| Fertiges Netz zeigen | `App.present` setzt Tier und Netz zusammen auf die Bühne, `showAnimal` lässt es erst berechnen und beendet die Paarung |
| Gedrehtes Tier | Verschiebungen der weichen Haut stehen in Weltrichtungen; `AnimalBones` dreht sie nur für eine halbe Drehung mit. Andere Drehungen brauchen dort eine Matrix |
| Eltern eines Tieres | `parents` mit zwei Schlüsseln in `CurrentAnimal`, `SavedAnimal` und jedem Eintrag im Speicher. Wer ein Tier weiterreicht, reicht sie mit |
| Vorfahren | Nur über `Ancestry`: `add` macht aus einem Baum Schlüssel, `keep` schreibt sie, bevor das Tier selbst gespeichert wird, `family` liest den Baum. Ein neuer Speicherplatz mit Tieren muss in `Ancestry.others`, sonst wird sein Stammbaum aufgeräumt |
| Neue Körperstelle | Einer Einheit in `unitsOf` (`src/breeding/mix.ts`) zuordnen; ohne Eintrag käme sie immer von Tier 1. `inheritedParts` und Links übernehmen sie von selbst |
| Neue Angabe je Tier | Auch in `breed` mischen |
| Farben mischen | `MIXES`, `loadMix`, das gesperrte Feld in `index.html`, Abschnitt 10 (`colors`) im Link und ein Feld `colors` in `StoredAnimal` sind vorgesehen |
| Größe des QR-Codes | `EASY_VERSION` 16 (81 Module). `isEasyToScan` rechnet die Länge, `familyUrl` kürzt. Bei anderer Version `EASY_BYTES` nach der QR-Norm mitändern, der Test vergleicht beide. Alte Versionen lesen höchstens 4096 Zeichen |
| Mehrere Netze nacheinander | `MeshClient` beantwortet jeden Auftrag, `MeshBuilder` nur den neuesten |
| Verborgene Leiste | Die Kamera misst mit `offsetLeft`, wie viel die Symbolleiste verdeckt. Mit `display: none` ist das 0 und die Kamera rückt ins Unendliche; deshalb `visibility` |
| Prüfen | `tests/breeding.test.ts`, `tests/family.test.ts`, `node tests/smoke.mjs breeding`, `bars.mjs breeding born` mit sehr langen Namen |

### Requirement: Regeln für den Kartoffel-Modus
Das Projektwissen MUST festhalten, wie frei gebaute Wesen entstehen und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change den Kartoffel-Modus, den Katalog oder Bauformen ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Ablage | Alles in `src/potato/`: `plan` (Daten), `donor` (Teile aus Spendern), `skeleton`, `field` und `skin` (Haut), `figure` (was eine Bewegung will), `footing` (Umriss und Boden), `poser` (Gang), `performer` (Bewegung, Pause, Kamera), `holes`, `query` (Abfragen), `render`, `creatures` (17 Testwesen, `randomPlan`, `rebuilt`). Tests in `tests/potato.test.ts` |
| Spender | Teile sind Ausschnitte normal gebauter Tiere. Formen des Spenders nie kopieren, sonst wird `shapeDistance` polymorph. Wer eine Bauform oder Art ändert, ändert alle Wesen mit diesen Teilen; gespeicherte Pläne bleiben gültig, sehen aber anders aus |
| Dünne Teile | Vogelbeine, Fangarme, Flügel bestehen aus Details ohne Form. Bodenkontakt und Größe immer auch über `PieceDef.outline` rechnen, sonst versinkt das Wesen (Flamingo stand 1,4 m zu tief) |
| Plan | `POTATO_KINDS` nur anhängen. Löcher zählen ab dem Stecker des Trägers bei Größe 1, ungespiegelt. `repairPlan` muss beim zweiten Mal nichts ändern: Richtungen nicht erneut normieren, kein −0 |
| Drehungen | Richtungen aus dem Plan sind gerundet; vor jeder Drehung normieren, sonst strecken sich Knochen |
| Grenzen | 240 Knochen (`STIFFENS`), 32 Oberflächen, `triangleLimit`: 15.000 bis 23 Teile, darüber 650 mal Teilezahl; füllen Details es allein, kommt höchstens ein Drittel für die Haut dazu (schwerstes von 80 Zufallswesen: 44.400), 150.000 in „High Quality“ |
| Bauzeit (Sandbox, Stufe 3) | Gesteckt erst/versetzt: 5 Teile 36/4 ms, 10: 40/5, 25: 114/13, 50: 98/14 („Performance“); 100/14, 154/20, 765/66, 606/74 („High Quality“). Weich, erst/nach einer Änderung: 8 Teile 54/9, 25: 113/14 bis 58, 50: 205/14 bis 95 ms („Performance“), 0,41/0,03, 0,64/0,04, 1,5/0,1 s („High Quality“). Fire-Tablet rund das Zehnfache. Gang 0,02 ms je Bild in allen Bewegungen |
| Ziehen | Gezogenes als `fragment` gesteckt zeigen; weich erst nach dem Loslassen und im Worker |
| Gleichgewicht | `STEADY` 1,2 Rumpfradien lässt alle 58 nachgebauten Arten stehen (Frosch 1,0, T-Rex 0,78). Kleiner gewählt, fallen Ente und Huhn um |
| Stand | Wunschhöhe eines Beins ist seine gebaute Länge; nur über 52° Spreizung wird gekürzt. Sonst neigen sich nachgebaute Tiere |
| Werkzeug | `node tools/agent/potato.mjs <Wesen, Art oder plan.json> --joint= --look= --motion= --times= --frozen --sheet=`; Arten werden aus eigenen Teilen nachgebaut |
| Unverändert | Katalog, Skelett und Vermaschung der Tiere bleiben unberührt; der Fingerabdruck aller Netze ist gleich |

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

### Requirement: Regeln aus der siebten Qualitätsrunde
Das Projektwissen MUST die Regeln und Fallstricke festhalten, die beim Umbau von Mensch, Krake, Nashorn, Delfin, Koala, Hummer, Erdmännchen und Nilpferd gefunden wurden.

#### Scenario: Gefaltete Beine
- **WHEN** ein Bein gefaltet gebaut werden soll, etwa zum Sitzen
- **THEN** ist bekannt, dass es sich nur um 3 % weiter falten darf (`shortest` in `src/animation/poser.ts`), die Füße deshalb einsinken oder rutschen und `PoseCheck` jede Haltung ablehnt; eine sitzende Art braucht einen Change an der Animation und ist allein im Katalog nicht zu bauen

#### Scenario: Sohle aus den Maßen des Fußes
- **WHEN** die Glieder eines Fußes als Details umgebaut werden
- **THEN** ist bekannt, dass `soleOf` in `src/scenery/terrain.ts` die Sohle aus den Punkten und Radien aller `limb`-Details und Formen am Fußknochen ableitet; schmalere oder kürzere Glieder verkleinern die Sohle, und der Fuß rutscht auf Steinen und im Gebirge über die Grenze von 4 mm

#### Scenario: Zählbare Haare
- **WHEN** ein Haarwuchs mit `soft: 0` gebaut wird
- **THEN** ist bekannt, dass `tests/hair.test.ts` Locken an der Beweglichkeit ihrer Wurzel trennt und dann nur eine einzige zählt; auch anliegende Haare brauchen einen kleinen Wert wie 0,05

#### Scenario: Feine Zeichnung auf dem Fell
- **WHEN** eine Art feine Linien nur an einer Stelle des Körpers braucht
- **THEN** ist bekannt, dass Muster einer Oberfläche rund 26 cm breit sind und um den ganzen Körper laufen, und dass einzelne Haare mit `fine`, quer gekämmt und anliegend, eine Linie auf der Haut zeichnen, die dem Körper folgt und die Haut nicht färbt

#### Scenario: Dunkle Kleinteile im groben Gitter
- **WHEN** eine kleine dunkle Form wie eine Nase auf einem hellen Kopf sitzt
- **THEN** ist bekannt, dass sie in „Performance“ die ganze Umgebung färbt, und dass ein starres Detail (`ball`) vor einer kleinen Form in der Farbe des Kopfs in jeder Darstellungsart gleich aussieht

#### Scenario: Linien auf der Haut
- **WHEN** ein Mund oder eine Falte als Linie auf der Haut liegen soll
- **THEN** ist bekannt, dass eine Reihe von `stud`-Details, die sich überlappen, der Haut folgt, dass jeder Punkt Dreiecke kostet (17 Punkte je Seite brachten das Nilpferd über das Budget) und dass nur die Punkte zählen, die nicht im Maulspalt verschwinden

#### Scenario: Erste Form eines Kopfs
- **WHEN** ein Kopf aus mehreren Formen neu aufgebaut wird
- **THEN** ist bekannt, dass Kopfhaar um die erste Form wächst, die keine Kapsel ist, und Bart und Schnurrhaare an der ersten Kapsel von Schnauze oder Kiefer; die Reihenfolge der Formen ist deshalb Teil des Entwurfs

#### Scenario: Teile je Körperseite
- **WHEN** die linke und die rechte Seite einer Art verschieden sein sollen
- **THEN** ist bekannt, dass ein Teil je Körperstelle im Katalog überschrieben werden kann (wie `footFrontRight` des Hummers), ohne dass Skelett oder Netz davon wissen müssen

#### Scenario: Bildausschnitt der Werkzeuge
- **WHEN** mit `tools/agent/photo.mjs` ganze Tiere von der Seite aufgenommen werden
- **THEN** ist bekannt, dass ein kleinerer Wert für den Ausschnitt weiter weg zeigt: 0,8 zeigt aufrechte Arten ganz, der Hummer mit seinen Scheren braucht 0,6

### Requirement: Regeln für Symbole, Hinweise und Bilder der Tiere
Das Projektwissen MUST festhalten, wo Symbole, Hinweise und kleine Tierbilder entstehen und was neue Knöpfe, Hinweise und Modi dabei beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change einen Knopf, einen Hinweis, einen Spielmodus oder eine Liste eigener Tiere ergänzt
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Neues Symbol | Eintrag in `ICONS` (`src/app/icons.ts`), Feld 24 × 24, runde Enden, `currentColor`, Linie 1,8 bis 2,2. In der Seite `<button data-icon="name">Wort</button>`, im Code `setButton(knopf, name, wort)`; beide setzen auch `aria-label`. Danach `textContent` des Knopfs nie mehr direkt setzen, sonst ist das Symbol weg |
| Gleiche Bedeutung | Erst in `ICONS` nachsehen: `undo` gebogen, `back` gerade, `eraser` für Größen, `close` für Schließen und Abbrechen, `thumbUp` für OK und Fertig, `plane` für Teilen |
| Tierfiguren | `FIGURES` baut Tiere aus Rumpf (Breite 5), Kopf (3) und Gliedern (1,8), nach links schauend. So bleiben sie in 26 Pixeln lesbar; reine Umrisse mit vier Beinen tun das nicht |
| Platz | Unter 481 Pixeln Breite oder 521 Höhe verschwinden Worte im Modus „Skelett“, unter 351 Breite oder auf niedrigen Bildschirmen bis 760 Breite in der Teileauswahl. `bars.mjs` misst alle Leisten; Menüs rechts misst es nicht, dort Texte selbst auf Überstand prüfen („Morgendämmerung“, „High Quality“) |
| Modi | Ihre Pfade stehen noch in `src/app/modes.ts` |
| Neuer Hinweis | `App.note` setzen und `syncNotice` rufen. Ein neues Objekt gilt als neue Nachricht, dasselbe nicht. Erklärender Text neben einem bleibenden Knopf: `FadingHint(text, bereich)` |
| Neue Aktion in einem Hinweis | Auch in `App.offers` aufnehmen, sonst geht sie nach 5 Sekunden verloren. `offers` rechnet beim Öffnen des Menüs aus dem Zustand nach und merkt sich nichts |
| Neuer Spielmodus | Die Angebote im Menü „Modus“ stehen unter beliebig vielen Modi. „Zurückholen“ ruft `showAnimal`; ein Modus, der die Bühne selbst belegt, muss vorher enden |
| Zeit | `HintTimer` zählt nur lesbare Zeit. Neue Leisten, die einen Hinweis verdecken, blenden ihn mit `display: none` aus oder machen ihn `inert`, dann hält die Uhr an |
| Vorlesen | Nur `#spoken` ist `role="status"`; der sichtbare Hinweis ist es nicht, sonst wird doppelt vorgelesen |
| Verblasst oder geschlossen | `Stash.mute` und `Stash.dismiss`; `fresh` heißt noch nicht gesehen, `announced` noch nicht geschlossen |
| Bild eines eigenen Tieres | `App.snapshots.of(tier)` liefert ein fertiges Element, das sich selbst zeichnet, sobald es zu sehen ist |
| Zwischenspeicher | `PictureStore` in IndexedDB, Schlüssel mit Build. Nie im localStorage, dessen Platz den Tieren gehört |
| Erstes Bild | Teuer sind WebGL-Kontext und Shader, nicht das Zeichnen. `Stage.prepare` übersetzt sie im Hintergrund |
| Browser-Tests | Hinweise verschwinden: „Zurückholen“ über das Menü „Modus“ prüfen, nicht über den Hinweis |

### Requirement: Regeln aus der zweiten bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Gorilla, Papagei, Gepard, Eichhörnchen, Esel, Waschbär, Buckelwal und Orca entstanden sind.

#### Scenario: Bauformen der zweiten Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `apeHead` und `apeNose` (`build/apes.ts`), `climbFoot`, `longTail` und `bandedWings` (`build/parrots.ts`), `whaleHead`, `whaleMouth`, `blowhole`, `whaleFin` und `backFin` (`build/whales.ts`) sowie `ringsAlong`, `spot`, `faceLine` und `brushEar` (`build/marks.ts`); `arrivals2.ts` zeigt mit `wearing` und `plus`, wie man ein fertiges Teil ersetzt oder um Formen und Details ergänzt

#### Scenario: Zeichnungen, die scharf bleiben müssen
- **WHEN** eine Art an einer Maske, einem Fleck, einem Streifen im Gesicht oder an Ringen erkannt wird
- **THEN** wird die Zeichnung als Detail über der Haut gebaut, weil Farben der Haut in „Performance“ über eine Masche verlaufen und ein kleines Gesicht ganz umfärben: Ringe mit `ringsAlong` auf einem `chainTail`, Flecken und Linien mit `spot` und `faceLine`; die Marken sind 4 bis 7 mm dünn und überlappen weit, sonst wirken sie wie Perlen; ein hoher Fleck auf einem kleinen Kopf braucht mehrere Reihen; ein gewölbtes Blatt auf einer gedachten Kugel verschwindet unter der verschmolzenen Haut

#### Scenario: Fallstricke der zweiten Gruppe
- **WHEN** eine neue Art gebaut wird
- **THEN** gilt: feine Haare (`fine`) werden mit jeder Spalte um 12 % kürzer, ab der neunten Spalte ist die Länge negativ und `tests/hair.test.ts` scheitert mit einem Lesefehler, also höchstens sechs bis acht Spalten; der Schwanz dreht sich im Flug mit dem Rumpf, ein Vogel mit `upright` weit über der Neigung seines Schwanzes trägt ihn im Flug nach oben; ein langes Maul mit Gelenk weit hinten klafft schon bei 3 Grad um Zentimeter, deshalb kleine `amplitude` und schmale `lip`; die Unterfarbe eines Fells (`under`) fleckt Kopf und dünne Arme, dort eine einfarbige Oberfläche nehmen; Arme aufrechter Tiere liegen nur in der Ruhehaltung vor der Brust und hängen im Stand; `beak` mit `width` über etwa 0,12 und `deep` 1,5 wird so groß wie ein Vogelkopf

#### Scenario: Zufällige Mischungen nach neuen Arten
- **WHEN** nach einer neuen Gruppe ein Test mit zufälligen Mischungen scheitert
- **THEN** wird zuerst geprüft, ob er auch scheitert, wenn man die Teile der neuen Arten in der betroffenen Mischung durch alte ersetzt; `manySelections` zieht nach jeder neuen Art andere Mischungen, und nach Gruppe 2 lagen so ein alter Mangel beim gerundeten Speichern von Haltungen (`wild pulling`, jetzt mit eigenem Startwert) und ein Rutschen von 13 mm bei Vorderbeinen von Hummer und Chamäleon offen (Grenze für Mischungen jetzt 15 mm)

#### Scenario: Stand der Engstellen mit 66 Arten
- **WHEN** weitere Gruppen folgen
- **THEN** ist bekannt: jede Gruppe bekommt einen eigenen Stapel Bilder (`arrivals2`: 186 KB, alle zusammen 1,9 MB, größtes Blatt 23 KB bei Grenze 30 KB); der Buckelwal braucht auf der feinsten Stufe von „Performance“ 14.544 von 15.000 Dreiecken und ist damit das teuerste reine Tier; `tools/agent/crowd.mjs` führt nur noch die 46 Namen, die noch fehlen

### Requirement: Regeln für die Kartoffel-Werkstatt
Das Projektwissen MUST festhalten, wie die Werkstatt des Modus „Kartoffel“ gebaut ist und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change die Werkstatt, ihre Liste oder die Bühne ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Ablage | Zustand ohne Bildschirm in `src/potato/workshop.ts` (`Workshop`), Speicher in `store.ts`, Töne in `sounds.ts`, Worker in `skinJob.ts`, `skinClient.ts`, `potato.worker.ts`. Bildschirm in `src/app/potato.ts` (`Potato`), `potatoList.ts`, `potatoPictures.ts`, `potatoSound.ts`, `potato.css` |
| Anbindung | `app.ts` fragt `potato` wie `breeding`: `isOpen`, `openThings`, `insets`, `whole`, `seen`, `motionState`, `dustPoint`, `frame`, `restage`, `closeTop`. Das DOM des Modus entsteht in `potato.ts`; `index.html` bleibt unberührt |
| Bühne | `stage.workbench(Oberflächen)` gibt Szene, Materialien und Stil heraus, `setGuest` meldet das Wesen beim Ausprobieren für Wasser, Schatten und 2D an; der Modus leert die Bühne (`stage.clear()`), zeigt beim Bauen die ebene Wiese (`host.outdoors`) und hängt eigene `PotatoActor` ein. `Stage.resize` kennt einen linken Rand für die seitliche Liste |
| Zwei Netze | `main` (gesteckt, immer da) und `soft` (aus dem Worker). Jede Berührung ruft `harden()`. Neu bestellt wird von selbst: `SoftTimer.tick` in `frame` setzt die Wartezeit, sobald nichts gehalten wird (`busy`), keine weiche Haut da ist und der Worker nicht gerade dieses Wesen rechnet. Wer einen neuen Zustand für Finger einführt, nimmt ihn in `busy` auf |
| Weiche Haut | Ein Netz je Teil (`PotatoField.family`, `meshFamily`): nur mit dem Träger verschmolzen, nie mit Geschwistern. Ein Netz über alles verklebt eng stehende Teile, und die Haut reißt in der Bewegung |
| Gegenstücke | `twinned(plan, id)` sagt, ob ein Teil oder ein Vorfahr ein Gegenstück hat. An solche Träger kommt nie ein weiteres `mirror` (`dropHeld`, `mirrored`), sonst verdoppelt jede Stufe einer Kette |
| Zeitgeber | Keine `setTimeout` für Schritte des Bauplans. Offenes wie die Raddrehung liegt in einem Objekt (`WheelTurn`), wird in `frame` fällig und vor jedem Griff, Knopf, Tastendruck und in `close()` abgeschlossen. `show()` und `changed()` tun bei geschlossenem Modus nichts |
| Abnehmen | Kein Neubau: `actor.adjust(Teil, 0,0001)` versteckt, `bestSnap(..., except)` übergeht die Teile. Gebaut wird beim Loslassen |
| Koordinaten | Beim Bauen steht das Wesen um `lift` höher als gebaut. Strahlen (`ray`) und Punkte (`project`) rechnen das heraus; Abfragen aus `query.ts` gelten in Baukoordinaten |
| Zeiger | Der Modus hört am Fenster in der Capture-Phase und schluckt, was ihm gehört. Der erste Bauch und die Wiese gehen an die Kamera durch. `letGo()` leert alle Zeigerzustände beim Öffnen, Verlassen und bei `blur`; Enden von Fingern werden auch bei geschlossenem Modus ausgetragen. Im Test hebt `touchMove` mit weniger Punkten einen Finger; `touchEnd` nimmt alle weg |
| Ziehbare Knöpfe | Was mit dem Finger gezogen wird, braucht `touch-action: none` und fängt den Zeiger schon bei `pointerdown` ein; Mausbewegungen prüfen `buttons`. Sonst bricht der Browser mit `pointercancel` ab, oder eine schnelle Maus verlässt den Knopf vor dem Einfangen |
| Liste | `PotatoList` setzt `GroupedList.axis` zur Laufzeit (`reveal`), weil die Liste bei höchstens 520 px Höhe quer links steht. Kacheln haben `touch-action: none`: Die Liste folgt dem Finger selbst und läuft mit Schwung aus (`Swing`), `pullOrScroll` entscheidet zwischen Wischen und Herausziehen (65°). Mit `pan-x` übernimmt der Browser bei schrägen Wegen und bricht das Ziehen ab |
| Reine Entscheidungen | `src/potato/gestures.ts` (`SoftTimer`, `WheelTurn`, `Fingers`, `pullOrScroll`, `Swing`) hat keinen Bildschirm und ist in `tests/gestures.test.ts` geprüft. Neue Regeln für Gesten gehören dorthin |
| Symbole und Hinweise | Knöpfe der Werkstatt nur über `setButton`, `iconOf` und `motionIcon` aus `src/app/icons.ts`, gleiche Bedeutung mit demselben Symbol wie im übrigen Spiel. Hinweise über `FadingHint`; `potato.ts` hat keinen eigenen Zeitgeber dafür |
| Anderes Tier | Wer bei offener Werkstatt ein Tier zeigt, geht über `App.showAnimal`; das schließt den Modus zuerst. `showBuild` hält Bauten sonst zurück, bis der Modus endet |
| Katalog ändert Teile | Spender folgen dem Katalog von selbst. Nach Änderungen an Arten `tests/potato.test.ts` laufen lassen: Bodenhöhe (`lowest` in `skeleton.ts`) und die Proben in `creatures.ts` hängen an Maßen der Teile |
| Arten je Teilart | `pieceDef` baut das Spendertier. `Potato.warm` baut alle in Scheiben von 6 ms vor, sonst stockt das erste Öffnen der Reiter |
| Zeiten (Sandbox, „Performance“) | Ziehen: 16,7 ms je Bild bei 5, 25 und 50 Teilen, Suche nach dem Loch 0,7 ms, Abnehmen 2 bis 3 ms, Neubau gesteckt 4/13/18 ms, weich im Worker 25/149/222 ms (je Teil ein eigenes Netz, Build 78). „High Quality“ mit 25 Teilen: 87 ms und 1,4 s, 100 ms je Bild in der Sandbox ohne Grafikkarte; Zeitprüfungen des Finger-Laufs (`timed` in `workshop.mjs`) melden dort „skip“, wenn die Seite die Finger später sieht als gesendet |
| Speicher | 40 Umbauten lassen die Zahl der Geometrien gleich; nach dem Verlassen ist sie wie vorher. Der Haufen bleibt um etwa 7 MB größer, weil die Spendertiere im Speicher bleiben |
| Werkzeug | `node tools/agent/workshop.mjs <Ordner> <BxH> flow|plug|touch|look|speed=<Teile>|memory [--mode= --joint=]`. `touch` prüft gut 60 Schritte in allen sechs Formaten. Fingerstellen werden gesucht (`find` für ein Teil, `meadow` für freie Wiese), nie angenommen: Feste Stellen lagen je nach Format und Kamerafahrt auf einem anderen Teil oder einem Knopf |
| Prüfen | `tests/workshop.test.ts`, `tests/gestures.test.ts`, `tests/sounds.test.ts`, `node tests/smoke.mjs potato`, `node tools/agent/bars.mjs potato potato-try` |
| Folgeschritt | `kartoffel-uebernehmen`: das Wesen im normalen Modus; was es vorfindet, steht im Design von `kartoffel-teilen` |

### Requirement: Regeln für den Gummikörper
Das Projekt MUST beim Gummikörper des Skelettmodus (`src/animation/squish.ts`) diese Regeln einhalten.

#### Scenario: Nur Auslenkungen
- **WHEN** der Gummikörper erweitert wird
- **THEN** rechnet er weiter nur die Auslenkung gegenüber der Haltung des Posers und fügt in Ruhe nichts hinzu: `active` ist dann `false`, und weder Poser noch Knochenmatrizen werden angefasst

#### Scenario: Kräfte im Maß des Körpers
- **WHEN** Halt oder Sehnen eingestellt werden
- **THEN** stehen sie in `KINDS` je Art des Körperteils in der Einheit „Masse des ganzen Körpers mal 1 m/s²“ (zehn davon sind etwa das Körpergewicht), damit Maus und Elefant gleich schnell schwingen

#### Scenario: Form über Knochenmatrizen
- **WHEN** Dehnung sichtbar werden soll
- **THEN** geschieht das über die affine Abbildung je Knochen in `AnimalBones.update()`, nie über neue Vertex-Attribute oder Shader; passive Knochen übernehmen die Abbildung ihres führenden Knochens

#### Scenario: Kurze Hebel
- **WHEN** ein starres Teil gedreht wird
- **THEN** bekommen Füße, Hände und Köpfe unter 25 cm kein eigenes Ende und drehen mit dem tragenden Knochen; das Ende eines langen Kopfes wird gegen sein Gelenk gehalten, nicht gegen seinen Ort, und hat keine Sehne zum Hals

#### Scenario: Boden
- **WHEN** an einem Punkt nach unten gezogen wird
- **THEN** wird schon das Ziel des Fingers auf den Boden begrenzt; ein Ziel im Boden erzeugt sonst Scheinkräfte von über 80 Einheiten

#### Scenario: Prüfen
- **WHEN** der Gummikörper geändert wird
- **THEN** zeigen `node tools/agent/squish.mjs` Bildfolgen aus dem gebauten Spiel mit gesteuerter Uhr, und `tests/squish.test.ts` prüft Energie, Endlage, Reihenfolge der Gelenke und wildes Ziehen aller Arten

#### Scenario: Bildvergleich
- **WHEN** zwei Stände pixelgenau verglichen werden sollen
- **THEN** ist zu beachten, dass Bilder aus `photo.mjs` und `moves.mjs` schon zwischen zwei Läufen desselben Stands abweichen, weil vor dem ersten Bild Zeit in echter Uhr vergeht; Gleichheit ohne Squishy sichern deshalb Tests auf Zahlen

### Requirement: Regeln aus der dritten bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Robbe, Faultier, Otter, Rotem Panda, Biene, Marienkäfer, Meerschweinchen und Hamster entstanden sind.

#### Scenario: Bauformen der dritten Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `flipper`, `flipperTail` und `webPaw` (`build/swimmers.ts`), `petalEar` und `clawFoot` (`build/rodents.ts`) sowie `clearWings`, `shellWings`, `abdomen`, `spareLegs`, `sting` und `sipNose` (`build/bugs.ts`); `arrivals3.ts` zeigt mit `calm`, wie man die Schritte einer Art beruhigt

#### Scenario: Tier, das an Land robbt und im Wasser schwimmt
- **WHEN** eine Art wie die Robbe an Land auf dem Bauch liegen und im Wasser schwimmen soll
- **THEN** bekommt sie keine tragenden Beine (`standing: false`, hinten `noLeg`) und Flossen mit zwei Knochen: Ein Tier ohne tragende Beine schwimmt nur dann auch an Land, wenn eine Flosse genau einen Knochen hat; mit zwei Knochen kriecht es wie die Schlange und rudert im Wasser trotzdem; die Mitte des Bauchs liegt bei Kriechern 0,1 unter der Mitte zwischen Brust und Po, `tuck` hebt sie; die Hinterflossen sind das Teil „Schwanz“

#### Scenario: Runde und scharf begrenzte Details in „Performance“
- **WHEN** ein Detail in „Performance“ rund oder scharf begrenzt sein muss
- **THEN** wird es als `sheet` gebaut: `limb`, `tube` und `ball` haben in „Performance“ nur sechs Seiten und werden kantig, ein `sheet` hat sein eigenes Gitter und ist doppelseitig; so entstehen die Kuppel und die Punkte des Marienkäfers (Scheiben, die der Kuppel folgen) und der Hinterleib der Biene (ein Blatt je Streifen); Hülsen (`ringsAlong`) um eine dicke Haut versinken in Stücken, und Farbbänder der Haut verlaufen über eine Masche

#### Scenario: Flügel der Insekten
- **WHEN** ein steifer Flügel oder ein Deckflügel gebaut wird
- **THEN** gilt: der Schlag addiert sich über die Knochen `arm`, `hand` und `tip`, ein steifer Flügel hängt deshalb ganz am Knochen `arm`, sonst rollt er sich ein; die Drehungen von `fold` wirken in der genannten Reihenfolge um feste Achsen; `fit` kürzt die erste Drehung des Arms, Deckflügel brauchen `fit: 0`, sonst schließen sie nicht; `low: true` setzt die Schulter an die Flanke; beim Marienkäfer ist der Deckflügel der Knochen `arm` und klappt über `fold` zu, der klare Flügel hängt an `hand` und `tip` und liegt gefaltet unter der Kuppel

#### Scenario: Fallstricke der dritten Gruppe
- **WHEN** eine neue Art gebaut wird
- **THEN** gilt: die Lider großer Augen an der Seite des Kopfes (`side`) kippen von vorn gesehen nach innen und wirken böse, freundliche Insektenaugen sitzen mit `front` und `yaw` um 32 bis 36 Grad; ein Ohr an einem Kopf ohne Hals verschwindet im Rumpf, wenn es nach hinten läuft, es muss seitlich vom Kopf abstehen; Reihen von Marken über einem hohen Feld wirken wie gerippte Platten, besser eine Form der Haut in der Farbe des Felds und darüber nur eine dünne Reihe für den Rand; die Höhe der Hüfte folgt `reach`, zu kurze Insektenbeine lassen eine breite Kuppel aufsetzen (Marienkäfer 0,36, Biene 0,25); die Lebhaftigkeit der Schritte folgt der mittleren `amplitude` der Beine, das Tempo der Gangart nicht

#### Scenario: Freundliche Gesichter
- **WHEN** ein Gesicht streng, verschlafen oder wie das einer anderen Art wirkt
- **THEN** gilt: Lider in der Farbe des Auges (`lidColor`) sind unsichtbar, so bleiben große Insektenaugen rund und offen; ein helles Gesichtsfeld ist eine eigene Form der Haut, die einige Zentimeter vor den Schädel tritt, sonst bleibt sie unter ihm verborgen; eine breite Zeichnung im Gesicht besteht aus wenigen großen, flachen, weit überlappenden Marken statt aus vielen kleinen in Reihen; ein Blatt auf der berechneten Fläche einer Form versinkt, weil die verschmolzene Haut mehrere Zentimeter davor liegt; bei flachen Gesichtern schneidet das Maul quer durch Backen, die bis zu ihm reichen, dagegen hilft `catMouth` mit `hinge` weit vorn (0,5), dann braucht die Zunge mehr `reach`, sonst meldet `pictures.mjs` „the part is hidden“; wächst ein Kopf, muss der Anker des Mauls mit nach außen, sonst meldet `pictures.mjs` „nothing belongs to the part“

#### Scenario: Schwebende Nase
- **WHEN** ein Maul den Ansatz der Nase weit außerhalb des Kopfes vorgibt
- **THEN** setzt `landOn` in `src/skeleton/build.ts` ihn auf die nächste Haut, sobald er 12 cm oder weiter von allen Formen des Gesichts entfernt ist; unter dieser Schwelle bleibt er, weil sich sonst Krokodil und Flamingo ändern

#### Scenario: Zufällige Mischungen nach der dritten Gruppe
- **WHEN** nach einer neuen Gruppe ein Test mit zufälligen Mischungen scheitert
- **THEN** ist bekannt, dass nach Gruppe 3 zwei alte Mängel offen lagen: die schwebende Nase (behoben) und ein Rutschen tragender Füße von 5,4 cm im Rennen bei Beinen von Gepard, Pegasus, Eule und Maus (Grenzen in `tests/posture.test.ts` jetzt 6 cm und 0,6 % der Läufe; die Ursache liegt in der Bewegung und steht in `docs/zu-pruefen.md`)

#### Scenario: Stand der Engstellen mit 74 Arten
- **WHEN** weitere Gruppen folgen
- **THEN** ist bekannt: der Stapel `arrivals3` hat 23 Bilder und 208 KB, alle zusammen 2,1 MB, größtes Blatt weiter 23 KB bei Grenze 30 KB; das Faultier braucht auf der feinsten Stufe von „Performance“ 14.084 von 15.000 Dreiecken, der Rote Panda 13.542, beide wegen der Haare und Marken; `tools/agent/crowd.mjs` führt nur noch die 38 Namen, die noch fehlen

### Requirement: Regeln für gespeicherte, geteilte und bewegte Kartoffel-Wesen
Das Projektwissen MUST festhalten, wie Wesen gespeichert, geteilt und bewegt werden und was Änderungen daran beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Speicher, Links, Bewegungen, Orte oder den Bauplan der Wesen ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Speicherplatz | Ein Eintrag in `zoo.animals` hat `potato` (Bauplan) statt `animal`; `ANIMAL_VERSION` bleibt gleich. Ersetzte Wesen liegen in `zoo.potato.kept` (`PotatoShelf`), Name und Weggeräumtes in `zoo.potato` |
| Zwei Leser | `readOwnPlan` für den eigenen Speicher (schnell, weil Listen oft gelesen werden), `readPlan` für alles Fremde (streng, baut Spender). Nie `repairPlan` allein auf fremde Daten anwenden: Es lässt Kreise stillschweigend weg und kennt keine Obergrenze |
| Link | Abschnitt 12 hat eigene Unterabschnitte (`BLOCK`); Unbekanntes wird übersprungen. Bits stehen im Kommentar von `potatoLink.ts`; ihr Sinn ändert sich nie, sonst `FORMAT` erhöhen. Abschnitt 1 nennt daneben die Art 255 (`NO_SPECIES`), die es nie geben darf: Ältere Versionen raten deshalb zum Neuladen |
| Runden | `compactPlan` rundet Orte auf 5 mm, Richtungen auf weniger als ein halbes Grad und ist beim zweiten Mal wirkungslos. Nahe der Gegenrichtung (Bein auf dem Rücken) würde ein Teil sich drehen, deshalb gleicht `turn` aus. Vergleiche nur mit `isSamePlan`, das die Rundung verzeiht |
| Größe | Rund 9 Byte je Teil: 10 Teile 80 bis 95 Byte und 49 bis 53 Module, 20 rund 195 und 65, 30 rund 300 und 77. Ab etwa 34 einzelnen Teilen passt es nicht mehr in 81 Module |
| Neue Angabe je Wesen | Freiwilliges Feld neben `parts`, Schlüssel ist `Piece.id` (`id~1` für das Gegenstück), und ein neuer Unterabschnitt, der Teile über ihre Stelle im Plan nennt. Alles, was Teile entfernt oder umbenennt, nimmt es mit |
| Neue Bewegung | Werte in `PotatoFigure.compose`, Beine in der Luft in `limb`. Alles gewichtet mit `mix`, sonst springt der Übergang |
| Boden | `Footing` misst den Umriss Knochen für Knochen; `PotatoPoser` hebt den Körper, bis nichts Hartes im Boden ist, und biegt Nachgiebiges (`isLimp`) hoch. Neue Details am Spender zählen von selbst, wenn ihr Knochen stimmt |
| Kurzes Gedächtnis | Biegungen am Boden und die Seite der Knie folgen mit etwa 30 ms Verzug, weil sie sonst springen. Liegen zwischen zwei Aufrufen mehr als 0,2 s oder läuft die Zeit zurück, gilt sofort die neue Haltung |
| Pause | Hält das Wesen an, statt das 2D-Bild der Tiere zu zeichnen: `drawProfile` braucht `Poser`, `SoftBody` und Körperstellen eines Tieres |
| Weiche Haut | `familyCache` und `detailCache` in `skin.ts`, Schlüssel ist die Lage zu Bauch und Träger. Knochen und Oberflächen stehen darin als Nummern des Spenders (`CARRIER_CODE`). Das Raster wächst in Stufen von 8 %, sonst wäre nach jedem Teil alles neu |
| Bilder | `Snapshots.ofPotato`; gezeichnet in `potatoPortrait.ts` mit dem Studio der Tiere (`PortraitStudio.show`) |
| Prüfen | `tests/potatoShare.test.ts`, `tests/potatoMotion.test.ts` (Einsinken, Rutschen, Sprünge, alle Bewegungen und Böden), `node tests/smoke.mjs potato`, `node tools/agent/potato.mjs <Wesen> --motion=…`. `workshop.mjs … touch` scheitert vereinzelt am Schritt „three legs on a leg“, auch mit dem Stand vor diesem Change: Die gesuchte Stelle liegt dann auf dem Schwanz |

### Requirement: Regeln für die Knete
Das Projekt MUST bei der Knete (`src/clay/`) diese Regeln einhalten.

#### Scenario: Striche, keine Netze
- **WHEN** Knete gespeichert, geteilt oder erweitert wird
- **THEN** bleibt sie eine Liste von Strichen aus ganzen Zahlen (`ClayStroke`: Kennung des Teils, Art, Größe, Ort in 1/256 der halben Hüllbox des Teils, Weg in 1/32 des Radius), die in Speicher, Text und Link dieselben sind; sie hängt als `shaping.clay` am Tier und wird über `withClay` gesetzt

#### Scenario: Letzter Schritt im Worker
- **WHEN** die Pipeline in `runMeshJob` geändert wird
- **THEN** bleibt `kneadAll` der letzte Schritt nach dem Färben und läuft nur, wenn Striche da sind; Tiere ohne Knete behalten ihre Netze Byte für Byte, und `unkneaded` trägt die gebaute Form für den Kneter

#### Scenario: Eine Rechnung für Finger und Worker
- **WHEN** die Verformung geändert wird
- **THEN** rechnen Kneter (`Kneader`) und Worker mit denselben Funktionen aus `warp.ts`, und `tests/clay.test.ts` prüft, dass beide dieselben Zahlen liefern, dass Zurücknehmen exakt ist und dass kein Strich den Raum umstülpt

#### Scenario: Grenzen liegen im Kneter
- **WHEN** Grenzen der Knete geändert werden
- **THEN** begrenzt der Kneter den Weg des Strichs (`FAR_ENOUGH`, `STRETCH`, `SQUEEZE`), bevor er gespeichert wird; der Worker rechnet gespeicherte Striche unverändert und hält nur fremde Daten mit `holdBack` und den Radien `MIN_RADIUS` bis `MAX_RADIUS` im Zaum

#### Scenario: Link
- **WHEN** die Abschnitte eines Links geändert werden
- **THEN** bleibt Abschnitt 11 die Knete (11 Byte je Delle oder Beule, 13 je Zug), sie steht nicht in `sectionsOf` und damit nie bei Vorfahren, und `sharedUrl` in `src/share/clayLink.ts` entscheidet, was in den Code passt

#### Scenario: Neue Kennungen
- **WHEN** Knete an etwas anderem als den Körperstellen eines Tieres haften soll
- **THEN** genügt eine neue Kennung in `part` und eine Hüllbox dafür in `partBoxes`; im Link braucht sie einen eigenen Code neben `SLOT_CODES`

#### Scenario: Bilder zum Prüfen
- **WHEN** die Knete angesehen werden soll
- **THEN** knetet `tools/agent/ui.mjs` mit dem Schritt `knead=` im gebauten Spiel (Punkte des Skeletts vor dem Wechsel zu „Fimo“ lesen, danach werden sie nicht mehr nachgeführt), und `photo.mjs` sowie `moves.mjs` nehmen `clay` im Shaping-JSON an

### Requirement: Regeln aus der vierten bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Lama, Leopard, Schwarzem Panther, Fledermaus, Seepferdchen, Schwan, Schnecke und Spinne entstanden sind.

#### Scenario: Bauformen der vierten Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `bananaEar` (`build/camelids.ts`), `batWings` und `batEar` (`build/bats.ts`), `uprightBody`, `gillFin`, `finEar`, `tubeSnout` und `coronet` (`build/seahorses.ts`), `snailShell` und `feelers` (`build/snails.ts`) sowie `spiderLeg` (`build/spiders.ts`); `arrivals4.ts` zeigt mit `leopardLike`, wie zwei Arten dieselbe Gestalt mit anderen Farben, anderer Oberfläche und anderer Haltung teilen

#### Scenario: Muster Rosetten
- **WHEN** ein Fell ringförmige Flecken braucht
- **THEN** gibt es das Muster `rosettes`: es reist als negativer Anteil auf dem Kanal von `net` (`patternChannel`), braucht also keinen neuen Kanal und gilt in beiden Modi, im 2D-Modus und im Pausenbild; die Formel steht in `patternAt` (`src/catalog/surfaces.ts`) und Zeile für Zeile gleich im Shader (`src/render/pattern.ts`), `npm run test:shader` vergleicht beide; Rosetten in Rumpfgröße wirken im Gesicht wie Clownsflecken, der Kopf bleibt einfarbig und bekommt kleine flache Marken

#### Scenario: Maße eines Beins
- **WHEN** eine Bauform ein Bein nicht über `leg()` baut
- **THEN** gilt (`src/skeleton/frame.ts`): Punkte über der Hüfte wachsen nur mit der Breite, Punkte zwischen Hüfte und Knöchel werden in der Höhe auf die Länge gestreckt und nach vorn mit der Länge vervielfacht, Punkte unter dem Knöchel wachsen wieder nur mit der Breite; `spiderLeg` gibt Knie und Fuß in Metern an und rechnet sie mit `at()` zurück

#### Scenario: Weit gespreizte Beine
- **WHEN** ein Bein seitlich absteht wie das einer Spinne
- **THEN** gilt: in der Luft streckt die Bewegung jedes Bein auf den Weg von der Hüfte zum Fuß, und ein Knie beugt sich höchstens bis 125 Grad oder 10 Grad über seine Ruhelage; ein tragendes Bein mit weit entferntem Fuß oder stark gefaltetem Knie lässt das Tier beim Schwimmen, Schweben und Fallen einsinken und im Lauf rutschen, deshalb bleiben tragende Beine kurz und körpernah und das Auffällige ist Zierde; die Bewegung schwenkt den Oberschenkel in die Ebene, in der ein Knie nach vorn beugt, und dreht ihn dann um die Linie von der Hüfte zum Fuß nach außen, dabei rollt ein weit gespreizter Oberschenkel um sich selbst, was man nur an Details sieht, die neben ihm hängen; `standing()` in `build/spiders.ts` rechnet diese Rolle für den Stand heraus

#### Scenario: Aufrechter Körper ohne Beine
- **WHEN** eine Art wie das Seepferdchen aufrecht schweben soll
- **THEN** liegen Brust, Bauch und Po als Formen übereinander (`uprightBody`), ein Vorderbein mit genau einem Knochen und ohne Stand macht sie zum Schwimmer; alles, was beim Fallen den Boden berühren soll, gehört zum Po und nicht zum Schwanz, sonst landet das Tier auf dem Schwanz und der Körper bleibt in der Luft

#### Scenario: Großes Teil am Platz des Schwanzes
- **WHEN** ein Teil wie das Schneckenhaus auf jedes Tier passen soll
- **THEN** ist es das Teil „Schwanz“ mit eigenen Knochen `seg0` und `seg1`; Linien auf einer Kuppel liegen eine Spur unter ihrer Fläche, sonst schweben sie in „Performance“ über den sechs Seiten

#### Scenario: Fallstricke der vierten Gruppe
- **WHEN** eine neue Art gebaut wird
- **THEN** gilt: Lider großer, vorgewölbter Augen wirken schläfrig oder grimmig, Lider in der Farbe des Auges sind unsichtbar; `sunk` versenkt ein Auge schon bei 0,3 fast ganz; eine dunkle Zeichnung aus Reihen kleiner Marken (`spot`) wirkt auf Federn wie eine Perlenkette, zwei große flache Marken je Seite sind ruhiger; der Radius einer Marke ist etwa ihr Durchmesser im Bild; Haarreihen am Bein, die an der Hüfte beginnen (`along` ab 0), wurzeln bei kleinen Tieren im Rumpf, drei Reihen ab 0,06 halten; ein kurzer Schwanz hinter gefalteten Flügeln braucht im Teilebild ein Tier ohne Flügel (`FOLDED_OVER_TAIL` in `tools/agent/pictures/views.ts`); das Bild in der Galerie rahmt nach der Ruhelage, was im Stand weiter reicht (Zierbeine), wird abgeschnitten und vom Test in `tests/gallery.test.ts` gemeldet

#### Scenario: Zufällige Wesen nach der vierten Gruppe
- **WHEN** nach einer neuen Gruppe ein Test mit zufälligen Mischungen oder Kartoffel-Wesen scheitert
- **THEN** ist bekannt, dass `randomPlan` mit jeder neuen Art andere Teile zieht; nach Gruppe 4 braucht das Wesen `parts50` 34.828 Dreiecke bei Grenze 32.500, ohne ein Teil der neuen Arten zu enthalten (Ursache in der Begrenzung in `src/potato`, steht in `docs/zu-pruefen.md`)

#### Scenario: Stand der Engstellen mit 82 Arten
- **WHEN** weitere Gruppen folgen
- **THEN** ist bekannt: der Stapel `arrivals4` hat 24 Bilder und rund 210 KB; das Lama braucht auf der feinsten Stufe von „Performance“ 12.786 von 15.000 Dreiecken (Wolle), der Leopard 10.420, alle anderen der Gruppe unter 10.000; `tools/agent/crowd.mjs` führt nur noch die 30 Namen, die noch fehlen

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

#### Scenario: Tipp und Klick
- **WHEN** ein Tipp mit dem Finger auf das Bild eine Leiste öffnet
- **THEN** schluckt `bindGestures` in `app.ts` den Klick, den der Browser danach an dieselbe Stelle schickt (700 ms, 12 Pixel), sonst drückt er einen Knopf der eben erschienenen Leiste; aufgefallen bei 640x360, wo „Entfernen“ unter dem Punkt lag

#### Scenario: Verlassen
- **WHEN** ein stehendes Wesen den normalen Modus verlässt (Werkstatt, Tier, Paaren, Messung)
- **THEN** ruft `Potato` zuerst `host.leaving`, damit Skelettmodus und Teileauswahl schließen, solange das Wesen noch dasteht; sonst schriebe der Editor die Haltung des Wesens in das Tier

#### Scenario: Schmale Leisten
- **WHEN** Knöpfe in die Bewegungsleiste oder die Werkzeugreihe der Werkstatt kommen
- **THEN** misst `tools/agent/bars.mjs` alle Formate: Unter 480 Pixel Breite steht `#potato-try` als eigene kleine Leiste über dem linken Ende der Bewegungsleiste, „Los!“ zeigt bis 430 Pixel nur sein Symbol, und unter 340 Pixel fehlt „Übernehmen“ in der Werkzeugreihe (es steht dann nach „Los!“ in der Leiste)

#### Scenario: Skripte und laufende Wesen
- **WHEN** ein Skript einen Punkt eines Wesens antippen will
- **THEN** stellt es das Wesen vorher auf „Stehend“, weil die Punkte an gehenden Beinen zwischen Hinsehen und Tippen weiterwandern

### Requirement: Regeln aus der fünften bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Krabbe, Clownfisch, Velociraptor, Flugsaurier, Schimpanse, Wildschwein, Elch und Biber entstanden sind.

#### Scenario: Bauformen der fünften Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `crabLeg` (`build/crabs.ts`), `lobe`, `roundFin`, `roundTail` und `bandLens` (`build/reefFish.ts`), `sickleFoot`, `armFeathers` und `tailFan` (`build/raptors.ts`), `pteroWings` und `headCrest` (`build/pterosaurs.ts`), `palmAntlers` und `tusks` (`build/moose.ts`), `paddleTail` und `incisors` (`build/beavers.ts`) sowie `chimpHead` (`build/apes.ts`); `ANKLE`, `UNIT` und `standing` aus `build/spiders.ts` sind dafür exportiert

#### Scenario: Zierde am Bein über der Hüfte
- **WHEN** eine große Form wie eine Schere an einem Bein sitzt
- **THEN** liegt sie über der Hüfte und wird ohne `standing()` gebaut, denn zwischen Hüfte und Knöchel streckt der Rahmen jede Form auf die Beinlänge; der Oberschenkel hebt sie im Stand höher als in der Ruhelage (Krabbe: 1,35 zu 1,66), und `tests/gallery.test.ts` prüft, dass das Tier im Stand im Porträt bleibt (Grenze 0,97)

#### Scenario: Scharfe Farbgrenzen in „Performance“
- **WHEN** eine Zeichnung wie die Binden des Clownfischs in beiden Modi scharf sein soll
- **THEN** wird sie als geschlossene Manschette gebaut (`bandLens`: zwei Hüllen als `sheet`, jede der Rand einer flachen Linse durch den Körper, die helle ragt wenige Zentimeter aus der Haut, die dunkle dickere endet knapp darunter und bildet den Rand); Hautfarbe allein genügt nicht, weil das Gitter in „Performance“ 11 bis 17 cm Abstand hat; Noppen (`stud`) drehen sich nur um die Hochachse und stehen ab, wo die Haut nach oben oder unten zeigt, und kosten je 80 bis 90 Dreiecke; eine Kugel als Detail (`ball`) hat in „Performance“ zu wenige Ecken; die Achsen der Manschette werden an der Haut gemessen, nicht geschätzt

#### Scenario: Übergang einer Hautfarbe
- **WHEN** eine Hautfarbe an einer anderen enden soll statt zu verlaufen
- **THEN** bekommt ihre Oberfläche ein kleines `fade` (`surface(id, { …, fade: 0.07 })`); ohne Angabe verlaufen Fell und Haut über 35 cm, nur `wet` und `smooth` über 5 cm; so endet das helle Gesicht des Schimpansen als Maske am schwarzen Fell

#### Scenario: Dünne Formen aus Haut nebeneinander
- **WHEN** zwei dünne Formen aus Haut dicht nebeneinander stehen, wie die Augenstiele der Krabbe
- **THEN** werden sie in „Performance“ auf die Gitterweite verdickt und verschmelzen; sie brauchen mehr Abstand als ihre Dicke im gröbsten Gitter (0,16 m) oder werden als Detail gebaut

#### Scenario: Achsen der Flügelfaltung
- **WHEN** ein Flügel gefaltet wird
- **THEN** dreht `x` um die Spannweite, `y` um die Flügelnormale (Schwenk in der Fläche) und `z` um die Flügeltiefe (heben und senken); der Flugsaurier nutzt `arm: z −64, x 12`, `hand: y 128`, `tip: y 10`

#### Scenario: Haar unter dem Fell
- **WHEN** ein Haarteil im Teilebild leer bleibt oder als verborgen gemeldet wird
- **THEN** liegt es unter Formen des Kopfs oder Rumpfs und wird weggelassen oder höher gesetzt (Mähne des Elchs)

#### Scenario: Dünne Schnauze in der gröbsten Stufe
- **WHEN** eine schmale Schnauze (`muzzle`, Breite 0,56) länger als 0,95 wird
- **THEN** löst sich in Stufe 1 von „Performance“ ein Stück des dünnen Kiefers als eigene Insel und das Netz zerfällt; der Velociraptor nutzt deshalb die Länge 0,92, und jede neue Art wird in allen fünf Stufen auf ein zusammenhängendes Netz geprüft

#### Scenario: Zufallstests mit neuen Arten
- **WHEN** nach neuen Arten ein Test mit zufälligen Mischungen oder Kartoffel-Wesen reißt
- **THEN** wird geprüft, ob derselbe Fehler mit alten Arten und den Quellen vor dem Change auftritt, die Ursache behoben und mit einer Zufallsprobe aus mehreren hundert Fällen vorher und nachher belegt; Grenzen und Startwerte bleiben, wie sie sind

#### Scenario: Gehobener Fuß beim Nachgeben
- **WHEN** eine gespeicherte Haltung nicht ganz passt und `PoseCheck.fit` (`src/animation/fit.ts`) sie abschwächt
- **THEN** bleibt ein gehobener Fuß zuerst gehoben (mindestens `LIFT_OFF`); erst wenn das nicht passt, darf er wie früher herunterkommen; sonst setzt eine Rundung um ein halbes Grad einen Fuß ab

#### Scenario: Arm eines niedrigen Zweibeiners
- **WHEN** ein Zweibeiner auf sehr kurzen Beinen einen langen Arm trägt
- **THEN** baut `src/skeleton/build.ts` den Arm kürzer, bis seine Details über dem Boden bleiben (`lowestBuilt`); gemessen wird die gebaute, abgespreizte Form, damit Gorilla, Affe und Faultier ihre Arme behalten

#### Scenario: Kartoffel-Wesen bleibt im Stand auf seinen Füßen
- **WHEN** ein Kopf, Schwanz oder Rüssel eines stehenden Kartoffel-Wesens beim Umschauen oder Pendeln in den Boden reichen würde
- **THEN** pendelt er weniger, statt den Körper von den Füßen zu heben (`src/potato/poser.ts`, in `update` bei der Hebung über den Boden), und ein Teil, an dem ein tragendes Bein hängt, pendelt gar nicht von selbst (`bears` in `driverFor`); offen bleibt, dass `settle` mit der gebauten Form rechnet: hängt ein Teil schon in der Standhaltung tiefer, erreichen einzelne Beine den Boden nicht (11 von 1.667 Beinen in 750 Zufallsplänen, vorher 40)

#### Scenario: Engpässe mit 90 Arten
- **WHEN** weitere Arten geplant werden
- **THEN** gilt als Stand: die Teilebilder der Gruppe liegen in `src/pictures/sheets/arrivals5/` (24 Dateien, rund 217 KB); am nächsten an der Grenze von 15.000 Dreiecken liegen Schimpanse (12.113) und Wildschwein (9.667); `tools/agent/crowd.mjs` hält noch 22 freie Namen für künftige Arten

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
