## Context

Ein Tier entsteht bisher aus `buildSkeleton(selection, shaping)`: 16 feste Körperstellen, ein Abstandsfeld, ein Netz, ein `Poser` mit höchstens vier Beinen. Der Kartoffel-Modus braucht beliebig viele Teile an beliebigen Stellen. Dieser Change liefert das Fundament ohne Oberfläche; die Werkstatt (`kartoffel-werkstatt`) und das Speichern (`kartoffel-speichern`) bauen darauf auf. Parallel entstand der Paarungsmodus mit Modus-Knopf (`src/app/modes.ts`, `App.chooseMode`), eigenem Worker-Klienten (`src/worker/meshClient.ts`) und den Link-Abschnitten 9 und 10.

## Goals / Non-Goals

**Goals:** Bauplan als Daten, Skelett, beide Hautarten, Gang, Abfragen, Bildwerkzeug; Schnittstelle, auf der die Werkstatt sauber aufsetzt; vorhandene Tiere bitgleich.

**Non-Goals:** Oberfläche, Töne, Speichern, Link, Worker-Auftrag, Gelände unter den Füßen, Schwimmen, Rollen, Haare als eigenes Teil.

## Decisions

### Teile werden aus Spendern geschnitten
Jedes Teil (`PieceDef`, `src/potato/donor.ts`) ist ein Ausschnitt eines normal gebauten Tiers seiner Art, des Spenders (`buildSkeleton(uniformSelection(art))`): seine Formen, Details und Knochen in den Koordinaten des Spenders, dazu Stecker (`plug`) und Richtung (`axis`). So bleiben Katalog und Bauformen unberührt, und ein aus eigenen Teilen nachgebautes Tier gleicht dem Original auf 2 mm. Alternative „Teile neu aus dem Katalog bauen“ hätte `attach` und alle Bauformen dupliziert. Formen werden nie kopiert, sondern die Objekte des Spenders weiterverwendet, sonst wird `shapeDistance` in V8 polymorph und 40 % langsamer.

| Art des Teils (`POTATO_KINDS`, nur anhängen) | Inhalt | Stecker |
|---|---|---|
| `body` | Brust, Bauch, Po | hinteres Fünftel der Rumpfachse |
| `legFront`, `legHind` | Bein mit Fuß; `bare` ohne Fuß | Hüft- oder Schultergelenk, Richtung nach unten |
| `footFront`, `footHind` | Fuß allein | Knöchel |
| `head` | Kopf mit Maul, Nase, Augen, Ohren, Hörnern, Zunge | Halsansatz |
| `skull` | Kopf ohne alles | Halsansatz |
| `mouth`, `nose`, `ear`, `horns`, `tail` | die Körperstelle, Maul mit Zunge | Ansatz laut Bauform |
| `eye` | ein Auge mit Lid | Mitte des Augapfels, Blickrichtung |
| `wing` | ein Flügel | Schultergelenk |

Arme von Zweibeinern sind Beine: Sie bekommen eine Sohle am tiefsten Punkt unter dem Handgelenk und tragen, wenn sie den Boden erreichen. Haare sind kein eigenes Teil, weil sie auf fertiger Haut wachsen; sie kommen später als Eigenschaft des tragenden Teils. Fehlt einer Art eine Stelle (Schlange ohne Bein), ist `pieceDef` null und die Liste bietet sie nicht an (`kindsOf`).

### Bauplan
`PotatoPlan { version, parts, holes? }` (`src/potato/plan.ts`). `PotatoPart { id, kind, species, scale?, on?, at?, dir?, turn?, mirror?, flip?, bare? }`. Das Loch (`at`, `dir`) steht in den Koordinaten des tragenden Teils: Meter ab dessen Stecker bei Größe 1, ungespiegelt. Es bleibt deshalb an seinem Teil, wenn das wächst, sich dreht oder umzieht. `at` ist der Ort des Steckers und darf unter der Haut liegen; der Ring liegt dort, wo `dir` die Haut verlässt. Gerundet wird auf Millimeter, Tausendstel, ganze Grad und Hundertstel der Größe (0,4 bis 2,5), damit der Plan sich später kompakt in einen Link packen lässt: je Teil Art des Teils (4 Bit), Art (7 Bit), Elternnummer, drei Festkommazahlen, Richtung, Drehung, Größe und drei Schalter. `mirror` baut eine gespiegelte Kopie samt allem, was daran hängt (Kennung `id~Bits`); in der Mitte des Trägers entfällt die Kopie (`mirrorsApart`). Kennungen sind kurze Zeichenketten zur Basis 36 und werden nie neu vergeben. Es gibt keine Obergrenze; `needsHint` meldet ab dem 25. gebauten Teil.

### Skelett
`buildPotatoSkeleton(plan, asFragment)` (`src/potato/skeleton.ts`) stellt jedes Teil mit `Welt = Ursprung + Drehung · ((p − Stecker) · Größe)`. Die Drehung ist `Drall(dir, turn) · Bogen(Achse → dir) · Drehung des Trägers`. Jedes Teil bekommt einen Knochen `id:core` am Stecker und darunter die Knochen des Spenders (`id:name`). Der Shader fasst 246 Knochen; ab 240 werden Teile in der Reihenfolge `STIFFENS` (Augen zuerst, Beine zuletzt) starr, danach sogar ohne eigenen Knochen. Höchstens 32 Oberflächen (2D-Modus), danach vertritt die ähnlichste Farbe. Am Ende liegt der tiefste Punkt auf dem Boden.

