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
| Prüfung | `tools/agent/check.sh` (Typen, Vitest, Shader-Vergleich, Smoke-Test), Bilder von Tieren mit `photo.mjs` und `herd.sh`, Bilder der Bedienoberfläche mit `ui.mjs` ansehen |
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
| `src/animation/` | `motion.ts` Bewegungszustand, `gait.ts` Schrittfolge, `poser.ts` Gelenkwinkel mit inverser Kinematik, `softBody.ts` Muskeln und Federn |
| `src/render/` | Three.js-Bühne (`stage.ts`, auch ohne Seite für Einzelbilder), Bilder der Übersicht (`portraits.ts`), Materialien, weiche Haut und Muster im Shader, 2D-Profilbild ohne GPU |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken und als QR-Code zeigen, bisher nur für Testberichte |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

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
| Startzustand | Nach dem Neuladen erscheint das letzte Tier, nicht der Elefant; Browser-Tests mit `open()` beginnen mit leerem Speicher |
| Adresse | `#modelle` öffnet die Übersicht und legt einen Eintrag im Verlauf an, damit die Zurück-Taste sie schließt. Andere Angaben in der Adresse müssen sich damit in `gallery.ts` vertragen: Schließen ohne eigenen Eintrag entfernt den ganzen Teil nach `#` |
| Bildschleife | `App.startLoop()` startet sie, `frame()` beendet sie bei Pause und offener Übersicht; nie selbst `requestAnimationFrame(frame)` aufrufen |
| WebGL-Bild kopieren | `drawImage` direkt nach `render` ohne `await` dazwischen, sonst ist das Bild leer |
| Heimnetz | Über einfaches HTTP fehlen `crypto.randomUUID` und `navigator.clipboard` |
| Fire-Tablet | Fire HD 10 von 2021, rechnet etwa zehnmal langsamer als die Sandbox; „Performance“ schafft 16 Tiere mit 30 FPS (Stand Build 13), „High Quality“ rund 22 FPS (Build 21) |
| Python-Bilder | `uv run --no-project --with pillow python …` |
