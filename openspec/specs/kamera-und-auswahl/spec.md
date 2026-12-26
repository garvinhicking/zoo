# kamera-und-auswahl Specification

## Purpose

Regelt, wie Körperstellen per Maus oder Touch gewählt werden und wie die Kamera zwischen Gesamtansicht und Nahansicht wechselt.

## Requirements

### Requirement: Körperstellen auswählen
Das System MUST für jede Körperstelle einen sichtbaren Punkt anbieten, der per Maus und Touch wählbar ist.

#### Scenario: Punkt antippen
- **WHEN** ein Punkt angetippt oder angeklickt wird
- **THEN** glüht der Punkt und die verfügbaren Körperteile dieser Stelle werden angeboten

#### Scenario: Große Trefferfläche
- **WHEN** ein Punkt per Touch bedient wird
- **THEN** beträgt seine Trefferfläche mindestens 44 × 44 CSS-Pixel

#### Scenario: Überlappende Trefferflächen
- **WHEN** ein Tipp mehrere Trefferflächen trifft
- **THEN** wird der Punkt gewählt, dessen Mitte dem Tipp am nächsten liegt

#### Scenario: Füße an kurzen Beinen
- **WHEN** der Punkt eines Fußes auf dem Bildschirm zu nah an einem anderen Punkt läge
- **THEN** rückt nur der Punkt des Fußes ein Stück zur Seite, und jeder Punkt lässt sich weiterhin antippen

### Requirement: Punkte ausblenden
Das System MUST einen Schalter bieten, der alle Punkte am Tier ein- und ausblendet und seine Einstellung beibehält.

#### Scenario: Punkte ausgeblendet
- **WHEN** die Punkte ausgeblendet sind
- **THEN** ist das Tier ohne Punkte zu sehen, ein Tipp darauf wählt nichts aus und Körperstellen bleiben über die Teileliste wählbar

#### Scenario: Neu laden
- **WHEN** die Anwendung danach neu geladen wird
- **THEN** bleiben die Punkte ausgeblendet

### Requirement: Vollbild
Das System MUST einen Button bieten, der die Anwendung im Vollbild zeigt und wieder zurückkehrt.

#### Scenario: Vollbild umschalten
- **WHEN** der Button gedrückt wird und der Browser Vollbild unterstützt
- **THEN** füllt die Anwendung den ganzen Bildschirm, bis der Button erneut gedrückt wird

#### Scenario: Browser ohne Vollbild
- **WHEN** der Browser kein Vollbild für Webseiten unterstützt
- **THEN** erklärt ein Hinweis, wie die Anwendung über den Home-Bildschirm im Vollbild startet

### Requirement: Heranzoomen
Das System MUST nach der Auswahl weich an die gewählte Körperstelle heranzoomen.

#### Scenario: Stelle wird fokussiert
- **WHEN** eine Körperstelle gewählt wird
- **THEN** ist sie nach höchstens einer Sekunde vollständig und vergrößert im Bild

### Requirement: Auswahl abschließen
Das System MUST bei aktiver Auswahl einen grünen „OK“-Button zeigen, der zur Gesamtansicht zurückführt.

#### Scenario: OK drücken
- **WHEN** „OK“ gedrückt wird
- **THEN** endet das Glühen, die Auswahl schließt sich und die Kamera zeigt wieder das ganze Tier

### Requirement: Kamera drehen
Das System MUST das Drehen und Zoomen der Kamera per Maus und Touch erlauben.

#### Scenario: Ziehen statt Auswählen
- **WHEN** eine Ziehbewegung auf einem Punkt beginnt
- **THEN** dreht sich die Kamera und es wird keine Körperstelle gewählt

#### Scenario: Grenzen der Kamera
- **WHEN** die Kamera nach unten oder an das Tier heran bewegt wird
- **THEN** gelangt sie weder unter den Boden oder die Wasseroberfläche noch in das Tier hinein

#### Scenario: Hang
- **WHEN** sich das Tier mit dem Boden hebt oder neigt
- **THEN** folgt die Kamera, sodass Gesamtansicht und Nahansicht die gewählte Stelle weiter in der Mitte zeigen

### Requirement: Bewegtes Tier im Bild
Das System MUST ein Tier in jeder Bewegungsart im Bild halten und ihm dabei ruhig folgen.

#### Scenario: Sprung, Flug und Rolle
- **WHEN** das Tier springt, fällt, fliegt, taucht oder rollt
- **THEN** folgt die Kamera seiner Mitte verzögert und mit etwas mehr Abstand, ohne sich mitzudrehen

#### Scenario: Punkte
- **WHEN** sich das Tier bewegt
- **THEN** bleiben die Punkte an ihren Körperstellen und sind antippbar

### Requirement: Ruhe beim Bearbeiten
Das System MUST das Tier stehen lassen, solange eine Körperstelle gewählt ist.

#### Scenario: Teil eines rennenden Tieres ändern
- **WHEN** bei „Rasend schnell“ ein Punkt angetippt wird
- **THEN** kommt das Tier weich zum Stehen, die Kamera zeigt die Stelle ruhig, und nach „OK“ rennt es weiter

### Requirement: Punkte für Haare und Zunge
Das System MUST für jede Haarstelle und die Zunge einen eigenen Punkt bieten, auch wenn das Merkmal gerade fehlt, ohne die Gesamtansicht zu überladen.

#### Scenario: Gesamtansicht
- **WHEN** das ganze Tier zu sehen und nichts ausgewählt ist
- **THEN** sind diese Punkte ausgeblendet

#### Scenario: Nahansicht
- **WHEN** eine Körperstelle gewählt oder die Kamera deutlich herangezoomt ist
- **THEN** erscheinen sie und weichen anderen Punkten aus

#### Scenario: Kurzer Weg
- **WHEN** eine Körperstelle gewählt ist
- **THEN** führen Schaltflächen neben ihrem Namen zu benachbarten Stellen, zum Beispiel vom Kopf zu Kopfhaaren und Augenbrauen, und ein Plus kennzeichnet, was noch fehlt

#### Scenario: Teileliste
- **WHEN** die Teileliste geöffnet ist
- **THEN** stehen diese Stellen in einem eigenen Abschnitt „Haare und Zunge“
