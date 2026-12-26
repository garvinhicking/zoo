## MODIFIED Requirements

### Requirement: Aufbau der Anwendung
Neue Funktionen MUST sich in die bestehende Aufteilung einfügen, in der Kernlogik ohne Browser testbar bleibt.

#### Scenario: Orientierung im Code
- **WHEN** eine Funktion erweitert wird
- **THEN** gilt diese Zuständigkeit:

| Ort | Aufgabe |
|---|---|
| `src/catalog/` | Alle Arten als Daten. `species.ts` und `newcomers.ts` beschreiben sie mit den Bauformen aus `build/`, `recipe.ts` setzt jede Beschreibung zusammen; `surfaces.ts` hält Farben, Muster und Oberflächenarten; `types.ts` alle Datentypen, Körperstellen (`SLOT_IDS`) und Formänderungen (`Shaping`); `pose.ts` Gelenke, Grenzen und Gewichte einer Haltung |
| `src/skeleton/` | `build.ts` setzt aus Auswahl und Formänderung ein Skelett zusammen (Knochen, Formen, Details, Ansatzpunkte, Haltung); `frame.ts` rechnet Teil- in Weltkoordinaten um; `joints.ts` Gelenke der Beine; `handles.ts` Griffe und Knochenlinien des Modus „Skelett“, `ends.ts` Ende eines Knochens |
| `src/mesh/` | Distanzfeld (`field.ts`), Vermaschung (`surfaceNets.ts`), Farben, Details, weiches Gewebe (`tissue.ts`), CPU-Referenz der Verformung (`deform.ts`), Detailstufen (`quality.ts`) |
| `src/worker/` | Berechnung eines Tieres abseits der Oberfläche; `meshBuilder.ts` hält nur den neuesten Auftrag |
| `src/animation/` | `motion.ts` Bewegungsarten, Zustand und Übergänge, `gait.ts` Schrittfolgen, `figure.ts` was jede Bewegungsart vom Körper will, `poser.ts` Gelenkwinkel mit inverser Kinematik, `softBody.ts` Muskeln und Federn, `posture.ts` überträgt eine Haltung auf die Knochen, `heft.ts` Gewichte, `fit.ts` prüft und begrenzt Haltungen, `reach.ts` inverse Kinematik für Griffe |
| `src/scenery/` | Umgebung ohne Browser: Auswahl (`scenery.ts`), Licht (`atmosphere.ts`), Bodenhöhe, Sohlen und Wasserlinie (`terrain.ts`), Landschaften als Dreieckslisten (`landscapes.ts`, `builder.ts`), Himmel und Niederschlag. `placement.ts` enthält Shader und CPU-Fassung derselben Verschiebung |
| `src/render/` | Three.js-Bühne (`stage.ts`, auch ohne Seite für Einzelbilder), Bilder der Übersicht (`portraits.ts`), Materialien, weiche Haut und Muster im Shader, Umgebung (`surroundings.ts`), schlichte Wiese für Messung und Übersicht (`ground.ts`), 2D-Profilbild ohne GPU (`profile.ts`, Hintergrund in `flatScenery.ts`) |
| `src/view/` | Kamera, Fokus, Gesten, Verdeckung, Feenstaub; `posed.ts` das Tier in seiner Haltung, `declutter.ts` Ausdünnen enger Punkte |
| `src/save/` | Speicherformat ohne Browser: `animal.ts` ein Tier schreiben und nachsichtig lesen, `library.ts` Liste „Meine Tiere“ und zuletzt gebautes Tier, `stash.ts` ersetzte und gelöschte Tiere. Fremde Daten immer über `readAnimal` einlesen |
| `src/share/` | Text verpacken (`code.ts`), QR-Codes (`qr.ts`), Tiere als Link kodieren und streng lesen (`animalLink.ts`) |
| `src/pictures/` | Vorab erzeugte Bilder der Teileauswahl: `sheets/*.webp` mit Fingerabdrücken in `sheets/index.json`, Zuordnung von Körperstelle und Art zur Zelle in `cells.ts` |
| `src/app/` | Bedienoberfläche, Zustand (`app.ts`), „Meine Tiere“ (`savedPanel.ts`), Bilder der Auswahl (`partPictures.ts`), Teilen (`sharePanel.ts`), „Umgebung“ (`sceneryPanel.ts`), Modus „Skelett“ (`skeletonEditor.ts`), Bewegungsarten (`motionPanel.ts`), Zurück-Taste (`trail.ts`), Geräteerkennung, Testbericht, Übersicht aller Modelle (`gallery.ts`; Reihenfolgen als Daten in `speciesOrder.ts`, Abarbeitung in `renderQueue.ts`) |

