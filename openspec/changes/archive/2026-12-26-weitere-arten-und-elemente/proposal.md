# Weitere Arten mit neuen Körperelementen

## Why

Der Nutzer hat freigegeben, nach den geplanten Aufgaben kreativ an zusätzlichen Tierelementen zu arbeiten. Mehr Farben auf bekannten Formen bringen wenig; neue Formen vervielfachen die Zahl der lustigen Mischungen.

## What Changes

- Acht neue Arten: Känguru, Igel, Eule, Flamingo, Pfau, Chamäleon, Schmetterling, Hummer. Jede bringt mindestens drei Formen mit, die es bisher nicht gab.
- Neue Elemente: Beutel mit Jungem, Stützschwanz und Sprungfuß; Stachelkleid; Gesichtsschleier, nach vorn gerichtete Riesenaugen und Federohren; S-förmiger Hals, Stelzenbeine und geknickter Schnabel; aufgeschlagenes Rad und Federkrone; Greifschwanz als Spirale, Kegelaugen, Zangenfüße, Helm; vier bunte Flügel, Keulenfühler, Rollrüssel, Facettenaugen, Insektenbeine; Scheren, Stielaugen, lange Fühler, Kieferfüßchen, Fächerschwanz.
- Alle Elemente sitzen in den vorhandenen Körperstellen. Fühler sind „Hörner“, Rollrüssel und Stirndorn sind „Rüssel/Nase“, Stacheln sind „Kopfhaare“ und „Po-Haare“, Scheren sind Hände.
- Neue Gruppe „Insekten und Krebse“.
- Behobener Fehler: Runde Gliedabschnitte der rechten Seite (Unterschenkel des Froschs) waren nach innen gewendet und deshalb falsch beleuchtet.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `merkmalskatalog`: Merkmale der acht Arten, neue Gruppe, 50 Arten.
- `koerperform`: Erkennbarkeit der neuen Arten, dünne Beine, gebogene Hälse, Augen auf Stielen.
- `tieranimation`: Fühler bewegen sich, das Känguru hüpft, Schmetterlingsflügel stehen geschlossen.
- `tierbaukasten`: Mäuler ohne Kiefer haben keinen Platz für eine Zunge.
- `projektwissen`: Bauweise und Fallstricke der neuen Formen.

## Impact

`src/catalog/` (`newcomers.ts`, `recipe.ts`, `build/insects.ts`, neue Stile in den übrigen Bauformen), `src/skeleton/build.ts`, `src/mesh/details.ts`, `src/mesh/hair.ts`, `src/animation/poser.ts` und `figure.ts`, `src/view/`, Linknummern 42 bis 49, Rangfolge, Bilder der Teileauswahl. Bestehende Arten behalten Form und Maße.
