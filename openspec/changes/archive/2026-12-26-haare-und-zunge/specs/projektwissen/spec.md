## ADDED Requirements

### Requirement: Regeln für Haare und Zunge
Änderungen an Haaren und Zungen MUST jede Form auf jedem Körper möglich halten.

#### Scenario: Haare ändern oder ergänzen
- **WHEN** eine Haarform, Zunge oder Art geändert oder ergänzt wird
- **THEN** gilt:

| Thema | Regel |
|---|---|
| Daten | `src/catalog/extras.ts` nennt Haare und Zunge jeder Art, die Bauformen stehen in `src/catalog/build/hair.ts`. Eine Art ohne Eintrag wird dort nicht angeboten (`choicesFor`, `isBare`) |
| Wuchs | `HairDef` beschreibt nur Ort, Richtung und Länge. `src/mesh/hair.ts` schickt Strahlen aus dem Körper bis zur Haut und lässt jede Strähne von dort schrittweise am Distanzfeld entlangfallen. Nie feste Koordinaten verwenden, sie passen nur auf einen Körper |
| Richtungen | gelten für das stehende Tier mit geschlossenem Maul und hängenden Armen; `onJaw` und `onArm` rechnen sie in die gebaute Form um |
| Aussehen | Strähnen höchstens etwa ein Drittel so breit wie lang, sonst sehen sie wie Schuppen aus. Normalen folgen vor allem der Haut darunter. Die Haut an den Wurzeln bekommt die Oberfläche des Haars, das deckt Lücken ohne Dreiecke |
| Budget | `growHair` läuft zuletzt und verringert die Zahl der Strähnen, bis alles unter 15.000 Dreiecken bleibt |
| Bewegung | `SoftBody` rechnet je Region (`hairAnchors`) ein Pendel aus Schwerkraft, Ruck, Fahrtwind und Wasser und gibt den Zug in Ruhekoordinaten des Knochens weiter. Der Shader verschiebt damit vor den Knochen; `hairGuard` und der Abstand zur Haut verhindern das Eindringen. Referenz ist `pullHair` in `mesh/deform.ts` |
| Folgen | `CARRIER` nennt den Träger jeder Stelle, auch für Füße. Neue abhängige Stellen nur dort eintragen: `choosePart`, `readAnimal` und die Namensvorschläge nutzen es |
| Punkte | `src/skeleton/spots.ts` liefert die Punkte auch dort, wo nichts wächst |
| Zunge | Das Maul gibt mit `bed` den Platz vor, die Art der Zunge Form und Gewohnheit. `src/animation/tongue.ts` bestimmt, wann sie herauskommt; `Poser.showTongue` hält sie während der Auswahl draußen |
| Prüfen | `tests/hair.test.ts` lässt jede Haarform auf mehreren Körpern wachsen; `npm run test:shader` vergleicht auch bewegte Haare. Zungen zeigt `PART=tongue STEP=0.35 node tools/agent/moves.mjs …` |

## MODIFIED Requirements

### Requirement: Regeln für Shader
Änderungen an der Darstellung MUST in beiden Modi, im Schattenwurf und im 2D-Bild übereinstimmen.

#### Scenario: Weiche Haut und Muster
- **WHEN** Verformung, Haare oder Muster geändert werden
- **THEN** werden Shader (`render/softSkin.ts`, `render/pattern.ts`) und Referenz (`mesh/deform.ts`, `patternAt`) gemeinsam geändert und `npm run test:shader` besteht

#### Scenario: Daten je Tier
- **WHEN** ein Shader Werte braucht, die je Tier verschieden sind
- **THEN** stehen sie in den ersten Matrizen der Knochentextur (`AnimalBones`), weil Tiere sich Materialien teilen; ein Material nutzt höchstens 16 Vertex-Attribute. Derzeit: Haut in High Quality 15, Details mit Haaren dort 12, das gemeinsame Mesh in „Performance“ 13. Haare gibt es deshalb nur im Material ohne `FINE_TISSUE`

### Requirement: Speicherformat erweitern
Jede Änderung an den Angaben eines Tieres MUST bereits gespeicherte Tiere lesbar halten.

#### Scenario: Neue Angabe je Tier
- **WHEN** ein Change Umgebung, Bewegungsart, Gelenkhaltung, Gewichte oder Ähnliches je Tier einführt
- **THEN** bekommt `StoredAnimal` ein optionales Feld, `readAnimal` prüft es einzeln und ersetzt Fehlendes durch natürliche Werte, `ANIMAL_VERSION` bleibt gleich und ein Test in `tests/save.test.ts` liest ein Tier ohne das Feld

#### Scenario: Neue Körperstelle
- **WHEN** `SLOT_IDS` wächst
- **THEN** legt `readAnimal` fest, welche Art alte Tiere dort bekommen, über den Eintrag in `CARRIER`, wie den Fuß die Art seines Beins und die Mähne die des Kopfes; ohne eigene Regel gilt die häufigste Art des Tieres

#### Scenario: Unverträgliche Änderung
- **WHEN** alter Code die neuen Daten falsch verstehen würde
- **THEN** steigt `ANIMAL_VERSION` und `readAnimal` wandelt ältere Versionen um

