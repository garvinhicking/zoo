# Design

## Context

Rumpf und Kopf sind feste Formen in `skeleton/body.ts`, alle Ansatzpunkte feste Koordinaten. Für beliebige Körper müssen Ansatzpunkte aus den gewählten Teilen folgen.

## Goals / Non-Goals

**Goals:**
- Neue Arten bleiben reine Daten, auch für Rumpf und Kopf
- Elefant und Hund sehen aus wie zuvor, der Hund besser

**Non-Goals:**
- Getrennte Arme, Hände und Füße

## Decisions

### 1. Bezugsrahmen je Teil
Jedes Teil erhält einen Rahmen aus Ursprung, Maßstab, Seite, Länge und Breite. Eine einzige Funktion rechnet Teilkoordinaten in Weltkoordinaten um; Formen, Details, Muskeln und Gelenke nutzen sie gemeinsam. Bei Beinen wirkt die Länge nur bis zum Knöchel, damit Füße ihre Form behalten.

### 2. Rumpf und Kopf geben Ansatzpunkte vor
Brust und Po nennen den Abstand der Beine, die Brust den Halsansatz, der Kopf Punkte im Inneren für Augen, Ohren und Maul. Von dort wandert der Ansatz bis zur Haut. So passt jedes Ohr an jeden Kopf. *Alternative:* feste Tabellen je Kombination; bei vielen Arten nicht pflegbar.

### 3. Höhe folgt den Beinen
Brust und Po liegen auf der mittleren Länge ihrer Beine. Ein einzeln verlängertes Bein setzt höher am Rumpf an, sodass alle Füße am Boden bleiben. Fehlen beide Beine eines Paars, liegt dieser Körperteil auf dem Boden.

### 4. Vorschau
Während des Ziehens rechnet der Worker mit der niedrigsten Stufe des Performance-Rasters. Es wird immer nur der neueste Wert berechnet.

## Risks / Trade-offs

- [Extreme Formen reißen auf] → Test prüft geschlossene Meshes an den Grenzen der Slider
- [Bestehende Tests hängen an festen Koordinaten] → Elefant behält seine Maße
