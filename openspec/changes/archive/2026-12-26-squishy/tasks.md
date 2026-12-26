# Tasks

## 1. Gummikörper

- [x] 1.1 Massepunkte, Muskeln, Sehnen und Dämpfung mit festem Zeitschritt in `src/animation/squish.ts`; Tests prüfen sinkende Energie, exakte Endlage und gleiche Ausschläge bei 10 und 60 Bildern pro Sekunde
- [x] 1.2 Reihenfolge des Nachgebens und Halt der Füße einstellen; Tests prüfen wachsende Reichweite, Kraft und spätere Bewegung entfernter Gelenke an sechs Arten
- [x] 1.3 Gewichte aus dem Skelettmodus einbeziehen; Test prüft schnellere Rückkehr leichter und langsamere schwerer Teile
- [x] 1.4 Grenzen gegen unendliche Werte, Boden und Hänger; Test zieht alle Arten und Mischungen wild mit unregelmäßigen Zeitschritten

## 2. Dehnung im Bild

- [x] 2.1 Affine Abbildung je Knochen auf die Knochenmatrizen in `AnimalBones.update()`; Test prüft Volumen und starren Kopf
- [x] 2.2 Ort und Drehung in den Poser zurückschreiben, Umriss des 2D-Modus vergrößern, Griffe an verformten Körpern
- [x] 2.3 Augen zukneifen und Zittern unter starkem Zug
- [x] 2.4 Test prüft, dass ohne Zug Poser und Abbildungen unberührt bleiben

## 3. Bedienung

- [x] 3.1 Auswahl `TOUCHES`, Knopf `#skeleton-touch` mit Symbol `rubber`, Hinweistext
- [x] 3.2 Ziehen, Loslassen, erneutes Greifen, Tastatur, Stelle für das spätere Geräusch
- [x] 3.3 Pfeile und Linie zum Ausgangsort auf der Leinwand
- [x] 3.4 Ausschalten, Verlassen, Ausprobieren, weniger Bewegung
- [x] 3.5 Leiste in allen Formaten prüfen (`node tools/agent/bars.mjs skeleton`)

## 4. Prüfen

- [x] 4.1 Bildfolgen für 14 Tiere in Performance, High Quality und 2D ansehen und verbessern
- [x] 4.2 Abschnitt im Smoke-Test
- [x] 4.3 Rechenzeit messen, Ergebnis in `docs/entscheidungen.md`
- [x] 4.4 `tools/agent/check.sh`
- [x] 4.5 (an den Nutzer gegeben, steht in docs/zu-pruefen.md) Auf Fire-Tablet und Telefon ausprobieren: Gefühl beim Ziehen, Flitschen, Bildrate
