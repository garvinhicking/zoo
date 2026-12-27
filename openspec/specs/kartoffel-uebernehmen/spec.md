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

### Requirement: Tier in die Werkstatt nehmen
Das System MUST bei jedem Tier des normalen Modus einen grünen Knopf „Werkstatt“ in der Bewegungsleiste zeigen, mit demselben Symbol wie bei einem übernommenen Wesen. Er MUST das Tier als Wesen aus einzelnen Teilen auf den Tisch der Werkstatt legen, ohne dass etwas verloren geht.

#### Scenario: Das Tier auf dem Tisch
- **WHEN** „Werkstatt“ bei einem Tier gedrückt wird
- **THEN** öffnet sich die Werkstatt, das Tier liegt als Wesen auf dem Tisch und lässt sich dort weiterbauen, und ein Hinweis sagt, dass es jetzt in der Werkstatt liegt und auf der Wiese bleibt, wie es ist

#### Scenario: Das Tier bleibt
- **WHEN** die Werkstatt danach über „Bauen“ im Menü „Modus“ oder die Zurück-Taste verlassen wird
- **THEN** steht das Tier unverändert da; wird das Wesen übernommen, gelten für das Tier die Regeln von „Zurückholen“ und „Meine Tiere“ wie bei jedem übernommenen Wesen

#### Scenario: Das Wesen von vorher
- **WHEN** schon ein anderes, nicht gespeichertes Wesen auf dem Tisch liegt
- **THEN** wandert es in die Ablage der Werkstatt, der Hinweis nennt „Rückgängig“, und ein Schritt zurück bringt es wieder; ein leerer Tisch ist nach einem Schritt zurück wieder leer

#### Scenario: Wann es den Knopf nicht gibt
- **WHEN** das Spiel paart, das Skelett bearbeitet, ein Teil gewählt ist oder die Geschwindigkeit misst
- **THEN** ist der Knopf nicht zu sehen; aus der Pause heraus führt er in die Werkstatt, und das Spiel läuft dort weiter

#### Scenario: Der Weg über das Menü
- **WHEN** „Kartoffel“ im Menü „Modus“ gewählt wird
- **THEN** öffnet sich wie bisher das letzte Wesen der Werkstatt, nicht das Tier

#### Scenario: Schmale Fenster
- **WHEN** das Fenster 320 mal 600 Pixel oder ein anderes geprüftes Format hat
- **THEN** stehen Knopf und Bewegungsleiste vollständig im Bild und verdecken einander nicht

### Requirement: Übersetzung eines Tiers in einen Bauplan
Das System MUST jedes Tier, das das Spiel zeigen kann, in einen gültigen Bauplan übersetzen, der dem Tier so ähnlich wie möglich ist, und dabei den Bauplan, Links und gespeicherte Wesen unverändert lassen.

#### Scenario: Reine Arten
- **WHEN** ein Tier einer Art ohne Änderungen übersetzt wird
- **THEN** hat das Wesen dieselbe Zahl an Beinen, Armen, Flossen und Flügeln und einen Kopf, steht ohne zu kippen mit den Füßen auf dem Boden, und bei Arten ohne Arme ist der Bauplan derselbe wie der des fertigen Wesens dieser Art

#### Scenario: Mischungen
- **WHEN** ein Tier Teile anderer Arten trägt
- **THEN** werden gleiche Paare ein gespiegeltes Teil und ungleiche zwei Teile, ein fremder Fuß wird ein eigenes Teil am blanken Bein, und ein Kopf mit fremden Teilen wird ein Schädel mit Maul, Nase, Augen, Ohren und Hörnern einzeln

#### Scenario: Formung
- **WHEN** das Tier Größen, entfernte Teile, eine Haltung, Gewichte oder Knete hat
- **THEN** fehlen entfernte Teile, jedes Teil hat die Größe, die Länge und Breite am besten trifft, und Haltung, Gewichte und Knete liegen an den Stücken, die den Platz tragen

#### Scenario: Was nicht mitkommt
- **WHEN** der Bauplan etwas nicht zeigen kann: mehrere Arten im Rumpf, einen erzwungenen Stand, Länge und Breite des Rumpfes getrennt, Haare, einzelne Gelenke, Gewichte oder Knetstriche
- **THEN** wird es angenähert oder weggelassen, und der Hinweis nennt in einem kurzen Satz für Kinder höchstens drei solche Punkte

#### Scenario: Name
- **WHEN** das Wesen gespeichert wird
- **THEN** heißt der Vorschlag „Kartoffel-“ mit der Art, die das Tier am meisten prägt
