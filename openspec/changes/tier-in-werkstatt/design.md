# Entwurf

## Context

Ein Tier ist eine Auswahl mit festen Plätzen (`Selection`) samt Formung (`Shaping`: Größen, Entferntes, getauschte Füße, Stand, Haltung, Gewichte, Knete). Ein Wesen der Werkstatt ist ein Bauplan (`PotatoPlan`) aus Teilen, die aus einheitlich gebauten Tieren geschnitten sind (`pieceDef`). Die fertigen Wesen der Arten (`rebuilt` in `src/potato/creatures.ts`) zeigen, wie ein reines Tier als Bauplan aussieht.

## Goals / Non-Goals

- Ziel: Das Wesen sieht dem Tier so ähnlich wie möglich: gleiche Verhältnisse, Teile am selben Platz, richtige Zahl an Beinen und Armen.
- Ziel: Nichts geht verloren, und was nicht mitkommt, wird gesagt.
- Kein Ziel: Neue Felder im Bauplan oder ein neues Linkformat; Haare an Wesen; ein eigener Rumpf aus drei Arten; Änderungen am Stand der Wesen (`PotatoPoser`).

## Decisions

1. **Übersetzen über ein Modelltier.** `planOfAnimal` baut das Tier wirklich (`buildSkeleton`) und dann ein zweites, das der Bauplan zeigen kann: Brust, Bauch und Rumpf von einer Art, in deren natürlichem Stand, mit einer Größe. Jedes Teil wird dorthin gesteckt, wo dieses Modell seinen ersten Knochen hat, in der Richtung und Größe des Modells. So folgt die Übersetzung jeder künftigen Änderung am Bau der Tiere, ohne Tabellen je Art.
2. **Eine Art für den Rumpf.** Gewählt wird die Art, die am meisten Drittel stellt (Bauch zählt etwas mehr), mit Vorzug für eine, deren Rumpf so geneigt ist wie der des Tiers. Größe des Bauchs ist die Wurzel aus Länge mal Dicke gegenüber dem Spender; auf vier Beinen zählt für die Länge nur der Abstand von Becken zu Brust nach vorn.
3. **Paare als ein Teil.** Gleiche linke und rechte Beine, Ohren, Augen und Flügel werden ein Teil mit `mirror`, verschiedene zwei Teile (das rechte mit `flip`). Ein fremder, getauschter oder anders großer Fuß wird ein eigenes Teil an einem Bein mit `bare`.
4. **Kopf.** Gehört alles am Kopf zur Art des Kopfes und ist gleich groß, wird er ein Teil `head`, sonst `skull` mit Maul, Nase, Augen, Ohren und Hörnern einzeln. Ein Hals, der anders geneigt ist als bei seiner Art, dreht den Kopf um höchstens 26° mit; der Kopfknochen landet dort, wo ihn das Modell hat.
5. **Arme hängen.** Arme sind im Tier gespreizt gebaut und hängen in jedem Bild; sie werden hängend eingesteckt. Ein wahlfreies Feld „trägt nicht“ im Bauplan wurde erwogen und verworfen: Das Linkformat hat je Teil feste Bits, ein neues Feld bräuchte eine neue Fassung. Dass ein Wesen sich auf lange Arme stützt, gilt in der Werkstatt schon heute (fertige Wesen von Affe, Faultier, Velociraptor). Ein Rückfall auf gespreizte Arme half in einer Messung nur in 1 von 540 Fällen und entfiel.
6. **Größen.** Je Teil eine Zahl: bei Beinen das Verhältnis der Länge, bei Ketten (Schwanz, Rüssel) Länge hoch 0,65 mal Dicke hoch 0,35, bei Ohren die Wurzel aus beiden, beim Maul die dritte Wurzel aus Breite² mal Länge, sonst die Breite.
7. **Haltung, Gewichte, Knete.** Die Haltung wird so auf Knochen verteilt, wie `PostureRig` es tut (Anteile der Ketten, Grenze 62°), Tritte werden `step`, die Körperverschiebung `shift` in Zentimetern, die Rumpfneigung `core`. Gewichte gehen an das Stück, das den Platz trägt; trifft mehreres ein Stück, gewinnt der stärkste Wunsch. Jeder Knetstrich wird in der Welt gemessen und in die Box des Stücks gelegt, das an der Stelle sitzt.
8. **Verluste benennen.** `lost` nennt `torso`, `stance`, `sizes`, `hair`, `pose`, `weights`, `clay`; `lossText` macht daraus einen Satz für Kinder mit höchstens drei Punkten.
9. **Bedienung.** Der vorhandene Knopf `#potato-build` in `#potato-try` (vorn in `#motion`) erscheint auch bei geschlossener Werkstatt, sobald `PotatoHost.offers()` es erlaubt: ein Tier ist gebaut, kein Benchmark, kein Paaren, kein Skelettmodus. Bei gewähltem Teil ist die Bewegungsleiste ohnehin weg. Aus der Pause heraus wird fortgesetzt (`PotatoHost.enter` tut das bereits). `App.benchAnimal` übersetzt und ruft `Potato.take`, das das bisherige Wesen in die Ablage legt und den Schritt in den Verlauf schreibt.
10. **Das Tier bleibt.** Es bleibt das Tier des Spiels hinter der Werkstatt, wie bei jedem Öffnen der Werkstatt. Erst „Übernehmen“ legt es nach den bestehenden Regeln in „Zurückholen“.
11. **Name.** Das Wesen bekommt keinen Namen; der Vorschlag beim Speichern („Kartoffel-“ und die häufigste Art) passt, weil der Bauplan die Arten des Tiers trägt und der Bauch bei Gleichstand zuerst zählt. Den Namen des Tiers zu übernehmen, hätte zwei Einträge gleichen Namens in „Meine Tiere“ ergeben.

## Risks / Trade-offs

- Mischungen mit drei Arten im Rumpf, erzwungenem Stand oder sehr ungleichen Beinen stehen in der Werkstatt anders als auf der Wiese, weil `PotatoPoser` jedes Bein tragen lässt, das den Boden erreicht. Das wird gemessen und benannt, nicht versteckt.
- Schwimmer liegen in der Werkstatt am Boden, wie ihre fertigen Wesen.
