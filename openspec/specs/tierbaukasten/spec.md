# tierbaukasten Specification

## Purpose

Ermöglicht das Zusammensetzen eines Tieres aus Körperteilen verschiedener Arten, wobei stets ein zusammenhängend wirkender Körper entsteht.

## Requirements

### Requirement: Basistier
Das System MUST beim Start einen vollständigen Elefanten anzeigen, solange kein zuletzt gebautes Tier gespeichert ist.

#### Scenario: Erster Start
- **WHEN** die Anwendung zum ersten Mal geladen ist
- **THEN** steht ein Elefant auf dem Boden und alle Körperstellen verwenden Elefantenteile

### Requirement: Einzelner Teiletausch
Das System MUST jede Körperstelle unabhängig von allen anderen zwischen den Arten im Katalog tauschen können.

#### Scenario: Ein Bein tauschen
- **WHEN** für das linke Vorderbein des Elefanten „Hund“ gewählt wird
- **THEN** wird nur das linke Vorderbein samt seinem Fuß zum Hundebein und alle anderen Teile bleiben unverändert

#### Scenario: Zurücktauschen
- **WHEN** danach wieder „Elefant“ gewählt wird
- **THEN** entspricht das Tier wieder dem Ausgangszustand

### Requirement: Nahtlose Übergänge
Das System MUST Rumpf und angesetzte Körperteile ohne sichtbare Lücken verbinden und Form sowie Oberfläche am Übergang ineinander überblenden.

#### Scenario: Gemischte Kombination
- **WHEN** eine beliebige Kombination aus Elefanten- und Hundeteilen gebaut wird
- **THEN** ist die Körperoberfläche geschlossen und zusammenhängend

#### Scenario: Übergang in Bewegung
- **WHEN** ein gemischtes Tier geht
- **THEN** reißt die Oberfläche an den Übergängen nicht auf

### Requirement: Passende Proportionen
Das System MUST Körperteile an die Größe des Basistiers anpassen, sodass im Stand alle Füße den Boden berühren.

#### Scenario: Gemischte Beine
- **WHEN** das Tier Beine von Elefant und Hund gemischt trägt
- **THEN** stehen alle vier Füße auf dem Boden, mit höchstens 1 % der Schulterhöhe Abweichung

### Requirement: Bedienbar während des Umbaus
Das System MUST während der Neuberechnung bedienbar bleiben und das bisherige Tier zeigen, bis das neue fertig ist.

#### Scenario: Schnelle Folge von Änderungen
- **WHEN** mehrere Teile schnell nacheinander getauscht werden
- **THEN** wird am Ende die zuletzt gewählte Kombination angezeigt

### Requirement: Umbau wird überdeckt
Das System MUST die betroffene Körperstelle während des Umbaus mit einer Feenstaub-Animation überdecken.

#### Scenario: Langsamer Teiletausch
- **WHEN** ein Teil getauscht wird und die Berechnung länger dauert
- **THEN** glitzert Feenstaub an dieser Körperstelle, bis das neue Teil sichtbar ist, und löst sich danach innerhalb von zwei Sekunden auf

#### Scenario: Reduzierte Bewegung
- **WHEN** im Betriebssystem reduzierte Bewegung eingestellt ist
- **THEN** erscheint nur ein ruhiges Leuchten ohne umherfliegende Funken

### Requirement: Teile richten sich nach Rumpf und Kopf
Das System MUST Beine, Schwanz, Ohren, Augen, Maul und Nase am jeweils gewählten Rumpf und Kopf passend ansetzen.

#### Scenario: Schmaler Rumpf
- **WHEN** Brust, Bauch und Po vom Elefanten zum Hund wechseln
- **THEN** rücken die Beine enger zusammen, bleiben mit dem Rumpf verbunden und stehen auf dem Boden

#### Scenario: Anderer Kopf
- **WHEN** ein Elefantenohr oder Elefantenauge an einem Hundekopf sitzt
- **THEN** sitzt es auf der Haut dieses Kopfes und schwebt nicht daneben

### Requirement: Ganzes Tier wählen
Das System MUST alle Körperstellen auf einmal auf eine Art umstellen können.

