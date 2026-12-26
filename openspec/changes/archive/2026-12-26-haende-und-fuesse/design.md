# Design

## Context

Ein Bein bestand aus drei Knochen, wobei der Fuß samt Zehen Teil des Beins war. Zehen lagen im Distanzfeld, das in „Performance“ nichts unter rund 12 cm Radius zeigen kann.

## Goals / Non-Goals

**Goals:** jede Fußform an jedem Bein; erkennbare Zehen und Finger in beiden Modi; unveränderte Knochen, damit alle Bewegungen gleich bleiben.

**Non-Goals:** bewegliche Finger, Greifen, Schuhe, mehrere Füße je Bein.

## Decisions

### 1. Trennstelle
Knochen `upper`, `lower` und `foot` bleiben beim Bein. Das Bein endet an seinem Knöchel (`end`: Radius, Tiefe, Oberfläche), der Fuß beginnt an seinem Hals (`foot.neck`). Dazwischen baut `attachFoot` das Stück, das beide verbindet. So kommt ein Pferdebein mit seinem langen Mittelfuß auch mit einer Hand aus.

### 2. Übergang
Bein und Fuß verschmelzen als eine Gruppe (`slot` des Beins, `part` des Fußes). Fremde Füße wachsen oder schrumpfen mit der Wurzel aus dem Verhältnis der Knöchel, begrenzt auf 75 bis 150 %. Schlanke Beine weiten sich erst kurz über einem dicken Fuß, dicke Beine laufen über einem zarten Fuß schmal zu. Die Haut wechselt in den letzten 30 cm zur Oberfläche des Fußes.

### 3. Zehen als Details
Neue Detailart `limb`: ein Schlauch mit geschlossener Spitze, wahlweise flach, in der Farbe der Haut. Im Distanzfeld bleiben nur Ballen und Ferse. Das spart gegenüber vorher Dreiecke. Die Sohle für unebenen Boden misst die Details mit.

### 4. Zwei Formen je Art
`Shaping.swapped` nennt Füße, die die Form des anderen Endes ihrer Art tragen. Alternative: eine zusätzliche Liste von Fußformen neben den Arten. Verworfen, weil Katalog, Speicher und Links dann zwei Arten von Kennungen bräuchten.

### 5. Folgen
Ein Fuß folgt seinem Bein, solange er dieselbe Art und keine getauschte Form hat. Dafür ist keine eigene Angabe nötig. `choosePart` tauscht ihn mit.

### 6. Hände an Armen
Hände setzen den Arm gerade fort, Daumen vorn, Handfläche zum Körper. Sie werden schon so gebaut (`Frame.wrist`), denn ein Knick von 80° am Handgelenk hätte die Haut gestaucht. Pfoten und Hufe an Armen hängen wie bisher.

### 7. Punkte
Der Punkt sitzt auf dem Fuß statt am Knöchel. `pushApart` schiebt nur die Punkte der Füße, bis 36 Pixel Abstand zu allen anderen bestehen.

## Risks / Trade-offs

- [Kante zwischen Haut und Details] → gleiche Farbe und Schattierung, Anfang der Details im Ballen versteckt
- [Mensch verliert seine Schuhe] → ein erkennbarer Fuß war ausdrücklich gewünscht
- [Lange Zehen berühren den Nachbarfuß] → fremde Füße rücken die Beine auseinander
