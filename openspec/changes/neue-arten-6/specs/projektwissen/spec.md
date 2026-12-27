## ADDED Requirements

### Requirement: Regeln aus der sechsten bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Truthahn, Tukan, Schnabeltier, Axolotl, Walross, Ameisenbär, Gürteltier und Stinktier entstanden sind.

#### Scenario: Bauformen der sechsten Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `fanTail` und `wattles` (`build/turkeys.ts`), `toucanBeak` (`build/toucans.ts`), `leatherBill` (`build/platypuses.ts`), `gills`, `backSeam` und `finTail` (`build/axolotls.ts`), `longTusks` (`build/walruses.ts`), `tubeMuzzle` (`build/anteaters.ts`) und `shellBands` (`build/armadillos.ts`); `paddleTail` kennt `thick` und `scales`

#### Scenario: Zeichnung auf Fell
- **WHEN** ein Streifen, eine Blesse oder ein Latz auf Fell liegen soll
- **THEN** wird er als Form (Kapsel oder Ellipsoid) knapp unter der Haut gebaut, mit einer Oberfläche mit kleinem `fade` (0,06 bis 0,08); die Form färbt die Haut, wo sie ihr nahe kommt, und steht nirgends ab (Rückenstreifen und Blesse des Stinktiers, Kehle des Tukans, Schulterstreifen des Ameisenbären); im groben Gitter wird eine kleine Farbfläche größer (Augenring des Tukans)

#### Scenario: Mund aus Details
- **WHEN** ein Schnabel oder eine Schnauze fast ganz aus Details besteht
- **THEN** braucht der Kieferknochen trotzdem eine Form aus Haut, sonst hat das Tier keinen Punkt für Gesichtshaare und Zunge (`spotsOf`, Test „every place has its own point“); sie darf verborgen in der Wurzel liegen (`tubeMuzzle`)

#### Scenario: Haut weit vor dem Kopf
- **WHEN** eine kleine Form aus Haut weit vom Rest der Haut entfernt sitzt, wie eine Nase an der Spitze einer Röhre aus Details
- **THEN** ist sie eine eigene Insel und fehlt im Netz; sie wird als Detail gebaut (`ball`), die Nase der Art besteht dann nur aus Nasenlöchern und steht in `NOSELESS` (`tools/agent/pictures/views.ts`)

#### Scenario: Zunge im geschlossenen Schnabel
- **WHEN** die Hälften eines Schnabels geschlossene Details sind und die Zunge nie heraustritt
- **THEN** bekommt die Art keine eigene Zunge (`toucan: {}` in `arrivalExtras.ts`), sonst scheitert `pictures.mjs` mit „the part is hidden“; das `bed` bleibt, denn jeder Mund mit Kiefer hat einen Punkt für die Zunge (`spotsOf`, Test „every place has its own point“)

#### Scenario: Potenzen in Bauformen
- **WHEN** eine Bauform einen Verlauf mit `t ** n` rechnet und `t` für eine Kappe knapp unter null liegt
- **THEN** entsteht `NaN`, das Detail fehlt stillschweigend und kein alter Test bemerkt es; der Wert wird mit `Math.max(0, t)` begrenzt, und der Test jeder neuen Gruppe prüft alle Punkte beider Modi auf endliche Zahlen

#### Scenario: Kiemen und andere Zierde am Kopf
- **WHEN** eine Zierde am Kopf von jedem Tier getragen werden soll
- **THEN** wird sie als Ohr gebaut (Kiemen des Axolotls: Knochen `base` und `tip`, Stiele als `limb`, Fransen als `sheet`); weil das Ohr dann keine Form aus Haut hat, zeigt sein Teilebild den ganzen Kopf

#### Scenario: Sohle über zwei Steinen
- **WHEN** eine große Sohle zwei Trittsteine überbrückt
- **THEN** hebt `restOn` (`src/scenery/terrain.ts`) ihre Mitte über den höchsten Boden unter ihr, weil die Neigung aus Mittelwerten kommt (Eisbärfuß: 0,264 m, Grenze im Test 0,26); eine erprobte Behebung verringert die Neigung, ändert aber die Prüfsummen in `tests/fixtures/poses.json` und ist deshalb offen

#### Scenario: Engpässe mit 98 Arten
- **WHEN** weitere Arten geplant werden
- **THEN** gilt als Stand: die Teilebilder der Gruppe liegen in `src/pictures/sheets/arrivals6/` (19 Bilddateien, rund 184 KB); am nächsten an der Grenze von 15.000 Dreiecken liegen aus dieser Gruppe Ameisenbär (11.416) und Gürteltier (9.704); `tools/agent/crowd.mjs` hält noch 14 freie Namen für künftige Arten; die Bilder eines Fensters von 21 Arten liegen bei Füßen, Kopf und Augen über 250 KB (`tests/pictures.test.ts`), und 29 von 400 zufälligen Kartoffel-Plänen mit 60 Teilen verschieben beim Runden ein Teil um mehr als 0,05 (`tests/potatoShare.test.ts`, vor dem Change 36 von 400)
