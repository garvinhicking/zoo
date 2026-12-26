# zwei-d-modus Specification

## Purpose

Der 2D-Modus lässt das Spiel im flachen Stil der Pause weiterlaufen: Das Tier bewegt sich im Profil, und Umbauen, Skelett und Zoom funktionieren wie in 3D.

## Requirements

### Requirement: 2D-Modus einschalten
Das System MUST in der Symbolleiste einen Umschalter „2D“ bieten, der das Spiel im flachen Stil der Pause weiterlaufen lässt, seinen Zustand deutlich zeigt und beibehält.

#### Scenario: Einschalten
- **WHEN** der Umschalter in 3D gedrückt wird
- **THEN** dreht die Kamera zur linken Seite des Tieres, und innerhalb von zwei Sekunden erscheint es dort im flachen Stil

#### Scenario: Ausschalten
- **WHEN** der Umschalter erneut gedrückt wird und kein Körperteil gewählt ist
- **THEN** erscheint das Tier wieder in 3D, und die Kamera kehrt zu Blickrichtung und Zoom vor dem Einschalten zurück

#### Scenario: Zustand erkennen
- **WHEN** der Modus eingeschaltet ist
- **THEN** zeigt der Knopf die Weltkugel flach statt rund und schattiert und ist dunkel gefüllt, auf großen Bildschirmen steht darunter „2D an“ statt „2D aus“, und Hilfsmittel lesen ihn als gedrückt vor

#### Scenario: Neu laden
- **WHEN** die Seite neu geladen, ein geteilter Link geöffnet oder ein anderes Tier gezeigt wird
- **THEN** bleibt der gewählte Modus bestehen, und ein geteilter Link enthält ihn nicht

### Requirement: Flacher Stil in Bewegung
Der 2D-Modus MUST das Tier in jeder Bewegungsart im Profil mit wenigen einheitlichen Farbflächen und Umrisslinien zeigen, ohne beim Wechsel zur Pause auffällig zu springen.

#### Scenario: Vergleich mit der Pause
- **WHEN** aus der Gesamtansicht des 2D-Modus pausiert wird
- **THEN** bleiben Farben, Muster, Strichstärke, Größe des Tieres und Umgebung nahezu gleich, nur die Haltung wechselt zum Moment der Pause

#### Scenario: Beine unterscheiden
- **WHEN** ein vierbeiniges Tier steht oder geht
- **THEN** sind die Beine der fernen Seite dunkler, und im Stehen sind alle vier nebeneinander zu sehen

#### Scenario: Umgebung
- **WHEN** eine Umgebung mit Tageszeit, Wetter und Himmelskörper gewählt ist
- **THEN** erscheint sie ebenfalls flach, zieht mit der Bewegung vorbei, und Sonne, Mond oder Mars sind in der Ecke zu sehen

### Requirement: Spielen im 2D-Modus
Der 2D-Modus MUST alle Werkzeuge zum Umbauen anbieten, während die Kamera an der Seite bleibt.

#### Scenario: Teil ändern
- **WHEN** ein Punkt angetippt wird
- **THEN** kommt das Tier zum Stehen, die Stelle wird von der Seite herangezoomt, und Art, Größe und Entfernen wirken wie in 3D

#### Scenario: Drehen und Zoomen
- **WHEN** über das Bild gezogen oder mit zwei Fingern gezoomt wird
- **THEN** dreht sich nichts, und das Bild wird größer oder kleiner

#### Scenario: Teil auf der fernen Seite
- **WHEN** ein Teil der rechten Körperseite gewählt wird
- **THEN** bleibt der Blick von links, und das Teil ist dahinter zu sehen, soweit es nicht verdeckt ist

#### Scenario: Skelett bearbeiten
- **WHEN** der Modus „Skelett“ geöffnet wird
- **THEN** folgen die Punkte dem Finger in der Ebene des Bildes

### Requirement: Grenzen des 2D-Modus
Der 2D-Modus MUST Messungen, Übersicht und das 3D-Bild unverändert lassen.

#### Scenario: Geschwindigkeitstest
- **WHEN** der Geschwindigkeitstest im 2D-Modus gestartet wird
- **THEN** misst er in 3D wie sonst, und danach erscheint wieder der 2D-Modus

#### Scenario: Modellübersicht
- **WHEN** die Übersicht aller Modelle geöffnet wird
- **THEN** zeigt sie ihre 3D-Bilder

#### Scenario: Darstellung wechseln
- **WHEN** zwischen „High Quality“ und „Performance“ gewechselt oder der Bildschirm gedreht wird
- **THEN** bleibt der 2D-Modus mit Tier, Bewegung und Zoom bestehen

#### Scenario: Speicher
- **WHEN** der 2D-Modus mehrfach ein- und ausgeschaltet wird
- **THEN** wächst der Grafikspeicher nicht

### Requirement: Zwei Tiere im 2D-Modus
Der 2D-Modus MUST auch im Paarungsmodus beide Tiere mit eigenen Farben im flachen Stil zeigen.

#### Scenario: Paaren in 2D
- **WHEN** der 2D-Modus im Paarungsmodus eingeschaltet ist
- **THEN** stehen sich beide im Profil gegenüber, laufen aufeinander zu und verschmelzen, und bei jedem sind die Beine der fernen Seite dunkler
