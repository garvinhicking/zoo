## Context

Acht Arten sind laut Review der sechsten Runde deutlich schwächer als der Rest. Alle acht Mängellisten wurden zuerst an Bildern des Ausgangsstands geprüft (Seite, schräg, vorn, Kopf, „Hohe Qualität“ und „Performance“) und bestätigt. Ein zweiter Agent baut parallel den Kartoffelmodus aus Katalogteilen, deshalb bleiben die Schnittstellen in `src/skeleton` und `src/mesh` unverändert.

## Goals / Non-Goals

**Goals:** Die acht Arten auf einen Blick erkennbar und freundlich machen, in beiden Darstellungsarten und im 2D-Modus. Wo der Aufbau das Problem ist, Kopf oder Körper neu aufbauen.

**Non-Goals:** Neue Arten, neue Funktionen, Änderungen an Oberfläche, Skelett, Netz oder Animation. `SPECIES_CODES`, die Reihenfolge der Kennungen und `QUALITY_ORDER` bleiben.

## Decisions

- **Köpfe als eigene Bausteine** in `src/catalog/build/heads.ts`: `roundHead` (Mensch), `mantleHead` (Krake), `rhinoHead`, `melonHead` (Delfin). `skull` mit Zusatzformen reicht für diese Köpfe nicht, weil die erste Form (um die das Kopfhaar wächst) und die Anker anders liegen müssen.
- **Nur optionale Felder:** `LegOptions.shape`, `straight`, `sleeve`, `joints`; `FootOptions.raise`; `FishTailOptions.wide`. Ohne sie baut jeder Baustein wie zuvor; die Fingerabdrücke der übrigen 50 Arten sind gleich geblieben.
- **Mensch:** Mund als Reihe sich überlappender dunkler Punkte auf der Haut (ein Lächeln, das in beiden Darstellungsarten gleich aussieht), Ohr als Ellipsoid mit dunklerer Mulde, Frisur um das Ohr herum gekämmt. Der Knöchel ist 5 % dünner als der der Bauart `sole`, weil ein dickerer den Stumpf ohne Fuß mehr als 5 cm über dem Boden enden lässt (`tests/feet.test.ts`).
- **Krake:** Der Mantel ist die erste Form des Kopfs und nach hinten gekippt; Rumpf und Beinwurzeln nutzen eine Oberfläche ohne helle Unterseite, weil diese als helle Klumpen unter dem Kopf erschien. Die Beine spreizen nur so weit, wie die Füße auf Steinen nicht rutschen (Knöchel 0,35 statt 0,44 zur Seite; bei 0,36 verlor eine wilde Mischung in `tests/posture.test.ts` nach dem Runden der Haltung einen Fuß, bei 0,34, 0,35 und 0,37 nicht).
- **Hummer:** Die Schere ist kleiner gezeichnet als ihr Handgelenk (Faktor 0,85), damit der Arm so hoch steht wie zuvor; die Hand ist so breit wie die alte Schere, weil das Gelände die Sohle aus den Maßen der Glieder ableitet und eine schmalere Sohle auf Steinen rutscht. Die rechte Schere ist ein eigenes Teil (`footFrontRight`) mit 32 statt 24 Grad. Weiter abgespreizte Arme wurden verworfen: Die Füße rutschen dann bis zu 11 mm.
- **Erdmännchen:** Die Querstreifen sind einzelne dunkle Haare (`fine`), quer über den Rücken gekämmt, als `hairBelly`. Ein Muster der Oberfläche kann das nicht: Es ist 26 cm breit und läuft um den ganzen Körper. Die Nase ist eine starre Kugel als Detail, weil eine schwarze Form im groben Gitter die ganze Schnauzenspitze färbt.
- **Nilpferd:** Der Zweig `heavy` von `muzzle` baut flache Platten über und unter den Lippen mit Ecken vorn statt gestapelter Kugeln. Die hochgezogene Maullinie sind zehn dunkle Punkte auf der Wange; 17 Punkte überschritten mit 15 416 Dreiecken das Budget von 15 000.
- **Koala, zurückgenommen:** Die sitzende Haltung (zweibeinig, 70 Grad aufgerichtet, Oberschenkel waagerecht nach vorn, lange Arme) sah klar besser aus, ist aber mit der Animation nicht vereinbar: Ein gefaltet gebautes Bein darf sich nur um 3 % weiter falten (`shortest` in `src/animation/poser.ts`), die Füße sinken beim Stolpern 18 mm ein, und `PoseCheck` lehnt jede Haltung ab. Mit weniger gefaltetem Bein rutschen die Füße in Galopp und Rennen bis zu 45 mm. Das ist ohne Eingriff in die Animation nicht zu lösen. Der Koala steht deshalb weiter auf vier Beinen; Nase und Ohren sind neu. Der gebaute Stand liegt in `scratchpad/qualitaet7/work/koala-sitzend.txt`.
- **Vollbart des Menschen:** bleibt offen. Wählbar ist an einer Körperstelle nur, was eine Art dort selbst trägt; ein Bart in der Auswahl hieße, dass der Mensch ihn trägt, oder eine neue Funktion.

