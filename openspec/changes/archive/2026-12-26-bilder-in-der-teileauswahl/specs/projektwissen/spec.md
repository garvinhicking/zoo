## ADDED Requirements

### Requirement: Regeln für Bilder der Teileauswahl
Jede Änderung am Aussehen von Tieren MUST die Bilder der Teileauswahl aktuell halten.

#### Scenario: Wann Bilder neu entstehen
- **WHEN** ein Change Modelle, Arten oder die Darstellung ändert
- **THEN** gilt:

| Änderung | Was zu tun ist |
|---|---|
| Form, Haar, Oberfläche oder Bauform einer Art, neue Art, neue Körperstelle | Am Ende des Changes `node tools/agent/pictures.mjs` ausführen. Es erneuert genau die Bilder, die der Test als veraltet meldet |
| Neue Körperstelle | Vorher in `SHEETS`, bei Bedarf in `SHARED` (`src/pictures/cells.ts`) und in `VIEWS` (`tools/agent/pictures/views.ts`) eintragen |
| Material, Muster im Shader, Vermaschung, Haarwuchs in `mesh/hair.ts`, Ruhepose | Der Fingerabdruck merkt das nicht: `STYLE` in `tools/agent/pictures/fingerprint.ts` erhöhen und das Werkzeug ausführen |
| Viele kleine Änderungen, etwa `modell-qualitaet` | Zum Schluss `node tools/agent/pictures.mjs all`, weil einzelne Erneuerungen die übrigen Bilder desselben Sammelbilds erneut komprimieren |

#### Scenario: Werkzeug
- **WHEN** Bilder erzeugt werden
- **THEN** gilt: ohne Angabe nur fehlende und veraltete, `lion,tiger` nur diese Arten, `@ear` nur diese Sammelbilder, `check` listet nur, `--out=<Ordner>` für Versuche. Alle Bilder dauern in der Sandbox rund 45 Sekunden, gleiche Eingaben ergeben gleiche Dateien. Neue Bilder immer ansehen; `sheet.py` und Pillow lesen WebP

#### Scenario: Aufnahme ändern
- **WHEN** Blick, Ausschnitt oder Hervorhebung geändert wird
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Ausschnitt | Wird aus einer Maske gemessen; je Sammelbild stehen nur Blickwinkel und Mindesthöhe in Metern in `VIEWS` |
| Maske | Relief, Glanz und Muster sind dafür abgeschaltet, sonst zählt glänzende schwarze Haut mit |
| Zugehörigkeit | Haut gehört zum Teil mit den nächsten Formen; gefärbte Haut unter Haar zur nächsten Haarwurzel, weil sich Haare einer Art eine Oberfläche teilen |
| Verdeckendes | `animalFor` entfernt für einzelne Aufnahmen Flügel, Haare, Schwanz oder Rüssel |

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
| Prüfung | `tools/agent/check.sh` (Typen, Vitest, Shader-Vergleich, Smoke-Test), Bilder von Tieren mit `photo.mjs` und `herd.sh`, Bewegungen als Bildfolge mit `moves.mjs`, Bilder der Bedienoberfläche mit `ui.mjs` ansehen. Meldet `tests/pictures.test.ts` veraltete Bilder, `node tools/agent/pictures.mjs` ausführen |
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
| `src/share/` | Text verpacken (`code.ts`), QR-Codes (`qr.ts`), Tiere als Link kodieren und streng lesen (`animalLink.ts`) |
| `src/pictures/` | Vorab erzeugte Bilder der Teileauswahl: `sheets/*.webp` mit Fingerabdrücken in `sheets/index.json`, Zuordnung von Körperstelle und Art zur Zelle in `cells.ts` |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), Bilder der Auswahl (`partPictures.ts`), Teilen (`sharePanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Bewegungsarten (`motionPanel.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |
