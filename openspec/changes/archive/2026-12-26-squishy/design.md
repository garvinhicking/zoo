# Design

## Context

Der Poser berechnet je Bild Ort und Drehung aller Knochen. Daraus entstehen die Knochenmatrizen, die Haut, Schatten, Details, Haare und der 2D-Modus gemeinsam aus einer Textur lesen. Die Haut hat bereits 16 Vertex-Attribute, mehr sind auf schwachen Geräten nicht erlaubt. Der Skelettmodus zeigt genau ein stehendes Tier.

## Goals / Non-Goals

**Goals:** ziehen weit über die Gelenkgrenzen, glaubwürdige Reihenfolge des Nachgebens, knackiges Zurückschnellen, exakte Endlage, keine Kosten und kein Bildunterschied ohne Squishy, stabil bei 10 bis 60 Bildern pro Sekunde.

**Non-Goals:** Kollision der Körperteile untereinander, Geräusche, dauerhafte Verformung, mehrere Tiere.

## Decisions

### Modell: Massepunkte in Auslenkungen

`Squish` (`src/animation/squish.ts`) legt je führendem Knochen (Rumpf, Hals, Kopf, Beine, Schwanz-, Rüssel-, Flügel- und Flossenglieder, lange Ohren) einen Massepunkt an sein Gelenk und je freiem Ende einen weiteren. Gerechnet wird nur die Auslenkung `u` gegenüber der Haltung des Posers. Ohne Auslenkung gibt es deshalb nichts zu rechnen, und die Endlage ist von selbst die Haltung von vorher.

- **Massen** aus dem Volumen der Formen des Knochens, mal `2^(Gewicht/2)` aus dem Skelettmodus, mindestens 0,5 % des Körpers.
- **Muskeln** halten jeden Punkt an seinem Ort: `F = k·u / (1 + u/give)`. Sie sind anfangs steif und geben dann nach, mehr als `hold` bringen sie nie auf. Das erzeugt die Reihenfolge: Erst wenn der Zug die Muskeln eines Gelenks übersteigt, wandert es und reicht den Zug weiter.
- **Sehnen** verbinden Nachbarn: `F = k·Δ·(1 + (Δ/(L·strain))²)`, erst weich, dann steil, sie reißen nie. Gestaucht werden sie früher steil. Zusätzliche schwächere Sehnen zum übernächsten Gelenk verhindern Umklappen, Streben halten Abzweige (Beine, Ohren) am tragenden Knochen.
- **Füße** teilen sich den stärksten Halt (zusammen etwa zwölf Körpergewichte), geben erst spät und dann plötzlich nach. Ohne tragende Füße hält der Rumpf fester (Bauch auf dem Boden, Wasser).
- **Starre Teile:** Kopf, Füße und Hände dehnen sich nicht. Das freie Ende eines Kopfes wird gegen sein eigenes Gelenk gehalten statt gegen seinen Ort, sonst kippte der Kopf, sobald der Hals angehoben wird.
- **Inverse Kinematik** steckt in der Lösung selbst: Die Sehnen werden je Schritt als Abstandsbedingungen mit Nachgiebigkeit gelöst (XPBD), das verteilt den Zug über die Gelenkkette nach Steifigkeit und Masse.
- **Dämpfung** je Punkt gegen seinen Ort und je Sehne gegen die Bewegung der Enden gegeneinander; gemeinsame Bewegung bleibt, Zappeln stirbt schnell. Die Energie sinkt nach dem Loslassen stetig.
- **Grenzen:** Der gehaltene Punkt nähert sich mit `tanh` höchstens 2,6 m. Kein Punkt entfernt sich weiter als 3,9 m oder wird schneller als 45 m/s; Boden unter den tiefsten Punkten, Kopf und Bauch bleiben so hoch über ihm, wie sie dick sind. Unendliche Werte beenden die Simulation sofort.
- **Zeit:** feste Schritte von 1/120 s, höchstens 14 je Bild. Ein Hänger verliert Zeit, aber nie die Stabilität. Der Finger wird zwischen zwei Bildern linear geführt.
- **Ende:** Unter 1,2 mm und 12 mm/s ist Schluss, alles steht auf null. Nach 4,2 s gleitet der Rest ohne Schwingen heim.

Alternativen: Federn direkt an den Gelenkwinkeln (kann nicht dehnen), Massepunkte je Hautpunkt (zu teuer, braucht neue Attribute), Zustand im Shader (kein Zugriff für Griffe und Schatten).

