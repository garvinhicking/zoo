# Design

## Context

Haare lagen als feste Schläuche an festen Koordinaten einer Art oder als Volumen im Distanzfeld. Beides passt nur auf den eigenen Körper, und starre Schläuche schwingen nicht. „Performance“ zeichnet das ganze Tier in einem Aufruf mit höchstens 15.000 Dreiecken.

## Goals / Non-Goals

**Goals:** jede Haarform auf jedem Körper; weicher Fall; Bewegung ohne nennenswerte Kosten; bedienbar trotz 29 Stellen.

**Non-Goals:** Kollision zwischen Haaren und bewegten Beinen, Haarfarbe wählen, Federn und Schuppen als Haar, einzelne Haare je Bein.

## Decisions

### 1. Haare wachsen, statt modelliert zu werden
`HairDef` nennt Ort, Bereich, Richtung, Länge und Weichheit. Strahlen aus dem Körper finden die Haut, von dort folgt jede Strähne Schritt für Schritt Kämmrichtung und Schwerkraft und wird am Distanzfeld aus dem Körper geschoben. Alternative: Formen je Art und Kopf. Verworfen wegen 42 × 42 Kombinationen.

### 2. Undurchsichtige, spitze Strähnen
Drei Ecken je Ring in „Performance“, fünf in „High Quality“. Keine Transparenz, also keine Sortierprobleme. Die Normalen folgen vor allem der Haut, dadurch wirken viele Strähnen wie ein Fell. Die Haut an den Wurzeln bekommt die Oberfläche des Haars; das schließt Lücken ohne Dreiecke und gilt auch im 2D-Bild.

### 3. Budget
Haare entstehen zuletzt und kennen den Rest des Budgets. Reicht er nicht, wird das Raster aller Stellen gleichmäßig gröber.

### 4. Bewegung vor den Knochen
Je Region (Kopf, Hals, Kiefer, Rumpf, Po, Schwanz, vier Beine) folgt ein Pendel Schwerkraft, Ruck, Fahrtwind oder Wasser. Sein Zug wird in die Ruhelage des Knochens zurückgerechnet und steht als ein Texel in der Knochentextur. Der Shader verschiebt jeden Punkt um Zug mal Reichweite und nimmt den Teil weg, der in die Haut führen würde. Zwei zusätzliche Attribute passen in „Performance“ ins gemeinsame Mesh, in „High Quality“ nur ins Mesh der Details.

### 5. Zunge
Das Maul nennt den Platz zwischen den Zähnen, die Zunge Form und Gewohnheit. Alle drei Knochen teilen sich den Weg hinaus, die Ringe folgen je zwei Knochen, so dehnt sich auch eine lange Zunge gleichmäßig.

### 6. Folgen
`CARRIER` ordnet jeder abhängigen Stelle ihren Träger zu und ersetzt die Sonderregel der Füße. Armhaare gehören zum linken Vorderbein, Beinhaare zum linken Hinterbein, gelten aber für beide Seiten.

### 7. Bedienung
In der Gesamtansicht blieben von 29 Punkten zu wenig Abstand. Neue Punkte erscheinen in der Nahansicht, dazu Schaltflächen zu Nachbarstellen und ein Abschnitt in der Teileliste.

## Risks / Trade-offs

- [Strähnen durchdringen einander und bewegte Beine] → fällt bei gleicher Farbe kaum auf
- [Grobes Mesh kennt dünne Schnabelspitzen nicht] → Strähnen ohne Haut in der Nähe entfallen
- [Behaarte Mischwesen bekommen in „Performance“ weniger Strähnen] → gefärbte Haut darunter
