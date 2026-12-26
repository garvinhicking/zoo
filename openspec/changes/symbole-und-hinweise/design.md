# Design

## Context

Hinweise blieben bisher stehen, bis man sie schloss. Bilder von Tieren gab es im Stammbaum und in der Übersicht, dort ruht die Hauptansicht aber; in „Meine Tiere“ läuft sie weiter. Parallel entsteht der Modus „Kartoffel“, der `app.ts`, `modes.ts`, `stage.ts` und `style.css` ändert.

## Goals / Non-Goals

**Goals:** Knöpfe ohne Lesen erkennen; nichts verlieren, weil ein Hinweis verschwindet; Bilder ohne Ruckeln und ohne Platz im localStorage.
**Non-Goals:** Symbole für die 29 Einträge der Körperteil-Liste, Bilder statt Kopfsymbolen in der Partnerwahl des Paarungsmodus.

## Decisions

- **Alle Zeichnungen in `icons.ts`.** Die Seite nennt nur den Namen (`data-icon`). `setButton` setzt Zeichnung, Wort und `aria-label` zusammen, damit das Wort per CSS verschwinden darf. Nur die Modi behalten ihre Pfade in `modes.ts`, damit das Zusammenführen mit „Kartoffel“ ohne Konflikt bleibt.
- **Weltkugel als zwei Gruppen in einem SVG.** Dieselben Kontinente, einmal mit Schattierung im Kreis, einmal flach in einer Ellipse. Der Übergang drückt die Kugel platt, bei reduzierter Bewegung wechselt sie sofort.
- **„Stehend“ zeigt auf dem Knopf ein laufendes Tier.** So bleibt der Wunsch „laufendes Tier“ beim ersten Öffnen erfüllt; in der Auswahl steht das Tier. Alle anderen Bewegungen zeigt auch der Knopf selbst.
- **Tiere schauen nach links** wie in der Pause und im 2D-Modus.
- **Die Zeit zählt nur, wenn der Hinweis lesbar ist.** Finger, Maus, Tastaturfokus, Dialoge, verdeckende Leisten und ein verborgenes Fenster halten sie an; danach bleiben mindestens 1,5 Sekunden. Es zählt nur der sichtbare Fokus (`:focus-visible`), weil ein angetippter Knopf den Fokus behält, ohne dass jemand da ist.
- **Bildschirmleser** hören den ganzen Text aus einem eigenen, unsichtbaren Bereich, der beim Verblassen nicht geleert wird. Er nennt auch das Menü „Modus“.
- **Probleme stehen 20 Sekunden.** Sie kommen unerwartet, sind bis zu 25 Wörter lang, und wer sie übersieht, verliert vielleicht ein Tier. Für immer stehen bleiben sollen sie nach dem Wunsch des Nutzers nicht; danach liegt der volle Text im Menü „Modus“ und lässt sich noch einmal zeigen.
- **Verblasst ist nicht geschlossen.** Der Vorrat merkt sich `seen`: Der Hinweis kommt auch nach dem Neuladen nicht wieder, das Tier behält aber seinen Vorrang vor stumm aufgehobenen.
- **Das Menü rechnet beim Öffnen nach**, was sich noch tun lässt (`App.offers`), statt Hinweise zu sammeln. So kann nichts Veraltetes darin stehen.
- **Bilder über `PortraitStudio`, eins nach dem anderen, nur Sichtbares.** Bis dahin steht das Symbol der Kopf-Art da. Kontext und Worker gibt es nur, solange etwas Sichtbares fehlt.
- **Bilder in IndexedDB, nicht im localStorage.** Beide haben getrennte Grenzen, das Tier verdrängt also nie ein Bild und umgekehrt. Der Schlüssel enthält den Build, weil sich Modelle ändern; alte Bilder werden beim Öffnen gelöscht. Ohne Datenbank gelten die Bilder bis zum Schließen.
- **Shader im Hintergrund.** Langsam sind nur Kontext und Shader des ersten Bildes. `PortraitStudio` trennt beide Schritte und nutzt `compileAsync`.

## Messwerte

Sandbox, „Performance“, 1280 × 800, 30 verschiedene Tiere, davon 7 sichtbar:

| Messung | Wert |
|---|---|
| Klick bis Menü steht | 9 ms (erstes Mal), 4 ms danach; mit sechsfach gebremstem Prozessor 57 und 32 ms |
| Alle 7 Bilder, erstes Mal | 1,2 s; 1,5 s gebremst |
| Längste Pause der Hauptansicht | 176 ms einmalig je Browser (vorher ohne getrennte Schritte 287 ms), beim Weiterblättern 19 ms |
| Je weiteres Bild auf dem Hauptstrang | rund 3 ms, achtfach gebremst rund 25 ms |
| Zweites Öffnen, Öffnen nach dem Neuladen | kein Bild neu gezeichnet |
| localStorage | unverändert 27 KB für 30 Tiere |

## Risks / Trade-offs

- [Auf dem Fire-Tablet ist das erste Bild nicht gemessen] → Prüfpunkt; die Pause fällt einmal an und liegt im Öffnen eines Menüs.
- [Ein Punkt am Knopf ist nur eine Farbe] → Er ist Zugabe, das Menü selbst beschreibt alles in Worten.
- [Auf kleinen Bildschirmen stehen im Modus „Skelett“ nur Symbole] → Namen bleiben für Hilfsmittel; Prüfpunkt mit einem Kind.
