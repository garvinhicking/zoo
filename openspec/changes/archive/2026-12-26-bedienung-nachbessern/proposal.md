# Bedienung nachbessern

## Why

Ein Sonnet-Review von Build 33 hat nachgestellte Fehler gefunden, bei denen unter anderem ungespeicherte Tiere verloren gehen.

## What Changes

1. Laden eines gespeicherten Tieres verwirft das ungespeicherte Tier ohne Rückweg (`app.ts`, `show`). Erwartet: Hinweis mit „Zurückholen“ wie bei Artwahl, Übersicht und Link.
2. „Zurückholen“ verwirft das inzwischen umgebaute Tier (`app.ts`, Behandlung von `replaced`). Erwartet: ein Tausch, der sich wieder umkehren lässt. Dazu gibt es nur einen Platz: Tier A ersetzen, B ändern, eine dritte Art wählen, und A ist weg.
3. Drehen des Bildschirms rahmt das Tier nicht neu; im Skelettmodus verschwinden dadurch Griffe (1280×800 auf 800×1280), sonst ragt etwa die Giraffe auf 390×844 aus dem Bild.
4. Kurzwege neben dem Teilenamen („+ Beinhaare“, „Augenbrauen“ …) sind abgeschnitten oder unsichtbar: 1280×800 bei Beinen und Füßen, 844×390 ganz weg, 390×844 beim Kopf, 800×1280 bei Haaren. `tools/agent/bars.mjs` soll das künftig mitprüfen.
5. In der Pause schließt ein Tipp ins Bild kein offenes Menü (`#flat`).
6. Ein kaputter Link bleibt im Skelettmodus stumm, die Meldung erscheint erst nach „Fertig“ (`.editing #notice`).
7. „Kopfgröße100 %“ klebt auf 844×390 zusammen.
8. Das Menü „Umgebung“ verdeckt im Hochformat des Tablets (800×1280) das halbe Tier. Die Anordnung unten soll für alle Hochformate gelten.
9. Der Hinweis „Dein Tier wurde ersetzt“ verdeckt auf dem Handy bei gewähltem Körperteil das Tier und soll dann zurücktreten.
10. Die runden Symbolknöpfe haben keine Beschriftung. Wo Platz ist, soll ein kurzes Wort dabeistehen.
11. Browser-Zurück verlässt bei offenem Menü, gewähltem Teil oder Skelettmodus das Spiel. Erwartet: Es schließt zuerst das Offene.
12. Bei „Ausprobieren“ im Skelettmodus lässt sich die Bewegungsart nicht wechseln.

Darüber hinaus gegen Verlust:
- Schließen des Hinweises vernichtet das Tier nicht mehr, die letzten acht stehen in „Meine Tiere“.
- Gelöschte und überschriebene Tiere bleiben dort nach dem Schließen des Menüs erreichbar.
- Neuladen oder ein Fehler während der Berechnung kostet kein zurückgeholtes Tier.

## Capabilities

### Modified Capabilities
- `tierprofile`, `kamera-und-auswahl`, `tierbaukasten`, `umgebung`, `tiere-teilen`, `skelett-bearbeiten` und `projektwissen`.

## Impact

`src/app/`, `src/save/`, `src/view/`, `tools/agent/bars.mjs`. Reihenfolge: `docs/backlog.md`.
