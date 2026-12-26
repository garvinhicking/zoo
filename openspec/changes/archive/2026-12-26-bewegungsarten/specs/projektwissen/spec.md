## ADDED Requirements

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

## MODIFIED Requirements

### Requirement: Ablauf je Change
Der Agent MUST jeden Change vorschlagen, umsetzen, selbst prüfen, archivieren, committen und veröffentlichen, ohne auf Rückfragen zu warten.

#### Scenario: Schritte
- **WHEN** ein Change bearbeitet wird
- **THEN** gilt diese Reihenfolge:

| Schritt | Mittel |
|---|---|
| Planung | `openspec new change <name>`, Proposal, Specs, Design, Tasks auf Deutsch; `openspec validate <name> --strict` |
| Umsetzung | Code und Bezeichner englisch, Oberfläche deutsch |
| Prüfung | `tools/agent/check.sh` (Typen, Vitest, Shader-Vergleich, Smoke-Test), Bilder von Tieren mit `photo.mjs` und `herd.sh`, Bewegungen als Bildfolge mit `moves.mjs`, Bilder der Bedienoberfläche mit `ui.mjs` ansehen |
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
| `src/catalog/` | Alle Arten als Daten. `species.ts` beschreibt sie mit den Bauformen aus `build/`; `surfaces.ts` hält Farben, Muster und Oberflächenarten; `types.ts` alle Datentypen, Körperstellen (`SLOT_IDS`) und Formänderungen (`Shaping`) |
| `src/skeleton/` | `build.ts` setzt aus Auswahl und Formänderung ein Skelett zusammen (Knochen, Formen, Details, Ansatzpunkte, Haltung); `frame.ts` rechnet Teil- in Weltkoordinaten um; `joints.ts` Gelenke der Beine |
| `src/mesh/` | Distanzfeld (`field.ts`), Vermaschung (`surfaceNets.ts`), Farben, Details, weiches Gewebe (`tissue.ts`), CPU-Referenz der Verformung (`deform.ts`), Detailstufen (`quality.ts`) |
| `src/worker/` | Berechnung eines Tieres abseits der Oberfläche; `meshBuilder.ts` hält nur den neuesten Auftrag |
| `src/animation/` | `motion.ts` Bewegungsarten, Zustand und Übergänge, `gait.ts` Schrittfolgen, `figure.ts` was jede Bewegungsart vom Körper will, `poser.ts` Gelenkwinkel mit inverser Kinematik, `softBody.ts` Muskeln und Federn |
| `src/scenery/` | Umgebung ohne Browser: Auswahl (`scenery.ts`), Licht (`atmosphere.ts`), Bodenhöhe, Sohlen und Wasserlinie (`terrain.ts`), Landschaften als Dreieckslisten (`landscapes.ts`, `builder.ts`), Himmel und Niederschlag. `placement.ts` enthält Shader und CPU-Fassung derselben Verschiebung |
| `src/render/` | Three.js-Bühne (`stage.ts`, auch ohne Seite für Einzelbilder), Bilder der Übersicht (`portraits.ts`), Materialien, weiche Haut und Muster im Shader, Umgebung (`surroundings.ts`), schlichte Wiese für Messung und Übersicht (`ground.ts`), 2D-Profilbild ohne GPU (`profile.ts`, Hintergrund in `flatScenery.ts`) |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken und als QR-Code zeigen, bisher nur für Testberichte |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Bewegungsarten (`motionPanel.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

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
| Dünne Teile | Flügel, Flossen, Kämme, Haare und Hörner sind Details (`sheet`, `tube`, `ball`, `stud`), keine Formen im Distanzfeld |
| Mindestdicke | Formen sind mindestens etwa eine Rasterweite dick, sonst reißt das Mesh |
| Dreiecke | Höchstens 15.000 je Tier im Modus „Performance“, auch auf Stufe 5 und mit allen Details |
| Bodenkontakt | In der Ruhehaltung stehen alle tragenden Füße bei Y = 0, auch bei unterschiedlich langen Beinen. In Bewegung stehen sie auf `Terrain.height` an ihrer Stelle, abzüglich `Terrain.base` |
| Ruhehaltung und Bild | Kameraziele, `clearance` und Punkte aus dem Skelett gelten für ebenen Boden. `Poser.settle` rechnet Kameraziele auf die Bodenhöhe um, `attach` Punkte in die gezeigte Haltung samt Bewegung und `detach` zurück |
| Schwimmer | `skeleton.swims` heißt Flossen statt Beine: schwebt und hält sich nicht an die Bodenhöhe |
| Beine | `legSlots` enthält nur tragende Beine; `legs` enthält auch Arme |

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
| Adresse | `#modelle` öffnet die Übersicht und legt einen Eintrag im Verlauf an, damit die Zurück-Taste sie schließt. Andere Angaben in der Adresse müssen sich damit in `gallery.ts` vertragen: Schließen ohne eigenen Eintrag entfernt den ganzen Teil nach `#` |
| Bildschleife | `App.startLoop()` startet sie, `frame()` beendet sie bei Pause und offener Übersicht; nie selbst `requestAnimationFrame(frame)` aufrufen |
| WebGL-Bild kopieren | `drawImage` direkt nach `render` ohne `await` dazwischen, sonst ist das Bild leer |
| Heimnetz | Über einfaches HTTP fehlen `crypto.randomUUID` und `navigator.clipboard` |
| Fire-Tablet | Fire HD 10 von 2021, rechnet etwa zehnmal langsamer als die Sandbox; „Performance“ schafft 16 Tiere mit 30 FPS (Stand Build 13), „High Quality“ rund 22 FPS (Build 21) |
| Umgebung in Bildern | `photo.mjs`, `herd.sh` und `ui.mjs` nehmen sie als `ort,zeit,wolken,wetter,himmel` (letztes Feld eines Auftrags, `SCENE=` oder `scene=`); Bewegung ist jede Kennung aus `MOTIONS`, `pause` zeigt das 2D-Bild, `TRAVEL=` verschiebt den Boden |
| Erstes 2D-Bild | Kostet in der Sandbox einmalig rund eine Sekunde für die Grafik des Browsers, danach etwa 0,1 s; Browser-Tests müssen auf das Bild warten statt feste Zeiten anzunehmen |
| Radio-Knöpfe in Tests | `check()` klickt nicht, wenn die Bewegungsart schon gewählt ist; eine Pause beendet „Weiter“ |
| High Quality in Bildern | Viele Bilder in kurzer Folge stauen sich in der Sandbox; wenige Aufträge und wenig `LEAD` nehmen |
| Python-Bilder | `uv run --no-project --with pillow python …` |
