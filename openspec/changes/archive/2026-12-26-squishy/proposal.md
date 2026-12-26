# Proposal

## Why

Im Skelettmodus lassen sich Gelenke bisher nur ernsthaft verstellen. Kinder sollen das Tier auch wie Gummi langziehen und flitschen lassen können, ohne dass davon etwas bleibt. Das macht den Modus zum Spielzeug und legt den Grund für den späteren Knetmodus „Fimo“.

## What Changes

- Im Skelettmodus gibt es einen Schalter „Squishy“ mit einem Gummiband als Symbol. Er ist als Auswahl gebaut, die der Change `fimo` um einen dritten Zustand erweitert.
- Ist er an, zieht ein Finger einen Punkt weit über die Gelenkgrenzen hinaus. Erst dehnt sich die Stelle selbst, dann geben die Nachbargelenke nach, dann der Rumpf; die Füße halten am längsten.
- Beim Loslassen flitscht alles zurück, schwingt über und pendelt aus. Weiter gezogen heißt stärker und länger. Danach steht das Tier exakt in der Haltung von vorher.
- Gedehnte Körperteile werden dünner, gestauchte dicker. Kopf, Füße und Hände behalten ihre Form; Augen, Zähne und Krallen wandern nur mit.
- Unter starkem Zug kneift das Tier die Augen zusammen und zittert leicht.
- Gestrichelte Pfeile an einem Punkt und eine gestrichelte Linie zurück zum Ausgangsort zeigen ohne langen Text, was zu tun ist.

Nicht enthalten: Geräusche (es gibt nur die Stelle, an der später ein „Boing“ ausgelöst wird), dauerhaftes Verformen (Change `fimo`), Squishy außerhalb des Skelettmodus oder bei mehreren Tieren.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `skelett-bearbeiten`: Schalter „Squishy“, Ziehen und Flitschen, Verhalten bei Wechsel, Verlassen, Ausprobieren und abgebrochenen Gesten
- `weichgewebe`: Dehnung und Querschnitt des ganzen Körpers als Zusatz zur Haltung
- `projektwissen`: Regeln für den Gummikörper

## Impact

- Neu: `src/animation/squish.ts`, `tests/squish.test.ts`, `tools/agent/squish.mjs`
- Geändert: `src/animation/poser.ts` (Augen zukneifen), `src/render/softSkin.ts`, `src/render/creature.ts`, `src/render/stage.ts`, `src/app/skeletonEditor.ts`, `src/app/icons.ts`, `src/app/style.css`, `index.html`, eine Zeile in `src/app/app.ts`, ein Abschnitt in `tests/smoke.mjs`
- Ohne Squishy bleiben Bilder, Bewegungen und Kosten aller Tiere unverändert; `src/catalog`, Speicherformat und Link bleiben unberührt