### Dehnung ohne neue Attribute

Je Knochen entsteht eine affine Abbildung (3×4): Drehung von der alten auf die neue Achse, Länge `s` entlang der Achse, Querschnitt `c = 1/√s` (Volumen bleibt), beides begrenzt. `AnimalBones.update()` multipliziert sie auf die fertige Knochenmatrix, bevor die Textur geschrieben wird. Haut, Schatten, Details, Haare und der 2D-Modus lesen dieselbe Textur und folgen ohne Änderung an Shadern, Attributen oder Geometrie.

- Passive Knochen (Augen, Lider, Kiefer, Zunge, Hörner, Nase, kurze Ohren) übernehmen die Abbildung ihres führenden Knochens. Am starren Kopf ist das eine reine Bewegung: Augen und Zähne verzerren nicht.
- `Squish.apply` schreibt Ort und Drehung zusätzlich in den Poser zurück, nach `poser.update` und vor `soft.update`. Weichgewebe, Haarpendel und Griffe folgen dadurch von selbst.
- Der Umriss des 2D-Modus wird um den größten Weg vergrößert.
- Ohne aktive Simulation wird nichts davon ausgeführt: `Animal.squish` entsteht erst beim ersten Griff, `AnimalBones.stretch` ist sonst `null`, `poser.squint` ist 0 und lässt die Lider bitgleich.

### Bedienung

- `TOUCHES` in `skeletonEditor.ts` beschreibt die Zustände datengetrieben (`off`, `squishy`), der Knopf `#skeleton-touch` schaltet reihum. `fimo` fügt einen Eintrag hinzu.
- Im Zustand `squishy` zieht ein Griff nicht am Lösungsweg der Haltung, sondern am Gummikörper. Daneben dreht und zoomt die Kamera wie bisher; der gezogene Punkt wird je Bild neu unter den Finger gelegt.
- Hinweise: vier pulsierende gestrichelte Pfeile am lohnendsten sichtbaren Punkt, bis zweimal geflitscht wurde; beim Ziehen eine gestrichelte Linie zum Ausgangsort.
- Tastatur: Eine Pfeiltaste zieht den Punkt 110 Pixel weit und lässt sofort los.
- `EditorHost.flicked?(strength)` wird bei jedem Loslassen mit der Stärke 0 bis 1 gerufen: die Stelle für das spätere „Boing“.

### Sonderfälle

| Fall | Verhalten |
| --- | --- |
| Schalter aus während des Schwingens | gleitet in einer Drittelsekunde heim, ohne Schwingen |
| „Fertig“, Zurück-Taste, Escape, anderer Modus | sofort in der Haltung, nichts bleibt |
| „Ausprobieren“ | sofort in der Haltung, der Schalter ist solange verborgen |
| Pause | im Skelettmodus nicht erreichbar; die Simulation läuft nur mit den Bildern des Spiels |
| Weniger Bewegung | kein Überschwingen, kein Zittern, Pfeile ohne Pulsieren; alles gleitet heim |
| Kamera drehen oder zoomen | läuft weiter; ein zweiter Finger lässt den Punkt los |
| Geste abgebrochen | wie Loslassen |
| Bildschirm gedreht, Fenstergröße | die Simulation läuft im Raum und ist davon unabhängig |
| Erneut greifen, während es schwingt | der Punkt wird dort genommen, wo er gerade ist |
| Anderes Tier, andere Haut | der alte Gummikörper wird verworfen |

### Wiederverwendbar für `fimo`

- Die Auswahl `TOUCHES` samt Knopf, Hinweistext und Zeichnung auf der Leinwand
- Der Weg vom Finger in den Raum (`stretch`, `reach`) und `Squish.pointOf`
- Die affine Abbildung je Knochen in `AnimalBones.update()` als Weg, Form ohne neue Attribute zu ändern; für bleibende Verformung müsste sie gespeichert und beim Bau der Haut berücksichtigt werden
- `Squish.place` für Griffe an verformten Körpern

## Risks / Trade-offs

- Kein Schutz gegen Durchdringung von Körperteilen untereinander: Ein weit gezogener Rüssel kann durch ein Bein gehen. Für ein Gummitier vertretbar.
- Kurze, steife Glieder (Pinguin, Oktopus) geben wenig Dehnung her; diese Tiere heben früher ab als ein Elefant.
- Skinning mit affinen Abbildungen dehnt je Knochen gleichmäßig; an Übergängen mischen die Hautgewichte.
