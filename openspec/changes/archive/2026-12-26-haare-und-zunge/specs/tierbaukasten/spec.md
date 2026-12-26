## ADDED Requirements

### Requirement: Haare, Augenbrauen und Zunge tauschen
Das System MUST Kopfhaare, Gesichtshaare, Augenbrauen, Armhaare, Beinhaare, Bauchhaare, Po-Haare, Schwanzhaare und Zunge unabhängig von allen anderen Teilen tauschen und entfernen können.

#### Scenario: Mähne für ein kahles Tier
- **WHEN** ein Tier ohne Mähne unter „Kopfhaare“ die des Löwen bekommt
- **THEN** wächst sie aus der Haut dieses Kopfes und Halses, folgt deren Form, nichts schwebt daneben, und Kopf und Körper bleiben unverändert

#### Scenario: Nur vorhandene Merkmale
- **WHEN** eine dieser Stellen gewählt ist
- **THEN** stehen nur Arten zur Wahl, die dort etwas haben, und bei einem Tier ohne das Merkmal steht in der Teileliste „keine“

#### Scenario: Haar folgt dem Teil darunter
- **WHEN** ein Kopf, Maul, Bein, Bauch, Po oder Schwanz getauscht wird, dessen Haare noch zu ihm gehören
- **THEN** wechseln sie mit, bei den Armhaaren mit dem linken Vorderbein und bei den Beinhaaren mit dem linken Hinterbein

#### Scenario: Eigene Wahl bleibt
- **WHEN** Haare oder Zunge von einer anderen Art stammen
- **THEN** bleiben sie beim Tausch des Teils darunter erhalten

#### Scenario: Kein Platz
- **WHEN** Vorder- oder Hinterbeine oder das Maul fehlen
- **THEN** sind Arm- und Beinhaare als „ohne Bein“ und Gesichtshaare und Zunge als „ohne Maul“ gekennzeichnet und nicht wählbar

#### Scenario: Schwanzhaare ohne Schwanz
- **WHEN** ein Tier ohne Schwanz Schwanzhaare bekommt
- **THEN** wachsen sie direkt aus dem Po

### Requirement: Haare im Dreiecksbudget
Der Modus „Performance“ MUST auch das zotteligste Mischwesen mit höchstens 15.000 Dreiecken und ohne zusätzlichen Zeichenaufruf darstellen.

#### Scenario: Fell an jeder Stelle
- **WHEN** ein Tier auf Stufe 5 an allen acht Stellen lange Haare trägt
- **THEN** werden die Strähnen weniger, bleiben aber an jeder Stelle sichtbar, und die Haut an ihren Wurzeln nimmt die Haarfarbe an
