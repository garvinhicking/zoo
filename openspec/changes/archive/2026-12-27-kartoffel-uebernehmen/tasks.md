## 1. Daten

- [x] 1.1 `pose`, `weights`, `kneading` im Bauplan; Prüfen, Aufräumen, Umbenennen (`src/potato/posture.ts`, `plan.ts`, `compact.ts`, `foreign.ts`)
- [x] 1.2 Blöcke im Link, Kürzen der Knete für den QR-Code, Text (`potatoLink.ts`, `potatoText.ts`, `sharePanel.ts`)

## 2. Bewegung und Haut

- [x] 2.1 Haltung und Gewichte im `PotatoPoser`, in allen Bewegungen
- [x] 2.2 Griffe, Linien und Löser (`handles.ts`)
- [x] 2.3 Squishy für Wesen (`rubber.ts`, `SquishBody`)
- [x] 2.4 Knete je Stück im Worker und am Finger (`clay.ts`, `warp.ts`, `knead.ts`, `skin.ts`)

## 3. Bedienung

- [x] 3.1 Zustand „steht im normalen Modus“, Knöpfe „Übernehmen“ und „Werkstatt“, Neuladen (`potato.ts`, `store.ts`)
- [x] 3.2 `EditRig`, Editor und Fimo darüber (`editRig.ts`, `skeletonEditor.ts`, `fimo.ts`)
- [x] 3.3 Punkte und Teileauswahl (`creatureParts.ts`)
- [x] 3.4 Einbau in `app.ts`: Ablage, Modusmenü, Paaren, Laden dort, wo man ist

## 4. Prüfen

- [x] 4.1 Unit-Tests `tests/potatoPosture.test.ts`, Ergänzung `tests/potatoShare.test.ts`
- [x] 4.2 `tools/agent/takeover.mjs` mit Fingern, neun Wesen, sechs Formate
- [x] 4.3 Teil im Smoke-Test, `tools/agent/check.sh`
- [x] 4.4 Entscheidungen, Prüfpunkte, Projektwissen
