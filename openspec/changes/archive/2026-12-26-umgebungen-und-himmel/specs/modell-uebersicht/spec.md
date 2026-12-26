## MODIFIED Requirements

### Requirement: Echtes Rendering nacheinander
Das System MUST jedes Bild im Browser mit dem 3D-Rendering der Hauptansicht aus genau einem Frame erzeugen, ein Modell nach dem anderen.

#### Scenario: Platzhalter
- **WHEN** ein Modell noch nicht gerendert ist
- **THEN** steht an der Stelle seines Bildes sein Name

#### Scenario: Darstellung
- **WHEN** die Seite geöffnet wird
- **THEN** gelten Modus und Detailgrad der Hauptansicht; nach deren Änderung entstehen beim nächsten Öffnen neue Bilder, sonst bleiben fertige Bilder bis zum Neuladen erhalten

#### Scenario: Neutraler Hintergrund
- **WHEN** eine andere Umgebung gewählt ist
- **THEN** stehen die Modelle trotzdem alle auf derselben schlichten Wiese

#### Scenario: Sparsam
- **WHEN** die Modelle gerendert werden
- **THEN** dienen ein WebGL-Kontext und ein Worker für alle, der Speicher jedes Modells wird nach seinem Bild freigegeben, und nach dem letzten Modell auch Kontext und Worker

#### Scenario: Hauptansicht ruht
- **WHEN** die Übersicht offen ist
- **THEN** rendert die Hauptansicht keine Frames

#### Scenario: Abbruch
- **WHEN** die Seite während des Renderns verlassen wird
- **THEN** enden Berechnung und Rendern sofort, und beim nächsten Öffnen geht es mit den fehlenden Modellen weiter

#### Scenario: Fehler bei einem Modell
- **WHEN** ein Modell nicht berechnet werden kann oder der WebGL-Kontext verloren geht
- **THEN** wird bei verlorenem Kontext mit einem neuen wiederholt, ein endgültig fehlgeschlagenes Modell behält seinen Platzhalter mit dem Hinweis „nicht darstellbar“, und die übrigen folgen trotzdem
