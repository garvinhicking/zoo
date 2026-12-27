## 1. Grundlagen

- [x] 1.1 Fingerabdruck aller 90 Netze vor der Arbeit sichern
- [x] 1.2 `ARRIVAL_IDS`, Nummern 90 bis 97 im Link, `arrivals6.ts`, Einträge in `arrivalExtras.ts`
- [x] 1.3 Bauformen: `build/turkeys.ts`, `build/toucans.ts`, `build/platypuses.ts`, `build/axolotls.ts`, `build/walruses.ts`, `build/anteaters.ts`, `build/armadillos.ts`; `thick` und `scales` für `paddleTail`

## 2. Arten

- [x] 2.1 Truthahn, Tukan, Schnabeltier, Axolotl
- [x] 2.2 Walross, Ameisenbär, Gürteltier, Stinktier
- [x] 2.3 Haare und Zungen, kurze Beschreibungen, Gruppen (nach der Aufteilung der Säugetiere)
- [x] 2.4 Maße am gebauten Netz gegen die echten Tiere, nachbessern
- [x] 2.5 Einordnung in `QUALITY_ORDER` nach den Bildern in „Performance“

## 3. Prüfung

- [x] 3.1 Schnelle Tests (`tests/arrivals6.test.ts`), ergänzte Listen in `gallery`, `sections` und `animalLink` samt festem Link „Tukanstinker“
- [x] 3.2 Seite, schräg, vorn, Kopf in beiden Modi, 2D-Modus, Pausenbild angesehen und nachgebessert
- [x] 3.3 Bewegungen als Bildfolgen, sechzehn Mischungen, Kinder über `breed()`, Teilen per Link
- [x] 3.4 Bilder der Teileauswahl erzeugt und angesehen, `pictures.mjs check` meldet 0
- [x] 3.5 Fingerabdruck der 90 vorhandenen Arten unverändert, Budget in allen fünf Stufen, zusammenhängende Netze
- [x] 3.6 Ursachen der drei roten Tests (`motion` Trittsteine, `potatoShare` Runden, `pictures` Lademenge) ermittelt und mit Proben belegt; nicht behoben, weil außerhalb dieses Changes, in `docs/zu-pruefen.md` gemeldet
- [x] 3.7 `tools/agent/check.sh`, `openspec validate neue-arten-6 --strict`
