## Why

Das Review der sechsten Qualitätsrunde (`openspec/changes/archive/2026-12-26-modell-qualitaet-6/review.md`, Abschnitt 3) nennt acht Arten, die deutlich schwächer sind als der Rest: Mensch (Rang 58 von 58), Krake, Nashorn, Delfin, Koala, Hummer, Erdmännchen und Nilpferd. Bei den meisten liegt es am Aufbau von Kopf oder Körper, nicht an Einzelwerten.

## What Changes

- **Mensch:** Kinderkopf aus rundem Schädel mit Hinterkopf, flacher Gesichtslinie, Wangen und Kinn; kleine Stupsnase, Ohren auf Augenhöhe, geschlossene Frisur mit Pony, Brauen als Linie, lächelnder Mund, gerade kräftige Hosenbeine, einfache Füße, kurze Ärmel.
- **Krake:** ein einziger großer Mantel, der nach hinten oben kippt, Augen hoch direkt darunter, kein zweiter Hinterleib, keine Nase; Arme im Kranz unter dem Kopf, an der Wurzel dick, mit mehr Gliedern weich eingerollt; der Körper liegt tief.
- **Nashorn:** langer, tiefer Kopf mit breitem stumpfem Maul, dicker Kegel mit breiter Basis auf der Nasenspitze, kleines zweites Horn, Tütenohren, Nackenbuckel, Kopf tief; die Striche am Rumpf entfallen.
- **Delfin:** Großer Tümmler mit kurzem kräftigem Schnabel, Melone, lächelnder Maullinie, Finne in der Mitte, glatter Spindel und breiter Fluke.
- **Koala:** löffelförmige Nase, die im Profil vorsteht. Die aufrecht sitzende Haltung wurde gebaut und zurückgenommen (siehe `design.md`).
- **Hummer:** Scheren mit dünnem Handgelenk, breiter Hand und V-förmig geöffneten Fingern, vom Boden erhoben, eine höher als die andere; breiterer fünfblättriger Schwanzfächer.
- **Erdmännchen:** birnenförmiger Rumpf mit fließenden Schenkeln, feine Querstreifen nur auf dem hinteren Rücken, Unterarme vor der Brust, langer Schwanz mit dunkler Spitze bis zum Boden, runde Nase auch in „Performance“.
- **Nilpferd:** breite Kastenschnauze, vorn am breitesten, flache Nasenhügel, lange, hinten hochgezogene Maullinie, tieferer Tonnenleib, Augen von vorn sichtbar.
- Keine neuen Arten, keine neuen Funktionen, keine Änderung an der Oberfläche. Geteilte Links und gespeicherte Tiere bleiben gültig, `SPECIES_CODES`, die Reihenfolge der Kennungen und `QUALITY_ORDER` bleiben unverändert.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities

- `koerperform`: Anforderungen an die Gestalt der acht Arten.
- `merkmalskatalog`: geänderte Merkmalstabellen der acht Arten.
- `projektwissen`: Regeln und Fallstricke aus dieser Runde.

## Impact

- `src/catalog/build/heads.ts` (neu), `head.ts`, `legs.ts`, `feet.ts`, `hair.ts`, `fins.ts`, `tentacles.ts`, `faces.ts`, `insects.ts`
- `src/catalog/species.ts`, `arrivals1.ts`, `arrivalExtras.ts`, `newcomers.ts`, `extras.ts`
- `tests/fixtures/poses.json` (Mensch), `tests/newcomers.test.ts` (Grenze für die Höhe der Hummerschere)
- Teilbilder der geänderten Arten in `public/pictures/`
- Schnittstellen in `src/skeleton` und `src/mesh` bleiben unverändert; neue Felder der Baukästen sind optional.
