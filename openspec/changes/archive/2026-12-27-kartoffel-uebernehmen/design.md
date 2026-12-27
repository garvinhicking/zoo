# Entwurf

## Context

Ein Wesen der Werkstatt ist ein Bauplan (`PotatoPlan`) aus beliebig vielen Teilen; ein Tier ist eine Auswahl mit festen Plätzen. Skelett-Editor, Squishy, Fimo, Punkte und Teileauswahl kannten bisher nur das Tier. Die Werkstatt hatte schon ein „Ausprobieren“, in dem das Wesen mit den Bewegungen, der Umgebung, 2D und Pause der Tiere läuft.

## Goals / Non-Goals

- Ziel: Ein übernommenes Wesen lässt sich wie ein Tier bearbeiten, ohne dass Tiere sich ändern.
- Ziel: Editor, Squishy, Fimo und Bühne sprechen über eine gemeinsame Sicht mit Tier oder Wesen.
- Kein Ziel: Paaren von Wesen; Länge und Breite getrennt je Teil; neue Teile im normalen Modus anstecken (das bleibt Sache der Werkstatt).

## Decisions

1. **Dritter Zustand statt zweiter Welt.** „Im normalen Modus stehen“ ist ein Zustand des Moduls `Potato` (`standing`, schließt `trying` ein). Bewegungen, Umgebung, 2D, Pause und Bildrate kommen so unverändert vom Ausprobieren. Das Tier bleibt dahinter gebaut, wie schon bei offener Werkstatt. Alternative, das Wesen in eine `Selection` zu pressen, scheitert an zehn Beinen.
2. **Zusätze im Bauplan.** `pose`, `weights` und `kneading` sind optionale Felder von `PotatoPlan`. Schlüssel sind Kennungen der gebauten Stücke (`Piece.id`: Kennung des Teils, bei gespiegelten Kopien `~` und die Seitenfolge) plus Name des Gelenks (Knochenname des Spenders, `core`, `step`, `shift`). Damit gehen sie ohne weiteres Zutun durch Verlauf, Speicher, Ablage und Text. `prunePlan` wirft weg, was zu keinem Stück mehr gehört; `attachParts` und `compactPlan` benennen mit um.
3. **Gemeinsame Sicht.** `EditRig` (`src/app/editRig.ts`) gibt dem Editor Griffe, Linien, Löser, bisherige Haltung und Knete; `animalRig` und `creatureRig` bauen sie. `Guest.touch` (`GuestTouch`) gibt der Bühne Squishy, Kneter, Schrittweite und Punkte des Gastes. `CreatureParts` hält Punkte und füllt die vorhandene Leiste `#part`.
4. **Griffe aus dem Bauplan.** `potatoHandles`: am Bauch „Körper“ (verschieben) und „Neigung“; an starren Teilen ihr Kern; an tragenden Beinen der Fuß (versetzt den Tritt, `step`); an hängenden Beinen Ober- und Unterteil; an jedem freien Ende sonst eine Kette von höchstens vier Knochen. `PotatoSolver` löst mit gedämpften kleinsten Quadraten.
5. **Gewichte** ändern Masse (Faktor 2^(w/2)) und Trägheit eines Stücks im vorhandenen Gang; der Schwerpunkt wandert, das Wesen neigt sich oder kippt wie sonst auch.
6. **Squishy** über `SquishBody`: `potatoBody` beschreibt das Wesen so, wie `bodyOf` das Tier, mit `loose: true`, weil ein Wesen keine festen vier Beine hat.
7. **Knete** je Stück in einer Box mit eigenen Achsen (`PartBox.axes`), damit sie Umstecken und Drehen mitmacht. `buildPotato` knetet als letzten Schritt; der Kneter am Finger rechnet mit denselben Funktionen.
8. **Link.** Drei neue Blöcke in Abschnitt 12 (`pose`, `weights`, `kneading`), eigenes Format 1, Stück als Platz des Teils plus Seitenfolge. Unbekannte oder beschädigte Blöcke werden übersprungen. `JOINT_NAMES` wird nur verlängert.
9. **Ablage.** Beim Übernehmen kommt das Tier in die vorhandene Ablage, wenn es weder natürlich noch gespeichert ist (solche sind einen Tipp entfernt, wie bisher). Die Liste zählt es bei offenem Wesen als fehlend, damit „Zurückholen“ erscheint.
10. **Eine Größe.** Der Bauplan kennt je Teil nur `scale`; die Leiste zeigt deshalb einen Regler „Größe“ (40 bis 250 %).
11. **Kamera.** Im normalen Modus misst `fit` die wirklich gestellten Knochen, weil sehr ungleiche Beine das Wesen aufrichten.

## Risks / Trade-offs

- Wesen haben keine Prüfung der „weitesten Haltung“ wie Tiere; Gelenke sind nur begrenzt (80°, Tritt 45 cm, Verschieben 60 cm).
- Punkte von Wesen haben keinen Verdeckungstest; das Entzerren bevorzugt die nächsten.
- Nach Kneten von Hand ist die gesteckte Haut veraltet und wird beim Weg in die Werkstatt neu gebaut.
