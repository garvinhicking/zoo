# Design

## Context

Motivation und Umfang stehen in proposal.md. Prägend für den Ansatz sind:

- **Geräte:** Der Gerätetest vom 25.12.2026 ergab:

  | | Fire-Tablet (KFTRWI) | iPhone | Mac |
  |---|---|---|---|
  | GPU | Mali-G72 MP3 | Apple GPU | Apple M4 Max |
  | Browser | Silk 138 | Safari | Chrome 156 |
  | WebGL 2 | ja | ja | ja |
  | Max. Texturgröße | 4096 | 16384 | 16384 |
  | Bildschirm (CSS-Pixel, Faktor) | 1280 × 800, 1,5 | 440 × 956, 3 | 1496 × 967, 2 |
  | Umbau „Performance“, Stufe 3 | 625 ms | 65 ms | 53 ms |

  Das Tablet ist nicht die ursprünglich angenommene 4. Generation von 2014, sondern der Kennung nach ein Fire HD 10 von 2021. Es ist jetzt das Zielgerät.
- **Three.js** benötigt seit r163 WebGL 2. Alle drei Geräte bieten es, daher bleibt es bei r188.
- **Sandbox:** npm ist erreichbar, Texturseiten sind derzeit nicht freigegeben.

## Goals / Non-Goals

**Goals:**
- Kernlogik (Katalog, Skelett, Formen, Vermaschung, Gang) ohne Browser testbar
- Eine Pipeline für beide Modi, die sich nur in Parametern unterscheiden
- Neue Arten kommen als Daten hinzu, nicht als neue Programmlogik

**Non-Goals:**
- Photorealismus: Ziel des Prototyps ist ein plastisch-realistischer Eindruck
- WASM, WebGPU und externe 3D-Modelle

## Decisions

### 1. TypeScript, Three.js, Vite, Vitest
Three.js ist vorgegeben. Die UI besteht aus schlichtem HTML/CSS, weil ein UI-Framework für wenige Bedienelemente nur Speicher kostet. *Alternative:* Babylon.js oder Godot-Webexport; beide sind für das Tablet schwerer.

### 2. Körper aus Distanzfeldern statt fertiger Modelle
Jedes Körperteil besteht aus einfachen Formen (Kapseln, Ellipsoide, Kegel) an Knochen. Ein weiches Minimum verschmilzt sie mit dem Rumpf, danach erzeugt Surface Nets ein geschlossenes Mesh.

- *Alternative Modellteile mit genormten Nahtringen:* schönere Einzelteile, aber jede Art braucht aufwendig angepasste Modelle, und spätere Längenänderungen brechen Nähte.
- *Alternative Raymarching im Shader:* zu teuer für das Fire-Tablet.

Augen, Stoßzähne und Nägel sind eigene kleine Meshes an Knochen. Dünne Ohren erhalten eine Mindestdicke passend zur Rasterweite, damit sie auf niedrigen Detailstufen nicht löchrig werden.

Verschmolzen wird nur zwischen verbundenen Teilen (Nachbarschaft im Skelett). Sonst würden etwa Rüssel und Vorderbeine zusammenwachsen.

### 3. Vermaschung im Web Worker
Der Worker liefert Positionen, Normalen, Knochengewichte und Materialanteile als übertragbare Puffer. Jeder Auftrag trägt eine laufende Nummer, veraltete Ergebnisse werden verworfen. Gerechnet wird nur bei Umbau, Modus- oder Detailwechsel. Das Raster wird nur nahe der Oberfläche ausgewertet.

Ältere Chromium-Versionen kennen keine Modul-Worker. Der Worker wird deshalb als klassisches Skript gebaut und das Build-Ziel niedrig angesetzt.

### 4. Knochengewichte aus den Formen
Gewichte folgen aus dem Abstand zu den Formen, höchstens vier Knochen je Punkt. Dieselbe Überblendung bestimmt den Materialanteil (Elefantenhaut, Hundefell), sodass Form und Oberfläche gemeinsam übergehen.

### 5. Prozedurale Oberflächen
Hautfalten und Fell entstehen als zur Laufzeit erzeugte Texturen, triplanar projiziert, da das Mesh keine UVs hat. „Performance“ nutzt stattdessen vorab berechnete Vertexfarben. *Alternative:* CC0-Texturen; später möglich, sobald die Quellen freigegeben sind.

### 6. Prozedurale Animation
Gemeinsame Phasenuhr mit festem Versatz je Bein. Schulter und Hüfte gleiten beim Schritt leicht am Rumpf entlang, damit steife Elefantenbeine nicht in die Knie gehen müssen. Fußziele werden mit Zwei-Knochen-IK gelöst, damit Füße auch bei gemischten Beinen am Boden bleiben. Schwanz, Rüssel und Ohren folgen gedämpften Schwingungen mit Werten aus dem Katalog. Reine Funktionen `(pose, params, time) -> pose` machen das ohne Browser testbar.

