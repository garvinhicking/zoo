# Bilder in der Auswahl der Körperteile

## Why

Die waagerecht scrollbare Auswahl zeigt bei einem gewählten Punkt nur Text. Mit Bildern sieht der Nutzer sofort, von welchem Tier ein Teil stammt und wie es aussieht.

## What Changes

- Über jeder Box der Auswahl steht das Symbolbild des jeweiligen Tieres.
- In der Box ist das zugehörige Körperteil dieses Tieres als statisches Bild abgebildet, zum Beispiel beim Punkt „Ohren“ die Ohren der jeweiligen Art.
- Beides gilt für alle Arten und alle Körperstellen. Name und Beschreibung bleiben.

## Vorschläge für die Umsetzung

- Tiersymbole gibt es bisher nicht. Sie entstehen einheitlich für alle Arten als kleines, gut unterscheidbares Bild aus den eigenen Modellen; Emoji fehlen für einige Arten und sehen je Gerät anders aus.
- Bilder der Körperteile werden mit dem echten Rendering vorab erzeugt, in der Nahansicht des Teils an seinem Tier, auf ruhigem Hintergrund und mit einheitlichem Ausschnitt. Der Rest des Tieres tritt zurück, damit das Teil erkennbar ist.
- Als komprimierte Sammelbilder je Körperstelle ausliefern und erst laden, wenn die Körperstelle gewählt wird. Bis dahin und bei Ladefehlern bleibt die Auswahl mit Text voll bedienbar, ohne dass sich das Layout verschiebt.
- Ein Werkzeug in `tools/agent/` erzeugt alle Bilder neu. Ein schneller Test meldet fehlende oder veraltete Bilder, wenn sich der Katalog ändert.
- Links- und Rechts-Stellen können sich Bilder teilen.
- Die Auswahl darf auf dem Tablet und im Hochformat das Tier nicht verdecken.

## Capabilities

### Modified Capabilities
- `tierbaukasten`: Tiersymbol und Bild des Körperteils in der Auswahl.

## Impact

`index.html`, `src/app/`, neue Bilddateien, `tools/agent/`. Reihenfolge: `docs/backlog.md`. Nach `haare-und-zunge`, weil dieser Change neue Körperstellen bringt und das Aussehen ändert. `modell-qualitaet` und neue Arten erzeugen die Bilder danach neu.
