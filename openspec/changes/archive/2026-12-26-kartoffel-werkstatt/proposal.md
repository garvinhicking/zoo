## Why

Das Fundament des Modus „Kartoffel“ (Bauplan, Skelett, Haut, Gang, Abfragen) ist fertig, aber niemand kann damit spielen. Dieser Change liefert die Werkstatt: Ein Kind ab etwa fünf Jahren zieht Körperteile aller Arten aus einer Liste in die Welt, steckt sie zusammen und lässt sein Wesen loslaufen, ohne lesen zu müssen.

## What Changes

- Eintrag „Kartoffel“ unter dem Knopf „Modus“. Leere Welt mit Einladung, zuerst einen Bauch hineinzuziehen; erst danach die übrigen Teile.
- Schlanke Liste aller Körperteile aller Arten mit den vorhandenen Bildern, aufgebaut auf der gegliederten Liste der Teileauswahl (`GroupedList`): zuerst Teilart, dann Tier nach Gruppen. Ziehen in die Welt, Zurückziehen legt weg (samt Anhang, rückgängig machbar); Antippen setzt ein Teil von selbst an.
- Löcher und Stecker: Loch setzen und versetzen, Stecker am gezogenen Teil, deutliches Leuchten und sichtbares Einrasten, Loch entsteht beim Ziehen auf den Körper von selbst, Abnehmen und Umstecken samt Anhang, Zurückgleiten beim Loslassen in der Luft.
- Größe per Pinch und Spread am gewählten Teil, Rad und Knöpfe für die Maus, Drehen um den Stecker. Gesten auf freier Fläche bewegen die Kamera.
- Schalter „Beide Seiten“ mit Vorschau auf der anderen Seite.
- Töne aus WebAudio: „Plopp“ beim Koppeln, „Schmatz“ beim Entkoppeln, je Größe verschieden, abschaltbar; dazu Zauberstaub.
- Einstellung „Verbindungen“: weich zusammengewachsen oder gesteckt. Weiche Haut entsteht im Worker, sobald kurz nichts bewegt wird, und blendet ein.
- „Ausprobieren“: Stehen, Gehen, Rennen, Hüpfen, Fliegen, zurück zum Bauen. Das Wesen steht aus seiner Bauhaltung auf. Der Gang wird besser: höhere Sprünge beim Rennen, ruhige Arme, die im Takt schwingen, standfestere Wesen mit vielen Beinen, gekippte wackeln beim Gehen.
- Freundlicher, einmaliger Hinweis beim 25. Teil, Rückgängig und Wiederholen, „Neu anfangen“; das Wesen überlebt Neuladen und Moduswechsel.
- Was im Modus nicht geht (2D-Modus, Pause, Umgebung, Teileliste, Tiere, Meine Tiere, Skelett, Punkte), wird ausgeblendet; gebaut wird auf der ebenen Wiese.

## Capabilities

### New Capabilities
- `kartoffel-werkstatt`: Bedienung des Modus „Kartoffel“: Liste, Ziehen, Löcher und Stecker, Größe und Drehung, beide Seiten, Töne, Verbindungen, Ausprobieren, Verlauf und Speicher.

### Modified Capabilities
- `kartoffel-modus`: Gang (Aufstehen, Rennen, hängende Glieder, Standfestigkeit), Haut im Worker, Vorschau von Größe und Drehung ohne Neubau.
- `projektwissen`: Regeln und Fallstricke der Werkstatt.

## Impact

- Neu: `src/potato/workshop.ts`, `sounds.ts`, `store.ts`, `potato.worker.ts`, `skinJob.ts`, `skinClient.ts`; `src/app/potato.ts`, `potatoList.ts`, `potatoPictures.ts`, `potatoSound.ts`, `potato.css`; `tests/workshop.test.ts`, `tests/sounds.test.ts`; `tools/agent/workshop.mjs`.
- Geändert: `src/potato/poser.ts`, `skeleton.ts`, `render.ts`; klein angebunden in `src/app/app.ts`, `src/app/modes.ts`, `src/render/stage.ts`; `tools/agent/bars.mjs`, `tests/smoke.mjs`, `tests/potato.test.ts`.
- Normale Tiere, Paarungsmodus, ihre Bilder und Kosten bleiben unverändert. `src/catalog`, `src/skeleton`, `src/mesh`, `src/pictures` und die Teileauswahl werden nicht angefasst.
- Folgeschritt `kartoffel-teilen`: Speichern unter Namen, Teilen, übrige Bewegungen.
