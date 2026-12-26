## MODIFIED Requirements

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
