# Design

## Context

`App` hält Auswahl, Kamera und Menüs. Ein einzelner Platz `zoo.replaced` hielt das ersetzte Tier. Nur die Modellübersicht nutzte den Browserverlauf. Mit Build 33 nachgestellt wurden die Befunde 1, 2, 3, 6 und 11. 4 und 7 waren auf den Review-Bildern zu sehen, 5, 8, 9, 10 und 12 sind aus Code und Layout abgeleitet.

## Goals / Non-Goals

**Goals:** kein überraschender Verlust eines Tieres; das Tier bleibt beim Drehen im Bild; Zurück schließt zuerst das Offene; die Anordnung passt in allen Formaten.

**Non-Goals:** Änderungen an Tiermodellen, unbegrenzter Verlauf aller Umbauten, Abgleich zwischen Geräten.

## Decisions

### 1. Ersetzte Tiere als kurze Liste
`Stash` hält die letzten acht unter `zoo.replaced` und liest das alte Format weiter. Der Hinweis tauscht mit dem neuesten, die übrigen stehen in „Meine Tiere“. Schließen des Hinweises vernichtet nichts mehr. Auch gelöschte und überschriebene Tiere landen dort still, weil „Rückgängig“ mit dem Schließen des Menüs verschwindet. Ein zurückgeholtes Tier wird sofort als aktuelles geschrieben, sonst ginge es beim Neuladen während der Berechnung verloren.
Verworfen: ein Stapel, den „Zurückholen“ reihum durchläuft. Ein zweites Drücken führte dann nicht zum vorigen Tier zurück.

### 2. Kamera folgt dem Format
`layout` vergleicht das gemerkte mit dem neuen Format und skaliert den Abstand (`CameraRig.refit`). Zoom, Blickrichtung und laufende Fahrten bleiben. Die Obergrenze des Abstands gilt nur noch für Finger, damit hohe Tiere auf schmalen Bildschirmen passen.

### 3. Verlauf nach Tiefe
Je offenem Ding ein Eintrag, `history.state.depth` nennt die Tiefe (`Trail`). Schließen über die Oberfläche geht mit `history.go` zurück, damit nie leere Schritte bleiben. Verworfen: ein einziger Eintrag, der nach jedem Zurück neu angelegt wird. Chrome überspringt Einträge, die ohne Eingabe des Nutzers entstehen, und das zweite Zurück hätte das Spiel verlassen.

### 4. Kurzwege
Kurze Namen, höchstens drei, eigene Zeile auf Handys im Hochformat und eine Spalte neben den Bildern bei wenig Höhe. Von Arm- und Beinhaaren führen Wege nur noch zu den Beinen, die Füße sind von dort einen Schritt entfernt.

### 5. Worte unter Symbolen
Ab 700 × 521 Pixeln. Auf Handys bräuchte eine lesbare Schrift eine breitere Spalte und nähme dem Tier ein Viertel der Breite, bei 390 Pixeln Höhe wäre die Spalte zu hoch.

### 6. Bewegung beim Ausprobieren
Ein Knopf „Bewegung“ in der Leiste öffnet dieselbe Auswahl darüber. Die drei Knöpfe zum Zurücknehmen waren beim Ausprobieren ohnehin gesperrt und weichen ihm.

## Risks / Trade-offs

- [Leiste auf Handys im Hochformat mit Kurzwegen bis 50 px höher] → Schaltflächen darunter stehen dafür in einer Zeile; mindestens 43 % der Höhe bleiben frei
- [Browser meldet einen Schritt zurück nicht] → nach einer Sekunde gilt er als erledigt
- [Acht Plätze] → das älteste Tier fällt ohne Hinweis heraus
