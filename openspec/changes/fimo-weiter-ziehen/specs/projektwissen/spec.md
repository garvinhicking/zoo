## MODIFIED Requirements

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
- **THEN** begrenzt der Kneter den Weg des Strichs (`FAR_ENOUGH`, `STRETCH` je Art, `STRETCH_AT_EDGES`, `SQUEEZE`, `CREASE`), bevor er gespeichert wird; der Worker rechnet gespeicherte Striche unverändert und hält nur fremde Daten mit `holdBack` und den Radien `MIN_RADIUS` bis `MAX_RADIUS` im Zaum. `FAR_ENOUGH` bleibt unter `REACH_FREE`, sonst baut der Worker etwas anderes, als der Finger gezeigt hat

#### Scenario: Warum Haut zerknittert
- **WHEN** die Knete weiter, stärker oder anders verformen soll
- **THEN** gilt: Die Verformung selbst stülpt den Raum nie um, zerknittert wirkt nur das Netz, wenn ein späterer Strich den Raum schärfer biegt, als lang gezogene Dreiecke zeigen können. Dagegen hilft keine niedrigere Dehngrenze, sondern der Knickwächter (`Kneader.creased`): Ein Strich endet, bevor der Kosinus zwischen der Fläche eines Dreiecks und den mitgedrehten Normalen seiner Ecken um mehr als `CREASE` unter den gebauten Wert fällt. Gefragt werden nur Dreiecke, die gebaut zu ihren Ecken passen; liegt eine scharfe Kante der gebauten Haut in der Kugel (Rand eines Ohrs), gilt für den ganzen Strich die vorsichtige `STRETCH_AT_EDGES`, Splitter zählen nicht

#### Scenario: Weit ziehen
- **WHEN** das Ziehen geändert wird
- **THEN** läuft es über `startPull` und `pullTo` in `src/clay/knead.ts`, die `Fimo.pull` und die Tests gemeinsam benutzen: gerade Stücke von höchstens `PIECE` Radien, und bleibt die Knete um mehr als `BEHIND` Radien hinter dem Finger, beginnt das nächste Stück mit `NARROWER`-facher Kugel, höchstens `NARROWINGS`-mal und nie schmaler als zwei übliche Kantenlängen des Netzes (`Kneader.grain`), weil eine Kugel ohne Netzpunkte ungeprüft bliebe. Der längste Weg, den die Knete mitgeht, wird in Hälften gesucht (`setWay`), zuerst beim Weg des letzten Bildes

#### Scenario: Knete messen
- **WHEN** Grenzen oder Ziehen geändert werden
- **THEN** wird vorher und nachher gemessen, nicht geschätzt: `kneadWildly` und `pullWithFinger` in `tests/kneading.ts` kneten wie ein Kind, `turnedOver` in `tests/clay.test.ts` misst die umgestülpte Fläche; für den Vergleich genügt eine Kopie des alten `src/` und `tests/` außerhalb des Projekts. Auch im jeweils anderen Modus bauen: Geprüft wird beim Kneten nur das Netz, das gerade zu sehen ist


#### Scenario: Link
- **WHEN** die Abschnitte eines Links geändert werden
- **THEN** bleibt Abschnitt 11 die Knete (11 Byte je Delle oder Beule, 13 je Zug), sie steht nicht in `sectionsOf` und damit nie bei Vorfahren, und `sharedUrl` in `src/share/clayLink.ts` entscheidet, was in den Code passt

#### Scenario: Neue Kennungen
- **WHEN** Knete an etwas anderem als den Körperstellen eines Tieres haften soll
- **THEN** genügt eine neue Kennung in `part` und eine Hüllbox dafür in `partBoxes`; im Link braucht sie einen eigenen Code neben `SLOT_CODES`

#### Scenario: Bilder zum Prüfen
- **WHEN** die Knete angesehen werden soll
- **THEN** knetet `tools/agent/ui.mjs` mit dem Schritt `knead=` im gebauten Spiel (Punkte des Skeletts vor dem Wechsel zu „Fimo“ lesen, danach werden sie nicht mehr nachgeführt), und `photo.mjs` sowie `moves.mjs` nehmen `clay` im Shaping-JSON an
