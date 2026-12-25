# Tasks

## 1. Grundgerüst und Gerätetest

- [x] 1.1 Projekt mit TypeScript, Vite, Vitest und Three.js anlegen; `npm run build`, `npm test` und `npm run typecheck` laufen fehlerfrei
- [x] 1.2 Niedriges Build-Ziel und klassischen Worker einrichten; ein Test prüft, dass das gebaute Worker-Skript keine Modul-Syntax enthält
- [x] 1.3 Testseite `probe.html` ohne Three.js bauen, die Browserversion, WebGL-1/2-Unterstützung, GPU-Name und Texturgrenze anzeigt; Seite lädt im gebauten Stand
- [x] 1.4 README um Start, Tests und Portfreigabe für Geräte im Heimnetz ergänzen; dokumentierte Befehle laufen wie beschrieben
- [x] 1.5 (Nutzer) `probe.html` auf dem Fire-Tablet öffnen; Ergebnis in design.md festhalten und die Three.js-Version bestätigen oder anpassen

## 2. Merkmalskatalog und Skelett

- [x] 2.1 Katalogtypen sowie Daten für Elefant und Hund umsetzen; Test prüft die Vollständigkeit aller zehn Körperstellen
- [x] 2.2 Abgleich zwischen Spec-Tabellen und Katalogdaten umsetzen; Test schlägt bei absichtlich fehlendem Eintrag mit Art und Körperstelle fehl
- [x] 2.3 Skelettaufbau aus einer Kombination umsetzen; Test prüft für alle 1.024 Kombinationen gültige Hierarchie und Füße auf Bodenhöhe

## 3. Verschmolzener Körper

- [x] 3.1 Distanzformen und nachbarschaftsabhängiges Verschmelzen umsetzen; Unit-Tests prüfen Abstände und dass nicht verbundene Teile getrennt bleiben
- [x] 3.2 Surface-Nets-Vermaschung umsetzen; Tests prüfen geschlossene, zusammenhängende Meshes für ausgewählte Kombinationen
- [x] 3.3 Knochengewichte und Materialanteile berechnen; Tests prüfen normierte Gewichte und höchstens vier Knochen je Punkt
- [x] 3.4 Detailstufen beider Modi auf Rasterweiten abbilden; Tests prüfen steigende Dreieckszahlen und das Limit von 15.000 im Modus „Performance“
- [x] 3.5 Worker-Anbindung mit Auftragsnummern umsetzen; Test prüft, dass veraltete Ergebnisse verworfen werden

## 4. Darstellung und Render-Modi

- [x] 4.1 Szene mit Boden, Licht und Elefant im Modus „Performance“ anzeigen; Elefant ist im Browser sichtbar
- [x] 4.2 Modus „High Quality“ mit prozeduralen Oberflächen und weichen Schatten umsetzen; Haut und Fell gehen an Nähten sichtbar ineinander über
- [x] 4.3 Augen, Stoßzähne, Nägel, Nasenspiegel und Schwanzquaste ergänzen; alle Teile folgen ihren Knochen
- [x] 4.4 Moduswechsel mit Freigabe des alten Renderers umsetzen; Test prüft erhaltenen Zustand, zehnfacher Wechsel lässt Geometrie- und Texturzahl nicht wachsen
- [x] 4.5 Startmodus, gespeicherte Wahl und Meldung bei fehlender Unterstützung umsetzen; Unit-Tests decken starke, schwache und unbekannte Geräte ab
- [x] 4.6 Zwischenreview auf Realismus durch ein Sonnet-Modell anhand von Screenshots beider Modi; Befunde sind behoben oder begründet zurückgestellt

## 5. Auswahl, Kamera und Bedienung

- [x] 5.1 Auswahlpunkte mit Glühen und Trefferlogik umsetzen; Unit-Tests prüfen Trefferfläche, nächsten Punkt und Unterscheidung von Tippen und Ziehen
- [x] 5.2 Kamera mit Drehen, Zoomen, Fokusfahrt und Grenzen umsetzen; Unit-Tests prüfen Ziel, Dauer und Bodengrenze
- [x] 5.3 Teileauswahl und grünen OK-Button umsetzen; Tausch und Rückkehr zur Gesamtansicht funktionieren mit Maus und Touch
- [x] 5.4 Bedienelemente für Bewegungsart, Modus und Detailgrad ergänzen; bei 1024 × 600 und 390 × 844 CSS-Pixeln ist alles erreichbar

## 6. Animation

- [x] 6.1 „Stehend“ mit Atmen, Blinzeln, Nase, Ohren und Schwanz umsetzen; Tests prüfen ruhende Füße und artspezifische Frequenzen
- [x] 6.2 „Gehend“ mit Zwei-Knochen-IK und bewegtem Boden umsetzen; Tests prüfen Bodenkontakt ohne Rutschen für reine und gemischte Beine
- [x] 6.3 Überblendung zwischen den Bewegungsarten umsetzen; Test prüft, dass sich keine Pose sprunghaft ändert

## 7. Geschwindigkeitstest

- [x] 7.1 Auswertung für Bildrate, Perzentil und Belastungsgrenze umsetzen; Unit-Tests mit festen Bildzeiten decken 60-Hz- und 120-Hz-Displays ab
- [x] 7.2 Testablauf mit beiden Modi, Kamerafahrt, steigender Tierzahl und Abbruch umsetzen; Test prüft Ablauf und Wiederherstellung des Zustands
- [x] 7.3 Kopierbare Ergebnisansicht und laufende Leistungsanzeige umsetzen; alle in der Spec genannten Werte erscheinen
- [x] 7.4 Ergebnisse von Geschwindigkeits- und Gerätetest als komprimierten QR-Code zeigen und Werkzeug zum Entschlüsseln ergänzen; Tests prüfen Hin- und Rückweg sowie beschädigte Codes, ein Scan aus dem Browser liefert den angezeigten Text

## 8. Integration und Abnahme

- [x] 8.1 Einen Browser-Smoke-Test für Start, Teiletausch und Moduswechsel ergänzen; er läuft fehlerfrei und die Vitest-Suite bleibt unter 10 Sekunden
- [x] 8.2 Ein bis drei Reviews durch ein Sonnet-Modell zu Bedienbarkeit, Realismus und Performance; Opus behebt die Befunde oder begründet, warum sie offen bleiben
- [x] 8.3 (Nutzer) Geschwindigkeitstest auf Fire-Tablet, iPhone und Mac ausführen; Ergebnisse stehen in design.md und sind mit den Zielwerten verglichen

## 9. Rückmeldungen aus der Abnahme

- [x] 9.1 Vollbild-Button mit Hinweis für Browser ohne Vollbild ergänzen; Browser-Test schaltet um, Start vom Home-Bildschirm ist vorbereitet
- [x] 9.2 Schalter „Punkte anzeigen“ ergänzen; Browser-Test prüft Ausblenden, Teileliste und Beibehalten nach Neuladen
- [x] 9.3 Feenstaub auf einer 2D-Ebene umsetzen; Unit-Tests prüfen Obergrenze, Auflösen und reduzierte Bewegung, die Ebene ist im Ruhezustand ausgeschaltet
- [x] 9.4 Build-Nummer mit Uhrzeit in Europe/Berlin in Einstellungen und Testbericht zeigen; Unit-Tests prüfen Sommer- und Winterzeit

## Workflow follow-up

- Change nach bestandener Abnahme archivieren.
