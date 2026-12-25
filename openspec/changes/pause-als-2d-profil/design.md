# Design

## Context

Alle Punkte, Normalen, Knochengewichte und Materialanteile des Tieres liegen nach dem Umbau bereits im Hauptspeicher. Die Bildschleife läuft bisher ohne Unterbrechung über `requestAnimationFrame`.

## Goals / Non-Goals

**Goals:**
- Pause ohne jede WebGL-Arbeit
- Bilderbuch-Stil statt eines eingefrorenen 3D-Bildes

**Non-Goals:**
- Vektorgrafik oder Export

## Decisions

### 1. Software-Zeichner statt WebGL
Eine reine Funktion verformt die Punkte einmal auf der CPU und zeichnet sie parallel von der Seite in einen Pixelpuffer mit Tiefenwerten. Je Pixel wird zuerst nur das vorderste Dreieck gemerkt und erst am Ende eingefärbt. *Alternativen:* ein letztes WebGL-Bild mit flachem Shader (braucht die GPU und ist in Node nicht testbar) oder Dreiecke per Canvas-Pfad (langsam und mit sichtbaren Fugen).

### 2. Flacher Stil
Die Oberfläche mit dem größten Anteil bestimmt die Farbe, daraus entstehen klare Farbgrenzen. Drei Helligkeitsstufen folgen der Normalen, Beine der abgewandten Seite sind dunkler. Umrisse entstehen am Rand und an Tiefensprüngen.

### 3. Schrittstellung
Im Stand verdecken sich die Beine beider Seiten genau. Das Bild nutzt deshalb eine feste Schrittstellung, in der alle vier Beine zu sehen sind.

### 4. Ablauf
Kameraschwenk in 3D, dann einmaliges Zeichnen bei stehendem Bild, dann Überblenden per CSS. Erst danach endet die Bildschleife, und die 3D-Fläche wird ausgeblendet. Gezeichnet wird mit demselben Maßstab wie in 3D, damit das Tier beim Überblenden nicht springt. Der WebGL-Kontext bleibt erhalten, damit es ohne Wartezeit weitergeht.

## Risks / Trade-offs

- [Zeichnen dauert auf dem Fire-Tablet spürbar] → Es geschieht bei stehendem Bild, die Pixelzahl ist begrenzt
- [Der erhaltene WebGL-Kontext belegt Speicher] → Rechenlast entsteht dadurch nicht; bei Speichermangel kann er später freigegeben werden

## Review-Ergebnisse

Runde 1 (Sonnet, 25.12.2026) ergab acht Befunde, alle sind umgesetzt: Rückkehr zur richtigen Ansicht auch nach einer Pause mitten im Kameraschwenk, weniger Pixel und Wiederverwendung des Bildes, gebündeltes Neuzeichnen beim Drehen, sichtbarer Hinweis beim Umbau in der Pause, passender Maßstab nach dem Drehen, strengere Tests, Text in der Leistungsanzeige und eine Mischfarbe an Übergängen.
