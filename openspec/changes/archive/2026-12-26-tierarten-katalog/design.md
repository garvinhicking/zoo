# Design

## Context

Elefant und Hund sind von Hand beschrieben. Für viele Arten braucht es Bauformen mit Parametern.

## Goals / Non-Goals

**Goals:** Eine Art ist eine kurze Beschreibung in `src/catalog/species.ts`; alles andere folgt daraus.

**Non-Goals:** Jede einzelne reale Art; Unterarten wie Hunderassen.

## Decisions

### 1. Bauformen
`src/catalog/build/legs.ts` (Pfote, Huf, Sohle, Säule, Vogel, Flosse), `head.ts` (Schädel, Augen, Schnauze, Schnabel, Nase, Ohren) und `body.ts` (Rumpf, Schwanz, Hörner, Flügel) liefern fertige Teile. Beine kennen ihre natürliche Länge (`reach`), Bäuche ihren Abstand zwischen Brust und Po (`span`).

### 2. Oberflächen als Register
Jede Oberfläche hat Art (Haut, Fell, Schuppen, Federn, feucht), Farbe, Bauchfarbe und Muster (`src/catalog/surfaces.ts`). Ein Tier führt nur seine eigenen Oberflächen als Gewichte je Punkt.

### 3. Muster im Fragment-Shader
Streifen, Flecken und Netze werden je Pixel aus der Ruheposition berechnet und bleiben so auf groben Meshes scharf. `patternAt` in TypeScript ist die Referenz für das 2D-Bild.

### 4. Zweibeiniger Stand
Der Rumpf schwingt um die Hüfte nach oben; jede Art nennt ihre Neigung (`upright`). Alle Rumpfteile drehen sich mit ihrem Rahmen, der Kopf blickt weiter nach vorn. Vorderbeine hängen als Arme an den Schultern.

### 5. Dünne Teile als Flächen
Flügel, Flossen, Kämme und Rückenplatten sind beidseitige Flächen im Detail-Mesh, nicht Teil des Distanzfelds.

## Risks / Trade-offs

- [Größenverhältnisse] → Alle Tiere sind etwa elefantengroß, damit jedes Teil an jedes andere passt
- [Sehr dünne Beine im Performance-Modus] → Mindestdicke nach Rasterweite, Vogelbeine wirken dort kräftiger
