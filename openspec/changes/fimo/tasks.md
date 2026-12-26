# Tasks

## 1. Datenmodell und Verformung

- [x] 1.1 Striche als ganze Zahlen in Teilkoordinaten mit strenger Prüfung (`src/clay/clay.ts`), gepackt für Link und Speicher (`src/clay/code.ts`)
- [x] 1.2 Raumverformung je Strich in Teilschritten mit Spiegel am Boden, Normalen über die Kofaktoren (`src/clay/warp.ts`); Test: kein Umstülpen bei 4000 zufälligen Strichen
- [x] 1.3 Kleine Details (Augen, Zähne, Krallen, Haare) wandern als Ganzes mit; Test prüft Form und Ort
- [x] 1.4 Im Worker als letzter Schritt, nur wenn Knete da ist; Test: Tier ohne Knete unverändert

## 2. Kneten

- [x] 2.1 Kneter ohne Browser: Strahl gegen gepostes Netz, lebender Strich, Flicken für exaktes Zurücknehmen (`src/clay/knead.ts`)
- [x] 2.2 Weiche Grenzen: Weg je Punkt, Dehnung und Stauchung der Haut, Boden
- [x] 2.3 Bedienung im Skelettmodus: drei Stellungen, Werkzeuge, Fingergrößen, Ring, Rückgängig und Wiederholen, Glatt machen (`src/app/fimo.ts`, `skeletonEditor.ts`)
- [x] 2.4 Abgebrochene Gesten, zweiter Finger, Ausprobieren, Verlassen
- [x] 2.5 Knetgeräusch (`src/clay/sound.ts`)

## 3. Behalten, Teilen, Vererben

- [x] 3.1 Speicher und Text (`clay` als Base32), Link-Abschnitt 11
- [x] 3.2 QR-Code: Vorfahren weichen zuerst, dann schwächste Striche; Hinweis im Fenster „Teilen“ (`src/share/clayLink.ts`)
- [x] 3.3 Teiletausch nimmt nur die Knete des Teils, das geknetete Tier lässt sich zurückholen
- [x] 3.4 Junge erben die Knete mit dem Körperteil

## 4. Prüfen

- [x] 4.1 Algorithmische Tests in `tests/clay.test.ts`: Volumen, umgestülpte Dreiecke, NaN, gleiche Form in allen Detailstufen, Finger gleich Worker, exaktes Zurücknehmen, Übertreiben, kaputte Daten, Vererben, Link und Text, Ton
- [x] 4.2 Zehn Tiere in Performance, High Quality, 2D, Pausenbild und Bewegung angesehen; übertriebenes Kneten angesehen
- [x] 4.3 Leisten in allen Formaten (`tools/agent/bars.mjs`), Abschnitt im Smoke-Test
- [x] 4.4 Bauzeit und Reaktionszeit gemessen, auch mit zehnfach gebremster CPU
