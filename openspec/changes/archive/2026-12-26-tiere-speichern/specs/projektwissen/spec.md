# Spec Delta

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
| `src/render/` | Three.js-Bühne, Materialien, weiche Haut und Muster im Shader, 2D-Profilbild ohne GPU |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken und als QR-Code zeigen, bisher nur für Testberichte |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), Geräteerkennung, Testbericht |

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
| Heimnetz | Über einfaches HTTP fehlen `crypto.randomUUID` und `navigator.clipboard` |
| Fire-Tablet | Fire HD 10 von 2021, rechnet etwa zehnmal langsamer als die Sandbox; „Performance“ schafft 16 Tiere mit 30 FPS (Stand Build 13), „High Quality“ rund 22 FPS (Build 21) |
| Python-Bilder | `uv run --no-project --with pillow python …` |

## ADDED Requirements

### Requirement: Speicherformat erweitern
Jede Änderung an den Angaben eines Tieres MUST bereits gespeicherte Tiere lesbar halten.

#### Scenario: Neue Angabe je Tier
- **WHEN** ein Change Umgebung, Bewegungsart, Gelenkhaltung, Gewichte oder Ähnliches je Tier einführt
- **THEN** bekommt `StoredAnimal` ein optionales Feld, `readAnimal` prüft es einzeln und ersetzt Fehlendes durch natürliche Werte, `ANIMAL_VERSION` bleibt gleich und ein Test in `tests/save.test.ts` liest ein Tier ohne das Feld

#### Scenario: Neue Körperstelle
- **WHEN** `SLOT_IDS` wächst
- **THEN** legt `readAnimal` fest, welche Art alte Tiere dort bekommen, zum Beispiel die Hand die Art ihres Beins; ohne eigene Regel gilt die häufigste Art des Tieres

#### Scenario: Unverträgliche Änderung
- **WHEN** alter Code die neuen Daten falsch verstehen würde
- **THEN** steigt `ANIMAL_VERSION` und `readAnimal` wandelt ältere Versionen um

#### Scenario: Entfernte oder umbenannte Art
- **WHEN** eine Art aus `SPECIES_IDS` verschwindet
- **THEN** wird ihr alter Name beim Lesen auf den neuen abgebildet, weil sie sonst als unbekannt ersetzt wird