## ADDED Requirements

### Requirement: Regeln für neue Arten und dünne Formen
Das Projektwissen MUST festhalten, wie neue Arten entstehen und wie Formen gebaut werden, die feiner sind als das Raster.

#### Scenario: Art ergänzen
- **WHEN** eine Art hinzukommt
- **THEN** sind diese Stellen zu ergänzen: `SPECIES_IDS` am Ende, `newcomers.ts`, `EXTRAS`, `SPECIES_CODES` (samt Liste und neuem Link in `tests/animalLink.test.ts`), `QUALITY_ORDER`, Artentabelle über `catalog.mjs`, Listen in `tests/gallery.test.ts`, `NOSELESS` in `pictures/views.ts` bei Nasenlöchern ohne eigene Nase, Bilder über `pictures.mjs`. Springt sie mit beiden Hinterbeinen, auch `JUMPERS` in `figure.ts`

#### Scenario: Feine Formen bauen
- **WHEN** ein Teil dünner als etwa 24 cm sein soll
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Dünne Beine | Stile `stilt`, `insect` und `claw`: `LegEnd.slim` legt nur die Hüfte ins Feld, alles darunter sind `limb`-Details. Fremde Füße wandelt `attachFoot` mit `asLimb` und `asPost` um. Ein Fuß hat dort keine Formen; wer Formen eines Fußes sucht, muss Details mitnehmen (`focusOn`) |
| Verlorene Inseln | Das Feld muss ein Stück bleiben (`mesh falls apart`). Ein Fuß im Feld unter einem dünnen Bein wäre eine Insel |
| Sehr kurze Beine | Beine unter etwa 0,4 Beinlängen halten in wilden Mischungen ihre Füße nicht immer am Boden (Krokodil, Hummer); `PoseCheck.fits({})` über `manySelections` zeigt die Quote |
| Stelzen | Fußgelenk nicht tiefer als bei -0,86, sonst gilt der Fuß als ganz nachgiebig (`Sole.give`) und schwebt auf Steinen; längere Beine als 1,12 tauchen beim Fallen in den Boden |
| Boden | `buildDetails` schneidet Details am Fußknochen und Strähnen am Boden ab wie das Feld |
| Gebogener Hals | `HeadDef.neckCurve`: drei Wege [hoch, vor] in Metern. Haare am Hals folgen den Kapseln der Knochen `neck` und `nape` |
| Augen auf Stielen | `EyeDef.stalk`, Facettenaugen mit `plain` |
| Schnabel und Maul | Das Maul schneidet einen Keil ab dem Scharnier durch den ganzen Kopf. Bei breiten Gesichtern (Eule) gehört der Ansatz `mouth` deshalb vor die Haut. Feine Schnäbel sind Details (`slimBeak`, `bentBeak`), sonst werden sie in „Performance“ zum Entenschnabel |
| Maul ohne Kiefer | `palps` hat weder `jaw` noch `bed`; `skeleton.jaw` ist dann `null` und `canCarry` verneint die Zunge |
| Bemalte Flächen | Farbzellen nebeneinander statt aufeinander legen, Flecken 6 mm abheben. `sheet` hat zwei Seiten am selben Ort |
| Hohe Flügel | Stehen gefaltete Flügel höher als gebaut, braucht `fold` den Eintrag `tall`, sonst schneidet die Kamera sie ab. `photo.mjs` und `herd.sh` messen nur Formen: dort `ZOOM=0.6` |
| Stacheln | Haare mit `soft: 0.02`, `droop: 0` und kleinem `stout`. Mit `soft: 0` erkennen Tests die einzelnen Strähnen nicht |
| `limb` mit `flat` | Bei liegenden Gliedern vergleicht `flat` die Höhe mit der Breite: unter 1 ist flach, über 1 hochkant |
| Verborgene Teile | `pictures.mjs` bricht ohne Ergebnis ab, wenn ein Teil in seinem Bild nicht zu sehen ist, etwa eine Zunge in einem geschlossenen Schnabel |
| Zufall in Tests | Weitere Arten verschieben gemeinsame Zufallsfolgen. Tests mit fester Grenze setzen ihren Startwert selbst |
