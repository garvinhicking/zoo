# Design

## Context

Vorher gab es je Körperstelle ein Sammelbild aller Arten. `feet.webp` hatte 142 von erlaubten 150 KB, die Summe 1,7 von 2,0 MB. Beim Öffnen einer Stelle wurde das ganze Bild geladen und dekodiert (Fuß: 201 KB, 9,9 MB im Speicher), auch wenn nur sechs Kästen zu sehen waren.

## Goals / Non-Goals

**Goals:** 112 Arten ohne mehr Speicher und Wartezeit als bisher mit 58; neue Arten ändern keine alten Bilddateien; jede Gruppe ist mit einem Tipp erreichbar, auch für Kinder, die nicht lesen; eine Liste, die der Modus „Kartoffel“ übernehmen kann.

**Non-Goals:** Ziehen von Teilen in die 3D-Welt; neue Tiergruppen im Katalog; Textsuche.

## Decisions

| Frage | Entscheidung | Verworfen |
|---|---|---|
| Aufteilung der Bilder | Je Körperstelle und acht Arten eine Datei, nach Reihenfolge der Aufnahme (`sheets/<Ordner>/<Stelle>.webp`). Acht ist die Größe einer bestellten Gruppe | Nach Tiergruppe: neue Arten änderten vorhandene Dateien. Ein Bild je Datei: rund 1.800 Dateien und Adressen im Programm |
| Verzeichnis | Fingerabdrücke je Ordner (`index.json`), damit parallele Gruppen sich nicht berühren | Ein gemeinsames Verzeichnis |
| Erneuern | Eine veraltete Datei wird immer ganz neu aufgenommen. So wird kein Bild zweimal komprimiert, und eine neue Gruppe kostet nur ihre eigenen Bilder | Einzelne Zellen ersetzen: spart wenig, verschlechtert die übrigen |
| Laden | `IntersectionObserver` mit einer Bildschirmbreite Vorlauf; 90 ms Geduld beim Wischen, nach Öffnen und Springen sofort. Außerhalb wird das Bild entfernt, der Browser gibt den Speicher frei | Alles auf einmal; `loading="lazy"` kennt keine Sammelbilder |
| Springen oder filtern | Springen in einer durchgehenden Liste. Nichts ist versteckt, Wischen führt weiter in die nächste Gruppe | Filtern: das gewählte Teil verschwände, und Kinder fänden den Ausgang schlecht |
| Bild der Gruppe | Rund, ein Tier mit klarem Umriss und eigener Farbe (`GROUP_FACES`), eigene kleine Datei. Symbole der Arten sind eckig | Worte oder Zeichen; Krokodil, Delfin und Schmetterling sind in 38 Pixeln nicht zu erkennen |
| Rückweg zum Gewählten | Eckige Schaltfläche mit Haken, bleibt am Anfang der Reihe stehen | Zweiter Tipp auf dieselbe Gruppe: nicht zu erraten |
| Reihenfolge in der Gruppe | Wie im Katalog, Neues am Ende. Jeder Platz bleibt gleich, und es werden wenige Dateien geladen | Alphabetisch: Plätze wandern mit jeder Gruppe |
| Höhe der Leiste | Ab 1180 Pixeln Breite stehen die Gruppen in der Zeile der Regler. Auf niedrigen Bildschirmen sitzt das Symbol auf der Kante des Kastens. Beschreibungen haben eine feste Zeilenzahl und enden sonst mit Punkten | Kleinere Tippziele; Regler verstecken |
| Übersicht | Nur Karten bis eine Bildschirmhöhe entfernt werden gezeichnet, in einer gemeinsamen Leinwand, und als JPEG behalten | Eine Leinwand je Karte: 0,7 MB je Art |

### Neue Grenzen der Bilder

| Grenze | Grund |
|---|---|
| 30 KB je Datei | Die größte mögliche Datei (16 Füße) braucht 23 KB. Eine deutlich größere hielte alle Bilder neben sich auf |
| 250 KB je Ausschnitt von 21 Arten, an jeder Stelle jeder Liste | So viel ist auf dem breitesten Bildschirm samt Vorlauf nötig; eine Sekunde bei 2 Mbit/s. Die Grenze hängt nicht von der Zahl der Arten ab |
| Keine Gesamtsumme mehr | Niemand lädt alles auf einmal; sie wüchse mit jeder Gruppe (1,7 MB mit 58, 3,2 MB mit 112 Arten) |

### Wiederverwenden im Modus „Kartoffel“

`GroupedList` bekommt eine Reihe, eine Liste, eine Richtung und fertige Elemente mit Kennung. Es weiß nichts über Arten, Auswahl oder Klicks: Der Modus erzeugt seine Kacheln mit `symbolOf` und `pictureOf` und hängt das Ziehen selbst an.

## Messwerte

Sandbox, 1280 × 800, Mittel aus drei Läufen; künstlich zehnfach gebremst, wo angegeben. Ersetzt keine Messung auf dem Fire-Tablet.

| Größe | vorher, 58 Arten | nachher, 58 | nachher, 112 |
|---|---|---|---|
| Auswahl steht, Bein als erste Stelle (CPU zehnfach gebremst) | 63 ms | 77 ms | 96 ms |
| Auswahl steht, Fuß (gebremst) | 44 ms | 49 ms | 91 ms |
| „Tiere“ steht (gebremst) | 14 ms | 30 ms | 37 ms |
| Geladen beim ersten Öffnen von „Fuß/Hand“ | 201 KB in 2 Dateien | 63 KB in 5 Dateien | 63 KB in 5 Dateien |
| Dekodierte Bilder dabei | 9,9 MB | 3,0 MB | 3,0 MB |
| Dekodierte Bilder am Ende der durchgewischten Liste | 9,9 MB | 4,1 MB | 7,0 MB |
| Zeit je Bild beim Wischen (CPU vierfach gebremst) | 17 ms | 17 ms | 17 ms |
| Übersicht: gezeichnet nach dem Öffnen | alle 58 | 35 | 35 |
| Übersicht: Leinwände der Karten | 40 MB | 0 | 0 (vorher wären es 77 MB) |
| Bilddateien gesamt | 24 Dateien, 1,7 MB | 169 Dateien, 1,7 MB | 325 Dateien, 3,2 MB |

17 ms sind das Bildraster des Browsers: Es fiel kein Bild aus. „Dekodiert“ ist die Größe aller Dateien, die gerade ein Kasten zeigt, nicht der gemessene Speicher des Browsers.

## Risks / Trade-offs

- [Beim schnellen Wischen sind Kästen kurz ohne Bild] → Name, Rahmen und Beschreibung stehen sofort, der Vorlauf ist eine Bildschirmbreite.
- [„Säugetiere“ wächst auf rund 37 Arten] → Vorschlag für später: im Katalog in Raubtiere und übrige teilen. Das ändert auch die Übersicht und bleibt eine Entscheidung des Nutzers.
- [Lange Beschreibungen enden mit Punkten] → Vorleser lesen sie ganz; sie sind Beiwerk zum Bild.
