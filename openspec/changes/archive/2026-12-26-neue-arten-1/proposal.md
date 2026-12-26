# Neue Arten, Gruppe 1: Erdmännchen bis Eisbär

## Why

Der Nutzer hat 62 weitere Tiere in fester Reihenfolge bestellt (`docs/backlog.md`). Dies ist die erste von acht Gruppen. Frühere neue Arten wurden zu gut eingeschätzt; deshalb gilt hier von Anfang an der Maßstab der Qualitätsrunden: echte Maße zuerst, am schwarzen Umriss und am Kopf erkennbar, in beiden Modi.

## What Changes

- Acht neue Arten am Ende der Listen, Nummern 50 bis 57 im Link: Erdmännchen, Wombat, Wolf, Koala, Ente, Krake, Schlange, Eisbär.
- Neue Bauformen, alle wiederverwendbar für die folgenden Gruppen: Kette als Schwanz (`chainTail`, auch mehrere Stränge), Fangarm als Bein, Fuß und Mund mit Saugnäpfen, Trichter, flacher Entenschnabel, Lockenfedern, hohe ovale Nase, dickes Kugelohr, Schlangenleib und Schlangenschwanz.
- Die Krake verteilt ihre acht Arme auf die Körperstellen: vier Beine tragen, zwei hängen als Schwanz nach hinten, zwei rollen sich vor dem Mund. So nimmt ein anderes Tier Fangarme als Beine, als Schwanz oder als Mund.
- Die Schlange ist das erste Landtier ohne Beine: Brust, Bauch und Po sind je eine halbe Windung eines Schlauchs, der auf dem Boden liegt und kriecht. Bekommt sie Beine, steht sie auf; trägt ein anderes Tier ihren Leib, wird er auf dessen Beinen getragen.
- Schwanzstücke, die für die Haut zu dünn sind und nur als Detail gezeichnet werden, bewegen sich jetzt mit (bisher blieben sie starr; betrifft keine vorhandene Art).
- Der Koala hat keine Zunge: Sein kleiner Mund liegt unter der großen Nase verborgen.
- Vorhandene Arten bleiben unverändert (Fingerabdruck aller 50 Netze in beiden Modi geprüft).

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `merkmalskatalog`: Merkmale der acht Arten, 58 Arten.
- `koerperform`: Erkennbarkeit der acht Arten, Fangarme an Bein, Schwanz und Mund, Leib ohne Beine an Land.
- `tieranimation`: dünne Schwanzstücke bewegen sich, die Schlange kriecht.
- `projektwissen`: Ablage der Arten je Gruppe, neue Bauformen, Fallstricke, Engstellen auf dem Weg zu 112 Arten.

## Impact

Neu: `src/catalog/arrivals1.ts`, `arrivalExtras.ts`, `build/chains.ts`, `build/tentacles.ts`, `build/bills.ts`, `build/faces.ts`, `build/snake.ts`, `tests/arrivals1.test.ts`. Geändert: `src/catalog/types.ts` (`ARRIVAL_IDS`), `species.ts` (nur ein Typ), `index.ts`, `extras.ts`, `recipe.ts` (fertiger Fuß als Teil), `quality.ts`, `src/share/animalLink.ts` (Nummern), `src/animation/poser.ts` (Schwanzstücke ohne Form), `tools/agent/pictures/views.ts`, Bilder der Teileauswahl, drei Tests. Kein neues Speicher- oder Linkformat.