### Haut
`buildPotato({ plan, joint, mode, level, fragment })` (`src/potato/skin.ts`) liefert dieselben Felder wie ein Tier (`mesh`, `tissue`, `paint`, `details`) und zusätzlich den Besitzer jedes Eckpunkts.

- **gesteckt:** Jedes Teil wird einzeln vernetzt (`pieceMesh`, Zwischenspeicher nach Teil, Gitter und Rundung), verschoben und aneinandergehängt. Am Loch liegt ein farbiger Ring auf dem Knochen des Trägers. Ein Teil zu versetzen vernetzt nichts neu.
- **weich:** `PotatoField` wertet je Teil das Feld des Spenders in dessen Koordinaten aus und verbindet Kind und Träger mit `smoothMin`. Eigene Kopie der Oberflächennetze (`meshField`), damit `meshCreature` monomorph bleibt.

Die Detailstufe sinkt mit der Teilezahl: Rundung 8/6/5 („Performance“) oder 20/14/10 („High Quality“) bis 12, bis 25, darüber; das Gitter wächst in höchstens drei Nachläufen, bis das Budget passt (`triangleLimit`): 15.000 Dreiecke bis 25 Teile, darüber 600 je Teil, weil Augen, Zähne und Federn nicht einfacher werden; 150.000 in „High Quality“. Gröber als 36 cm wird das Gitter nicht.

### Gang
`PotatoPoser` (`src/potato/poser.ts`) bietet die Felder des `Poser` (`local`, `worldRotation`, `worldPosition`, `stride`, `heft.tempo`, `carry`).

- **Stand:** Die Höhe wird so gewählt, dass möglichst viel Beinlänge den Boden erreicht; lange Beine entscheiden, bei Gleichstand die tiefste Höhe. Die Neigung folgt einer Ausgleichsebene durch die Wunschhöhen der Hüften. Nur Füße dürfen unter den Boden; weiche Teile (Schwanz, Rüssel, Ohren, Zunge, Hörner, Flügel) geben nach.
- **Gleichgewicht:** Liegt der Schwerpunkt weiter als 1,2 Rumpfradien neben den Füßen, setzt das Wesen die Füße unter sein Gewicht und duckt sich; reicht das nicht, kippt es, bis etwas anderes den Boden berührt. Die Grenze ist so gewählt, dass alle 58 nachgebauten Arten stehen (größter Wert: Frosch 1,0).
- **Schritte:** Tragende Beine werden nach Reihen (von hinten nach vorn) und Seiten geordnet; die Abstände stammen aus den vorhandenen Gangarten. Füße stehen in der Welt fest, eine Zwei-Knochen-IK mit Pol hält das Knie auf seiner Seite.
- **Übrige Beine:** Beine, die nicht bis unten reichen, zappeln und werden zur Seite gehoben. Bei Beinen an Beinen trägt das letzte; die oberen bleiben steif.
- **Ohne tragende Beine:** robben mit gewölbtem Rücken, hüpfen auf dem Bauch.
- **Fliegen:** Alle Flügel schlagen im gemeinsamen Takt, Paare von vorn nach hinten versetzt. Ohne Flügel springt das Wesen immer wieder hoch.
- Köpfe schauen jeder für sich umher; Mäuler, Lider, Ohren, Schwänze, Rüssel bewegen sich wie bei ihrer Art, gedreht in die Lage des Teils.

### Schnittstelle für `kartoffel-werkstatt`
- Plan ändern: `startPlan`, `addPart`, `removePart` (liefert `taken`), `attachParts`, `movePart`, `changePart`, `addHole`, `moveHole`, `removeHole`.
- Zeigen: `buildPotato`, `potatoGeometry`, `PotatoActor` (`src/potato/render.ts`); beim Bauen `poser.frozen = true`.
- Ziehen: `buildPotato({ fragment: true, joint: 'plugged' })` gibt das gezogene Teil mit allem, was daran hängt, sofort aus dem Zwischenspeicher, mit sichtbarem Stecker. Das Wesen selbst wird ohne den Ast neu gebaut; „weich“ gehört in den Worker (neuer Auftrag neben `meshClient.ts`), bis dahin zeigt die Werkstatt „gesteckt“.
- Abfragen (`src/potato/query.ts`): `pick` (Haut unter dem Finger mit Teil und Richtung), `partAt`, `sockets` und `onScreen` (Löcher und Stecker am Bildschirm), `bestSnap` (freies Loch in 30 cm, sonst Haut mit passender Richtung über `suggestHole`), `holeFor`, `piecesOf` und `comesAlong`.
- Einbau: „Kartoffel“ wird in `src/app/modes.ts` eingetragen; Größen in `stage.ts` gelten über `poser.reach`. Für Link und JSON sind die Abschnitte 9 und 10 vergeben, der Plan bekommt den nächsten.

## Risks / Trade-offs

- [Weiche Haut baut bei jeder Änderung ganz neu: 25 Teile 0,25 s „Performance“, 1,5 s „High Quality“ in der Sandbox, auf dem Fire-Tablet rund das Zehnfache] → beim Ziehen gesteckt zeigen, danach im Worker erst grob, dann fein.
- [Ein Maul als Einzelteil schneidet den Träger nicht auf] → in „weich“ kann Fleisch im Maul stehen; in der Werkstatt prüfen.
- [Flügel falten sich ohne Prüfung gegen fremde Körper] → sie können in Nachbarteile ragen.
- [Kein Gelände] → der Gang kennt nur ebenen Boden; `kartoffel-werkstatt` muss beim Einbau in die Bühne die Geländehöhe addieren.
- [Rollen, Schwimmen, Tauchen, Fallen] → fallen auf Hüpfen oder Schweben zurück.
