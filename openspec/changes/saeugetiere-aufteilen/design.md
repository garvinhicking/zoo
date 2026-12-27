# Design

## Context

Die Gruppe steht nur als `group` in der Beschreibung jeder Art. `GROUP_FACES` nennt Reihenfolge und Gesichter für alle Listen. Gespeichert wird sie nirgends: Im `localStorage` stehen Tiere, Wesen, Einstellungen und Umgebung; `Places` merkt sich Orte nur im Arbeitsspeicher und je Körperstelle. Ein altes „Säugetiere“ kann also nirgends auftauchen, eine Umwandlung ist nicht nötig.

## Goals / Non-Goals

- Ziel: kürzere Gruppen, elf Knöpfe in jedem Format erreichbar.
- Nicht Ziel: neue Modelle, andere Kennungen, Knöpfe in der Übersicht „Alle Modelle“ (sie hat nur Überschriften).

## Decisions

**Reihenfolge: Raubtiere, Kleine Säugetiere, Andere Säugetiere, Huftiere, dann wie bisher.** Der Löwe bleibt auf dem ersten Platz, den Kinder schon kennen. Die zwei Gruppen mit klarem Namen stehen vor dem Rest. Elefant und Mammut am Ende grenzen an die großen Huftiere wie Nashorn und Nilpferd. Verworfen: „Kleine Säugetiere“ zuerst (verschiebt den Löwen) und Sortierung nach Größe der Gruppe (ändert sich mit jeder Bestellung).

**Gesichter: Löwe, Hase, Elefant.** Bei 38 Pixeln unterscheiden sie Mähne, lange Ohren und Rüssel. Der Elefant ist als einziges Gesicht fast ganz zu sehen und wirkt etwas kleiner, bleibt aber durch Rüssel, Ohr und Grau eindeutig.

**Pfeile statt kleinerer Knöpfe.** Elf Knöpfe und der Haken brauchen 572 Pixel. Unter 44 Pixeln wären sie zu klein zum Antippen, eine zweite Zeile nähme dem Tier Platz. Die Reihe bleibt wischbar und zeigt an jedem Ende, an dem es weitergeht, einen Pfeil auf einem Verlauf. Die Pfeile sind haftende Pseudoelemente mit negativem Rand: kein zusätzlicher Platz, kein neues Element für Hilfsmittel, Tipps gehen an den Knopf darunter. Dieser rückt beim Antippen in die Mitte, der Pfeil führt also weiter. Ein sichtbarer Rollbalken scheidet aus, weil Handys ihn ausblenden.

**Hervorhebung.** Die hervorgehobene Gruppe folgt einem Punkt, der mit dem Wischen vom vorderen zum hinteren Rand wandert. Steht die gewählte Art als erste ihrer Gruppe in der Mitte, liegt er noch in der Gruppe davor. Beim Elefanten, dem Starttier, wäre das nun sofort zu sehen. `GroupedList` hält deshalb die Gruppe der gewählten Art fest, bis jemand wischt.

**„Nach Gattung“ über `GROUPS`.** Bisher galt die erste Art jeder Gruppe. Damit stünden die „Anderen Säugetiere“ wegen des Elefanten vorn.

## Risks / Trade-offs

- Auf 320 Pixeln sind neben dem Haken nur vier bis fünf Gruppen zu sehen, die übrigen erst nach dem Wischen.
- „Andere Säugetiere“ ist ein Sammelname. Ohne zu lesen, führt nur der Elefant dorthin.
- Das Starttier Elefant steht mitten in der Liste. Beim ersten Öffnen einer Stelle laden deshalb mehr Bilddateien (Füße: 14 statt 4, 190 statt 52 KB). Mehr als an anderen Orten der Liste sind es nicht, die Grenze von 250 KB hält.
- `neue-arten-5` entsteht gleichzeitig: Der Biber muss beim Zusammenführen in „Kleine Säugetiere“, sonst meldet es die Typprüfung. Beide Changes ändern die Anforderung „Umfang der Arten“; beim Archivieren des zweiten müssen beide Änderungen darin stehen.
