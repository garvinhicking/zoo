# Design: Modelle nach Qualität ordnen und die schwächsten verbessern

## Context

Das Review (`review.md`) nennt als schwächste Arten Goldfisch, Hai, Frosch, Pinguin, Delfin, Adler, Huhn, Nilpferd, Katze und Greif. Ihre Schwächen hatten gemeinsame Ursachen in den Bauformen: Flügel waren ein starres, immer ausgebreitetes Blatt, Flossen und Fischschwänze dünne Lappen an einem Säugetierrumpf, Schnäbel und Mäuler Varianten der Hundeschnauze, der Frosch stand auf gestreckten Beinen.

## Goals / Non-Goals

- Ziel: Jede der zehn Arten ist in Seitenansicht, schräg von vorn und am Kopf sofort erkennbar, in beiden Render-Modi.
- Ziel: Alle Teile bleiben frei tauschbar, alle Bewegungen, Haltungen, Speicherstände und Links bleiben gültig, Budget und Rechenzeit bleiben gleich.
- Kein Ziel: fremde Modelle oder Texturen, neue Körperstellen, ein neues Speicherformat.

## Decisions

- **Flügel als eigene Bauform (`build/wings.ts`).** Flach ausgebreitet gebaut, in Dritteln an drei Knochen, Federn als gestufte Streifen, Flughaut mit Fingern, Flossenflügel als geschlossenes Blatt. `fold` beschreibt die Faltung; `Figure.spread` blendet je Bewegung zwischen gefaltet und offen. Alternative „zwei getrennte Modelle für offen und gefaltet“ verworfen: doppelte Dreiecke und ein Sprung beim Wechsel.
- **Zwei Ruhehaltungen.** Nach dem Review der ersten Fassung (flache Platte beim Drachen, Lamellen beim Pegasus) stehen die Flügel von Drache, Pegasus und Greif halb geschlossen über dem Rücken (`rest: 'raised'`); Vögel behalten die anliegende Faltung. Die Flughaut bekam einen schmaleren Umriss, gebogte Ränder und dunkle Finger.
- **Gefieder.** Längliche, schräg liegende Federn im Shader statt gleichmäßiger Schuppen; `STYLE` der Teilebilder dafür auf 3.
- **Faltung passt sich dem Körper an.** `wingRoom` prüft einmal je Tier, ob die äußeren Punkte des gefalteten Flügels im Körper lägen, und lässt den Arm bis `fit` Grad weniger hängen. So liegen Adlerflügel auch am Hund oder Elefanten an.
- **Von Hand gezogene Flügel öffnen sich.** Ein gefalteter Flügel hat kaum Hebel; die Drehung von Flügel und Flügelspitze nimmt die Faltung weich zurück.
- **Flossen und Fischschwänze (`build/fins.ts`).** Steife Flossen sind geschlossene Blätter mit Dicke (`limb` mit `widths`, `across`, Farbverlauf), Schleier bleiben `sheet`. Der Rumpf bekommt `depth`, `neck`, `tailAt`, damit Fischkörper hoch und schmal sein und Kopf und Schwanz in der Mittellinie sitzen können.
- **Mäuler.** Hakenschnabel mit Haken als Detail (der Keil vor dem Kiefergelenk wird ausgeschnitten), `wideMouth` für den Frosch, `underMouth` für den Hai, Schnauze mit `flare`, `lobes`, `pads`, `tusks` für Nilpferd und Katze.
- **Froschbein.** Gefaltet gebaut, Knie seitlich; der Poser liest die seitliche Knierichtung (`splay`) und die kürzeste Länge aus der Ruhehaltung. Der Unterschenkel ist ein rundes Detail, weil ein zweiter dicker Abschnitt im Feld mit dem Bauch verschmilzt.
- **Oberfläche.** Neue Art `moist` für Froschhaut; Gefieder mit größerem Muster (Maßstab 0.6 statt 1.9).
- **Rangfolge als Daten (`catalog/quality.ts`).** Eine Liste, beste zuerst; die Übersicht zeigt sie ohne Überschriften. Fehlende Arten stünden am Ende.

## Geänderte Prüfungen

- `tests/fixtures/poses.json`: Adler, Hai, Frosch und Drache neu geschrieben (gewollt neue Gestalt: gefaltete Flügel, neue Schwanzknochen, Hockstellung; nach der Nachbesserung Adler und Drache erneut). Elefant, Hund, Mensch und Giraffe sind unverändert.
- `tests/motion.test.ts`: Kniegrenze 125° gilt weiter, für gefaltet gebaute Beine die eigene Ruhefaltung plus 10°. „Landet beim Fallen“ misst Ellipsoide mit ihrer senkrechten Ausdehnung statt dem kleinsten Radius, weil der Goldfisch höher als breit ist; „sinkt nicht ein“ misst wie bisher.
- `tests/view.test.ts`: Der Fokus auf Flügel wird am gefalteten Flügel der stehenden Figur gemessen.
- `STYLE` der Bilder der Teileauswahl von 1 auf 3 (Gefieder im Shader geändert), alle Bilder neu.

## Risks / Trade-offs

- Mehr Dreiecke für Flügel (Federflügel etwa 1.100 statt 200 je Paar) → alle Arten bleiben unter 12.900 Dreiecken, die Zeit für alle 42 Netze ist unverändert (1,13 s gegen 1,16 s auf dem Entwicklungsrechner).
- Gefaltete Flügel an sehr schmalen oder sehr breiten Körpern können abstehen → `fit` begrenzt, Sichtprüfung an Mischungen.
- Die vorläufige Rangfolge stammt vom Umsetzenden → letzter Task ist eine unabhängige Neubewertung.
