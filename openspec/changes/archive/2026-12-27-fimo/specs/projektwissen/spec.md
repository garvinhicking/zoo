## ADDED Requirements

### Requirement: Regeln für die Knete
Das Projekt MUST bei der Knete (`src/clay/`) diese Regeln einhalten.

#### Scenario: Striche, keine Netze
- **WHEN** Knete gespeichert, geteilt oder erweitert wird
- **THEN** bleibt sie eine Liste von Strichen aus ganzen Zahlen (`ClayStroke`: Kennung des Teils, Art, Größe, Ort in 1/256 der halben Hüllbox des Teils, Weg in 1/32 des Radius), die in Speicher, Text und Link dieselben sind; sie hängt als `shaping.clay` am Tier und wird über `withClay` gesetzt

#### Scenario: Letzter Schritt im Worker
- **WHEN** die Pipeline in `runMeshJob` geändert wird
- **THEN** bleibt `kneadAll` der letzte Schritt nach dem Färben und läuft nur, wenn Striche da sind; Tiere ohne Knete behalten ihre Netze Byte für Byte, und `unkneaded` trägt die gebaute Form für den Kneter

#### Scenario: Eine Rechnung für Finger und Worker
- **WHEN** die Verformung geändert wird
- **THEN** rechnen Kneter (`Kneader`) und Worker mit denselben Funktionen aus `warp.ts`, und `tests/clay.test.ts` prüft, dass beide dieselben Zahlen liefern, dass Zurücknehmen exakt ist und dass kein Strich den Raum umstülpt

#### Scenario: Grenzen liegen im Kneter
- **WHEN** Grenzen der Knete geändert werden
- **THEN** begrenzt der Kneter den Weg des Strichs (`FAR_ENOUGH`, `STRETCH`, `SQUEEZE`), bevor er gespeichert wird; der Worker rechnet gespeicherte Striche unverändert und hält nur fremde Daten mit `holdBack` und den Radien `MIN_RADIUS` bis `MAX_RADIUS` im Zaum

#### Scenario: Link
- **WHEN** die Abschnitte eines Links geändert werden
- **THEN** bleibt Abschnitt 11 die Knete (11 Byte je Delle oder Beule, 13 je Zug), sie steht nicht in `sectionsOf` und damit nie bei Vorfahren, und `sharedUrl` in `src/share/clayLink.ts` entscheidet, was in den Code passt

#### Scenario: Neue Kennungen
- **WHEN** Knete an etwas anderem als den Körperstellen eines Tieres haften soll
- **THEN** genügt eine neue Kennung in `part` und eine Hüllbox dafür in `partBoxes`; im Link braucht sie einen eigenen Code neben `SLOT_CODES`

#### Scenario: Bilder zum Prüfen
- **WHEN** die Knete angesehen werden soll
- **THEN** knetet `tools/agent/ui.mjs` mit dem Schritt `knead=` im gebauten Spiel (Punkte des Skeletts vor dem Wechsel zu „Fimo“ lesen, danach werden sie nicht mehr nachgeführt), und `photo.mjs` sowie `moves.mjs` nehmen `clay` im Shaping-JSON an
