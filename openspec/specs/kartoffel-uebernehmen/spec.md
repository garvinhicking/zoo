# kartoffel-uebernehmen Specification

## Purpose

Beschreibt, wie ein in der Werkstatt gebautes Kartoffel-Wesen im normalen Modus des Spiels steht und dort wie ein Tier bearbeitet wird, und worin es sich von einem Tier unterscheidet.

## Requirements

### Requirement: Wesen im normalen Modus
Das System MUST ein übernommenes Wesen im normalen Modus mit denselben Leisten zeigen wie ein Tier: Bewegungen, Umgebung, 2D, Pause, Bildrate, Vollbild, Skelett und Punkte. Das Tier, das dort stand, MUST erhalten bleiben.

#### Scenario: Das Tier von vorher
- **WHEN** ein Wesen übernommen wird und das Tier weder natürlich noch gespeichert ist
- **THEN** liegt das Tier in der Ablage, ein Hinweis sagt das, und „Zurückholen“ im Menü „Modus“ und in „Meine Tiere“ bringt es wieder; ein natürliches oder gespeichertes Tier ist wie bisher über „Tiere“ oder „Meine Tiere“ zu haben

#### Scenario: Zurück in die Werkstatt
- **WHEN** „Werkstatt“ in der Bewegungsleiste oder „Kartoffel“ im Menü „Modus“ gewählt wird
- **THEN** liegt das Wesen mit allen Änderungen auf dem Tisch, und „Rückgängig“ der Werkstatt nimmt auch die Schritte aus dem normalen Modus zurück

#### Scenario: Neuladen und Zurück-Taste
- **WHEN** die Seite neu geladen wird, während ein Wesen im normalen Modus steht
- **THEN** steht es wieder dort; die Zurück-Taste schließt nur, was über ihm offen ist (Teileauswahl, Skelett, Menüs), nicht das Wesen selbst

#### Scenario: Ein Tier kommt
- **WHEN** ein Tier gewählt, geladen, empfangen oder zurückgeholt wird
- **THEN** macht das Wesen Platz und wartet in der Werkstatt

#### Scenario: Paaren
- **WHEN** im Menü „Modus“ „Paaren“ gewählt wird, während ein Wesen dasteht
- **THEN** nimmt das letzte normale Tier teil, ein freundlicher Hinweis sagt, dass Wesen noch keine Jungen bekommen, und das Wesen wartet in der Werkstatt

#### Scenario: Was es nicht gibt
- **WHEN** ein Wesen im normalen Modus steht
- **THEN** fehlt die Liste „Teile“ der Tiere, und kein Knopf führt ins Leere

### Requirement: Punkte und Teileauswahl am Wesen
Das System MUST an jedem gebauten Stück eines Wesens einen Punkt zeigen, auch bei zehn Beinen und drei Köpfen, entzerrt wie bei Tieren, und beim Antippen das Teil heranholen und die Teileauswahl der Tiere öffnen.

#### Scenario: Punkte
- **WHEN** ein Wesen mit vielen Teilen dasteht
- **THEN** hat jedes Stück, auch jede gespiegelte Kopie, einen Punkt; wo Punkte übereinander lägen, bleibt der dem Betrachter nächste, und der gewählte bleibt immer

#### Scenario: Art tauschen
- **WHEN** in der Liste eine andere Art gewählt wird
- **THEN** wird das Teil zum selben Teil dieser Art, sein gespiegeltes Gegenstück ebenso, und alles, was daran steckt, bleibt; angeboten werden nur Arten, die ein solches Teil haben

#### Scenario: Größe
- **WHEN** der Regler „Größe“ bewegt wird
- **THEN** zeigt das Wesen die Größe sofort und baut beim Loslassen neu, zwischen 40 und 250 Prozent; „Zurücksetzen“ stellt 100 Prozent her

#### Scenario: Entfernen
- **WHEN** „Entfernen“ gedrückt wird
- **THEN** verschwindet das Teil mit allem, was daran steckt, ein Hinweis nennt die Zahl, und „Einsetzen“ bringt alles zurück; der Bauch lässt sich nicht entfernen

#### Scenario: Unterschied zum Tier
- **WHEN** die Teileauswahl eines Wesens offen ist
- **THEN** gibt es einen Regler für die Größe statt Länge und Breite, keine Wahl zwischen zwei und vier Beinen und keine Nachbarteile, weil der Bauplan diese nicht kennt

### Requirement: Skelett, Haltung und Gewichte am Wesen
Das System MUST den Skelettmodus für beliebige Baupläne anbieten, mit Griffen an den Gelenken aller Teile, inverser Kinematik, Gewichten je Teil, Rückgängig, Zurücksetzen und Ausprobieren. Haltung und Gewichte MUST in allen Bewegungen wirken und im Bauplan stehen.

#### Scenario: Griffe
- **WHEN** der Skelettmodus an einem Wesen geöffnet wird
- **THEN** hat der Bauch die Griffe „Körper“ und „Neigung“, jedes tragende Bein einen am Fuß, jedes hängende Bein, jeder Schwanz, Rüssel, Flügel und Tentakel einen am freien Ende, und jedes starre Teil einen an sich selbst

#### Scenario: Ziehen
- **WHEN** ein Finger einen Griff zieht
- **THEN** folgen die Gelenke bis zu vier Knochen weit, jedes höchstens 80 Grad aus der Ruhe; ein Fuß versetzt seinen Tritt um höchstens 45 cm, der Körper verschiebt sich um höchstens 60 cm

#### Scenario: In jeder Bewegung
- **WHEN** das Wesen mit veränderter Haltung geht, rennt, schwimmt oder fliegt
- **THEN** behält es die Haltung, und „Alles zurücksetzen“ stellt exakt die gebaute Form wieder her

#### Scenario: Gewichte
- **WHEN** ein Teil schwerer oder leichter gemacht wird (-4 bis 4)
- **THEN** verschiebt sich der Schwerpunkt, und das Wesen neigt sich, kippt oder schwingt entsprechend

#### Scenario: Unterschied zum Tier
- **WHEN** die Haltung eines Wesens geändert wird
- **THEN** gelten nur die Grenzen je Gelenk; eine Prüfung der weitesten Haltung gegen den eigenen Körper wie bei Tieren gibt es nicht

### Requirement: Squishy und Fimo am Wesen
Das System MUST Squishy und Fimo an übernommenen Wesen wie an Tieren anbieten. Knete MUST am Teil des Bauplans haften.

#### Scenario: Squishy
- **WHEN** ein Punkt weit gezogen und losgelassen wird
- **THEN** dehnt sich das Wesen, schnellt zurück und steht danach exakt wie vorher

#### Scenario: Fimo
- **WHEN** ein Finger auf dem Wesen knetet
- **THEN** verformt sich die Haut des getroffenen Stücks dauerhaft, und der Strich steht im Bauplan

#### Scenario: Knete bleibt am Teil
- **WHEN** ein geknetetes Teil größer gemacht, gedreht oder in der Werkstatt umgesteckt wird
- **THEN** geht seine Knete mit; wird es gegen eine andere Art getauscht oder entfernt, verfällt nur seine Knete, und ein Hinweis nennt den Weg zurück
