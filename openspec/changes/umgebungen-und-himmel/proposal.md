# Umgebungen, Tageszeit und Himmel

## Why

Bisher steht jedes Tier auf derselben Wiese. Gewünscht sind wählbare Hintergründe, Tageszeiten und Himmel.

## What Changes

- Hintergründe: einfarbig mit Farbwähler, Wiese, Wüste, Steppe, Stadt, Stall, Wohnung, auf dem Wasser, unter Wasser, auf Steinen, auf den Bergen.
- Tageszeiten: Tag, Nacht, Abend- und Morgendämmerung, mit passendem Licht.
- Himmel: viele, wenige oder keine Wolken, Blätter, Regen, Schneeflocken, Sonne, Mond, Mars, Atompilz.
- Füße stehen passend auf unebenem Untergrund. Schwimmende Tiere nutzen das Wasser.
- Landschaft grob und comichaft animiert. Sie muss auf dem Fire-Tablet flüssig bleiben, auch das 2D-Bild der Pause zeigt sie.

## Capabilities

### New Capabilities
- `umgebung`: Hintergründe, Tageszeiten, Himmel und Bodenkontakt.

## Impact

`src/render/stage.ts`, `ground.ts`, `flatView.ts`, `src/animation/poser.ts`, Bedienoberfläche. Reihenfolge: `docs/backlog.md`.
