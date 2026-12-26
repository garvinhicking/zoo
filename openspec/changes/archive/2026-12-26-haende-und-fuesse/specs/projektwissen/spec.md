## ADDED Requirements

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

## MODIFIED Requirements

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

### Requirement: Speicherformat erweitern
Jede Änderung an den Angaben eines Tieres MUST bereits gespeicherte Tiere lesbar halten.

#### Scenario: Neue Angabe je Tier
- **WHEN** ein Change Umgebung, Bewegungsart, Gelenkhaltung, Gewichte oder Ähnliches je Tier einführt
- **THEN** bekommt `StoredAnimal` ein optionales Feld, `readAnimal` prüft es einzeln und ersetzt Fehlendes durch natürliche Werte, `ANIMAL_VERSION` bleibt gleich und ein Test in `tests/save.test.ts` liest ein Tier ohne das Feld

#### Scenario: Neue Körperstelle
- **WHEN** `SLOT_IDS` wächst
- **THEN** legt `readAnimal` fest, welche Art alte Tiere dort bekommen, wie den Fuß die Art seines Beins; ohne eigene Regel gilt die häufigste Art des Tieres

#### Scenario: Unverträgliche Änderung
- **WHEN** alter Code die neuen Daten falsch verstehen würde
- **THEN** steigt `ANIMAL_VERSION` und `readAnimal` wandelt ältere Versionen um

#### Scenario: Entfernte oder umbenannte Art
- **WHEN** eine Art aus `SPECIES_IDS` verschwindet
- **THEN** wird ihr alter Name beim Lesen auf den neuen abgebildet, weil sie sonst als unbekannt ersetzt wird

### Requirement: Ablauf je Change
Der Agent MUST jeden Change vorschlagen, umsetzen, selbst prüfen, archivieren, committen und veröffentlichen, ohne auf Rückfragen zu warten.

#### Scenario: Schritte
- **WHEN** ein Change bearbeitet wird
- **THEN** gilt diese Reihenfolge:

| Schritt | Mittel |
|---|---|
| Planung | `openspec new change <name>`, Proposal, Specs, Design, Tasks auf Deutsch; `openspec validate <name> --strict`. Tabellen der Arten schreibt `node tools/agent/catalog.mjs <name>` aus dem Code in das Delta |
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
| Python-Bilder | `uv run --no-project --with pillow python …` |