#### Scenario: Entfernte oder umbenannte Art
- **WHEN** eine Art aus `SPECIES_IDS` verschwindet
- **THEN** wird ihr alter Name beim Lesen auf den neuen abgebildet, weil sie sonst als unbekannt ersetzt wird

### Requirement: Bekannte Fallstricke
Der Agent MUST die folgenden Erfahrungen berücksichtigen.

#### Scenario: Umgebung
- **WHEN** in der Sandbox gearbeitet wird
- **THEN** gilt:

| Thema | Erfahrung |
|---|---|
| Browser | Chromium unter `/usr/bin/chromium`, WebGL nur mit `--use-gl=angle --use-angle=gl-egl` (Mesa); Bildraten sind hier ohne Aussage |
| Veröffentlichen | GitHub Pages braucht nach `exit 0` noch ein bis drei Minuten |
| Button-Namen | „OK“ steckt auch in „Krokodil“, „Tiere“ in „Meine Tiere“: in Browser-Tests `exact: true` verwenden |
| Startzustand | Nach dem Neuladen erscheint das letzte Tier, nicht der Elefant; Browser-Tests mit `open()` beginnen mit leerem Speicher. Auch die Bewegungsart bleibt erhalten |
| Adresse | `#modelle` öffnet die Übersicht und legt einen Eintrag im Verlauf an, damit die Zurück-Taste sie schließt. Andere Angaben in der Adresse müssen sich damit in `gallery.ts` vertragen: Schließen ohne eigenen Eintrag entfernt den ganzen Teil nach `#`. `#tier1-…` ist ein geteiltes Tier: `App.openLink` liest es beim Start und bei `hashchange` und entfernt es sofort aus der Adresse |
| Bildschleife | `App.startLoop()` startet sie, `frame()` beendet sie bei Pause und offener Übersicht; nie selbst `requestAnimationFrame(frame)` aufrufen |
| WebGL-Bild kopieren | `drawImage` direkt nach `render` ohne `await` dazwischen, sonst ist das Bild leer |
| Heimnetz | Über einfaches HTTP fehlen `crypto.randomUUID` und `navigator.clipboard` |
| Fire-Tablet | Fire HD 10 von 2021, rechnet etwa zehnmal langsamer als die Sandbox; „Performance“ schafft 16 Tiere mit 30 FPS (Stand Build 13), „High Quality“ rund 22 FPS (Build 21) |
| Umgebung in Bildern | `photo.mjs`, `herd.sh` und `ui.mjs` nehmen sie als `ort,zeit,wolken,wetter,himmel` (letztes Feld eines Auftrags, `SCENE=` oder `scene=`); Bewegung ist jede Kennung aus `MOTIONS`, `pause` zeigt das 2D-Bild, `TRAVEL=` verschiebt den Boden |
| Erstes 2D-Bild | Kostet in der Sandbox einmalig rund eine Sekunde für die Grafik des Browsers, danach etwa 0,1 s; Browser-Tests müssen auf das Bild warten statt feste Zeiten anzunehmen |
| Radio-Knöpfe in Tests | `check()` klickt nicht, wenn die Bewegungsart schon gewählt ist; eine Pause beendet „Weiter“ |
| High Quality in Bildern | Viele Bilder in kurzer Folge stauen sich in der Sandbox; wenige Aufträge und wenig `LEAD` nehmen |
| QR-Codes prüfen | `uv run --no-project --with opencv-python-headless --with zxing-cpp python …` auf Screenshots. OpenCV scheitert ab etwa 69 Modulen je Seite öfter, ZXing nicht. Ungleich große Module stören, deshalb rundet `SharePanel.fit` auf ganze Bildpunkte |
| Nahaufnahme eines Fußes | `photo.mjs` nimmt als Zoom auch eine Körperstelle wie `footFrontLeft`; `moves.mjs` und `photo.mjs` kennen Umgebungen nur unter den Kennungen aus `BACKDROPS`, zum Beispiel `underwater` |
| Tempo des Distanzfelds | Formen des Skeletts immer über `capsule` oder `placeShape` erzeugen. Schon ein weiteres Objektliteral mit denselben Feldern machte die Vermaschung 40 % langsamer (mehr als vier Objekttypen in `shapeDistance`). Nach Änderungen am Skelett die Zeit von `meshCreature` mit dem alten Stand vergleichen, Kopie des alten `src/` außerhalb des Projekts genügt |
| Zufällige Mischungen in Tests | `manySelections` ändert sich, sobald `SLOT_IDS` wächst. Knappe Grenzwerte können dann an einer neuen Mischung scheitern, ohne dass etwas kaputt ist |
| Namen in der Teileliste | „Schwanz“ steckt auch in „Schwanzhaare“, „Augen“ in „Augenbrauen“: in Browser-Tests `/^Schwanz\b/` |
| Eigene Messungen | `console.log` erscheint nicht in der Ausgabe von Vitest; eigene Messungen als `*.test.ts` außerhalb des Projekts schreiben ihr Ergebnis in eine Datei (`npx vitest run --root / --dir <Ordner>`) |
| Python-Bilder | `uv run --no-project --with pillow python …` |