#### Scenario: Vollständiger Hund
- **WHEN** in der Teileliste der ganze Hund gewählt wird
- **THEN** stammen alle Körperstellen vom Hund, entfernte Teile sind wieder da und alle Längen und Breiten sind zurückgesetzt

### Requirement: Auswahl aus vielen Arten
Das System MUST alle Arten nach Gruppen geordnet für ganze Tiere und je Körperstelle zur Wahl stellen und jede Gruppe mit einem Tipp erreichbar machen, auch ohne lesen zu können.

#### Scenario: Ganzes Tier
- **WHEN** die Tierliste geöffnet und eine Art angetippt wird
- **THEN** erscheint dieses Tier mit allen natürlichen Teilen in seiner natürlichen Haltung

#### Scenario: Tierliste
- **WHEN** die Tierliste geöffnet ist
- **THEN** steht jede Art mit Symbolbild und Namen unter der Überschrift ihrer Gruppe, und daneben steht je Gruppe eine runde Schaltfläche mit einem Tierbild

#### Scenario: Einzelnes Teil
- **WHEN** eine Körperstelle gewählt ist
- **THEN** lassen sich alle Arten nach Gruppen seitlich durchblättern, eine Linie trennt die Gruppen, und die gewählte Art ist sichtbar markiert

#### Scenario: Zu einer Gruppe springen
- **WHEN** die Schaltfläche einer Gruppe gedrückt wird
- **THEN** steht der Anfang dieser Gruppe im Bild, und beim Weiterwischen ist immer die Gruppe hervorgehoben, die gerade zu sehen ist

#### Scenario: Reihenfolge der Gruppen
- **WHEN** eine Liste nach Gruppen gezeigt wird
- **THEN** stehen die Gruppen überall in dieser Reihenfolge, jede mit dem Gesicht eines Tiers: Raubtiere (Löwe), Kleine Säugetiere (Hase), Andere Säugetiere (Elefant), Huftiere (Kuh), Menschen und Affen (Affe), Vögel (Ente), Reptilien und Frösche (Frosch), Wassertiere (Goldfisch), Dinosaurier (T-Rex), Fabelwesen (Drache), Insekten und Krebse (Hummer)

#### Scenario: Mehr Gruppen als Platz
- **WHEN** nicht alle Gruppenschaltflächen in die Reihe passen
- **THEN** lässt sie sich wischen, jede Schaltfläche bleibt mindestens 44 CSS-Pixel groß, und an jedem Ende, an dem es weitergeht, zeigt ein Pfeil dorthin; er nimmt keinen Platz weg, fängt keinen Tipp ab und verschwindet am Ende der Reihe

#### Scenario: Gruppe der gewählten Art
- **WHEN** die Liste die gewählte Art in die Mitte stellt
- **THEN** ist deren Gruppe hervorgehoben, bis jemand weiterwischt

#### Scenario: Zurück zum gewählten Teil
- **WHEN** das gewählte Teil nicht mehr zu sehen ist
- **THEN** führt eine Schaltfläche mit dem Symbol seiner Art und einem Haken, die immer am Anfang der Reihe steht, dorthin zurück; ist das Teil entfernt oder nicht vorhanden, fehlt sie

#### Scenario: Ort merken
- **WHEN** eine Körperstelle oder die Tierliste erneut geöffnet wird, ohne dass dort inzwischen eine andere Art gewählt ist
- **THEN** steht die Liste, wo sie verlassen wurde; sonst steht die gewählte Art in der Mitte

#### Scenario: Neue Arten
- **WHEN** Arten hinzukommen
- **THEN** stehen sie am Ende ihrer Gruppe, und alle anderen behalten ihren Platz

#### Scenario: Eigenes Tier wird ersetzt
- **WHEN** ein ganzes Tier gewählt wird, während ein eigenes, so nicht gespeichertes Tier zu sehen ist
- **THEN** erscheint ein Hinweis, mit dem sich das eigene Tier zurückholen lässt, bis er verblasst oder geschlossen wird; danach steht es im Menü „Modus“ und in „Meine Tiere“

### Requirement: Fell- und Hautmuster
Das System MUST Streifen, Flecken und Netzmuster der Arten auf jeder Detailstufe scharf darstellen.

#### Scenario: Zebra im Modus Performance
- **WHEN** ein Zebra auf der niedrigsten Detailstufe gezeigt wird
- **THEN** sind seine Streifen klar begrenzt

