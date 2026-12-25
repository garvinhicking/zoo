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

### 1. Faltenebene je Gelenk
Zu jedem Gelenk gehört die Ebene, die den Winkel zwischen beiden Knochen halbiert. Punkte auf der Innenseite, die nach dem Skinning jenseits ihrer Seite dieser Ebene liegen, werden weich auf die Ebene zurückgeschoben. So treffen sich beide Hautseiten genau dort. Der zurückgeschobene Weg wird anteilig in eine Bewegung nach außen umgesetzt; daraus entsteht der Wulst.

- *Alternative Implicit Skinning (Haut folgt je Bild dem Distanzfeld):* genaueste Lösung, aber viele Feldauswertungen je Punkt und Bild sind für das Tablet zu teuer.
- *Alternative Soft-Body-Simulation auf der CPU:* bei bis zu 70.000 Punkten nicht je Bild machbar und schwer stabil zu halten.

### 2. Volumen auf der Außenseite
Knochengewichte allein lassen das Gelenk einfallen. Punkte nahe dem Gelenk werden deshalb auf ihren ursprünglichen Abstand zur Gelenkachse zurückgeführt, gewichtet nach Beugung. *Alternative:* Dual-Quaternion-Skinning; es verhindert das Einfallen, beult aber die Außenseite auf und löst die Durchdringung innen nicht.

### 3. Muskeln als Verschiebung der Haut
Ein Muskel ist eine Spindel zwischen zwei Knochen mit Ansatz, Ursprung, Dicke und Rolle (Beuger, Strecker, tragend). Im Worker erhält jeder Hautpunkt seine zwei stärksten Muskeln mit Gewicht. Je Bild liefert die CPU eine Anspannung zwischen −1 (gedehnt, flach) und 1 (angespannt, dick). Der Shader verschiebt die Haut entlang der Normalen. Die Breite des Muskels nimmt zu, wenn seine Länge abnimmt.

In Ruhe ist die Verschiebung null, die bisherige Form bleibt also unverändert. Die Normalen werden aus der Muskelform mitgekippt, sonst bliebe die Wölbung im Licht unsichtbar.

### 4. Anspannung aus der Bewegung
Die Anspannung folgt aus Gelenkwinkel, Winkelgeschwindigkeit und Standphase des Beins und wird gedämpft, damit sie nicht springt. *Alternative:* feste Kurven je Bewegungsart; sie müssten für jede künftige Animation neu gepflegt werden.

### 5. Nachschwingen mit wenigen Federn
Bauch, Ohren und lose Haut hängen an je einer gedämpften Feder. Sie wird mit festem Zeitschritt berechnet und bleibt so bei jeder Bildrate stabil. Hautpunkte folgen der Feder über ein Gewicht aus dem Worker.

### 6. Abstufung der Modi

| | Performance | High Quality |
|---|---|---|
| Falten und Volumen an Gelenken | Ja | Ja |
| Muskeln je Hautpunkt | 1 | 2 |
| Nachschwingen | Bauch | Bauch, Ohren, lose Haut |
| Gekippte Normalen | Nur an Muskeln | Muskeln und Falten |

Die Verformung gilt auch für den Schattenwurf, sonst passt der Schatten nicht zum Körper.

### 7. Prüfung über eine CPU-Fassung
Formeln und Konstanten stehen einmal als TypeScript-Funktion; die Shader-Fassung bildet sie nach. Ein einzelner Browser-Test vergleicht beide an festen Punkten, damit sie nicht auseinanderlaufen. Alle übrigen Tests laufen in Node.

## Risks / Trade-offs

- [Vertex-Shader wird auf dem Fire-Tablet zu teuer] → Zuerst nur Falten und Volumen umsetzen und auf dem Tablet messen, dann Muskeln
- [Zu wenige Gitterpunkte für saubere Falten bei niedrigem Detailgrad] → Weicher Übergang an der Faltenebene; Faltenbreite richtet sich nach der Rasterweite
- [Wülste wirken übertrieben] → Stärke je Körperteil im Katalog, Review auf Realismus nach Falten und nach Muskeln
- [Kurze Hundegelenke mit dicht liegenden Faltenebenen] → Wirkung je Gelenk auf die halbe Knochenlänge begrenzen
