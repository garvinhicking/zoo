## ADDED Requirements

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
| `src/animation/` | `motion.ts` Bewegungsarten, Zustand und Übergänge, `gait.ts` Schrittfolgen, `figure.ts` was jede Bewegungsart vom Körper will, `poser.ts` Gelenkwinkel mit inverser Kinematik, `softBody.ts` Muskeln und Federn |
| `src/scenery/` | Umgebung ohne Browser: Auswahl (`scenery.ts`), Licht (`atmosphere.ts`), Bodenhöhe, Sohlen und Wasserlinie (`terrain.ts`), Landschaften als Dreieckslisten (`landscapes.ts`, `builder.ts`), Himmel und Niederschlag. `placement.ts` enthält Shader und CPU-Fassung derselben Verschiebung |
| `src/render/` | Three.js-Bühne (`stage.ts`, auch ohne Seite für Einzelbilder), Bilder der Übersicht (`portraits.ts`), Materialien, weiche Haut und Muster im Shader, Umgebung (`surroundings.ts`), schlichte Wiese für Messung und Übersicht (`ground.ts`), 2D-Profilbild ohne GPU (`profile.ts`, Hintergrund in `flatScenery.ts`) |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken (`code.ts`), QR-Codes (`qr.ts`), Tiere als Link kodieren und streng lesen (`animalLink.ts`) |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), Teilen (`sharePanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Bewegungsarten (`motionPanel.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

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
| Python-Bilder | `uv run --no-project --with pillow python …` |