### Requirement: Fuß oder Hand je Bein
Das System MUST an jedem der vier Beine Fuß oder Hand einzeln und unabhängig vom Bein tauschen können, mit allen Formen aller Arten.

#### Scenario: Fremder Fuß
- **WHEN** ein Elefantenbein einen Vogelfuß, einen Huf oder eine menschliche Hand bekommt
- **THEN** ändert sich nur dieser Fuß, er ist als solcher erkennbar, geht ohne Lücke und Stufe in das Bein über und steht auf dem Boden

#### Scenario: Hand am Hinterbein
- **WHEN** ein Hinterbein eine Hand oder ein Arm einen Huf bekommt
- **THEN** ist beides möglich, und die Hand liegt am Boden flach auf

#### Scenario: Fuß folgt dem Bein
- **WHEN** ein Bein getauscht wird, dessen Fuß noch zu ihm gehört
- **THEN** wechselt der Fuß mit

#### Scenario: Eigene Wahl bleibt
- **WHEN** ein Bein getauscht wird, dessen Fuß von einer anderen Art stammt
- **THEN** behält das Tier diesen Fuß

#### Scenario: Kein Bein
- **WHEN** ein Bein fehlt oder eine Flosse ist
- **THEN** ist sein Fuß in der Teileliste als „ohne Bein“ gekennzeichnet und nicht wählbar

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

#### Scenario: Maul ohne Kiefer
- **WHEN** ein Tier das Maul von Schmetterling oder Hummer trägt
- **THEN** ist die Zunge als „kein Platz“ gekennzeichnet und nicht wählbar, ein Bart wächst weiterhin unter dem Maul

### Requirement: Haare im Dreiecksbudget
Der Modus „Performance“ MUST auch das zotteligste Mischwesen mit höchstens 15.000 Dreiecken und ohne zusätzlichen Zeichenaufruf darstellen.

#### Scenario: Fell an jeder Stelle
- **WHEN** ein Tier auf Stufe 5 an allen acht Stellen lange Haare trägt
- **THEN** werden die Strähnen weniger, bleiben aber an jeder Stelle sichtbar, und die Haut an ihren Wurzeln nimmt die Haarfarbe an

### Requirement: Bilder in der Auswahl
Das System MUST in der Auswahl der Körperteile über jeder Box das Symbolbild des Tieres und in der Box ein statisches Bild seines Körperteils zeigen, für alle Arten und alle Körperstellen.

#### Scenario: Körperstelle gewählt
- **WHEN** eine Körperstelle gewählt ist
- **THEN** steht über jeder Box das Symbol der Art neben ihrem Namen, und die Box zeigt groß und in Farbe das Teil dieser Art samt Beschreibung, während der Rest des Tieres im Bild zurücktritt

#### Scenario: Sinnvoller Blick
- **WHEN** Po, Zunge oder Bauch gewählt ist
- **THEN** zeigen die Bilder den Po von hinten, die Zunge im offenen Maul und den Bauch am ganzen Rumpf

#### Scenario: Hände und Füße
- **WHEN** eine Art an einem Bein sowohl Hand als auch Fuß anbietet
- **THEN** zeigt jede der beiden Boxen die passende Form

#### Scenario: Rechte Seite
- **WHEN** ein rechtes Bein, ein rechter Fuß oder das rechte Ohr gewählt ist
- **THEN** sind die Bilder gespiegelt

#### Scenario: Art ohne dieses Teil
- **WHEN** eine Art an der Stelle nichts hat, zum Beispiel ein Hund ohne Hörner
- **THEN** steht in der Box statt eines Bildes ein durchgestrichener Kreis

#### Scenario: Unterscheidbare Symbole
- **WHEN** Symbole in 40 bis 48 CSS-Pixeln Größe nebeneinander stehen
- **THEN** sind sie einheitlich gestaltet, und auch schwarze, weiße und graue Tiere heben sich vom Hintergrund ab

### Requirement: Auswahl ohne Wartezeit
Die Auswahl MUST ohne Bilder voll bedienbar sein und Bilder erst laden, wenn sie gebraucht werden, unabhängig von der Zahl der Arten.

