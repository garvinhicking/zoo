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
Das System MUST in der unteren Leiste direkt neben dem Strichmännchen einen Schalter bieten, der alle Punkte am Tier ein- und ausblendet und seine Einstellung beibehält.

#### Scenario: Punkte ausgeblendet
- **WHEN** die Punkte ausgeblendet sind
- **THEN** ist das Tier ohne Punkte zu sehen, ein Tipp darauf wählt nichts aus und Körperstellen bleiben über die Teileliste wählbar

#### Scenario: Neu laden
- **WHEN** die Anwendung danach neu geladen wird
- **THEN** bleiben die Punkte ausgeblendet

#### Scenario: Zustand erkennen
- **WHEN** die Punkte ausgeblendet sind
- **THEN** ist das Symbol des Schalters grau und durchgestrichen, und ein Tipp blendet die Punkte wieder ein

### Requirement: Vollbild
Das System MUST einen Button bieten, der die Anwendung im Vollbild zeigt und wieder zurückkehrt.

#### Scenario: Vollbild umschalten
- **WHEN** der Button gedrückt wird und der Browser Vollbild unterstützt
- **THEN** füllt die Anwendung den ganzen Bildschirm, bis der Button erneut gedrückt wird; er zeigt zwei Pfeile nach außen, im Vollbild zwei nach innen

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
- **THEN** führen Schaltflächen neben ihrem Namen zu benachbarten Stellen, zum Beispiel vom Kopf zu Kopfhaaren und Augenbrauen, und ein Plus kennzeichnet, was noch fehlt; alle sind in jedem Bildschirmformat ohne Scrollen vollständig zu sehen

#### Scenario: Teileliste
- **WHEN** die Teileliste geöffnet ist
- **THEN** stehen diese Stellen in einem eigenen Abschnitt „Haare und Zunge“

### Requirement: Bildschirm drehen
Das System MUST das Tier nach jeder Änderung des Bildschirmformats so weit im Bild halten wie vorher.

#### Scenario: Quer auf hoch
- **WHEN** ein Gerät während der Gesamtansicht, einer Nahansicht oder im Modus „Skelett“ gedreht wird
- **THEN** passt sich der Abstand der Kamera an, sodass kein Teil und kein Griff aus dem Bild gerät, und Blickrichtung und gewählter Zoom bleiben erhalten

#### Scenario: Hin und zurück
- **WHEN** das Gerät wieder zurückgedreht wird
- **THEN** ist die Ansicht dieselbe wie zuvor

### Requirement: Zurück im Browser
Das System MUST mit der Zurück-Taste des Browsers zuerst schließen, was offen ist, und den Nutzer danach das Spiel verlassen lassen.

#### Scenario: Etwas ist offen
- **WHEN** ein Dialog, die Modellübersicht, der Stammbaum, der Paarungsmodus, ein Menü, der Modus „Skelett“ oder die Auswahl eines Körperteils offen ist und die Zurück-Taste gedrückt wird
- **THEN** schließt sich genau das Oberste, und das Tier bleibt, wie es ist

#### Scenario: Nichts ist offen
- **WHEN** nichts offen ist, auch nachdem vieles über die Oberfläche geöffnet und geschlossen oder ein Link geöffnet wurde
- **THEN** verlässt ein einziges Zurück das Spiel

#### Scenario: Neu geladen
- **WHEN** die Seite bei offenem Menü oder gewähltem Teil neu geladen wird
- **THEN** ist alles geschlossen, und ein einziges Zurück verlässt das Spiel; nur der Paarungsmodus bleibt offen und schließt sich mit dem ersten Zurück

#### Scenario: Vorwärts
- **WHEN** nach dem Schließen die Vorwärts-Taste gedrückt wird
- **THEN** ändert sich nichts, außer dass die Modellübersicht wieder erscheint, wenn sie es war

### Requirement: Knöpfe mit Worten
Die runden Symbolknöpfe MUST auf Bildschirmen ab 700 × 521 CSS-Pixeln ein Wort unter dem Symbol tragen. Nur der kleine Pfeil zum Einklappen kommt ohne aus.

#### Scenario: Tablet
- **WHEN** der Bildschirm 1280 × 800 oder 800 × 1280 CSS-Pixel hat
- **THEN** steht unter jedem Symbol, was der Knopf öffnet oder schaltet

#### Scenario: Handy
- **WHEN** der Bildschirm schmaler oder niedriger ist
- **THEN** bleiben es Symbole, damit das Tier genug Platz behält, und Hilfsmittel lesen ihren Namen vor

### Requirement: Menü schließen durch Tippen ins Bild
Das System MUST ein offenes Menü schließen, wenn daneben ins Bild getippt wird, auch während der Pause.

#### Scenario: Pause
- **WHEN** während der Pause ein Menü offen ist und auf das flache Bild getippt wird
- **THEN** schließt sich das Menü, und die Pause bleibt

### Requirement: Symbolleiste einklappen
Das System MUST die runden Knöpfe rechts oben mit einem kleinen Pfeil ein- und ausklappen und die Wahl beibehalten.

#### Scenario: Einklappen
- **WHEN** der Pfeil bei ausgeklappter Leiste gedrückt wird
- **THEN** bleibt nur der Pfeil stehen und zeigt nach unten, offene Menüs schließen sich, und die Teileauswahl nutzt auf breiten, niedrigen Bildschirmen die frei gewordene Breite

