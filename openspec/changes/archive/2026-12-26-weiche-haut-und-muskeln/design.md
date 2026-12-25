# Design

## Context

Die Haut wird heute mit linearem Skinning verformt: höchstens vier Knochen je Punkt, gemittelt auf der GPU. Bei starker Beugung verliert das Gelenk Volumen, und die Innenseiten schieben sich ineinander. Körper entstehen bei jedem Umbau neu aus Distanzfeldern im Worker, es gibt also keine von Hand gepflegten Modelle, an denen man Korrekturformen hinterlegen könnte. Dafür liegen Form und Knochen jedes Teils exakt vor.

## Goals / Non-Goals

**Goals:**
- Verformung vollständig im Vertex-Shader, pro Bild nur wenige Werte je Gelenk und Muskel von der CPU
- Dieselbe Rechnung als reine Funktion in TypeScript, damit Durchdringung und Volumen ohne Browser testbar sind
- Neue Arten erhalten Muskeln allein über Katalogdaten

**Non-Goals:**
- Physikalisch exakte Gewebesimulation
- Allgemeine Kollision zwischen beliebigen Körperstellen

## Decisions

### 1. Haut verteilt sich nach ihrem Winkel um das Gelenk
Jeder Hautpunkt am Bein erhält seinen Anteil am unteren Knochen aus dem Winkel, unter dem er vom Gelenk aus liegt, nicht mehr aus dem Abstand zu den Knochen. Der Anteil steigt über einen festen Winkelbereich gleichmäßig an. Solange die Reihenfolge der Punkte um das Gelenk erhalten bleibt, kann sich die Haut nicht durchdringen; das gilt für alle vorkommenden Beugungen. Wie stark die Haut dabei gestaucht wird, folgt direkt aus dem Anstieg. Gestauchte Haut weicht nach außen und zur Seite aus, nur die Falte selbst bleibt liegen.

- *Verworfen, Zurückschieben an einer Faltenebene:* repariert Durchdringung erst, nachdem sie entstanden ist, und erzeugt harte Kanten.
- *Verworfen, Haut folgt je Bild dem Distanzfeld:* genaueste Lösung, aber zu teuer für das Tablet.
- *Verworfen, Soft-Body-Simulation auf der CPU:* bei bis zu 70.000 Punkten nicht je Bild machbar.

### 2. Volumen auf der Außenseite
Das gewichtete Mittel zweier gedrehter Punkte schneidet die Kurve ab. Der Faktor dafür ist aus Anteil und Beugewinkel exakt bekannt und wird herausgerechnet, der Abstand zur Gelenkachse bleibt damit erhalten.

### 3. Muskeln als Verschiebung der Haut
Ein Muskel ist eine Spindel auf der Außenseite des Beins mit Anfang, Ende, Höhe und Rolle (Beuger, Strecker, tragend). Seine Lage wird nur von der Seite bestimmt, damit er auch dort direkt unter der Haut sitzt, wo der Oberschenkel im breiten Rumpf steckt. Jeder Hautpunkt erhält im Worker seine zwei stärksten Muskeln. Je Bild liefert die CPU eine Spannung zwischen -1 (gedehnt, flach) und 1 (angespannt, dick), und der Shader verschiebt die Haut entlang der Normalen.

Muskeln haben eine Grundspannung je Art. Ein Hund zeigt seine Konturen deshalb schon im Stand, ein Elefant kaum. Die Normalen werden mitgekippt und die Flanken abgedunkelt, sonst bliebe die Wölbung im Licht fast unsichtbar.

### 4. Anspannung aus der Bewegung
Die Anspannung folgt aus Gelenkwinkel, Winkelgeschwindigkeit und Standphase des Beins und wird gedämpft, damit sie nicht springt. *Alternative:* feste Kurven je Bewegungsart; sie müssten für jede künftige Animation neu gepflegt werden.

### 5. Nachschwingen mit wenigen Federn
Bauch, Ohren und lose Haut hängen an je einer gedämpften Feder. Sie wird mit festem Zeitschritt berechnet und bleibt so bei jeder Bildrate stabil. Hautpunkte folgen der Feder über ein Gewicht aus dem Worker, Ohren über eine zusätzliche Drehung ihrer Spitzen.

### 6. Daten in der Knochentextur
Gelenke, Muskelspannung und Federwege stehen in den ersten Matrizen der Knochentextur. So erhält jedes Tier auch bei gemeinsamem Material eigene Werte, und der Schattenwurf nutzt dieselben Daten.

### 7. Abstufung der Modi

| | Performance | High Quality |
|---|---|---|
| Falten und Volumen an Gelenken | Ja | Ja |
| Muskeln je Hautpunkt | 1 | 2 |
| Nachschwingen | Bauch, Brusthaut | Bauch, Brusthaut, Ohren |
| Gekippte Normalen | Nur an Muskeln | Muskeln und Falten |

Die Verformung gilt auch für den Schattenwurf, sonst passt der Schatten nicht zum Körper.

### 8. Prüfung über eine CPU-Fassung
Formeln und Konstanten stehen einmal als TypeScript-Funktion; die Shader-Fassung bildet sie nach. `npm run test:shader` vergleicht beide an rund 4.000 Punkten im Browser, damit sie nicht auseinanderlaufen. Auch das 2D-Bild der Pause nutzt die TypeScript-Fassung. Alle übrigen Tests laufen in Node.

## Risks / Trade-offs

- [Vertex-Shader wird auf dem Fire-Tablet zu teuer] → Zuerst nur Falten und Volumen umsetzen und auf dem Tablet messen, dann Muskeln
- [Zu wenige Gitterpunkte für saubere Falten bei niedrigem Detailgrad] → Faltenbreite richtet sich nach der Rasterweite
- [Wülste wirken übertrieben] → Stärke je Körperteil im Katalog, Review auf Realismus nach Falten und nach Muskeln
- [Sprunggelenk des Hundes ist nach hinten überstreckt] → Dort entsteht kaum eine Falte, die Weichheit ist verringert

## Review-Ergebnisse

Runde 1 (Sonnet, 26.12.2026) ergab acht Befunde zu Realismus, Tests und Federn, alle sind bearbeitet: weich auslaufende Falten statt harter Schlitze, sichtbare Muskeln auf der Außenseite, kein dunkler Punkt mehr am Hundeknie, Federn unabhängig von der Bildrate, stärkeres Schwingen bei weicher Haut und Tests, die die tatsächliche Bewegung der Haut prüfen.

Bekannte Einschränkung: In der Achsel des Hundes kann der angehobene Ellenbogen je nach Detailgrad 1 bis 2 cm in die Bauchhaut eintauchen (bei etwa 3 m Tierhöhe). Das ist Bein gegen Rumpf und damit laut Vorschlag nicht Teil dieses Changes. Ein Test begrenzt den Wert, damit er nicht wächst.

## Messergebnisse

Der Nutzer hat Build 21 am 26.12.2026 auf dem Fire HD 10 angesehen und das Aussehen bestätigt. „High Quality“ läuft dort mit rund 22 FPS, was er ausdrücklich akzeptiert (vorher 28 FPS). Einen Wert für den Modus „Performance“ hat er nicht genannt; das steht in `docs/zu-pruefen.md`.
