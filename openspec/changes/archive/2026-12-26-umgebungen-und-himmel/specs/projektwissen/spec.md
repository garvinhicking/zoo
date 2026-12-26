## MODIFIED Requirements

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
| `src/scenery/` | Umgebung ohne Browser: Auswahl (`scenery.ts`), Licht (`atmosphere.ts`), Bodenhöhe, Sohlen und Wasserlinie (`terrain.ts`), Landschaften als Dreieckslisten (`landscapes.ts`, `builder.ts`), Himmel und Niederschlag. `placement.ts` enthält Shader und CPU-Fassung derselben Verschiebung |
| `src/render/` | Three.js-Bühne (`stage.ts`, auch ohne Seite für Einzelbilder), Bilder der Übersicht (`portraits.ts`), Materialien, weiche Haut und Muster im Shader, Umgebung (`surroundings.ts`), schlichte Wiese für Messung und Übersicht (`ground.ts`), 2D-Profilbild ohne GPU (`profile.ts`, Hintergrund in `flatScenery.ts`) |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken und als QR-Code zeigen, bisher nur für Testberichte |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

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
| Ruhehaltung und Bild | Kameraziele, `clearance` und Punkte aus dem Skelett gelten für ebenen Boden. `Poser.settle` rechnet sie in die gezeigte Haltung um, `unsettle` zurück |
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
| Startzustand | Nach dem Neuladen erscheint das letzte Tier, nicht der Elefant; Browser-Tests mit `open()` beginnen mit leerem Speicher |
| Adresse | `#modelle` öffnet die Übersicht und legt einen Eintrag im Verlauf an, damit die Zurück-Taste sie schließt. Andere Angaben in der Adresse müssen sich damit in `gallery.ts` vertragen: Schließen ohne eigenen Eintrag entfernt den ganzen Teil nach `#` |
| Bildschleife | `App.startLoop()` startet sie, `frame()` beendet sie bei Pause und offener Übersicht; nie selbst `requestAnimationFrame(frame)` aufrufen |
| WebGL-Bild kopieren | `drawImage` direkt nach `render` ohne `await` dazwischen, sonst ist das Bild leer |
| Heimnetz | Über einfaches HTTP fehlen `crypto.randomUUID` und `navigator.clipboard` |
| Fire-Tablet | Fire HD 10 von 2021, rechnet etwa zehnmal langsamer als die Sandbox; „Performance“ schafft 16 Tiere mit 30 FPS (Stand Build 13), „High Quality“ rund 22 FPS (Build 21) |
| Umgebung in Bildern | `photo.mjs`, `herd.sh` und `ui.mjs` nehmen sie als `ort,zeit,wolken,wetter,himmel` (letztes Feld eines Auftrags, `SCENE=` oder `scene=`); Bewegung `pause` zeigt das 2D-Bild, `TRAVEL=` verschiebt den Boden |
| Erstes 2D-Bild | Kostet in der Sandbox einmalig rund eine Sekunde für die Grafik des Browsers, danach etwa 0,1 s; Browser-Tests müssen auf das Bild warten statt feste Zeiten anzunehmen |
| Python-Bilder | `uv run --no-project --with pillow python …` |

## ADDED Requirements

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
