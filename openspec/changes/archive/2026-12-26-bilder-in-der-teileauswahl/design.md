# Design

## Context

Die Auswahl entsteht in `App.syncControls` als Reihe von Schaltflächen. Bilder je Teil gibt es nicht; die Übersicht rendert ganze Tiere erst im Browser, was für 42 Teile auf dem Fire-Tablet zu lange dauern würde.

## Goals / Non-Goals

**Goals:** erkennbare Teile und Tiere auf einen Blick, kurze Ladezeit, geringer Speicherbedarf, Bilder und Modelle passen nachweislich zusammen.

**Non-Goals:** Bilder eigener Mischwesen, Bilder in Tierliste oder Teileliste, Verbesserung der Modelle.

## Decisions

- **Sammelbilder je Körperstelle.** 685 Bilder zu 192 × 128 Pixeln, Symbole 96 × 96, in 24 WebP-Dateien mit sieben Spalten. Ein Sammelbild braucht ausgepackt rund 4 MB, es sind höchstens zwei gleichzeitig in Gebrauch. Einzelne Dateien hätten bis zu 50 Anfragen je Körperstelle bedeutet. Kanten der Bilder liegen auf Vielfachen von 16, damit sich Nachbarn beim Komprimieren nicht beeinflussen.
- **Links ist gemalt, Rechts gespiegelt.** `transform: scaleX(-1)` genügt, weil das Licht nur leicht von einer Seite kommt. Füße und Hände teilen sich ein Sammelbild, denn jedes Bein bietet beide Formen an.
- **Symbole sind Porträts.** Der Kopf im Dreiviertelprofil in voller Farbe ist bei 44 px besser zu unterscheiden als das ganze Tier. Bei Giraffe, Strauß und Elefant gehören Hals und Rüssel dazu.
- **Der Rest wird blass statt unsichtbar.** So bleibt erkennbar, wo das Teil sitzt. Welche Haut zu welchem Teil gehört, sagt der Abstand zu dessen Formen; bei Details und Haaren ist es bekannt. Teile, die beim Tausch mitwechseln (Fuß am Bein, Mähne am Kopf), sind mit in Farbe.
- **Der Ausschnitt wird gemessen.** Das Werkzeug zeichnet eine Maske, misst sie und richtet die Kamera danach aus. Feste Werte je Art entfallen, neue Arten brauchen nichts. Bei Zungen gewinnt aus sieben Blickrichtungen die mit der größten sichtbaren Fläche.
- **Hintergrund in mittlerem Blau.** Davon heben sich weiße, schwarze und graue Tiere ab, und kein Tier hat diese Farbe.
- **Adressen über Vite.** Jede Datei bekommt einen Namen aus ihrem Inhalt und eine Adresse relativ zur Seite. Ein neuer Build zeigt nie alte Bilder, unveränderte bleiben im Cache. Eine alte offene Seite findet ihre Dateien nach einem Update nicht mehr und zeigt dann nur Text.
- **Fingerabdruck aus dem Skelett.** Der Test baut das Skelett jeder Art und vergleicht eine Prüfsumme über Formen, Details, Haare, Oberflächen und Blick des Teils mit `index.json`. Das dauert Millisekunden und erfasst auch Änderungen an Bauformen. Material, Licht und Vermaschung erfasst es nicht, dafür gibt es `STYLE`.
- **Die Liste bleibt stehen.** Sie wird nur beim Wechsel der Körperstelle neu gebaut, nicht mehr bei jeder Wahl. Scrollstand und Fokus bleiben, nichts flackert.
- **Platz.** Im Querformat stehen Name, Regler und Schaltflächen in einer Zeile. Bei geringer Höhe rückt das Bild neben die Beschreibung. Auf schmalen Handys steht „OK“ neben dem Namen, damit die Auswahl die ganze Breite hat.

## Risks / Trade-offs

- Die Leiste wird im Querformat des Tablets etwa 70 px, im Hochformat bis zu 155 px höher, im niedrigen Querformat 20 bis 40 px niedriger als zuvor. Die Kamera richtet das Tier wie bisher auf die freie Fläche aus.
- Werden nur einzelne Bilder erneuert, werden die übrigen desselben Sammelbilds erneut komprimiert. Nach vielen kleinen Änderungen einmal `all` ausführen.
- Browser ohne WebP zeigen nur Text.