#### Scenario: Neu laden
- **WHEN** die Seite danach neu geladen wird
- **THEN** ist die Leiste weiterhin eingeklappt

#### Scenario: Bedienbarkeit
- **WHEN** die Leiste auf einem Bildschirm ab 320 × 600 oder 640 × 360 CSS-Pixeln ausgeklappt ist
- **THEN** sind alle Knöpfe vollständig zu sehen und mindestens 44 × 44 CSS-Pixel groß, und Hilfsmittel lesen am Pfeil vor, ob sie ausgeklappt ist

#### Scenario: Teil auf einem schmalen Bildschirm gewählt
- **WHEN** auf einem höchstens 480 CSS-Pixel breiten Bildschirm ein Körperteil gewählt ist
- **THEN** tritt die Leiste bis auf den Pfeil zurück, ein Tipp darauf zeigt sie über dem Tier, und nach „OK“ gilt wieder die eigene Wahl

#### Scenario: Niedriger Bildschirm
- **WHEN** der Bildschirm höchstens 470 CSS-Pixel hoch ist
- **THEN** steht der Pfeil neben dem ersten Knopf, und alle übrigen stehen in einer Spalte

### Requirement: Spielmodus wählen
Das System MUST in der Symbolleiste einen Knopf „Modus“ bieten, der alle Spielmodi mit Namen und kurzer Beschreibung zeigt und den laufenden kennzeichnet. Darunter MUST stehen, was ein verblasster Hinweis angeboten hat und noch möglich ist.

#### Scenario: Wechseln
- **WHEN** ein Modus angetippt wird
- **THEN** schließt sich die Auswahl, und der Modus beginnt

#### Scenario: Zurückholen
- **WHEN** ein eigenes Tier ersetzt oder gelöscht wurde und weder gespeichert noch zu sehen ist
- **THEN** steht unter den Modi „… zurückholen“ mit seinem Namen und seinem Bild, und ein Tipp darauf holt es zurück

#### Scenario: Nichts zu tun
- **WHEN** es nichts zurückzuholen, zu speichern oder zu lesen gibt
- **THEN** stehen dort nur die Modi

### Requirement: Browsergesten
Das System MUST Gesten des Browsers unterbinden, die beim Spielen stören: Seitenzoom, Textmarkierung, Kontextmenü und das Wegziehen von Bildern.

#### Scenario: Spreizen und Doppeltipp
- **WHEN** auf Knöpfen, Menüs oder Listen mit zwei Fingern gespreizt oder doppelt getippt wird
- **THEN** bleibt die Seite in ihrer Größe, und kein Text wird markiert

#### Scenario: Wischen und Schreiben
- **WHEN** in einer Liste gewischt oder in einem Eingabe- oder Textfeld gedrückt wird
- **THEN** scrollt die Liste, und der Text im Feld lässt sich wie gewohnt markieren, kopieren und einfügen

### Requirement: Symbole auf Knöpfen
Jeder Knopf mit einer festen Bedeutung MUST ein Symbol tragen, das ohne Lesen verständlich ist. Gleiche Bedeutung hat überall dasselbe Symbol, verschiedene Bedeutungen haben verschiedene.

#### Scenario: Körperteile und Tiere
- **WHEN** die Symbolleiste zu sehen ist
- **THEN** zeigt „Körperteile“ einen Elefanten von der Seite mit einem Punkt am Körper und „Tiere“ eine Pfote

#### Scenario: Zurück ist nicht gleich zurück
- **WHEN** „Rückgängig“, „Zurück“ und „Zurücksetzen“ zu sehen sind
- **THEN** tragen sie einen gebogenen Pfeil, einen geraden Pfeil und einen Radiergummi, im Modus „Skelett“ einen Knochen oder ein Strichmännchen mit Pfeil

#### Scenario: Wenig Platz
- **WHEN** ein Wort neben dem Symbol nur winzig oder abgeschnitten Platz hätte
- **THEN** steht nur das Symbol da, und Hilfsmittel lesen den Namen weiterhin vor

### Requirement: Hinweise verschwinden von selbst
Das System MUST die schwarzen Hinweise nach 5 Sekunden sanft ausblenden, ohne dass eine Möglichkeit verloren geht, die sie angeboten haben.

#### Scenario: Verblassen
- **WHEN** ein Hinweis 5 Sekunden zu lesen war
- **THEN** verblasst er, seine Aktionen stehen im Menü „Modus“, und ein Punkt an dessen Knopf weist darauf hin, bis es geöffnet wird; bei eingeklappter Leiste sitzt der Punkt am Pfeil

#### Scenario: Jemand ist noch dabei
- **WHEN** ein Finger, die Maus oder der Tastaturfokus auf dem Hinweis ruht oder etwas anderes ihn verdeckt
- **THEN** steht die Zeit still, danach bleibt er noch mindestens 1,5 Sekunden, und eine Berührung während des Verblassens holt ihn zurück

#### Scenario: Problem
- **WHEN** der Hinweis ein Problem meldet, etwa einen vollen Speicher
- **THEN** bleibt er 20 Sekunden, und sein voller Text steht danach im Menü „Modus“, von wo er sich noch einmal zeigen lässt

#### Scenario: Bildschirmleser
- **WHEN** ein Hinweis erscheint
- **THEN** wird er vollständig vorgelesen, auch wenn er vorher verschwindet, samt dem Ort, an dem seine Aktionen bleiben