#### Scenario: Laden bei Bedarf
- **WHEN** eine Körperstelle gewählt oder die Tierliste geöffnet wird
- **THEN** lädt die Seite nur Bilder, die zu sehen oder höchstens eine Bildschirmbreite entfernt sind, für eine Stelle höchstens 250 KB, und nichts verschiebt sich, wenn sie ankommen

#### Scenario: Speicher
- **WHEN** die ganze Liste durchgewischt wird
- **THEN** behalten nur Kästen in der Nähe ihr Bild, und es wird nie mehr dekodiert gehalten als für den sichtbaren Bereich und je eine Bildschirmbreite davor und dahinter

#### Scenario: Bilder fehlen
- **WHEN** Bilder nicht geladen werden können
- **THEN** bleiben ihre Plätze leer, Name und Beschreibung sind lesbar, jede Art ist wählbar, und beim nächsten Öffnen wird erneut geladen

#### Scenario: Neuer Build
- **WHEN** sich Bilder mit einem neuen Build ändern
- **THEN** zeigt die neu geladene Seite die neuen Bilder, auch wenn der Browser die alten gespeichert hat

#### Scenario: Vorlesen
- **WHEN** ein Hilfsmittel die Auswahl vorliest
- **THEN** nennt es Art und vollständige Beschreibung, den Namen jeder Gruppe an ihrer Schaltfläche, aber keine Bilder

#### Scenario: Art wechseln
- **WHEN** in der Auswahl eine andere Art gewählt wird
- **THEN** behält die Liste ihre Position

### Requirement: Platz für das Tier
Die Leiste der Auswahl MUST in jedem Format mindestens ein Drittel der Bildschirmhöhe für das Tier frei lassen und Tippziele von mindestens 44 CSS-Pixeln bieten.

#### Scenario: Querformat
- **WHEN** der Bildschirm 1280 × 800 CSS-Pixel hat
- **THEN** stehen Name, Gruppen, Regler und Schaltflächen in einer Zeile und über der Leiste bleiben mindestens 60 % der Höhe frei

#### Scenario: Niedriges Querformat
- **WHEN** der Bildschirm 844 × 390 CSS-Pixel hat
- **THEN** steht das Bild neben der Beschreibung, das Symbol sitzt auf der oberen Kante seines Kastens, und die Leiste ist für jede Körperstelle höchstens 200 CSS-Pixel hoch

#### Scenario: Hochformat
- **WHEN** der Bildschirm nur 360 CSS-Pixel breit ist
- **THEN** ist die nächste Box angeschnitten sichtbar, und alles bleibt erreichbar

#### Scenario: Lange Beschreibung
- **WHEN** die Beschreibung eines Teils mehr Zeilen bräuchte, als der Kasten hat
- **THEN** endet sie mit Auslassungspunkten, damit die Leiste nicht wächst

#### Scenario: Hinweis auf dem Handy
- **WHEN** auf einem höchstens 600 CSS-Pixel breiten oder 520 hohen Bildschirm ein Körperteil gewählt ist
- **THEN** tritt der Hinweis auf ein ersetztes oder empfangenes Tier zurück erscheint nach „OK“ wieder und verblasst erst, wenn er lange genug zu lesen war

#### Scenario: Name und Wert der Regler
- **WHEN** ein Regler in einem beliebigen Format zu sehen ist
- **THEN** stehen Bezeichnung und Wert mit Abstand nebeneinander in einer Zeile

### Requirement: Symbole der Teileauswahl
Die Teileauswahl MUST ihre Knöpfe und die kurzen Wege zu Nachbarstellen mit Symbolen zeigen, ohne höher zu werden, als die übrigen Anforderungen erlauben.

#### Scenario: Entfernen und fertig
- **WHEN** ein Körperteil gewählt ist
- **THEN** trägt „OK“ einen Daumen nach oben und „Entfernen“ einen Daumen nach unten, und ist das Teil entfernt, trägt „Einsetzen“ ein Puzzleteil

#### Scenario: Nachbarstellen
- **WHEN** kurze Wege zu Nachbarstellen angeboten werden
- **THEN** zeigt jeder seine Stelle, Haare als Haare an der passenden Stelle, und ein grünes Plus kennzeichnet, was dem Tier noch fehlt
