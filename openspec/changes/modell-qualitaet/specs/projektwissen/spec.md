## ADDED Requirements

### Requirement: Regeln für Flügel, Flossen und gefaltete Beine
Das Projektwissen MUST die Bauweise von Flügeln, Flossen, Fischkörpern und gefalteten Beinen und ihre Fallstricke festhalten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Flügel, Flossen, Schnäbel, Mäuler oder Beine baut oder ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Flügel | `src/catalog/build/wings.ts`. Gebaut wird der linke Flügel flach ausgebreitet (x Spannweite, z nach vorn) in Dritteln an den Knochen `arm`, `hand`, `tip`. `fold` am Teil nennt je Knochen die Drehungen (`x` quer, `y` in der Flügelebene, `z` um die Flügeltiefe), mit denen er am Körper liegt; `fit` ist der Winkel, um den der Poser den Arm weniger hängen lässt, wenn ein Körper im Weg ist (`wingRoom`) |
| Ruhehaltung der Flügel | `wings(..., rest)`: `tucked` hängt in drei Lagen an der Flanke (Vögel), `raised` steht halb geschlossen über dem Rücken (Drache, Pegasus, Greif): Arm um die Flügeltiefe nach oben (`z`), dann nach hinten gekippt (`x`), Hand und Spitze schließen in der Flügelebene (`y`). So hängen Federn und Flughaut nach unten und der Flügel bleibt außerhalb des Körpers. Eine flach an die Flanke gelegte Flughaut wirkt wie eine Platte, in Lagen gefaltete Federn wie Lamellen |
| Falten | `Figure.spread` (0 gefaltet, 1 offen) wird je Bewegung gemischt. Ohne `fold` bleibt ein Flügel offen. Ein von Hand gedrehter Flügel öffnet sich linear über 40° Drehung, sonst hätte seine Spitze keinen Hebel; ein weicher Verlauf oder andere Winkel lassen den Löser der Haltung nicht ankommen (`tests/posture.test.ts`) |
| Flügelrahmen | Ursprung knapp unter der Haut der Flanke (`skinOf`), geneigt wie der Rumpf (`pitch`). Kamera-Fokus und Tests messen den gefalteten Flügel, nicht den gebauten |
| Federn | Federn sind `sheet`-Streifen (`feather`), Deckfedern eine Fläche. Schwungfedern fächern je Drittel nur wenige Grad (`fanAt`, `FAN`), damit der Fächer beim Falten schließt. Das Gefieder nutzt den Schuppenkanal der Hauttextur, gestreckt und schräg nach hinten unten gelegt (`lying` im Shader); gleichmäßig skaliert wirkt es wie Fischschuppen, zu fein wie Gewebe |
| Flughaut | Je Drittel eine Fläche und ein Finger, so wenig Dreiecke wie möglich: Die zotteligste Mischung mit Drachenflügeln liegt am Budget, jedes zusätzliche Dreieck nimmt ihr Haare am Schwanz |
| Flossen | `src/catalog/build/fins.ts`. Steife Flossen sind geschlossene `limb`-Blätter (`blade`, mit `widths`, `across`, `tipColor`), weiche Schleier `sheet` (`veil`). Fischschwänze (`fishTail`) haben einen Stiel im Feld und drei Knochen |
| Fischkörper | `torso({ depth, neck, tailAt })`: Körper dürfen höher als breit sein. Maße, die den Boden betreffen, deshalb mit der senkrechten Ausdehnung rechnen, nicht mit dem kleinsten Radius |
| `limb` im Beinrahmen | Beinrahmen stauchen ungleich. Ein runder Gliedabschnitt als Detail braucht `round: true`, sonst wird er zum flachen Band |
| Gefaltetes Bein | Stil `frog`: Knie seitlich neben dem Körper, nur der Oberschenkel im Feld, der Unterschenkel als rundes `limb`. Der Poser liest die seitliche Knierichtung aus der Ruhehaltung (`splay`) und erlaubt die gebaute Faltung als kürzeste Länge. Der Fußrahmen sitzt unter dem Fußgelenk (`ankleX`), `blend` des Beins gilt auch für seinen Rahmen |
| Hakenschnabel | Der Haken liegt im ausgeschnittenen Keil des Mauls und ist deshalb ein Detail (`limb`), nie eine Form im Feld |
| Breite Mäuler | `wideMouth` (Frosch) und `underMouth` (Hai) bauen den Unterkiefer als flaches Ellipsoid; `spotsOf` setzt Bart und Zunge auch daran |
| Rangfolge | `src/catalog/quality.ts` führt alle Arten von der besten zur schwächsten; `tests/gallery.test.ts` prüft, dass jede genau einmal vorkommt. Die Rangfolge ist ein Urteil aus Bildern und wird nach größeren Änderungen an Modellen durch ein unabhängiges Review neu geschrieben |
| Kniegrenze im Test | `tests/motion.test.ts` erlaubt 125° Beugung, für gefaltet gebaute Beine die eigene Ruhefaltung plus 10° |