## Maße

Seitenansicht, Länge und Höhe in Metern des Modells. „Soll“ ist das Verhältnis des Vorbilds.

| Art | Maß | Soll | vorher | nachher |
|---|---|---|---|---|
| Mensch | Kopf Höhe / Körperhöhe | 0,25 bis 0,3 (Kind) | 0,27 | 0,28 |
| Mensch | Kopf Breite | breiter als tief | 0,60 | 0,74 |
| Mensch | Beine Länge / Körperhöhe | 0,42 bis 0,45 | 0,45 | 0,43 |
| Krake | Kopf mit Mantel Länge | länger als der Armkranz hoch | 1,64 | 2,16 |
| Krake | Höhe / Länge gesamt | 0,5 bis 0,6 | 0,67 | 0,60 |
| Krake | Rumpf Höhe | flach | 0,86 | 0,71 |
| Nashorn | Kopf Länge / Rumpf Länge | 0,7 bis 0,8 | 0,65 | 0,76 |
| Nashorn | Ohr Höhe | 0,7 bis 0,9 | 0,46 | 0,80 |
| Nashorn | Unterkante Maul über dem Boden | 0,2 bis 0,4 | 0,54 | 0,22 |
| Delfin | Rumpf Höhe / Länge gesamt | 0,2 bis 0,22 | 0,19 | 0,21 |
| Delfin | dickste Stelle von vorn | 0,4 bis 0,5 | 0,56 | 0,53 |
| Delfin | Kopf Länge mit Schnabel | 1,5 bis 1,7 | 1,35 | 1,61 |
| Koala | Rumpf Höhe / Länge | über 1 (sitzend) | 0,57 | 0,57 (zurückgenommen) |
| Hummer | Länge / Höhe gesamt | unverändert | 5,20 / 2,01 | 5,22 / 2,01 |
| Erdmännchen | Rumpf Breite Hüfte / Schulter | 1,4 bis 1,6 | 1,24 | 1,62 |
| Erdmännchen | Länge gesamt mit Schwanz | 3,0 bis 3,3 | 2,39 | 3,11 |
| Nilpferd | Schnauze Breite / Schädel Breite | 1,3 bis 1,5 | 1,0 (Kugel) | 1,44 |
| Nilpferd | Rumpf Höhe / Bodenfreiheit | 1,9 / unter 0,1 | 1,80 / 0,13 | 1,90 / 0,05 |

## Messungen

Feinste Stufe von „Performance“, Dreiecke mit Details, Rechenzeit als bester von sechs Läufen in zwei Durchgängen.

| Art | Dreiecke vorher | nachher | ms vorher | nachher |
|---|---|---|---|---|
| Mensch | 9 252 | 10 342 | 28,6 | 31,5 |
| Krake | 8 204 | 8 860 | 15,3 | 19,7 |
| Nashorn | 11 530 | 9 880 | 54,5 | 47,9 |
| Delfin | 6 744 | 7 252 | 17,8 | 21,9 |
| Koala | 7 276 | wie vorher | 27,7 | wie vorher |
| Hummer | 7 024 | 7 120 | 12,2 | 12,3 |
| Erdmännchen | 5 920 | 7 236 | 20,8 | 22,7 |
| Nilpferd | 13 328 | 14 480 | 66,5 | 69,1 |

Summe aller 58 Arten: 1 962 bis 2 010 ms vorher, 2 038 bis 2 058 ms nachher (rund 3 % mehr). Das Budget von 15 000 Dreiecken hält jede Art.

## Risks / Trade-offs

- Fransige Büschel am Ohrrand des Koalas wurden gebaut und zurückgenommen: Von vorn wirkten sie wie Zahnräder und kosteten 45 % mehr Rechenzeit.
- Die Maullinie des Nilpferds ist eine Punktreihe und wirkt aus der Nähe perlig.
- Die Scheren des Hummers verdecken in der Kopfansicht weiterhin das Gesicht; von vorn und von der Seite ist es frei.
- Im 2D-Modus hat der Krake weiterhin helle Streifen am Mantel (wie zuvor).