### 7. Parameter der Modi

| | Performance | High Quality |
|---|---|---|
| Dreiecke, Stufe 1 bis 5 | ca. 3.000 bis max. 15.000 | ca. 30.000 bis 150.000 |
| Pixelverhältnis | höchstens 1 | höchstens 2 |
| Oberfläche | Lambert mit Vertexfarben | PBR mit Farb- und Normaldetails |
| Schatten | Einfacher Fleck am Boden | Weiche Schatten |
| Kantenglättung | Aus | An |
| Texturen | Keine | Bis 1024 Pixel |

Kantenglättung steht beim Erzeugen des WebGL-Kontexts fest. Beim Moduswechsel wird daher der Renderer neu erzeugt und der alte freigegeben; der Anwendungszustand liegt außerhalb des Renderers.

### 8. Geschwindigkeitstest
Fester Ablauf: Aufwärmen, dann feste Kamerafahrt je Modus, beide mit mittlerem Detailgrad. `requestAnimationFrame` ist an die Displayrate gebunden, starke Geräte zeigten also in beiden Modi 60. Deshalb wird die Tierzahl verdoppelt (1, 2, 4, 8, 16), bis 30 FPS unterschritten werden. Die Tiere teilen sich Geometrie und Material. Die Auswertung der Bildzeiten ist eine reine, mit Fixtures getestete Funktion.

### 9. Katalog als Daten mit Abgleich
Die Spec `merkmalskatalog` ist maßgeblich, `src/catalog/` enthält die Umsetzung mit genauen Maßen. Ein Test liest die Tabellen der Spec und prüft, dass Arten und Körperstellen übereinstimmen. Er sucht zuerst in `openspec/specs/` und sonst im Change, damit er auch nach dem Archivieren läuft.

### 10. Tests
Schnelle Vitest-Tests in Node ohne DOM; Ziel für die gesamte Suite: unter 10 Sekunden. Alle 1.024 Kombinationen werden auf Skelett-Ebene geprüft, die Vermaschung mit einer kleinen festen Auswahl auf grobem Raster. Ein einziger Browser-Smoke-Test prüft Start und Teiletausch, ohne Bildvergleiche.

## Risks / Trade-offs

- [Umbau dauert auf dem Fire-Tablet zu lang] → Grobes Raster, Berechnung nur nahe der Oberfläche, Umbaudauer im Geschwindigkeitstest sichtbar; WASM erst bei belegtem Bedarf
- [Formen wirken zu künstlich] → Review auf Realismus nach dem ersten sichtbaren Elefanten, bevor weitere Teile folgen
- [Messwerte aus der Sandbox sagen nichts über echte Geräte] → Zielwerte werden nur auf echten Geräten bestätigt

## Review-Ergebnisse

Runde 1 (Sonnet, 25.12.2026) ergab 12 Befunde zu Realismus, Bedienbarkeit und Performance. Elf sind umgesetzt, unter anderem gerade Elefantenbeine, schwarze Hundenase, Details direkt auf dem Mesh, eine Teileliste für verdeckte Körperstellen und rund ein Viertel kürzere Umbauzeit.

Zurückgestellt ist ein Teil von Befund 6: Rumpf und Schädel bleiben auch bei zehn Hundeteilen vom Elefanten. Im Prototyp ist der Rumpf keine tauschbare Körperstelle, und laut Spec ändert ein Tausch nur das gewählte Teil. Das gehört in einen eigenen Change für Brust-, Bauch- und Kopfform.

## Messergebnisse

Geschwindigkeitstest auf den echten Geräten am 25.12.2026, mittlerer Detailgrad, gehendes Tier (Performance / High Quality):

| | Fire HD 10 (2021) | iPhone | Mac (M4 Max) |
|---|---|---|---|
| Mittlere Bildrate (FPS) | 59,9 / 27,8 | 60,0 / 60,0 | 120,0 / 120,0 |
| Bildzeit, 95 % (ms) | 16,8 / 50,1 | 17,0 / 17,0 | 9,1 / 9,1 |
| Umbaudauer (ms) | 459 / 2792 | 51 / 286 | 40 / 241 |
| Tiere mit mind. 30 FPS | 16+ / 0 | 16+ / 16+ | 16+ / 16+ |

Alle Zielwerte sind erreicht: mindestens 30 FPS im Modus „Performance“ auf dem Tablet und mindestens 55 FPS in „High Quality“ auf iPhone und Mac. Das Tablet zeichnet 16 Tiere zu je 10.036 Dreiecken mit mindestens 30 FPS. Für ein einzelnes Tier bleibt dort also viel Spielraum, während der Umbau der spürbare Engpass ist.
