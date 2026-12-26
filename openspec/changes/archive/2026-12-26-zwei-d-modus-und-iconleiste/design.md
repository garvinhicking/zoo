# Design

## Context

`drawProfile` rastert das Pausenbild auf der CPU. Der bewegte Modus braucht dasselbe Aussehen je Bild auf der Grafikkarte, im Modus „Performance“ zu etwa den Kosten von 3D.

## Goals / Non-Goals

- Ziel: gleicher Stil, gleiche Größe und gleiche Linien wie die Pause; 3D bleibt unberührt.
- Kein Ziel: das Pausenbild ersetzen. Es braucht keine Grafikkarte und bleibt die Referenz.

## Decisions

1. **Zwei Durchgänge statt Hülle.** Das Tier wird allein ohne Perspektive in ein eigenes Bild gezeichnet, Farbe in RGB, Tiefe im Alphakanal (8 Bit über 8 m, Stufen von 3 cm). Ein Rechteck setzt es in die Szene und zieht Linien, wo die Tiefe um mehr als 9 cm springt, wie `isEdge` in `profile.ts`. Eine rückseitige Hülle hätte das teure Skinning verdoppelt und an dünnen Federn, Haaren und Flossen Fehler gezeigt.
2. **Scharfe Farbflächen auf groben Netzen.** `packInk` verteilt die Oberflächen eines Tieres so auf vier Kanäle, dass sich berührende verschiedene Kanäle haben. Der Shader sucht je Bildpunkt den stärksten Kanal und liest dessen Farbe aus einer kleinen Palette. Gemittelte Farben je Ecke hätten weiche Verläufe von Dreiecksbreite ergeben.
3. **Vergrößerungsglas statt Kamerafahrt.** `flatWindow` verschiebt und vergrößert nur den Ausschnitt; das Auge bleibt, wo es das ganze Tier sieht. So gerät es beim Zoomen auf einen Fuß weder in den Boden noch hinter einen Busch, und das Bild ohne Zoom entspricht der Pause.
4. **Blick immer von links**, auch bei Teilen der rechten Seite. Sie sind dunkler dahinter zu sehen. Ein Seitenwechsel würde das Bild spiegeln und verwirren.
5. **Abgesetzte Beine.** Ein stehendes Tier stellt in 2D die Beine auseinander wie im Pausenbild (`MotionState.apart`), sonst verdecken die nahen die fernen.
6. **Übergang.** Wie bei der Pause dreht die Kamera erst zur Seite. Dann wechselt der Stil, das letzte Bild des alten blendet darüber aus.
7. **Symbolleiste.** Ein gemeinsamer Rahmen statt acht einzeln gesetzter Knöpfe. Auf schmalen Bildschirmen tritt sie bei gewähltem Teil bis auf den Pfeil zurück, weil acht Knöpfe sonst unter der Auswahl lägen. Die gespeicherte Wahl bleibt davon unberührt.

## Risks / Trade-offs

- [Ein Durchgang mehr belastet den Speicher des Tablets] → Nur das Rechteck um das Tier wird gelöscht, gezeichnet und abgetastet; keine Beleuchtung. Messung auf dem Gerät steht aus.
- [Mehr als vier Oberflächen treffen sich an einer Ecke] → In wilden Mischungen zeigen unter 0,4 % der Dreiecke eine deutlich schwächere Farbe; ein Test hält die Grenze.
- [Stil und Pausenbild laufen auseinander] → Beide lesen dieselben Konstanten, Farben und dieselbe Musterfunktion.
