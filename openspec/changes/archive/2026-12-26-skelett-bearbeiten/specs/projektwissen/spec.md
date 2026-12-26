## MODIFIED Requirements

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
| `src/catalog/` | Alle Arten als Daten. `species.ts` beschreibt sie mit den Bauformen aus `build/`; `surfaces.ts` hält Farben, Muster und Oberflächenarten; `types.ts` alle Datentypen, Körperstellen (`SLOT_IDS`) und Formänderungen (`Shaping`); `pose.ts` Gelenke, Grenzen und Gewichte einer Haltung |
| `src/skeleton/` | `build.ts` setzt aus Auswahl und Formänderung ein Skelett zusammen (Knochen, Formen, Details, Ansatzpunkte, Haltung); `frame.ts` rechnet Teil- in Weltkoordinaten um; `joints.ts` Gelenke der Beine; `handles.ts` Griffe und Knochenlinien des Modus „Skelett“, `ends.ts` Ende eines Knochens |
| `src/mesh/` | Distanzfeld (`field.ts`), Vermaschung (`surfaceNets.ts`), Farben, Details, weiches Gewebe (`tissue.ts`), CPU-Referenz der Verformung (`deform.ts`), Detailstufen (`quality.ts`) |
| `src/worker/` | Berechnung eines Tieres abseits der Oberfläche; `meshBuilder.ts` hält nur den neuesten Auftrag |
| `src/animation/` | `motion.ts` Bewegungsarten, Zustand und Übergänge, `gait.ts` Schrittfolgen, `figure.ts` was jede Bewegungsart vom Körper will, `poser.ts` Gelenkwinkel mit inverser Kinematik, `softBody.ts` Muskeln und Federn, `posture.ts` überträgt eine Haltung auf die Knochen, `heft.ts` Gewichte, `fit.ts` prüft und begrenzt Haltungen, `reach.ts` inverse Kinematik für Griffe |
| `src/scenery/` | Umgebung ohne Browser: Auswahl (`scenery.ts`), Licht (`atmosphere.ts`), Bodenhöhe, Sohlen und Wasserlinie (`terrain.ts`), Landschaften als Dreieckslisten (`landscapes.ts`, `builder.ts`), Himmel und Niederschlag. `placement.ts` enthält Shader und CPU-Fassung derselben Verschiebung |
| `src/render/` | Three.js-Bühne (`stage.ts`, auch ohne Seite für Einzelbilder), Bilder der Übersicht (`portraits.ts`), Materialien, weiche Haut und Muster im Shader, Umgebung (`surroundings.ts`), schlichte Wiese für Messung und Übersicht (`ground.ts`), 2D-Profilbild ohne GPU (`profile.ts`, Hintergrund in `flatScenery.ts`) |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub; `posed.ts` das Tier in seiner Haltung, `declutter.ts` Ausdünnen enger Punkte |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken (`code.ts`), QR-Codes (`qr.ts`), Tiere als Link kodieren und streng lesen (`animalLink.ts`) |
| `src/pictures/` | Vorab erzeugte Bilder der Teileauswahl: `sheets/*.webp` mit Fingerabdrücken in `sheets/index.json`, Zuordnung von Körperstelle und Art zur Zelle in `cells.ts` |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), Bilder der Auswahl (`partPictures.ts`), Teilen (`sharePanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Modus „Skelett“ (`skeletonEditor.ts`), Bewegungsarten (`motionPanel.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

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
| Adresse | `#modelle` öffnet die Übersicht und legt einen Eintrag im Verlauf an, damit die Zurück-Taste sie schließt. Andere Angaben in der Adresse müssen sich damit in `gallery.ts` vertragen: Schließen ohne eigenen Eintrag entfernt den ganzen Teil nach `#`. `#tier1-…` ist ein geteiltes Tier: `App.openLink` liest es beim Start und bei `hashchange` und entfernt es sofort aus der Adresse |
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
| Leisten messen | `node tools/agent/bars.mjs` prüft `part`, `skeleton` und `motion` in sieben Formaten auf Höhe, Tippziele ab 44 px und abgeschnittenen Text und endet bei Fehlern mit 1. Neue Leisten dort eintragen |
| Skelett in Bildern | `ui.mjs` zieht mit `drag=trunkTip\|-50,-90` an einem Griff und meldet, wie weit er gekommen ist. `moves.mjs` und `photo.mjs` nehmen `pose` und `weights` im Feld für die Formänderung |
| `three` in eigenen Messungen | Außerhalb des Projekts über den vollen Pfad `/Users/garvin/Code/zoo/node_modules/three` einbinden |
| Weiche Trennzeichen | Beschriftungen mit `&shy;` in Browser-Tests mit regulärem Ausdruck suchen, zum Beispiel `/^Rück.?gängig$/` |
| Python-Bilder | `uv run --no-project --with pillow python …` |

## ADDED Requirements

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
