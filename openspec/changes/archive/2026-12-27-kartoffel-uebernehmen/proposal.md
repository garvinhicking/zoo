# Kartoffel-Wesen in den normalen Modus übernehmen

## Why

Die Werkstatt baut freie Wesen, aber alles, was das Spiel an einem Tier sonst kann, endet an ihrer Tür: Punkte an den Teilen, Teileauswahl, Skelett, Gewichte, Squishy und Fimo gibt es nur für die Tiere des Katalogs. Der Nutzer möchte das gebaute Wesen in den normalen Modus mitnehmen und dort weiter bearbeiten.

## What Changes

- Knopf „Übernehmen“ in der Werkstatt und in der Leiste beim Ausprobieren. Das Wesen steht danach im normalen Modus mit dessen Leisten; das Tier von vorher wandert in die Ablage („Zurückholen“). Zurück in die Werkstatt geht es über den Knopf „Werkstatt“ in der Bewegungsleiste und über das Menü „Modus“, mit allen Änderungen.
- Punkte an jedem Teil des Wesens, entzerrt wie bei Tieren. Tippen holt das Teil heran und öffnet die Teileauswahl der Tiere: dasselbe Teil anderer Arten, Größe, Entfernen samt Anhang (mit „Einsetzen“ zurück), gespiegelte Gegenstücke ändern sich mit.
- Skelettmodus für beliebige Baupläne: Griffe an den Gelenken aller Teile, inverse Kinematik, Haltung, Gewichte je Teil, Rückgängig, Zurücksetzen, Ausprobieren.
- Squishy und Fimo an Wesen. Die Knete haftet am Teil des Bauplans.
- Haltung, Gewichte und Knete stehen als optionale Felder im Bauplan und reisen durch Speicher, JSON-Text und Link; im QR-Code wird Knete wie bei Tieren gekürzt.
- „Meine Tiere“, Links und Texte öffnen ein Wesen dort, wo man gerade ist: im normalen Modus steht es, in der Werkstatt liegt es auf dem Tisch.
- Paaren bleibt Tieren vorbehalten: Aus dem Menü heraus nimmt das letzte normale Tier teil, und ein Hinweis sagt das.
- Eine gemeinsame Sicht auf „das, was gerade dasteht“ (`EditRig`, `GuestTouch`, `CreatureParts`) statt Sonderfällen im Editor.

## Capabilities

### New Capabilities
- `kartoffel-uebernehmen`: Wesen der Werkstatt im normalen Modus, ihre Punkte, Teileauswahl, Haltung, Gewichte, Squishy und Fimo, und worin sie sich von Tieren unterscheiden.

### Modified Capabilities
- `kartoffel-teilen`: Laden und Öffnen dort, wo man ist; Haltung, Gewichte und Knete in Speicher, Text und Link.
- `kartoffel-werkstatt`: Knopf „Übernehmen“.
- `projektwissen`: Architektur und Fallstricke der Übernahme.

## Impact

Neu: `src/potato/posture.ts`, `clay.ts`, `handles.ts`, `rubber.ts`, `src/app/editRig.ts`, `creatureParts.ts`, `src/render/boneMatrices.ts`, `tests/potatoPosture.test.ts`, `tools/agent/takeover.mjs`. Geändert: `src/app/app.ts`, `potato.ts`, `skeletonEditor.ts`, `fimo.ts`, `savedPanel.ts`, `sharePanel.ts`, `icons.ts`, `potato.css`; `src/potato/plan.ts`, `compact.ts`, `foreign.ts`, `poser.ts`, `render.ts`, `performer.ts`, `skin.ts`, `skinJob.ts`, `store.ts`; `src/clay/warp.ts`, `knead.ts`; `src/animation/squish.ts`; `src/render/stage.ts`; `src/share/potatoLink.ts`; `src/save/potatoText.ts`; `src/view/declutter.ts`. `src/catalog` bleibt unberührt. Tiere, ihre Netze, Bilder, Bewegungen, Links und gespeicherten Daten bleiben gleich (Fingerabdruck und `tests/fixtures/poses.json` unverändert). Neue Links mit Haltung, Gewichten oder Knete werden von älteren Versionen ohne diese Zusätze gelesen.
