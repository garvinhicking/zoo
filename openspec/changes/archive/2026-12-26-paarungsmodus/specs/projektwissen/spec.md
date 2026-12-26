## ADDED Requirements

### Requirement: Regeln für den Paarungsmodus und den Stammbaum
Das Projektwissen MUST festhalten, wie Paarung, Stammbaum und Spielmodi gebaut sind und was Änderungen dabei beachten.

#### Scenario: Regeln nachschlagen
- **WHEN** ein Change Spielmodi, Speicher, Links, Bühne oder Körperstellen ändert
- **THEN** gelten diese Regeln:

| Thema | Regel |
|---|---|
| Neuer Spielmodus | Eintrag in `GAME_MODES` (`src/app/modes.ts`) und ein Fall in `App.chooseMode`. Eigene Leisten in `App.inset`, `syncControls` und `blockBackground` berücksichtigen, Offenes in `openThings` und `closeTop` |
| Aufteilung | `src/breeding/` Mischung, Namen, Zustand des Paares ohne Browser; `src/app/breeding.ts` Ablauf und Bedienung; `src/render/couple.ts` zwei Tiere auf der Bühne; `src/view/coupleView.ts` ihre Ansicht; `src/app/familyTree.ts` Stammbaum |
| Wem die Bühne gehört | `Breeding.holdsStage`: Dann zeigt `Stage` ein `Couple`, `App.build` ruht, und `requestBuild` und `showBuild` tun nichts am gezeigten Tier. `App.whole` liefert die Gesamtansicht für beide Fälle |
| Fertiges Netz zeigen | `App.present` setzt Tier und Netz zusammen auf die Bühne, `showAnimal` lässt es erst berechnen und beendet die Paarung |
| Gedrehtes Tier | Verschiebungen der weichen Haut stehen in Weltrichtungen; `AnimalBones` dreht sie nur für eine halbe Drehung mit. Andere Drehungen brauchen dort eine Matrix |
| Eltern eines Tieres | `parents` mit zwei Schlüsseln in `CurrentAnimal`, `SavedAnimal` und jedem Eintrag im Speicher. Wer ein Tier weiterreicht, reicht sie mit |
| Vorfahren | Nur über `Ancestry`: `add` macht aus einem Baum Schlüssel, `keep` schreibt sie, bevor das Tier selbst gespeichert wird, `family` liest den Baum. Ein neuer Speicherplatz mit Tieren muss in `Ancestry.others`, sonst wird sein Stammbaum aufgeräumt |
| Neue Körperstelle | Einer Einheit in `unitsOf` (`src/breeding/mix.ts`) zuordnen; ohne Eintrag käme sie immer von Tier 1. `inheritedParts` und Links übernehmen sie von selbst |
| Neue Angabe je Tier | Auch in `breed` mischen |
| Farben mischen | `MIXES`, `loadMix`, das gesperrte Feld in `index.html`, Abschnitt 10 (`colors`) im Link und ein Feld `colors` in `StoredAnimal` sind vorgesehen |
| Größe des QR-Codes | `EASY_VERSION` 16 (81 Module). `isEasyToScan` rechnet die Länge, `familyUrl` kürzt. Bei anderer Version `EASY_BYTES` nach der QR-Norm mitändern, der Test vergleicht beide. Alte Versionen lesen höchstens 4096 Zeichen |
| Mehrere Netze nacheinander | `MeshClient` beantwortet jeden Auftrag, `MeshBuilder` nur den neuesten |
| Verborgene Leiste | Die Kamera misst mit `offsetLeft`, wie viel die Symbolleiste verdeckt. Mit `display: none` ist das 0 und die Kamera rückt ins Unendliche; deshalb `visibility` |
| Prüfen | `tests/breeding.test.ts`, `tests/family.test.ts`, `node tests/smoke.mjs breeding`, `bars.mjs breeding born` mit sehr langen Namen |
