## 1. Zustand und Daten

- [x] 1.1 `Workshop`: Plan, Verlauf (60 Schritte), Hand, Wahl, beide Seiten, Hinweis beim 25. Teil
- [x] 1.2 Speicher im Browser als JSON, Einstellungen für Verbindungen und Töne
- [x] 1.3 Töne als Proben mit Messfunktion, Abspieler ohne Fehler bei fehlendem Ton
- [x] 1.4 Weiche Haut im Worker (`skinJob`, `skinClient`, `potato.worker`)

## 2. Werkstatt

- [x] 2.1 Eintrag „Kartoffel“ unter „Modus“, leere Wiese mit Einladung, zuerst nur Bäuche
- [x] 2.2 Liste auf `GroupedList`: Reiter je Teilart, Tiere nach Gruppen, Ziehen und Tippen
- [x] 2.3 Ziehen mit Stecker, leuchtenden Ringen, Einrasten, Zurückgleiten, Weglegen
- [x] 2.4 Löcher setzen, versetzen, entfernen
- [x] 2.5 Größe und Drehung: zwei Finger, Rad, Knöpfe; Vorschau ohne Neubau
- [x] 2.6 „Beide Seiten“ mit Vorschau des Gegenstücks
- [x] 2.7 Verbindungen weich oder gesteckt, Einblenden nach 450 ms Ruhe
- [x] 2.8 Ausprobieren mit fünf Bewegungen, Aufstehen, zurück zum Bauen
- [x] 2.9 Rückgängig, Wiederholen, Neu anfangen, Hinweis, Neuladen und Moduswechsel
- [x] 2.10 Anbindung in `app.ts`, `modes.ts`, `stage.ts`; Ausblenden von 2D, Pause, Umgebung, Listen

## 3. Gang

- [x] 3.1 Aufstehen aus der Bauhaltung
- [x] 3.2 Höhere Sprünge beim Rennen, ruhige hängende Glieder, standfestere Vielbeiner, Wackeln gekippter Wesen

## 4. Prüfen

- [x] 4.1 Unit-Tests `tests/workshop.test.ts`, `tests/sounds.test.ts`
- [x] 4.2 `tools/agent/workshop.mjs`: Ablauf, Nahaufnahme, Finger, Tempo, Speicher
- [x] 4.3 `bars.mjs potato potato-try`, Abschnitt `potato` im Smoke-Test
- [x] 4.4 Sechs Formate angesehen, beide Verbindungsarten und Darstellungen
- [x] 4.5 `tools/agent/check.sh`

## 5. Wissen

- [x] 5.1 Entscheidungen, Prüfpunkte, Delta für das Projektwissen

## 6. Review (Opus)

- [x] 6.1 B1 Lochknopf mit Finger und schneller Maus, B2 schräges Herausziehen mit eigenem Scrollen und Schwung
- [x] 6.2 B3 Mausrad ohne Zeitgeber, B4 Ketten an gespiegelten Trägern
- [x] 6.3 S1 Pinch auf dünnen Teilen, gewähltes Teil, später zweiter Finger; S2 weiche Haut kommt immer zurück; S3 Zeigerzustände beim Verlassen
- [x] 6.4 S4 Antippen nach Teilart, frei und sichtbar; S5 Weggeräumtes nach dem Neuladen, Hinweis bei vollem Speicher
- [x] 6.5 S6 eigene weiche Haut je Teil; S7 Klopfen im Plopp; S8 Kamera enger, ruhiger, wieder heran
- [x] 6.6 Kleines: Liste leuchtet für Löcher, Rad 8 % je Raste, Vorschau auf beiden Seiten eines gespiegelten Trägers, höherer Sprung kurzer Beine beim Rennen
- [x] 6.7 Unit-Tests `tests/gestures.test.ts` (B2, B3, S2, S3) und neue Fälle in `tests/workshop.test.ts` (B4, S4, S5, S6), `tests/sounds.test.ts` (S7)
- [x] 6.8 `workshop.mjs touch`: freie Stellen werden gesucht statt angenommen; neue Schritte für Lochknopf, schräges Ziehen, Wischen, Pinch auf Bein und Schwanz, späten zweiten Finger, Bein an Bein
- [x] 6.9 Übersichten erneuert, `tools/agent/check.sh`

## 7. Zusammenführen mit Symbolen, Hinweisen und Browsergesten

- [x] 7.1 `prototype-elefant-hund` (823122f) zusammengeführt; Bodenhöhe und Probe „tentacles“ an die neuen Krakenteile angepasst
- [x] 7.2 Knöpfe über `icons.ts`, neue Symbole dort, Kartoffel mit Gesicht im Menü „Modus“
- [x] 7.3 Hinweise als `FadingHint` in der Bauform von `#notice`
- [x] 7.4 „Zurückholen“, „‚X‘ speichern“ und empfangene Links beenden den Modus zuerst; im Browser geprüft
- [x] 7.5 Finger-Lauf, `bars.mjs` und `check.sh` auf dem zusammengeführten Stand
