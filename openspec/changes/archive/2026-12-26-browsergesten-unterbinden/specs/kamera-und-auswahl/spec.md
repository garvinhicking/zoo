## ADDED Requirements

### Requirement: Browsergesten
Das System MUST Gesten des Browsers unterbinden, die beim Spielen stören: Seitenzoom, Textmarkierung, Kontextmenü und das Wegziehen von Bildern.

#### Scenario: Spreizen und Doppeltipp
- **WHEN** auf Knöpfen, Menüs oder Listen mit zwei Fingern gespreizt oder doppelt getippt wird
- **THEN** bleibt die Seite in ihrer Größe, und kein Text wird markiert

#### Scenario: Wischen und Schreiben
- **WHEN** in einer Liste gewischt oder in einem Eingabe- oder Textfeld gedrückt wird
- **THEN** scrollt die Liste, und der Text im Feld lässt sich wie gewohnt markieren, kopieren und einfügen
