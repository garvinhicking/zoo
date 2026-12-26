## ADDED Requirements

### Requirement: Regeln für Symbole, Hinweise und Bilder der Tiere
Das Projektwissen MUST festhalten, wo Symbole, Hinweise und kleine Tierbilder entstehen und was neue Knöpfe, Hinweise und Modi dabei beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change einen Knopf, einen Hinweis, einen Spielmodus oder eine Liste eigener Tiere ergänzt
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Neues Symbol | Eintrag in `ICONS` (`src/app/icons.ts`), Feld 24 × 24, runde Enden, `currentColor`, Linie 1,8 bis 2,2. In der Seite `<button data-icon="name">Wort</button>`, im Code `setButton(knopf, name, wort)`; beide setzen auch `aria-label`. Danach `textContent` des Knopfs nie mehr direkt setzen, sonst ist das Symbol weg |
| Gleiche Bedeutung | Erst in `ICONS` nachsehen: `undo` gebogen, `back` gerade, `eraser` für Größen, `close` für Schließen und Abbrechen, `thumbUp` für OK und Fertig, `plane` für Teilen |
| Tierfiguren | `FIGURES` baut Tiere aus Rumpf (Breite 5), Kopf (3) und Gliedern (1,8), nach links schauend. So bleiben sie in 26 Pixeln lesbar; reine Umrisse mit vier Beinen tun das nicht |
| Platz | Unter 481 Pixeln Breite oder 521 Höhe verschwinden Worte im Modus „Skelett“, unter 351 Breite oder auf niedrigen Bildschirmen bis 760 Breite in der Teileauswahl. `bars.mjs` misst alle Leisten; Menüs rechts misst es nicht, dort Texte selbst auf Überstand prüfen („Morgendämmerung“, „High Quality“) |
| Modi | Ihre Pfade stehen noch in `src/app/modes.ts` |
| Neuer Hinweis | `App.note` setzen und `syncNotice` rufen. Ein neues Objekt gilt als neue Nachricht, dasselbe nicht. Erklärender Text neben einem bleibenden Knopf: `FadingHint(text, bereich)` |
| Neue Aktion in einem Hinweis | Auch in `App.offers` aufnehmen, sonst geht sie nach 5 Sekunden verloren. `offers` rechnet beim Öffnen des Menüs aus dem Zustand nach und merkt sich nichts |
| Neuer Spielmodus | Die Angebote im Menü „Modus“ stehen unter beliebig vielen Modi. „Zurückholen“ ruft `showAnimal`; ein Modus, der die Bühne selbst belegt, muss vorher enden |
| Zeit | `HintTimer` zählt nur lesbare Zeit. Neue Leisten, die einen Hinweis verdecken, blenden ihn mit `display: none` aus oder machen ihn `inert`, dann hält die Uhr an |
| Vorlesen | Nur `#spoken` ist `role="status"`; der sichtbare Hinweis ist es nicht, sonst wird doppelt vorgelesen |
| Verblasst oder geschlossen | `Stash.mute` und `Stash.dismiss`; `fresh` heißt noch nicht gesehen, `announced` noch nicht geschlossen |
| Bild eines eigenen Tieres | `App.snapshots.of(tier)` liefert ein fertiges Element, das sich selbst zeichnet, sobald es zu sehen ist |
| Zwischenspeicher | `PictureStore` in IndexedDB, Schlüssel mit Build. Nie im localStorage, dessen Platz den Tieren gehört |
| Erstes Bild | Teuer sind WebGL-Kontext und Shader, nicht das Zeichnen. `Stage.prepare` übersetzt sie im Hintergrund |
| Browser-Tests | Hinweise verschwinden: „Zurückholen“ über das Menü „Modus“ prüfen, nicht über den Hinweis |
