## ADDED Requirements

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
