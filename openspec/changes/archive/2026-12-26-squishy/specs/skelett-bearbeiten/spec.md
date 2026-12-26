## ADDED Requirements

### Requirement: Squishy
Das System MUST im Skelettmodus einen Schalter „Squishy“ bieten, mit dem das Tier wie Gummi gezogen wird und beim Loslassen zurückschnellt, ohne dass Haltung, Schritte zum Zurücknehmen, Speicherstand oder Link sich ändern.

#### Scenario: Einschalten
- **WHEN** der Knopf mit dem Gummiband gedrückt wird
- **THEN** ist er als gedrückt erkennbar, und gestrichelte Pfeile an einem Punkt zeigen, dass man dort ziehen kann

#### Scenario: Ziehen
- **WHEN** ein Punkt weit weggezogen wird
- **THEN** folgt er sofort dem Finger weit über die Gelenkgrenzen hinaus; erst dehnt sich die Stelle selbst, dann geben die Nachbargelenke nach, dann der Rumpf, zuletzt lösen sich die Füße

#### Scenario: Widerstand
- **WHEN** das Tier stark gezogen wird
- **THEN** kneift es die Augen zusammen und zittert leicht, und der Punkt kommt dem Finger immer weniger nach

#### Scenario: Flitschen
- **WHEN** der Punkt losgelassen wird
- **THEN** schnellt alles zurück, schwingt über und pendelt aus, nach weiterem Zug stärker und länger, und steht danach exakt in der Haltung von vorher

#### Scenario: Mehrmals hintereinander
- **WHEN** ein Punkt gegriffen wird, während das Tier noch schwingt
- **THEN** wird er dort genommen, wo er gerade ist, und der Rest schwingt weiter

#### Scenario: Ausschalten, Verlassen, Ausprobieren
- **WHEN** der Schalter ausgeschaltet, der Modus verlassen oder „Ausprobieren“ gedrückt wird
- **THEN** steht das Tier ohne weiteres Schwingen in seiner Haltung

#### Scenario: Weniger Bewegung
- **WHEN** das Gerät um weniger Bewegung bittet
- **THEN** gleitet das Tier nach dem Loslassen ohne Überschwingen zurück

#### Scenario: Tastatur
- **WHEN** ein Punkt den Fokus hat und eine Pfeiltaste gedrückt wird
- **THEN** wird er in diese Richtung gezogen und sofort losgelassen

#### Scenario: Jeder Körper
- **WHEN** das Tier ein Fisch, eine Schlange, ein Oktopus, ein Vogel oder eines mit fehlenden Teilen ist
- **THEN** lässt es sich ebenso ziehen, und nichts wird unendlich, zerreißt oder bleibt verformt

#### Scenario: Boing
- **WHEN** ein gezogener Punkt losgelassen wird und die Töne eingeschaltet sind
- **THEN** macht das Spiel ein selbst erzeugtes „Boing“, das bei weiterem Zug tiefer und länger klingt
