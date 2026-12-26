# Design

## Context

Die Hauptansicht besteht aus `Stage` (WebGL), `MeshBuilder` (Worker, nur neuester Auftrag) und einer Bildschleife in `App`. Browser erlauben nur wenige WebGL-Kontexte. Das Fire-Tablet rechnet etwa zehnmal langsamer als die Sandbox.

## Goals / Non-Goals

**Goals:** Echte Bilder aller Arten, bedienbar während des Renderns, keine Folgen für die Hauptansicht.

**Non-Goals:** Reihenfolge nach Qualität, eigene Tiere in der Übersicht, Animation in den Karten.

## Decisions

### 1. Ansicht statt eigener HTML-Seite
Die Übersicht liegt über der Hauptansicht und hat die Adresse `#modelle`. So bleibt das eigene Tier erhalten und ein Tipp auf eine Karte braucht kein Neuladen. Der Eintrag im Verlauf lässt die Zurück-Taste des Tablets die Übersicht schließen statt das Spiel zu verlassen.

### 2. Dieselbe Bühne, eigener Kontext
`PortraitStudio` nutzt `Stage` ohne Platz auf der Seite, dazu einen eigenen Worker. Beides ist unabhängig von der Hauptansicht und lässt sich beim Verlassen sofort beenden, auch mitten in einer Berechnung. Gerendert wird in doppelter Größe und beim Kopieren in die Karte verkleinert, das glättet die Kanten in beiden Modi.

### 3. Bildausschnitt je Tier
Alle Bilder haben dasselbe Format, die Kamera rückt je Tier so nah heran, dass jeder Punkt des Netzes im Bild liegt. Ein gemeinsamer Maßstab würde Krokodil und Schwein neben der Giraffe winzig zeigen, und alle Tiere sind im Spiel ohnehin etwa elefantengroß. Die Kamera steht vier Grad über der Waagerechten, damit die Füße auf der Wiese statt am Horizont stehen.

### 4. Warteschlange ohne Browser
`RenderQueue` nimmt immer das erste offene Modell der gerade gewählten Reihenfolge. Umsortieren ändert nur, was als Nächstes kommt. Nach `stop` zählt ein verspätetes Ergebnis nicht mehr. Fehlgeschlagene Modelle bekommen beim nächsten Öffnen einen neuen Versuch.

### 5. Fertige Bilder behalten
41 Bilder zu 480 × 360 Pixeln brauchen rund 28 MB und bleiben bis zum Neuladen erhalten, solange Modus und Detailgrad gleich sind.

### 6. Zurückholen statt Nachfrage
Wie beim Löschen gespeicherter Tiere wirkt die Wahl sofort. Der Hinweis bleibt, bis er benutzt oder geschlossen wird, auch wenn weitere ganze Tiere folgen.

## Risks / Trade-offs

- [In „High Quality“ dauert ein Modell mehrfach länger] → fertige Bilder erscheinen laufend, Verlassen ist jederzeit möglich
- [Nach dem Neuladen ist das ersetzte Tier verloren] → Speichern unter „Meine Tiere“
