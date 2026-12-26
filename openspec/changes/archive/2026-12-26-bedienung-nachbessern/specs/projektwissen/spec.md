## MODIFIED Requirements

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
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier, `stash.ts` ersetzte und gelöschte Tiere. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken (`code.ts`), QR-Codes (`qr.ts`), Tiere als Link kodieren und streng lesen (`animalLink.ts`) |
| `src/pictures/` | Vorab erzeugte Bilder der Teileauswahl: `sheets/*.webp` mit Fingerabdrücken in `sheets/index.json`, Zuordnung von Körperstelle und Art zur Zelle in `cells.ts` |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), Bilder der Auswahl (`partPictures.ts`), Teilen (`sharePanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Modus „Skelett“ (`skeletonEditor.ts`), Bewegungsarten (`motionPanel.ts`), Zurück-Taste (`trail.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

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

## ADDED Requirements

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
