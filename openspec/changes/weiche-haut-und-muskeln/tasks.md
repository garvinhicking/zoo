# Tasks

## 1. Falten und Volumen an Gelenken

- [ ] 1.1 Gelenkbeschreibung (Achse, Reichweite, Weichheit) aus Skelett und Katalog ableiten; Test prüft alle Beine beider Arten
- [ ] 1.2 CPU-Fassung für Faltenebene, seitliches Ausweichen und Volumenerhalt umsetzen; Tests prüfen höchstens 2 % Durchdringung, höchstens 8 % Volumenabweichung und unveränderte Form im gestreckten Zustand
- [ ] 1.3 Shader-Fassung für beide Modi und den Schattenwurf umsetzen; ein Browser-Test vergleicht sie an festen Punkten mit der CPU-Fassung
- [ ] 1.4 Übergänge gemischter Tiere prüfen; Test bestätigt, dass benachbarte Hautpunkte über den Schrittzyklus nicht auseinanderreißen
- [ ] 1.5 (Nutzer) Geschwindigkeitstest auf dem Fire-Tablet ausführen; Ergebnis steht in design.md und erreicht mindestens 30 FPS im Modus „Performance“

## 2. Muskeln

- [ ] 2.1 Muskeln für Elefant und Hund im Katalog ergänzen; Test prüft, dass jedes Bein Beuger, Strecker und einen tragenden Muskel besitzt
- [ ] 2.2 Muskelgewichte je Hautpunkt im Worker berechnen; Tests prüfen Wertebereich und weiche Ränder, Umbaudauer steigt höchstens um 20 %
- [ ] 2.3 Anspannung aus Gelenkwinkel, Geschwindigkeit und Standphase berechnen; Tests prüfen Gegenspieler, Standphase und sprungfreien Verlauf
- [ ] 2.4 Wölbung und gekippte Normalen im Shader umsetzen; Vergleichstest mit der CPU-Fassung besteht

## 3. Nachschwingen

- [ ] 3.1 Gedämpfte Federn mit festem Zeitschritt umsetzen; Tests prüfen Ruhe nach zwei Sekunden und ähnliche Ausschläge bei 20 und 120 Bildern pro Sekunde
- [ ] 3.2 Federn mit Bauch, Ohren und loser Haut verbinden, abgestuft nach Modus; Füße bleiben laut bestehendem Test am Boden

## 4. Abnahme

- [ ] 4.1 Vitest-Suite, Typprüfung und Smoke-Test durch Haiku ausführen; alles besteht, die Suite bleibt unter 10 Sekunden
- [ ] 4.2 Ein bis drei Reviews durch ein Sonnet-Modell zu Bedienbarkeit, Realismus und Performance; Befunde sind behoben oder begründet zurückgestellt
- [ ] 4.3 (Nutzer) Wirkung und Geschwindigkeit auf Fire-Tablet, iPhone und Mac bestätigen; Ergebnisse stehen in design.md

## Workflow follow-up

- Erst archivieren, wenn `prototype-elefant-hund` archiviert ist.
