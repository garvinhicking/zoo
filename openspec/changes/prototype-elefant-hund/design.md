# Design

## Context

Motivation und Umfang stehen in proposal.md. Prägend für den Ansatz sind:

- **Zielgerät:** Fire HD 6/7 (2014) haben 1 GB RAM und eine PowerVR G6200. Die GPU beherrscht OpenGL ES 3.0. Welche Chromium-Version der Silk-Browser dort hat und ob er WebGL 2 anbietet, ist ungeklärt.
- **Three.js** benötigt seit r163 WebGL 2.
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
Three.js ist vorgegeben. Die UI besteht aus schlichtem HTML/CSS, weil ein UI-Framework für wenige Bedienelemente nur Speicher kostet. *Alternative:* Babylon.js oder Godot-Webexport; beide sind für das Zielgerät schwerer.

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
Gemeinsame Phasenuhr mit festem Versatz je Bein. Fußziele werden mit Zwei-Knochen-IK gelöst, damit Füße auch bei gemischten Beinen am Boden bleiben. Schwanz, Rüssel und Ohren folgen gedämpften Schwingungen mit Werten aus dem Katalog. Reine Funktionen `(pose, params, time) -> pose` machen das ohne Browser testbar.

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

- [Silk bietet kein WebGL 2] → Eine Testseite klärt das ganz am Anfang auf dem echten Gerät. Falls nötig, wird Three.js r162 (letzte Version mit WebGL 1) festgeschrieben und dieses Design angepasst.
- [Umbau dauert auf dem Fire-Tablet zu lang] → Grobes Raster, Berechnung nur nahe der Oberfläche, Umbaudauer im Geschwindigkeitstest sichtbar; WASM erst bei belegtem Bedarf
- [Formen wirken zu künstlich] → Review auf Realismus nach dem ersten sichtbaren Elefanten, bevor weitere Teile folgen
- [Messwerte aus der Sandbox sagen nichts über echte Geräte] → Zielwerte werden nur auf echten Geräten bestätigt
