## 1. Bauplan

- [x] 1.1 `plan.ts`: Typen, prüfen, reparieren, JSON, Kennungen, Hinweis ab 25 Teilen
- [x] 1.2 Plan ändern: Teile und Löcher anfügen, abziehen, umsetzen

## 2. Skelett

- [x] 2.1 `donor.ts`: Teile aus Spendern schneiden, Stecker und Richtung je Art des Teils
- [x] 2.2 `skeleton.ts`: Teile stellen, spiegeln, Knochen und Oberflächen begrenzen, auf den Boden setzen
- [x] 2.3 `holes.ts`: natürliche Löcher, Löcher auf der Haut, Vorschlag für fallen gelassene Teile

## 3. Haut

- [x] 3.1 Gesteckt: Einzelnetze mit Zwischenspeicher, Steckring, Stecker am losen Teil
- [x] 3.2 Weich: Feld über alle Teile, eigenes Netz, Gewichte und Besitzer
- [x] 3.3 Detailstufe nach Teilezahl und Budget; Bauzeit bei 5, 10, 25, 50 Teilen gemessen

## 4. Gang

- [x] 4.1 Stand, Neigung, Gleichgewicht, Kippen
- [x] 4.2 Schrittfolge für beliebig viele Beine, IK mit festen Füßen
- [x] 4.3 Zappeln, Beine an Beinen, Robben und Hüpfen ohne Beine, Fliegen mit und ohne Flügel
- [x] 4.4 Köpfe, Mäuler, Lider, Ohren, Schwänze, Flügel

## 5. Abfragen und Werkzeug

- [x] 5.1 `query.ts`: Haut und Teil unter dem Finger, Löcher und Stecker, Einrastplatz, Mitkommendes
- [x] 5.2 `tools/agent/potato.mjs` mit beschrifteten Übersichten
- [x] 5.3 17 Testwesen in `creatures.ts`, stehend und in fünf Bewegungen in beiden Modi und Hautarten angesehen

## 6. Prüfen

- [x] 6.1 `tests/potato.test.ts`: Zufallspläne, Grenzen, Füße, Rutschen, Abfragen
- [x] 6.2 Fingerabdruck der Netze aller Arten vorher und nachher gleich, `tests/fixtures/poses.json` unberührt
- [x] 6.3 `tools/agent/check.sh`
