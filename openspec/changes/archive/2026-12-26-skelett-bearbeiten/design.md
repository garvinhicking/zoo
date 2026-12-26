# Design

## Context

Bewegungen entstehen in `Poser` als lokale Drehung je Knochen, Beine mit inverser Kinematik vom Boden her. Die Haut hängt mit Gewichten an den Knochen. Arten unterscheiden sich in der Zahl der Schwanz- und Rüsselknochen, und jedes Teil ist austauschbar.

## Goals / Non-Goals

**Goals:** direktes Ziehen ohne neue Haut, erkennbare Haltung in jeder Bewegung, fester Fußkontakt, Haltung unabhängig vom Teil, exakt altes Verhalten ohne Bearbeitung.

**Non-Goals:** einzelne Finger, Zehen, Kiefer und Augen bewegen; Haltungen als eigene Vorlagen speichern; Kollisionen während schneller Bewegungen.

## Decisions

- **Haltung als Drehungen vor der Bewegung.** Die Haut bleibt in ihrer gebauten Form, jeder Knochen bekommt eine zusätzliche Drehung vor der Bewegung. So folgen Schatten, Haare, Zunge und Pause-Bild von selbst, Shader und CPU-Referenz ändern sich nicht, und Ziehen kostet keine Vermaschung.
- **34 Gelenke für alle Körper.** Schwanz und Rüssel haben immer drei Abschnitte, die sich auf zwei bis sechs Knochen verteilen. Wege zählen in Prozent der Beinlänge. Eine Haltung passt damit auf jedes neue Teil.
- **Füße sind Ziele, keine Winkel.** Verschoben wird die Stelle, an der ein Fuß steht. Die vorhandene Kinematik der Beine erledigt Boden, Hang und Schritt. Ein deutlich angehobener Fuß bleibt oben; genug andere müssen tragen.
- **Probieren statt Formeln.** `PoseSolver` dreht jedes beteiligte Gelenk probeweise am echten `Poser` und löst danach die gedämpften kleinsten Quadrate in den zwei Richtungen des Bildschirms. Damit stimmen auch Wechselwirkungen: Wird die Brust gesenkt, beugen sich die Knie. Ein Zug kostet in der Sandbox 0,1 bis 0,6 ms.
- **Prüfen statt nur begrenzen.** `PoseCheck` misst Fußkontakt in rund 45 Augenblicken der Gangarten sowie Abstand zu Rumpf, Schädel, Beinen und Boden. Beim Ziehen gilt die weiteste Haltung, die noch passt; Rüssel und Schwanz weichen vorher aus. Beim Laden und nach einem Teiletausch wird jede Körpergruppe einzeln so weit zurückgenommen, bis alles passt. Gespeichert bleibt die ursprüngliche Haltung.
- **Schnelle Gangarten brauchen Platz.** Neigen und Ducken des Rumpfs wirken beim Rennen und Springen schwächer, Schritte werden bei weit versetzten Füßen kürzer. Bodentempo und Schritt bleiben gekoppelt, deshalb rutscht nichts.
- **Gewicht als Pendel.** Kopf, Schwanz, Rüssel, Ohren, Flügel, Arme und Flossen hängen an einem gedämpften Pendel: schwer langsam und lang, leicht schnell und kurz. Die Neigung des Körpers folgt aus dem verschobenen Schwerpunkt, gerechnet aus dem Volumen der Formen. Schwere Beine verlangsamen den Takt und heben weniger, der Rumpf sackt bei jedem Auftritt.
- **Schleier statt Durchsicht.** Ein heller Schleier über dem ganzen Bild lässt das Tier zurücktreten. Echte Transparenz hätte das Tier zweimal gezeichnet oder seine Innenseiten gezeigt.
- **Wenige Griffe zugleich.** Bis zu 26 Griffe haben eine Rangfolge. Kommen sich zwei näher als 44 Pixel, verschwindet der unwichtigere; Heranzoomen bringt ihn zurück. Unterschiedliche Schwellen verhindern Flackern.
- **Tier hält still.** Im Modus läuft nur ein Achtel der Ruhebewegung, während des Ziehens steht die Zeit. So bleibt der Griff unter dem Finger.
- **Link.** Zwei neue Abschnitte mit Bitmasken: 12 bewegte Gelenke brauchen rund 60 Zeichen.

## Risks / Trade-offs

- Bei wilden Mischungen halten die Grenzen Haltungen früher auf als bei natürlichen Tieren.
- Der längste denkbare Link wächst von 500 auf rund 700 Zeichen. Übliche Haltungen bleiben unter 45 Modulen je Seite.
- In schnellen Bewegungen können bewegte Teile sich weiterhin berühren.
