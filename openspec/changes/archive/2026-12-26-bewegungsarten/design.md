# Design

## Context

Bisher mischte ein einzelner Wert zwischen Stehen und Gehen. Die Füße wurden mit inverser Kinematik auf den Boden gesetzt, Rumpf und Kopf bewegten sich kaum. Zielgerät ist das Fire HD 10 von 2021.

## Goals / Non-Goals

**Goals:** 14 Bewegungsarten für jeden Körper, stetige Übergänge, kein Rutschen, keine Mehrarbeit je Bild.

**Non-Goals:** Kollisionen zwischen Körperteilen, echte Physik, Bewegung im gespeicherten oder geteilten Tier.

## Decisions

### 1. Gewichtete Summe statt Zustandsautomat
`MotionState.mix` enthält einen Anteil je Bewegungsart. Jede Art addiert ihre Wünsche an den Körper gewichtet auf eine gemeinsame `Figure`. Dadurch ist jeder der 182 Übergänge stetig, auch wenn einer den anderen unterbricht.

### 2. Gangarten als Zahlen
Takt, Tragezeit, Schrittlänge und Auftrittsmoment je Fuß beschreiben jede Gangart. Beim Übergang werden diese Zahlen gemischt, nicht die Fußpositionen. Der Boden bewegt sich genau so schnell wie die tragenden Füße.

### 3. Zwei Bezugssysteme für Beine
Am Boden ist das Ziel eines Fußes eine Stelle der Welt, in der Luft eine Stelle relativ zum Rumpf. `air` blendet dazwischen. Die Kinematik rechnet im Raum des Rumpfes und hält das Knie als Scharnier, egal wie das Tier gedreht ist.

### 4. Boden als Grenze
Ein rollender Körper liegt mit seinem tiefsten Punkt auf dem Boden, ein fliegender bleibt darüber. Dafür genügen die rund 40 Formen des Skeletts. Reicht ein kurzes Bein nicht, gibt der Rumpf nach.

### 5. Rollen als Purzelbaum, Fallen als Trampolin
Die Landschaft bewegt sich nur längs, deshalb passt der Purzelbaum nach vorn. Ein endloser freier Fall wäre ohne senkrecht ziehende Landschaft kaum zu erkennen. Das Tier fällt deshalb auf den Bauch und federt wieder hoch.

### 6. Kamera folgt der Mitte
Die Bühne gleicht die Verschiebung der Körpermitte mit einem Tiefpass aus, bei Rolle und Fall noch träger. Der Abstand wächst je Bewegung um höchstens 22 %. Ist ein Teil gewählt, steht das Tier.

### 7. Arme abgespreizt bauen
Im Distanzfeld verwuchs die Haut hängender Arme mit dem Rumpf und spannte sich beim Schwingen wie ein Tuch. Arme entstehen jetzt um 37° abgespreizt, die Haltung lässt sie hängen.

### 8. Ein Knopf statt einer Leiste
14 Schaltflächen passen nicht in die untere Leiste. Ein Knopf nennt die aktuelle Bewegung und öffnet alle; das Bild rückt so weit nach oben, dass das Tier sichtbar bleibt.

## Risks / Trade-offs

- [Während eines Übergangs zwischen Gangarten rutschen Füße leicht] → 0,8 Sekunden, bewusst
- [Extreme Mischungen aus sehr kurzen und sehr langen Beinen] → höchstens 1 cm Rutschen je Bild
- [Rüssel, Schwanz und Flügel können in den Boden tauchen] → sie geben nach, eigene Kollisionen wären zu teuer
