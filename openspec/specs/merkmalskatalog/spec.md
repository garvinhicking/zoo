# merkmalskatalog Specification

## Purpose

Führt zentral alle Tierarten mit ihren Körperteilen, Merkmalen und Bewegungseigenschaften. Der Katalog ist die maßgebliche Quelle dafür, was im Spiel wählbar ist.

## Requirements

### Requirement: Körperstellen
Der Katalog MUST jede austauschbare Körperstelle mit einer eindeutigen Kennung führen.

#### Scenario: Körperstellen des Prototyps
- **WHEN** die Körperstellen abgefragt werden
- **THEN** enthält der Katalog mindestens diese 29 Einträge:

| Kennung | Körperstelle |
|---|---|
| `legFrontLeft` | Linkes Vorderbein |
| `legFrontRight` | Rechtes Vorderbein |
| `legHindLeft` | Linkes Hinterbein |
| `legHindRight` | Rechtes Hinterbein |
| `footFrontLeft` | Fuß oder Hand vorn links |
| `footFrontRight` | Fuß oder Hand vorn rechts |
| `footHindLeft` | Fuß oder Hand hinten links |
| `footHindRight` | Fuß oder Hand hinten rechts |
| `tail` | Schwanz |
| `nose` | Rüssel/Nase |
| `mouth` | Schnauze/Mund |
| `eyes` | Augen (Paar) |
| `earLeft` | Linkes Ohr |
| `earRight` | Rechtes Ohr |
| `chest` | Brust |
| `belly` | Bauch |
| `rump` | Po |
| `head` | Kopf mit Hals |
| `horns` | Hörner, Nasenhorn oder Geweih |
| `wings` | Flügel (Paar) |
| `hairHead` | Kopfhaare und Mähne |
| `hairFace` | Gesichtshaare: Bart, Backenbart, Schnurrhaare |
| `hairBrows` | Augenbrauen und Wimpern (Paar) |
| `hairArms` | Haare beider Vorderbeine oder Arme |
| `hairLegs` | Haare beider Hinterbeine |
| `hairBelly` | Bauchhaare |
| `hairRump` | Po-Haare |
| `hairTail` | Schwanzhaare |
| `tongue` | Zunge |

### Requirement: Merkmale des Elefanten
Der Katalog MUST für den Elefanten jede Körperstelle mit Form, Oberfläche und Bewegungseigenschaft beschreiben.

#### Scenario: Elefant vollständig beschrieben
- **WHEN** die Merkmale des Elefanten abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Säulenförmig, runder Fuß mit Nägeln | Graue, faltige Haut | Steif, geringe Beugung |
| Hinterbeine | Säulenförmig, ovaler Fuß mit Nägeln | Graue, faltige Haut | Steif, leichte Kniebeugung |
| Vorderfüße | Runder Säulenfuß mit Nägeln | Graue, faltige Haut | Folgt dem Bein |
| Hinterfüße | Runder Säulenfuß mit Nägeln | Graue, faltige Haut | Folgt dem Bein |
| Schwanz | Lang und dünn | Graue, faltige Haut | Pendelt langsam |
| Rüssel/Nase | Langer, sich verjüngender Rüssel | Haut mit Querfalten | Schlackert, mehrgliedrig |
| Schnauze/Mund | Kurzer Unterkiefer, zwei Stoßzähne | Haut, Elfenbein | Kaum bewegt |
| Augen | Klein, seitlich | Braun, runde Pupille | Blinzeln selten |
| Ohren | Groß, flach, fächerförmig | Dünne graue Haut | Fächern langsam |
| Brust | Breit und tief | Graue, faltige Haut | Hebt und senkt sich ruhig |
| Bauch | Rund und schwer | Graue, faltige Haut | Schwingt weit nach |
| Po | Breit und rund | Graue, faltige Haut | Wiegt sich beim Gehen |
| Kopf | Hoch, zwei Stirnbeulen, kurzer Hals | Graue, faltige Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Lange Wimpern | Feine dunkle Haare | Folgen dem Lid nicht, federn kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Dunkle Quaste | Drahtige Haare | Schwingt weich mit |
| Zunge | Dick und kurz | Rosa, feucht | Kommt selten hervor |

### Requirement: Merkmale des Hundes
Der Katalog MUST für den Hund jede Körperstelle mit Form, Oberfläche und Bewegungseigenschaft beschreiben.

#### Scenario: Hund vollständig beschrieben
- **WHEN** die Merkmale des Hundes abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Schlank, Pfote mit vier Zehen | Braunes Kurzfell | Federnd, deutliche Beugung |
| Hinterbeine | Gewinkelt mit Sprunggelenk, Pfote | Braunes Kurzfell | Federnd, starke Beugung |
| Vorderfüße | Pfote, vier Zehen mit Krallen | Braunes Kurzfell | Folgt dem Bein |
| Hinterfüße | Pfote, vier Zehen mit Krallen | Braunes Kurzfell | Folgt dem Bein |
| Schwanz | Mittellang, leicht gebogen | Braunes Kurzfell | Wedelt schnell |
| Rüssel/Nase | Kurzer Nasenspiegel | Schwarz, feucht glänzend | Schnuppert leicht |
| Schnauze/Mund | Längliche Schnauze mit Lefzen | Braunes Kurzfell, dunkle Lefzen | Hechelt leicht |
| Augen | Mittelgroß, nach vorn gerichtet | Dunkelbraun, runde Pupille | Blinzeln häufiger |
| Ohren | Dreieckig, hängend | Braunes Kurzfell | Zucken, schwingen nach |
| Brust | Schmal und tief | Braunes Kurzfell | Hebt und senkt sich ruhig |
| Bauch | Schlank, nach hinten hochgezogen | Braunes Kurzfell | Schwingt kaum nach |
| Po | Schmal und fest | Braunes Kurzfell | Wiegt sich beim Gehen |
| Kopf | Rund mit flacher Stirn, aufrechter Hals | Braunes Kurzfell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kurze Tasthaare | Feine dunkle Haare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Lang und breit | Rosa, feucht | Hechelt, hängt dabei über die Zähne |

### Requirement: Übereinstimmung von Katalog und Auswahl
Die im Spiel wählbaren Körperteile MUST vollständig mit dem Katalog übereinstimmen.

#### Scenario: Fehlender Eintrag
- **WHEN** eine Art für eine Körperstelle keinen Eintrag besitzt
- **THEN** schlägt die automatische Katalogprüfung fehl und nennt Art und Körperstelle

### Requirement: Umfang der Arten
Der Katalog MUST mindestens 90 Arten aus Raubtieren, kleinen und anderen Säugetieren, Huftieren, Menschen und Affen, Vögeln, Reptilien und Fröschen, Wassertieren, Dinosauriern, Fabelwesen sowie Insekten und Krebsen enthalten.

#### Scenario: Gruppen
- **WHEN** die Arten nach Gruppen aufgelistet werden
- **THEN** ist jede dieser elf Gruppen mit mindestens zwei Arten vertreten

#### Scenario: Erste Gruppe der bestellten Arten
- **WHEN** die Liste der Arten gelesen wird
- **THEN** stehen ab der Nummer 50, in dieser Reihenfolge, Erdmännchen, Wombat, Wolf, Koala, Ente, Krake, Schlange und Eisbär

#### Scenario: Zweite Gruppe der bestellten Arten
- **WHEN** die Liste der Arten gelesen wird
- **THEN** stehen, in dieser Reihenfolge und mit den Nummern 58 bis 65 im Link, Gorilla, Papagei, Gepard, Eichhörnchen, Esel, Waschbär, Buckelwal und Orca

#### Scenario: Dritte Gruppe der bestellten Arten
- **WHEN** die Liste der Arten gelesen wird
- **THEN** stehen, in dieser Reihenfolge und mit den Nummern 66 bis 73 im Link, Robbe, Faultier, Otter, Roter Panda, Biene, Marienkäfer, Meerschweinchen und Hamster

#### Scenario: Vierte Gruppe der bestellten Arten
- **WHEN** die Liste der Arten gelesen wird
- **THEN** stehen, in dieser Reihenfolge und mit den Nummern 74 bis 81 im Link, Lama, Leopard, Schwarzer Panther, Fledermaus, Seepferdchen, Schwan, Schnecke und Spinne

#### Scenario: Fünfte Gruppe der bestellten Arten
- **WHEN** die Liste der Arten gelesen wird
- **THEN** stehen an ihrem Ende, in dieser Reihenfolge und mit den Nummern 82 bis 89 im Link, Krabbe, Clownfisch, Velociraptor, Flugsaurier, Schimpanse, Wildschwein, Elch und Biber

### Requirement: Baukasten für neue Arten
Der Katalog MUST neue Arten allein durch eine Beschreibung aus Bauformen, Maßen und Farben aufnehmen können.

#### Scenario: Neue Art
- **WHEN** eine Art mit allen Körperstellen beschrieben wird
- **THEN** ist jedes ihrer Teile ohne weitere Programmlogik mit allen anderen Arten kombinierbar

### Requirement: Merkmale: Katze
Der Katalog MUST die Art „Katze“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Katze vollständig beschrieben
- **WHEN** die Merkmale von „Katze“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz, weiche Pfote | Getigertes Fell | Federnd |
| Hinterbeine | Sprungstark, weiche Pfote | Getigertes Fell | Federnd |
| Vorderfüße | Runde, geschlossene Pfote, Krallen eingezogen | Getigertes Fell | Folgt dem Bein |
| Hinterfüße | Runde, geschlossene Pfote, Krallen eingezogen | Getigertes Fell | Folgt dem Bein |
| Schwanz | Lang, in einem Bogen aufwärts geschwungen | Getigertes Fell | Schlängelt langsam |
| Rüssel/Nase | Kleines Dreieck | Rosa, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurze, abgesetzte Schnauze mit runden Schnurrhaarkissen, kleines Kinn | Helles Fell | Maunzt selten |
| Augen | Sehr groß, grün, nach vorn | Leuchtend, große Pupille | Blinzeln häufiger |
| Ohren | Große, breit angesetzte Dreiecke, innen rosa | Getigertes Fell | Zucken, schwingen nach |
| Brust | Schmal und geschmeidig | Getigertes Fell | Hebt und senkt sich ruhig |
| Bauch | Kurz und tief | Getigertes Fell | Schwingt kaum nach |
| Po | Rund und beweglich | Getigertes Fell | Wiegt sich beim Gehen |
| Kopf | Groß und kugelrund, kurzes Gesicht | Getigertes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Schnurrhaare | Lange, feine Tasthaare | Federt kaum |
| Augenbrauen | Tasthaare über den Augen | Lange, feine Tasthaare | Federt kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und rau | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Fuchs
Der Katalog MUST die Art „Fuchs“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Fuchs vollständig beschrieben
- **WHEN** die Merkmale von „Fuchs“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Zierlich, dunkle Pfote | Rotes Fell | Federnd |
| Hinterbeine | Zierlich, dunkle Pfote | Rotes Fell | Federnd |
| Vorderfüße | Schmale dunkle Pfote | Dunkles Fell | Folgt dem Bein |
| Hinterfüße | Schmale dunkle Pfote | Dunkles Fell | Folgt dem Bein |
| Schwanz | Lang und buschig | Dichtes Fell | Pendelt |
| Rüssel/Nase | Schmaler Nasenspiegel | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Spitz zulaufend | Helles Fell | Hechelt selten |
| Augen | Schräg, bernsteinfarben | Runde Pupille | Blinzeln häufiger |
| Ohren | Groß und spitz | Rotes Fell | Zucken, schwingen nach |
| Brust | Schmal | Rotes Fell, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Schlank | Rotes Fell, heller Bauch | Schwingt kaum nach |
| Po | Schmal | Rotes Fell, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Keilförmig | Rotes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Heller Backenbart, Tasthaare | Weiches Fell | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Buschige Hosen | Rotes Fell | Schwingt weich mit |
| Schwanzhaare | Buschig, weiße Spitze | Dichtes Fell | Schwingt weich mit |
| Zunge | Schmal | Rosa, feucht | Hechelt, hängt dabei über die Zähne |

### Requirement: Merkmale: Löwe
Der Katalog MUST die Art „Löwe“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Löwe vollständig beschrieben
- **WHEN** die Merkmale von „Löwe“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Stark, große Pranke | Sandfarbenes Fell | Federnd |
| Hinterbeine | Stark, große Pranke | Sandfarbenes Fell | Federnd |
| Vorderfüße | Große Pranke, vier Zehen | Sandfarbenes Fell | Folgt dem Bein |
| Hinterfüße | Große Pranke, vier Zehen | Sandfarbenes Fell | Folgt dem Bein |
| Schwanz | Lang und schlank | Kurzes Fell | Pendelt |
| Rüssel/Nase | Flaches, breites Dreieck | Dunkelbraun, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz, breit und kastig, dicke Schnurrhaarpolster, kräftiges Kinn | Helles Fell | Gähnt gelegentlich |
| Augen | Goldgelb, ruhig, nach vorn | Runde Pupille | Blinzeln häufiger |
| Ohren | Rund und klein, schauen aus der Mähne | Sandfarbenes Fell | Zucken, schwingen nach |
| Brust | Mächtig | Sandfarbenes Fell | Hebt und senkt sich ruhig |
| Bauch | Straff | Sandfarbenes Fell | Schwingt kaum nach |
| Po | Muskulös | Sandfarbenes Fell | Wiegt sich beim Gehen |
| Kopf | Kastig, Mähne rund ums Gesicht | Sandfarbenes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Prächtige Mähne | Langes dunkles Haar | Schwingt weich mit |
| Gesichtshaare | Schnurrhaare, Kinnbart | Feine Tasthaare, dunkles Haar | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Locken am Ellbogen | Dunkles Haar | Schwingt weich mit |
| Beinhaare | Keine | – | – |
| Bauchhaare | Kurze Bauchmähne | Dunkles Haar | Schwingt weich mit |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Dunkle Quaste | Dunkles Haar | Schwingt weich mit |
| Zunge | Breit und rau | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Tiger
Der Katalog MUST die Art „Tiger“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Tiger vollständig beschrieben
- **WHEN** die Merkmale von „Tiger“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dick, große Pranke | Gestreiftes Fell | Federnd |
| Hinterbeine | Dick, große Pranke | Gestreiftes Fell | Federnd |
| Vorderfüße | Sehr große, runde Pranke | Gestreiftes Fell | Folgt dem Bein |
| Hinterfüße | Sehr große, runde Pranke | Gestreiftes Fell | Folgt dem Bein |
| Schwanz | Lang, dick, geringelt | Gestreiftes Fell | Pendelt |
| Rüssel/Nase | Breites Dreieck | Rosa, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz und breit, weiße Schnurrhaarkissen, starker Unterkiefer | Weißes Fell | Brummt gelegentlich |
| Augen | Gelb, nach vorn | Runde Pupille | Blinzeln häufiger |
| Ohren | Rund, schwarz mit weißem Fleck | Gestreiftes Fell | Zucken, schwingen nach |
| Brust | Tief und schwer | Schwarze Streifen auf Orange | Hebt und senkt sich ruhig |
| Bauch | Lang gestreckt | Schwarze Streifen auf Orange | Schwingt kaum nach |
| Po | Muskulös | Schwarze Streifen auf Orange | Wiegt sich beim Gehen |
| Kopf | Schwer und breit, weißer Backenbart | Gestreift, weiße Flecken über den Augen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Weißer Backenbart, Schnurrhaare | Dichtes Fell | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und rau | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Bär
Der Katalog MUST die Art „Bär“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Bär vollständig beschrieben
- **WHEN** die Merkmale von „Bär“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dick, lange Krallen | Dichtes braunes Fell | Federnd |
| Hinterbeine | Dick, Sohlengänger | Dichtes braunes Fell | Federnd |
| Vorderfüße | Breite Tatze, fünf lange Krallen | Dichtes braunes Fell | Folgt dem Bein |
| Hinterfüße | Breite Tatze, fünf lange Krallen | Dichtes braunes Fell | Folgt dem Bein |
| Schwanz | Stummel | Dichtes Fell | Pendelt |
| Rüssel/Nase | Großer Nasenspiegel | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Lange, breite Schnauze | Helleres Fell | Brummt selten |
| Augen | Klein, dunkel | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein und rund | Dichtes braunes Fell | Zucken, schwingen nach |
| Brust | Breit, mit Buckel | Dichtes braunes Fell | Hebt und senkt sich ruhig |
| Bauch | Rund | Dichtes braunes Fell | Schwingt kaum nach |
| Po | Rund und massig | Dichtes braunes Fell | Wiegt sich beim Gehen |
| Kopf | Massig, breite Stirn | Dichtes braunes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Zotteliger Nacken | Dichtes braunes Fell | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Zottelig | Dichtes braunes Fell | Schwingt weich mit |
| Beinhaare | Zottelig | Dichtes braunes Fell | Schwingt weich mit |
| Bauchhaare | Zotteliger Bauch | Dichtes braunes Fell | Schwingt weich mit |
| Po-Haare | Zottelig | Dichtes braunes Fell | Schwingt weich mit |
| Schwanzhaare | Keine | – | – |
| Zunge | Lang und beweglich | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Panda
Der Katalog MUST die Art „Panda“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Panda vollständig beschrieben
- **WHEN** die Merkmale von „Panda“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dick und schwarz | Schwarz-weißes Fell | Federnd |
| Hinterbeine | Dick und schwarz | Schwarz-weißes Fell | Federnd |
| Vorderfüße | Breite Tatze, fünf Zehen | Schwarzes Fell | Folgt dem Bein |
| Hinterfüße | Breite Tatze, fünf Zehen | Schwarzes Fell | Folgt dem Bein |
| Schwanz | Stummel | Weißes Fell | Pendelt |
| Rüssel/Nase | Kleiner Nasenspiegel | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz und rund | Weißes Fell | Kaut gemütlich |
| Augen | Dunkel, mitten in schwarzen Flecken | Runde Pupille | Blinzeln häufiger |
| Ohren | Groß, rund und ganz schwarz | Schwarz-weißes Fell | Zucken, schwingen nach |
| Brust | Breit, schwarzer Schulterstreif | Weißes Fell | Hebt und senkt sich ruhig |
| Bauch | Kugelrund | Weißes Fell | Schwingt kaum nach |
| Po | Rund | Weißes Fell | Wiegt sich beim Gehen |
| Kopf | Groß, rund und breit, schwarze Augenflecken | Weißes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Maus
Der Katalog MUST die Art „Maus“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Maus vollständig beschrieben
- **WHEN** die Merkmale von „Maus“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Winzig, rosa Füßchen | Graues Fell | Federnd |
| Hinterbeine | Kurz, lange Füßchen | Graues Fell | Federnd |
| Vorderfüße | Händchen mit vier dünnen Fingern | Rosa Haut | Folgt dem Bein |
| Hinterfüße | Langes Füßchen, fünf Zehen | Rosa Haut | Folgt dem Bein |
| Schwanz | Dünn, nackt und so lang wie der Körper | Rosa Haut | Pendelt |
| Rüssel/Nase | Spitzes Näschen | Rosa | Schnuppert leicht |
| Schnauze/Mund | Spitz, Nagezähne | Graues Fell | Knabbert schnell |
| Augen | Schwarze Knopfaugen | Runde Pupille | Blinzeln häufiger |
| Ohren | Sehr groß, runde Scheiben, zur Seite gedreht | Graues Fell | Zucken, schwingen nach |
| Brust | Zart | Graues Fell | Hebt und senkt sich ruhig |
| Bauch | Rund wie ein Ei | Graues Fell | Schwingt kaum nach |
| Po | Rund und breit, hoher Rücken | Graues Fell | Wiegt sich beim Gehen |
| Kopf | Spitz, große Ohren, sitzt dicht am Körper | Graues Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Schnurrhaare | Lange, feine Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Winzig | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Hase
Der Katalog MUST die Art „Hase“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Hase vollständig beschrieben
- **WHEN** die Merkmale von „Hase“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und zart | Graubraunes Fell | Federnd |
| Hinterbeine | Lange Sprungbeine mit großen ovalen Schenkeln, angewinkelt | Graubraunes Fell | Federnd |
| Vorderfüße | Kleine runde Fellpfote | Graubraunes Fell | Folgt dem Bein |
| Hinterfüße | Lange, flache Sprungpfote | Graubraunes Fell | Folgt dem Bein |
| Schwanz | Weiße Blume | Flauschig | Pendelt |
| Rüssel/Nase | Schnuppernase | Rosa | Schnuppert leicht |
| Schnauze/Mund | Kurz, Hasenscharte | Helles Fell | Mümmelt schnell |
| Augen | Groß, seitlich | Runde Pupille | Blinzeln häufiger |
| Ohren | Sehr lange Löffel, aufrecht | Graubraunes Fell | Zucken, schwingen nach |
| Brust | Schmal, geduckt | Graubraunes Fell | Hebt und senkt sich ruhig |
| Bauch | Runder Rücken | Graubraunes Fell | Schwingt kaum nach |
| Po | Rund und hoch, große Schenkel | Graubraunes Fell | Wiegt sich beim Gehen |
| Kopf | Oval, dicht am Körper | Graubraunes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Schnurrhaare | Lange, feine Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Klein und schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Pferd
Der Katalog MUST die Art „Pferd“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Pferd vollständig beschrieben
- **WHEN** die Merkmale von „Pferd“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lang und sehnig, Huf | Glänzendes braunes Fell | Federnd |
| Hinterbeine | Lang und sehnig, Huf | Glänzendes braunes Fell | Federnd |
| Vorderfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Kurze Schweifrübe | Glänzendes braunes Fell | Schlägt nach Fliegen |
| Rüssel/Nase | Große, weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Breites, weiches Maul, kurze Maulspalte | Glänzendes braunes Fell | Schnaubt selten |
| Augen | Groß, seitlich | Dunkel, sanft | Blinzeln häufiger |
| Ohren | Spitz, beweglich | Glänzendes braunes Fell | Zucken, schwingen nach |
| Brust | Tief und breit | Glänzendes braunes Fell | Hebt und senkt sich ruhig |
| Bauch | Straff | Glänzendes braunes Fell | Schwingt kaum nach |
| Po | Kräftige Kruppe | Glänzendes braunes Fell | Wiegt sich beim Gehen |
| Kopf | Lang, tiefe Ganasche, gerade Nasenlinie, schräg nach unten getragen | Glänzendes braunes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Lange Mähne, fällt zur Seite | Langes, glattes Haar | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Behang an den Fesseln | Langes Haar | Schwingt weich mit |
| Beinhaare | Behang an den Fesseln | Langes Haar | Schwingt weich mit |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Langer Schweif | Langes, glattes Haar | Schwingt weich mit |
| Zunge | Lang und schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Zebra
Der Katalog MUST die Art „Zebra“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Zebra vollständig beschrieben
- **WHEN** die Merkmale von „Zebra“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lang und sehnig, Huf | Schwarz-weiße Streifen | Federnd |
| Hinterbeine | Lang und sehnig, Huf | Schwarz-weiße Streifen | Federnd |
| Vorderfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Kurze Schweifrübe | Schwarz-weiße Streifen | Schlägt nach Fliegen |
| Rüssel/Nase | Große, weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Breites, weiches Maul, kurze Maulspalte | Schwarz-weiße Streifen | Schnaubt selten |
| Augen | Groß, seitlich | Dunkel, sanft | Blinzeln häufiger |
| Ohren | Groß, gerundet | Schwarz-weiße Streifen | Zucken, schwingen nach |
| Brust | Tief und breit | Schwarz-weiße Streifen | Hebt und senkt sich ruhig |
| Bauch | Straff | Schwarz-weiße Streifen | Schwingt kaum nach |
| Po | Kräftige Kruppe | Schwarz-weiße Streifen | Wiegt sich beim Gehen |
| Kopf | Lang, tiefe Ganasche, gerade Nasenlinie, schräg nach unten getragen | Schwarz-weiße Streifen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Stehmähne | Kurz und borstig | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Langer Schweif | Festes Haar | Schwingt weich mit |
| Zunge | Lang und schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Kuh
Der Katalog MUST die Art „Kuh“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Kuh vollständig beschrieben
- **WHEN** die Merkmale von „Kuh“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Stämmig, gespaltener Huf | Geflecktes Fell | Federnd |
| Hinterbeine | Stämmig, gespaltener Huf | Geflecktes Fell | Federnd |
| Vorderfüße | Gespaltener Huf, breit | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Gespaltener Huf, breit | Dunkles Horn | Folgt dem Bein |
| Schwanz | Lang und dünn | Kurzes Fell | Pendelt |
| Rüssel/Nase | Breites Flotzmaul | Rosa, feucht | Schnuppert leicht |
| Schnauze/Mund | Breites, stumpfes Maul | Geflecktes Fell | Kaut wieder |
| Augen | Groß und sanft | Runde Pupille | Blinzeln häufiger |
| Ohren | Seitlich abstehend | Geflecktes Fell | Zucken, schwingen nach |
| Brust | Tief, mit Wamme | Schwarz-weiß gefleckt | Hebt und senkt sich ruhig |
| Bauch | Breit und schwer, mit Euter | Schwarz-weiß gefleckt | Schwingt kaum nach |
| Po | Kantig | Schwarz-weiß gefleckt | Wiegt sich beim Gehen |
| Kopf | Lang und breit, tief getragen | Geflecktes Fell | Nickt ruhig |
| Hörner | Kurze, geschwungene Hörner | Hartes Horn | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Stirnlocken | Krauses Haar | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Lange Wimpern | Feine dunkle Haare | Folgen dem Lid nicht, federn kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Quaste | Dunkles Haar | Schwingt weich mit |
| Zunge | Lang und kräftig | Rau, feucht | Greift weit heraus und rollt sich hoch |

### Requirement: Merkmale: Schwein
Der Katalog MUST die Art „Schwein“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schwein vollständig beschrieben
- **WHEN** die Merkmale von „Schwein“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz, Klauen | Rosa Haut | Federnd |
| Hinterbeine | Kurz, Klauen | Rosa Haut | Federnd |
| Vorderfüße | Klauen mit Afterklauen | Helles Horn | Folgt dem Bein |
| Hinterfüße | Klauen mit Afterklauen | Helles Horn | Folgt dem Bein |
| Schwanz | Ringelschwanz, anderthalb Windungen | Rosa Haut | Wackelt |
| Rüssel/Nase | Breite Rüsselscheibe, zwei Nasenlöcher | Rosa, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurzer, dicker Kegel unter der Rüsselscheibe | Rosa Haut | Schmatzt |
| Augen | Klein, mit schwerem Lid | Runde Pupille | Blinzeln häufiger |
| Ohren | Flache Dreiecke, nach vorn geklappt | Rosa Haut | Zucken, schwingen nach |
| Brust | Rund | Rosa Haut, Borsten | Hebt und senkt sich ruhig |
| Bauch | Tonne, gerader Rücken | Rosa Haut, Borsten | Schwingt weit nach |
| Po | Praller Schinken | Rosa Haut, Borsten | Wiegt sich beim Gehen |
| Kopf | Hoher Keil ohne Hals, Kehlbacken | Rosa Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Feine Nackenborsten | Helle Borsten | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Helle Wimpern | Feine Borsten | Federt kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Schaf
Der Katalog MUST die Art „Schaf“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schaf vollständig beschrieben
- **WHEN** die Merkmale von „Schaf“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dünn und dunkel | Dichte Wolle | Federnd |
| Hinterbeine | Dünn und dunkel | Dichte Wolle | Federnd |
| Vorderfüße | Kleiner gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Kleiner gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Kurz und wollig | Dichte Wolle | Pendelt |
| Rüssel/Nase | Weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Schmales Maul | Dunkles Gesicht | Kaut seitlich |
| Augen | Gelb | Querliegende Pupille | Blinzeln häufiger |
| Ohren | Seitlich, hängend | Dichte Wolle | Zucken, schwingen nach |
| Brust | Wollig | Dichte Wolle | Hebt und senkt sich ruhig |
| Bauch | Rund und wollig | Dichte Wolle | Schwingt weit nach |
| Po | Wollig | Dichte Wolle | Wiegt sich beim Gehen |
| Kopf | Schmal, kurzer Wollhals | Dunkles Gesicht | Nickt ruhig |
| Hörner | Eingerollte Widderhörner, hinter dem Auge | Hartes Horn | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Wollschopf und Wollkragen | Dichte Wolle | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Wollige Manschetten | Dichte Wolle | Federt kaum |
| Beinhaare | Wollige Hosen | Dichte Wolle | Federt kaum |
| Bauchhaare | Wollvlies | Dichte Wolle | Federt kaum |
| Po-Haare | Wollvlies | Dichte Wolle | Federt kaum |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Ziege
Der Katalog MUST die Art „Ziege“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Ziege vollständig beschrieben
- **WHEN** die Merkmale von „Ziege“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Trittsicher | Raues Fell | Federnd |
| Hinterbeine | Trittsicher | Raues Fell | Federnd |
| Vorderfüße | Trittsicherer gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Trittsicherer gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Kurz, aufgestellt | Raues Fell | Pendelt |
| Rüssel/Nase | Weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Schmales Maul | Raues Fell | Meckert und kaut |
| Augen | Gelb | Querliegende Pupille | Blinzeln häufiger |
| Ohren | Länglich, seitlich | Raues Fell | Zucken, schwingen nach |
| Brust | Schmal | Raues helles Fell | Hebt und senkt sich ruhig |
| Bauch | Gewölbt | Raues helles Fell | Schwingt kaum nach |
| Po | Eckig | Raues helles Fell | Wiegt sich beim Gehen |
| Kopf | Schmal | Raues Fell | Nickt ruhig |
| Hörner | Nach hinten gebogen | Hartes Horn | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Struppiger Schopf | Raues Fell | Schwingt weich mit |
| Gesichtshaare | Ziegenbart | Raues Haar | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Zottelige Hosen | Raues Fell | Schwingt weich mit |
| Bauchhaare | Zottelige Fransen | Raues Fell | Schwingt weich mit |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und flink | Rosa, feucht | Schnellt beim Meckern hervor |

### Requirement: Merkmale: Hirsch
Der Katalog MUST die Art „Hirsch“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Hirsch vollständig beschrieben
- **WHEN** die Merkmale von „Hirsch“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr schlank | Rotbraunes Fell | Federnd |
| Hinterbeine | Sehr schlank | Rotbraunes Fell | Federnd |
| Vorderfüße | Schmaler gespaltener Huf | Schwarzes Horn | Folgt dem Bein |
| Hinterfüße | Schmaler gespaltener Huf | Schwarzes Horn | Folgt dem Bein |
| Schwanz | Kurzer Wedel | Rotbraunes Fell | Pendelt |
| Rüssel/Nase | Nasenspiegel | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Schmales Maul | Helles Fell | Kaum bewegt |
| Augen | Groß und dunkel | Runde Pupille | Blinzeln häufiger |
| Ohren | Groß, seitlich | Rotbraunes Fell | Zucken, schwingen nach |
| Brust | Schlank | Rotbraunes Fell | Hebt und senkt sich ruhig |
| Bauch | Hochgezogen | Rotbraunes Fell | Schwingt kaum nach |
| Po | Heller Spiegel | Rotbraunes Fell | Wiegt sich beim Gehen |
| Kopf | Schmal und edel | Rotbraunes Fell | Nickt ruhig |
| Hörner | Verzweigtes Geweih | Raues Geweih | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Halsmähne | Langes, dunkles Fell | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Lange Wimpern | Feine dunkle Haare | Folgen dem Lid nicht, federn kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Heller Spiegel | Weiches helles Fell | Schwingt weich mit |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Giraffe
Der Katalog MUST die Art „Giraffe“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Giraffe vollständig beschrieben
- **WHEN** die Merkmale von „Giraffe“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr lang | Netzmuster | Federnd |
| Hinterbeine | Sehr lang | Netzmuster | Federnd |
| Vorderfüße | Großer gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Großer gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Lang und dünn | Kurzes Fell | Pendelt |
| Rüssel/Nase | Weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Lang, bewegliche Lippen | Helles Fell | Kaut langsam |
| Augen | Groß und dunkel | Runde Pupille | Blinzeln häufiger |
| Ohren | Schmal, seitlich | Netzmuster | Zucken, schwingen nach |
| Brust | Hoch und schmal | Braune Flecken mit hellem Netz | Hebt und senkt sich ruhig |
| Bauch | Kurz | Braune Flecken mit hellem Netz | Schwingt kaum nach |
| Po | Abfallend | Braune Flecken mit hellem Netz | Wiegt sich beim Gehen |
| Kopf | Klein auf sehr langem Hals | Netzmuster | Nickt ruhig |
| Hörner | Zwei Knochenzapfen | Mit Fell überzogen | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Kurze Stehmähne | Borstig, rotbraun | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Sehr lange Wimpern | Feine dunkle Haare | Folgen dem Lid nicht, federn kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Lange schwarze Quaste | Langes Haar | Schwingt weich mit |
| Zunge | Sehr lange Greifzunge | Blauschwarz, feucht | Greift weit heraus und rollt sich hoch |

### Requirement: Merkmale: Kamel
Der Katalog MUST die Art „Kamel“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Kamel vollständig beschrieben
- **WHEN** die Merkmale von „Kamel“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lang, breite Schwielensohle | Sandfarbene Wolle | Federnd |
| Hinterbeine | Lang, breite Schwielensohle | Sandfarbene Wolle | Federnd |
| Vorderfüße | Breite Schwielensohle, zwei Zehen | Sandfarbene Wolle | Folgt dem Bein |
| Hinterfüße | Breite Schwielensohle, zwei Zehen | Sandfarbene Wolle | Folgt dem Bein |
| Schwanz | Dünn | Kurzes Haar | Pendelt |
| Rüssel/Nase | Weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Hängende, gespaltene Lippe | Helle Wolle | Mahlt seitlich |
| Augen | Halb geschlossen | Runde Pupille | Blinzeln selten |
| Ohren | Klein und rund | Sandfarbene Wolle | Zucken, schwingen nach |
| Brust | Tief | Sandfarbene Wolle | Hebt und senkt sich ruhig |
| Bauch | Mit zwei Höckern | Sandfarbene Wolle | Schwingt kaum nach |
| Po | Schmal | Sandfarbene Wolle | Wiegt sich beim Gehen |
| Kopf | Flach, gebogener Hals | Sandfarbene Wolle | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Schopf | Krause Wolle | Schwingt weich mit |
| Gesichtshaare | Kehlmähne | Lange Wolle | Schwingt weich mit |
| Augenbrauen | Buschig, lange Wimpern | Krauses Haar | Federt kaum |
| Armhaare | Zottelige Oberarme | Lange Wolle | Schwingt weich mit |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Kleine Quaste | Langes Haar | Schwingt weich mit |
| Zunge | Breit | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Nashorn
Der Katalog MUST die Art „Nashorn“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Nashorn vollständig beschrieben
- **WHEN** die Merkmale von „Nashorn“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und säulenförmig, drei Zehen | Panzerartige Haut | Federnd |
| Hinterbeine | Kurz und säulenförmig, drei Zehen | Panzerartige Haut | Federnd |
| Vorderfüße | Rund, drei breite Zehen | Panzerartige Haut | Folgt dem Bein |
| Hinterfüße | Rund, drei breite Zehen | Panzerartige Haut | Folgt dem Bein |
| Schwanz | Kurz und dünn | Dicke Haut | Pendelt |
| Rüssel/Nase | Weite Nüstern seitlich über dem Maul | Dicke graue Haut | Schnuppert leicht |
| Schnauze/Mund | Breites, stumpfes Maul mit gerader Lippe | Dicke graue Haut | Kaum bewegt |
| Augen | Klein, seitlich | Runde Pupille | Blinzeln selten |
| Ohren | Aufrechte Tüten | Panzerartige Haut | Zucken, schwingen nach |
| Brust | Gewaltig, mit Nackenbuckel | Dicke graue Haut | Hebt und senkt sich ruhig |
| Bauch | Tonnenförmig, hängt tief | Dicke graue Haut | Schwingt weit nach |
| Po | Breit und rund | Dicke graue Haut | Wiegt sich beim Gehen |
| Kopf | Lang, tief und schwer, gesenkt getragen | Dicke graue Haut | Nickt schwer |
| Hörner | Zwei Nasenhörner: vorn ein dicker Kegel auf der Nasenspitze, dahinter ein kleines | Hartes Horn | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Kleine Quaste | Drahtige Haare | Schwingt weich mit |
| Zunge | Breit und kurz | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Nilpferd
Der Katalog MUST die Art „Nilpferd“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Nilpferd vollständig beschrieben
- **WHEN** die Merkmale von „Nilpferd“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und tonnig | Glatte dicke Haut | Federnd |
| Hinterbeine | Kurz und tonnig | Glatte dicke Haut | Federnd |
| Vorderfüße | Rund, vier Zehen | Glatte dicke Haut | Folgt dem Bein |
| Hinterfüße | Rund, vier Zehen | Glatte dicke Haut | Folgt dem Bein |
| Schwanz | Kurzer, flacher Schwanz | Glatte Haut | Pendelt |
| Rüssel/Nase | Verschließbare Nüstern auf Höckern | Glatte Haut | Schnuppert leicht |
| Schnauze/Mund | Breite Kastenschnauze, vorn am breitesten, flache Nasenhügel, lange, hinten hochgezogene Maullinie, große Hauer | Glatte Haut | Reißt es weit auf |
| Augen | Klein, auf Höckern | Runde Pupille | Blinzeln häufiger |
| Ohren | Winzig und rund, innen rosa, oben am Hinterkopf | Glatte dicke Haut | Zucken, schwingen nach |
| Brust | Tonnenförmig | Glatte dicke Haut | Hebt und senkt sich ruhig |
| Bauch | Glatte Tonne, hängt tief | Glatte dicke Haut | Schwingt weit nach |
| Po | Rund | Glatte dicke Haut | Wiegt sich beim Gehen |
| Kopf | Riesig, Augen und Ohren auf Höckern | Glatte dicke Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Einzelne Borsten | Dicke Borsten | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und dick | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Affe
Der Katalog MUST die Art „Affe“ (Gruppe „Menschen und Affen“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Affe vollständig beschrieben
- **WHEN** die Merkmale von „Affe“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lange Greifarme, stützen sich auf | Dunkelbraunes Fell | Federnd |
| Hinterbeine | Kurz und gebeugt, Greiffuß | Dunkelbraunes Fell | Federnd |
| Vorderfüße | Greifhand, lange Finger | Helle Haut | Folgt dem Bein |
| Hinterfüße | Greiffuß, abstehender großer Zeh | Helle Haut | Folgt dem Bein |
| Schwanz | Langer Greifschwanz, in einem runden Bogen aufwärts gerollt | Dunkelbraunes Fell | Ringelt sich |
| Rüssel/Nase | Flach, zwei Löcher | Dunkle Haut | Schnuppert leicht |
| Schnauze/Mund | Vorgewölbte, runde Schnauze | Helle Haut | Schnattert |
| Augen | Groß, rund und offen, nach vorn | Runde Pupille | Blinzeln selten |
| Ohren | Runde Ohren seitlich am Kopf | Dunkelbraunes Fell | Zucken, schwingen nach |
| Brust | Schmaler Brustkorb, vornübergebeugt | Dunkelbraunes Fell | Hebt und senkt sich ruhig |
| Bauch | Rundlich | Dunkelbraunes Fell | Schwingt kaum nach |
| Po | Schmal | Dunkelbraunes Fell | Wiegt sich beim Gehen |
| Kopf | Rund, helle herzförmige Gesichtsmaske | Fell und helle Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Kurzer Haarschopf | Dunkelbraunes Fell | Schwingt weich mit |
| Gesichtshaare | Kurzer Backenbart | Dunkelbraunes Fell | Schwingt weich mit |
| Augenbrauen | Fein und hell | Kurzes Haar | Federt kaum |
| Armhaare | Behaart | Dunkelbraunes Fell | Schwingt weich mit |
| Beinhaare | Behaart | Dunkelbraunes Fell | Schwingt weich mit |
| Bauchhaare | Weiches Brusthaar | Dunkelbraunes Fell | Schwingt weich mit |
| Po-Haare | Struppig | Dunkelbraunes Fell | Schwingt weich mit |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Mensch
Der Katalog MUST die Art „Mensch“ (Gruppe „Menschen und Affen“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Mensch vollständig beschrieben
- **WHEN** die Merkmale von „Mensch“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Arm im kurzen Ärmel | Haut | Federnd |
| Hinterbeine | Gerades, kräftiges Bein im Hosenbein | Haut | Federnd |
| Vorderfüße | Hand mit vier Fingern und Daumen | Haut | Folgt dem Bein |
| Hinterfüße | Nackter Fuß, runde Zehen | Haut | Folgt dem Bein |
| Schwanz | Keiner | – | – |
| Rüssel/Nase | Kleine Stupsnase | Haut | Schnuppert leicht |
| Schnauze/Mund | Lächelnder Mund, rundes Kinn | Haut | Lächelt und spricht |
| Augen | Groß und rund, blau | Runde Pupille | Blinzeln häufiger |
| Ohren | Muschelförmig, stehen etwas ab | Haut | Unbewegt |
| Brust | Aufrecht, runde Schultern | Blaues Hemd | Hebt und senkt sich ruhig |
| Bauch | Gerade, ohne Taille | Blaues Hemd | Schwingt kaum nach |
| Po | Rund | Dunkle Hose | Wiegt sich beim Gehen |
| Kopf | Groß und rund, mit Hinterkopf, weichen Wangen und Kinn | Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Weiche Frisur mit Pony | Braunes Haar | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Geschwungen | Kurzes Haar | Federt kaum |
| Armhaare | Leichter Flaum | Feine Härchen | Federt kaum |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Kurz und rund | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Huhn
Der Katalog MUST die Art „Huhn“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Huhn vollständig beschrieben
- **WHEN** die Merkmale von „Huhn“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Dünn, vier Zehen | Braune Federn | Federnd |
| Vorderfüße | Schlanker Vogelfuß, vier Zehen | Gelbe Schuppen | Folgt dem Bein |
| Hinterfüße | Schlanker Vogelfuß, vier Zehen | Gelbe Schuppen | Folgt dem Bein |
| Schwanz | Hochstehender Federbusch | Lange, gebogene Federn | Wippt und fächert leicht |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Kurzer, spitzer Kegelschnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Klein, orange | Runde Pupille | Blinzeln häufiger |
| Ohren | Kleine Ohrscheiben | Braune Federn | Unbewegt |
| Brust | Tief und gewölbt | Braune Federn | Hebt und senkt sich ruhig |
| Bauch | Rund und gedrungen | Braune Federn | Schwingt kaum nach |
| Po | Aufgestellt | Braune Federn | Wiegt sich beim Gehen |
| Kopf | Klein, roter Kamm | Federn | Ruckt beim Gehen |
| Hörner | Keine | – | – |
| Flügel | Kurze, ovale Flügel | Braune Federn | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und spitz | Rosa, feucht | Schnellt selten kurz hervor |

### Requirement: Merkmale: Adler
Der Katalog MUST die Art „Adler“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Adler vollständig beschrieben
- **WHEN** die Merkmale von „Adler“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Befiederte Hosen, scharfe Fänge | Dunkle Federn | Federnd |
| Vorderfüße | Fänge mit Dolchkrallen | Gelbe Schuppen | Folgt dem Bein |
| Hinterfüße | Fänge mit Dolchkrallen | Gelbe Schuppen | Folgt dem Bein |
| Schwanz | Breiter weißer Fächer | Lange Federn | Wippt und fächert leicht |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Hoher Hakenschnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Gelb, scharf | Runde Pupille | Blinzeln häufiger |
| Ohren | Unter Federn verborgen | Dunkle Federn | Unbewegt |
| Brust | Breit und kräftig | Dunkle Federn | Hebt und senkt sich ruhig |
| Bauch | Kompakt | Dunkle Federn | Schwingt kaum nach |
| Po | Schmal | Dunkle Federn | Wiegt sich beim Gehen |
| Kopf | Weiß, flache Stirn, Wulst über den Augen | Weiße Federn | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Riesige Schwingen, gestufte Schwungfedern | Dunkle Schwungfedern | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und spitz | Rosa, feucht | Schnellt selten kurz hervor |

### Requirement: Merkmale: Pinguin
Der Katalog MUST die Art „Pinguin“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Pinguin vollständig beschrieben
- **WHEN** die Merkmale von „Pinguin“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Sehr kurz, unter dem Bauch | Dichte kurze Federn | Federnd |
| Vorderfüße | Breiter, flacher Schwimmfuß | Orange, ledrige Haut | Folgt dem Bein |
| Hinterfüße | Breiter, flacher Schwimmfuß | Orange, ledrige Haut | Folgt dem Bein |
| Schwanz | Kurzer, steifer Keilschwanz | Steife Federn | Stützt beim Stehen |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Schlanker, leicht gebogener Schnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Dunkel | Runde Pupille | Blinzeln häufiger |
| Ohren | Unter Federn verborgen | Dichte kurze Federn | Unbewegt |
| Brust | Schmale Schultern | Schwarzer Rücken, weißer Bauch | Hebt und senkt sich ruhig |
| Bauch | Birnenförmig, weiß | Schwarzer Rücken, weißer Bauch | Schwingt kaum nach |
| Po | Breit und rund | Schwarzer Rücken, weißer Bauch | Wiegt sich beim Gehen |
| Kopf | Rund und schwarz, gelber Fleck an der Seite | Schwarze Federn | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Kräftige Paddelflossen, leicht abgespreizt | Dichte kurze Federn | Rudern leicht, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und spitz | Rosa, feucht | Schnellt selten kurz hervor |

### Requirement: Merkmale: Strauß
Der Katalog MUST die Art „Strauß“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Strauß vollständig beschrieben
- **WHEN** die Merkmale von „Strauß“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Sehr lang und stark, zwei Zehen | Lockere Federn | Federnd |
| Vorderfüße | Laufbein mit zwei Zehen | Rosa Schuppen | Folgt dem Bein |
| Hinterfüße | Laufbein mit zwei Zehen | Rosa Schuppen | Folgt dem Bein |
| Schwanz | Weiße Schmuckfedern | Lockere Federn | Wippt und fächert leicht |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Flacher, breiter Schnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Riesig | Runde Pupille | Blinzeln häufiger |
| Ohren | Kleine Öffnungen | Lockere Federn | Unbewegt |
| Brust | Rund | Schwarze lockere Federn | Hebt und senkt sich ruhig |
| Bauch | Rund und flauschig | Schwarze lockere Federn | Schwingt kaum nach |
| Po | Buschig | Schwarze lockere Federn | Wiegt sich beim Gehen |
| Kopf | Winzig auf langem Hals | Fast nackte Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Kurz, zum Balancieren | Schwarz-weiße Federn | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Flaum | Feine Borsten | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Sehr lange Wimpern | Feine dunkle Haare | Folgen dem Lid nicht, federn kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und spitz | Rosa, feucht | Schnellt selten kurz hervor |

### Requirement: Merkmale: Krokodil
Der Katalog MUST die Art „Krokodil“ (Gruppe „Reptilien und Frösche“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Krokodil vollständig beschrieben
- **WHEN** die Merkmale von „Krokodil“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz, seitlich abgespreizt, Krallen | Gepanzerte Schuppen | Federnd |
| Hinterbeine | Kurz, seitlich abgespreizt, Schwimmhäute | Gepanzerte Schuppen | Federnd |
| Vorderfüße | Fünf gespreizte Finger, Krallen | Gepanzerte Schuppen | Folgt dem Bein |
| Hinterfüße | Vier Zehen, Schwimmhäute | Gepanzerte Schuppen | Folgt dem Bein |
| Schwanz | Mächtiger Ruderschwanz mit Schuppenkamm | Gepanzerte Schuppen | Pendelt |
| Rüssel/Nase | Nüstern auf der Schnauzenspitze | Schuppen | Schnuppert leicht |
| Schnauze/Mund | Sehr lang, viele Zähne | Gepanzerte Schuppen | Klappt langsam auf |
| Augen | Gelb, hoch sitzend | Senkrechte Pupille | Blinzeln selten |
| Ohren | Schlitze hinter den Augen | Gepanzerte Schuppen | Unbewegt |
| Brust | Flach | Gepanzerte Schuppen | Hebt und senkt sich ruhig |
| Bauch | Flach und breit, Rückenschilde | Gepanzerte Schuppen | Schwingt kaum nach |
| Po | Flach | Gepanzerte Schuppen | Wiegt sich beim Gehen |
| Kopf | Flach, Augenhöcker | Gepanzerte Schuppen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit, am Boden festgewachsen | Rosa, feucht | Kaum beweglich |

### Requirement: Merkmale: Schildkröte
Der Katalog MUST die Art „Schildkröte“ (Gruppe „Reptilien und Frösche“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schildkröte vollständig beschrieben
- **WHEN** die Merkmale von „Schildkröte“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Stämmig, Krallen | Schuppige Haut | Federnd |
| Hinterbeine | Stämmig, Krallen | Schuppige Haut | Federnd |
| Vorderfüße | Stummelfuß, fünf Krallen | Schuppige Haut | Folgt dem Bein |
| Hinterfüße | Stummelfuß, fünf Krallen | Schuppige Haut | Folgt dem Bein |
| Schwanz | Kurz und spitz | Schuppige Haut | Pendelt |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Zahnloser Hornschnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Klein, dunkel | Runde Pupille | Blinzeln selten |
| Ohren | Nicht sichtbar | Schuppige Haut | Unbewegt |
| Brust | Im Panzer verborgen | Schuppige Haut | Hebt und senkt sich ruhig |
| Bauch | Unter gewölbtem Panzer | Schuppige Haut | Schwingt kaum nach |
| Po | Im Panzer verborgen | Schuppige Haut | Wiegt sich beim Gehen |
| Kopf | Klein, faltiger Hals | Schuppige Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Dick und kurz | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Frosch
Der Katalog MUST die Art „Frosch“ (Gruppe „Reptilien und Frösche“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Frosch vollständig beschrieben
- **WHEN** die Merkmale von „Frosch“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurze Stützbeine, Finger ohne Krallen | Feuchte Haut | Federnd |
| Hinterbeine | Lange Sprungbeine, in der Hocke gefaltet | Feuchte Haut | Federnd |
| Vorderfüße | Vier Finger mit Haftballen | Feuchte Haut | Folgt dem Bein |
| Hinterfüße | Sehr lange Zehen, Schwimmhäute | Feuchte Haut | Folgt dem Bein |
| Schwanz | Keiner | – | – |
| Rüssel/Nase | Zwei Löcher | Feuchte Haut | Schnuppert leicht |
| Schnauze/Mund | Breite Maulspalte bis hinter die Augen, zahnlos | Feuchte Haut | Quakt |
| Augen | Große Kugeln oben auf dem Kopf | Waagerechte Pupille | Blinzeln häufiger |
| Ohren | Rundes Trommelfell hinter dem Auge | Feuchte Haut | Unbewegt |
| Brust | Breit, vorn hoch | Feuchte grüne Haut | Hebt und senkt sich ruhig |
| Bauch | Kurz und rund, fällt nach hinten ab | Feuchte grüne Haut | Schwingt kaum nach |
| Po | Schmal und tief | Feuchte grüne Haut | Wiegt sich beim Gehen |
| Kopf | Breit und flach, Augen obenauf | Feuchte grüne Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Lange Klebezunge | Rosa, klebrig | Schnellt blitzartig heraus |

### Requirement: Merkmale: Goldfisch
Der Katalog MUST die Art „Goldfisch“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Goldfisch vollständig beschrieben
- **WHEN** die Merkmale von „Goldfisch“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Zarte Brustflosse | Dünne Flossenhaut | Rudert sanft |
| Hinterbeine | Bauchflosse | Dünne Flossenhaut | Rudert sanft |
| Vorderfüße | Fächerflosse | Dünne Flossenhaut | Folgt dem Bein |
| Hinterfüße | Fächerflosse | Dünne Flossenhaut | Folgt dem Bein |
| Schwanz | Große zweigeteilte Schleierflosse | Dünne Flossenhaut | Wedelt weich hin und her |
| Rüssel/Nase | Kleine Gruben | Schuppen | Schnuppert leicht |
| Schnauze/Mund | Kleines rundes Maul vorn | Schuppen | Schnappt nach Luft |
| Augen | Groß, rund, lidlos | Runde Pupille | Blinzeln selten |
| Ohren | Kiemendeckel | Goldene Schuppen | Unbewegt |
| Brust | Hoch und seitlich flach | Goldene Schuppen | Hebt und senkt sich ruhig |
| Bauch | Eiförmig, hochrückig | Goldene Schuppen | Schwingt kaum nach |
| Po | Schmal | Goldene Schuppen | Wiegt sich beim Gehen |
| Kopf | Kurz und hoch, Kiemendeckel | Goldene Schuppen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Hai
Der Katalog MUST die Art „Hai“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Hai vollständig beschrieben
- **WHEN** die Merkmale von „Hai“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lange, sichelförmige Brustflosse | Glatte, feste Haut | Rudert sanft |
| Hinterbeine | Kleine Bauchflosse | Glatte, feste Haut | Rudert sanft |
| Vorderfüße | Spitze, steife Flosse | Raue Haut | Folgt dem Bein |
| Hinterfüße | Spitze, steife Flosse | Raue Haut | Folgt dem Bein |
| Schwanz | Sichel, oberer Lappen länger | Raue Haut | Schlägt kraftvoll |
| Rüssel/Nase | Empfindliche Schnauzenspitze | Raue Haut | Schnuppert leicht |
| Schnauze/Mund | Unterständig, Zahnreihen | Raue Haut | Leicht geöffnet |
| Augen | Schwarz und starr | Runde Pupille | Blinzeln selten |
| Ohren | Keine | Raue graue Haut | Unbewegt |
| Brust | Glatter Torpedo, fünf Kiemenspalten | Raue graue Haut, weißer Bauch | Hebt und senkt sich ruhig |
| Bauch | Lang gestreckt, hohe Rückenflosse | Raue graue Haut, weißer Bauch | Schwingt kaum nach |
| Po | Schlank auslaufend | Raue graue Haut, weißer Bauch | Wiegt sich beim Gehen |
| Kopf | Spitze, flache Schnauze | Raue graue Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Delfin
Der Katalog MUST die Art „Delfin“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Delfin vollständig beschrieben
- **WHEN** die Merkmale von „Delfin“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Langer, gebogener Flipper | Glatte, feste Haut | Rudert sanft |
| Hinterbeine | Keine | – | – |
| Vorderfüße | Runde Paddelflosse | Glatte Haut | Folgt dem Bein |
| Hinterfüße | Runde Paddelflosse | Glatte Haut | Folgt dem Bein |
| Schwanz | Schlanker Schwanzstiel mit breiter, gekerbter Fluke | Glatte Haut | Schlägt auf und ab |
| Rüssel/Nase | Runde Schnabelspitze | Glatte Haut | Schnuppert leicht |
| Schnauze/Mund | Kurzer, kräftiger Schnabel, Dauerlächeln | Glatte Haut | Schnattert |
| Augen | Freundlich, seitlich hinter dem Mundwinkel | Runde Pupille | Blinzeln häufiger |
| Ohren | Kaum sichtbar | Glatte Haut | Unbewegt |
| Brust | Glatte Spindel, hier am dicksten | Glatte blaugraue Haut | Hebt und senkt sich ruhig |
| Bauch | Glatt, trägt die Sichelflosse in der Körpermitte | Glatte blaugraue Haut | Schwingt kaum nach |
| Po | Verjüngt sich zum Schwanzstiel | Glatte blaugraue Haut | Wiegt sich beim Gehen |
| Kopf | Weich gerundete Stirn, die steil zum kurzen Schnabel abfällt | Glatte Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Kurz | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Tyrannosaurus Rex
Der Katalog MUST die Art „Tyrannosaurus Rex“ (Gruppe „Dinosaurier“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Tyrannosaurus Rex vollständig beschrieben
- **WHEN** die Merkmale von „Tyrannosaurus Rex“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Winzige Ärmchen, zwei Krallen | Schuppige Haut | Federnd |
| Hinterbeine | Gewaltige Laufbeine, drei Krallen | Schuppige Haut | Federnd |
| Vorderfüße | Zwei Finger, Hakenkrallen | Schuppige Haut | Folgt dem Bein |
| Hinterfüße | Gewaltiger Raubfuß, drei Krallen | Schuppige Haut | Folgt dem Bein |
| Schwanz | Langer Balanceschwanz | Schuppige Haut | Schwingt zum Ausgleich |
| Rüssel/Nase | Große Nüstern | Schuppige Haut | Schnuppert leicht |
| Schnauze/Mund | Gewaltiges Maul, Dolchzähne | Schuppige Haut | Brüllt gelegentlich |
| Augen | Klein, bernsteinfarben | Senkrechte Pupille | Blinzeln häufiger |
| Ohren | Kleine Öffnungen | Schuppige Haut | Unbewegt |
| Brust | Tief | Schuppige Haut, dunkle Streifen | Hebt und senkt sich ruhig |
| Bauch | Gewölbt | Schuppige Haut, dunkle Streifen | Schwingt kaum nach |
| Po | Kräftige Hüfte | Schuppige Haut, dunkle Streifen | Wiegt sich beim Gehen |
| Kopf | Riesig, S-förmiger Hals | Schuppige Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Kräftig, spitz | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Triceratops
Der Katalog MUST die Art „Triceratops“ (Gruppe „Dinosaurier“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Triceratops vollständig beschrieben
- **WHEN** die Merkmale von „Triceratops“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Stämmig, stumpfe Nägel | Dicke Schuppenhaut | Federnd |
| Hinterbeine | Stämmig, stumpfe Nägel | Dicke Schuppenhaut | Federnd |
| Vorderfüße | Rund, stumpfe Hufnägel | Dicke Schuppenhaut | Folgt dem Bein |
| Hinterfüße | Rund, stumpfe Hufnägel | Dicke Schuppenhaut | Folgt dem Bein |
| Schwanz | Kurz und dick | Dicke Schuppenhaut | Pendelt |
| Rüssel/Nase | Große Nasenhöhlen | Schuppenhaut | Schnuppert leicht |
| Schnauze/Mund | Hoher, gebogener Papageienschnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Klein, geschützt | Runde Pupille | Blinzeln häufiger |
| Ohren | Kleine Öffnungen | Dicke Schuppenhaut | Unbewegt |
| Brust | Mächtig | Dicke Schuppenhaut | Hebt und senkt sich ruhig |
| Bauch | Tonnenförmig | Dicke Schuppenhaut | Schwingt weit nach |
| Po | Hoch gewölbt | Dicke Schuppenhaut | Wiegt sich beim Gehen |
| Kopf | Riesig, mit hohem, schräg nach hinten stehendem Nackenschild | Dicke Schuppenhaut | Nickt ruhig |
| Hörner | Zwei lange, dicke Überaugenhörner und ein kurzes Nasenhorn | Hartes Horn | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Dick | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Brachiosaurus
Der Katalog MUST die Art „Brachiosaurus“ (Gruppe „Dinosaurier“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Brachiosaurus vollständig beschrieben
- **WHEN** die Merkmale von „Brachiosaurus“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lange Säulen | Faltige Haut | Federnd |
| Hinterbeine | Säulen, kürzer als vorn | Faltige Haut | Federnd |
| Vorderfüße | Säulenfuß, kleine Nägel | Faltige Haut | Folgt dem Bein |
| Hinterfüße | Säulenfuß, kleine Nägel | Faltige Haut | Folgt dem Bein |
| Schwanz | Sehr lang, peitschenförmig | Faltige Haut | Pendelt |
| Rüssel/Nase | Hoch auf der Stirn | Faltige Haut | Schnuppert leicht |
| Schnauze/Mund | Breit, Löffelzähne | Faltige Haut | Kaut Blätter |
| Augen | Klein und friedlich | Runde Pupille | Blinzeln häufiger |
| Ohren | Kleine Öffnungen | Faltige Haut | Unbewegt |
| Brust | Riesig und hoch | Faltige graugrüne Haut | Hebt und senkt sich ruhig |
| Bauch | Tonnenförmig | Faltige graugrüne Haut | Schwingt weit nach |
| Po | Abfallend | Faltige graugrüne Haut | Wiegt sich beim Gehen |
| Kopf | Winzig auf riesigem Hals | Faltige Haut | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Lang, zum Blätterpflücken | Rau, feucht | Greift weit heraus und rollt sich hoch |

### Requirement: Merkmale: Stegosaurus
Der Katalog MUST die Art „Stegosaurus“ (Gruppe „Dinosaurier“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Stegosaurus vollständig beschrieben
- **WHEN** die Merkmale von „Stegosaurus“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und stämmig | Grüne Schuppen | Federnd |
| Hinterbeine | Lang und stämmig | Grüne Schuppen | Federnd |
| Vorderfüße | Kurzer Fuß, drei Hufnägel | Grüne Schuppen | Folgt dem Bein |
| Hinterfüße | Kurzer Fuß, drei Hufnägel | Grüne Schuppen | Folgt dem Bein |
| Schwanz | Mit Platten und vier kräftigen Stacheln | Grüne Schuppen | Pendelt |
| Rüssel/Nase | Schmale Nüstern | Schuppen | Schnuppert leicht |
| Schnauze/Mund | Schmaler Hornschnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Klein | Runde Pupille | Blinzeln häufiger |
| Ohren | Kleine Öffnungen | Grüne Schuppen | Unbewegt |
| Brust | Niedrig | Grüne Schuppen | Hebt und senkt sich ruhig |
| Bauch | Hochgewölbt, zwei Reihen großer Rückenplatten | Grüne Schuppen | Schwingt kaum nach |
| Po | Hoch, höchster Punkt des Rückens | Grüne Schuppen | Wiegt sich beim Gehen |
| Kopf | Winzig, tief getragen | Grüne Schuppen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Drache
Der Katalog MUST die Art „Drache“ (Gruppe „Fabelwesen“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Drache vollständig beschrieben
- **WHEN** die Merkmale von „Drache“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Stark, gebogene Krallen | Rote Schuppen | Federnd |
| Hinterbeine | Stark, gebogene Krallen | Rote Schuppen | Federnd |
| Vorderfüße | Drachenklaue, helle Krallen | Rote Schuppen | Folgt dem Bein |
| Hinterfüße | Drachenklaue, helle Krallen | Rote Schuppen | Folgt dem Bein |
| Schwanz | Lang, mit Pfeilspitze | Rote Schuppen | Peitscht langsam |
| Rüssel/Nase | Rauchende Nüstern | Rote Schuppen | Schnuppert leicht |
| Schnauze/Mund | Lang, Reißzähne | Rote Schuppen | Faucht gelegentlich |
| Augen | Glühend gelb | Senkrechte Pupille | Blinzeln häufiger |
| Ohren | Spitze Schuppenohren | Rote Schuppen | Zucken, schwingen nach |
| Brust | Mächtig | Rote Schuppen, goldener Bauch | Hebt und senkt sich ruhig |
| Bauch | Goldene Bauchplatten | Rote Schuppen, goldener Bauch | Schwingt kaum nach |
| Po | Kräftig | Rote Schuppen, goldener Bauch | Wiegt sich beim Gehen |
| Kopf | Gehörnt, langer Hals | Rote Schuppen | Nickt ruhig |
| Hörner | Lang, nach hinten geschwungen | Hartes Horn | Unbewegt |
| Flügel | Gewaltige Lederschwingen mit Fingerstreben | Dünne Flughaut | Schlagen beim Fliegen, stehen im Stand halb gefaltet über dem Rücken |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kinnbart | Goldglänzend | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Lang und gespalten | Dunkelrot, feucht | Züngelt |

### Requirement: Merkmale: Einhorn
Der Katalog MUST die Art „Einhorn“ (Gruppe „Fabelwesen“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Einhorn vollständig beschrieben
- **WHEN** die Merkmale von „Einhorn“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lang und sehnig, Huf | Schimmernd weißes Fell | Federnd |
| Hinterbeine | Lang und sehnig, Huf | Schimmernd weißes Fell | Federnd |
| Vorderfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Kurze Schweifrübe | Schimmernd weißes Fell | Schlägt nach Fliegen |
| Rüssel/Nase | Große, weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Breites, weiches Maul, kurze Maulspalte | Schimmernd weißes Fell | Schnaubt selten |
| Augen | Groß, seitlich | Dunkel, sanft | Blinzeln häufiger |
| Ohren | Klein und spitz | Schimmernd weißes Fell | Zucken, schwingen nach |
| Brust | Tief und breit | Schimmernd weißes Fell | Hebt und senkt sich ruhig |
| Bauch | Straff | Schimmernd weißes Fell | Schwingt kaum nach |
| Po | Kräftige Kruppe | Schimmernd weißes Fell | Wiegt sich beim Gehen |
| Kopf | Lang, tiefe Ganasche, gerade Nasenlinie, schräg nach unten getragen | Schimmernd weißes Fell | Nickt ruhig |
| Hörner | Ein langes Horn | Goldglänzend | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Lange, wellige Mähne | Langes rosa Haar | Schwingt weich mit |
| Gesichtshaare | Zarter Kinnbart | Rosa Haar | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Langer Behang an den Fesseln | Rosa Haar | Schwingt weich mit |
| Beinhaare | Langer Behang an den Fesseln | Rosa Haar | Schwingt weich mit |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Langer Schweif | Langes rosa Haar | Schwingt weich mit |
| Zunge | Lang und schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Pegasus
Der Katalog MUST die Art „Pegasus“ (Gruppe „Fabelwesen“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Pegasus vollständig beschrieben
- **WHEN** die Merkmale von „Pegasus“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lang und sehnig, Huf | Silberweißes Fell | Federnd |
| Hinterbeine | Lang und sehnig, Huf | Silberweißes Fell | Federnd |
| Vorderfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Runder Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Kurze Schweifrübe | Silberweißes Fell | Schlägt nach Fliegen |
| Rüssel/Nase | Große, weiche Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Breites, weiches Maul, kurze Maulspalte | Silberweißes Fell | Schnaubt selten |
| Augen | Groß, seitlich | Dunkel, sanft | Blinzeln häufiger |
| Ohren | Spitz, beweglich | Silberweißes Fell | Zucken, schwingen nach |
| Brust | Tief und breit | Silberweißes Fell | Hebt und senkt sich ruhig |
| Bauch | Straff | Silberweißes Fell | Schwingt kaum nach |
| Po | Kräftige Kruppe | Silberweißes Fell | Wiegt sich beim Gehen |
| Kopf | Lang, tiefe Ganasche, gerade Nasenlinie, schräg nach unten getragen | Silberweißes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Sehr große weiße Federschwingen, höher als der Rücken | Weiße Federn | Schlagen beim Fliegen, stehen im Stand halb gefaltet über dem Rücken |
| Kopfhaare | Lange Mähne, fällt zur Seite | Langes silbernes Haar | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Langer Schweif | Langes silbernes Haar | Schwingt weich mit |
| Zunge | Lang und schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Greif
Der Katalog MUST die Art „Greif“ (Gruppe „Fabelwesen“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Greif vollständig beschrieben
- **WHEN** die Merkmale von „Greif“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Adlerfänge | Löwenfell und Federn | Federnd |
| Hinterbeine | Löwenpranken | Löwenfell und Federn | Federnd |
| Vorderfüße | Adlerfänge | Gelbe Schuppen | Folgt dem Bein |
| Hinterfüße | Löwenpranke | Löwenfell und Federn | Folgt dem Bein |
| Schwanz | Langer Löwenschwanz, schwingt hinter dem Körper aus | Kurzes Fell | Pendelt |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Großer Hakenschnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Goldgelb, scharf | Runde Pupille | Blinzeln häufiger |
| Ohren | Spitze Federohren | Löwenfell und Federn | Zucken, schwingen nach |
| Brust | Breit, braun gefiedert | Braune Federn | Hebt und senkt sich ruhig |
| Bauch | Straff | Goldgelbes Löwenfell | Schwingt kaum nach |
| Po | Muskulös | Goldgelbes Löwenfell | Wiegt sich beim Gehen |
| Kopf | Weißer Adlerkopf mit Federkragen | Weiße Federn | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Große Adlerschwingen, über der Schulter aufgestellt | Braune Schwungfedern | Schlagen beim Fliegen, stehen im Stand halb gefaltet über dem Rücken |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Löwenquaste | Dunkles Haar | Schwingt weich mit |
| Zunge | Schmal und spitz | Rosa, feucht | Schnellt selten kurz hervor |

### Requirement: Aufnahmedatum der Arten
Der Katalog MUST für jede Art den Tag angeben, an dem sie ins Spiel kam, in der Zeitzone Europe/Berlin.

#### Scenario: Erste Arten
- **WHEN** die Angaben gelesen werden
- **THEN** steht bei Elefant und Hund der 25.12.2026 und bei den 39 Arten aus Build 24 der 26.12.2026

#### Scenario: Neue Art
- **WHEN** eine Art ohne eigenes Datum beschrieben wird
- **THEN** meldet die Typprüfung die fehlende Angabe

### Requirement: Füße und Hände aller Arten
Der Katalog MUST für jede Art die Füße oder Hände vorn und hinten unabhängig vom Bein beschreiben, auch für Arten ohne eigene Beine an dieser Stelle.

#### Scenario: Erkennbare Formen
- **WHEN** die Füße aller Arten abgefragt werden
- **THEN** gibt es Pfoten mit Zehen und Krallen, Tatzen, runde und gespaltene Hufe, Säulenfüße mit Nägeln, Vogelfüße, Fänge, Schwimmfüße, Flossen, Hände mit vier Fingern und Daumen und Füße mit fünf Zehen

#### Scenario: Art ohne Beine
- **WHEN** Fisch, Delfin oder ein Vogel für ein vorderes Bein gewählt werden
- **THEN** bieten sie eine Flosse oder einen Vogelfuß an

#### Scenario: Zwei Formen
- **WHEN** sich Vorder- und Hinterfuß einer Art unterscheiden, zum Beispiel Hand und Fuß des Menschen
- **THEN** stehen an jedem Bein beide Formen zur Wahl

### Requirement: Haare und Zunge je Art
Der Katalog MUST Haare, Augenbrauen und Zunge jeder Art mit eigener Form beschreiben und fehlende Merkmale mit „Keine“ führen.

#### Scenario: Eigene Formen
- **WHEN** die Haare und Zungen aller Arten verglichen werden
- **THEN** gibt es unter anderem Löwenmähne, fallende und stehende Pferdemähne, Schweif, Quaste, Ziegenbart, Schnurrhaare, Bartfäden, Mammutzotteln, Behang an den Fesseln, Frisur, gespaltene Zunge, Greifzunge und Klebezunge

### Requirement: Merkmale: Mammut
Der Katalog MUST die Art „Mammut“ (Gruppe „Andere Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Mammut vollständig beschrieben
- **WHEN** die Merkmale von „Mammut“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Säulenförmig, runder Fuß mit Nägeln | Dichtes braunes Fell | Steif, geringe Beugung |
| Hinterbeine | Säulenförmig, ovaler Fuß mit Nägeln | Dichtes braunes Fell | Steif, leichte Kniebeugung |
| Vorderfüße | Runder Säulenfuß mit Nägeln | Dichtes braunes Fell | Folgt dem Bein |
| Hinterfüße | Runder Säulenfuß mit Nägeln | Dichtes braunes Fell | Folgt dem Bein |
| Schwanz | Kurz und dünn | Dichtes braunes Fell | Pendelt langsam |
| Rüssel/Nase | Langer, behaarter Rüssel | Dichtes braunes Fell | Schlackert, mehrgliedrig |
| Schnauze/Mund | Kurzer Unterkiefer, zwei gewundene Stoßzähne | Dichtes braunes Fell | Kaum bewegt |
| Augen | Klein, seitlich | Braun, runde Pupille | Blinzeln selten |
| Ohren | Klein, dicht behaart | Dichtes braunes Fell | Fächern langsam |
| Brust | Breit und tief | Dichtes braunes Fell | Hebt und senkt sich ruhig |
| Bauch | Rund und schwer | Dichtes braunes Fell | Schwingt weit nach |
| Po | Breit und rund | Dichtes braunes Fell | Wiegt sich beim Gehen |
| Kopf | Hoher Schädel, zwei Stirnbeulen | Dichtes braunes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Zottiger Schopf | Langes, grobes Haar | Schwingt weich mit |
| Gesichtshaare | Zottiger Kinnbart | Langes, grobes Haar | Schwingt weich mit |
| Augenbrauen | Buschig | Grobes Haar | Federt kaum |
| Armhaare | Zotteln bis zum Fuß | Langes, grobes Haar | Schwingt weich mit |
| Beinhaare | Zotteln bis zum Fuß | Langes, grobes Haar | Schwingt weich mit |
| Bauchhaare | Bodenlanger Behang | Langes, grobes Haar | Schwingt weich mit |
| Po-Haare | Zottige Hosen | Langes, grobes Haar | Schwingt weich mit |
| Schwanzhaare | Zottige Quaste | Langes, grobes Haar | Schwingt weich mit |
| Zunge | Dick und kurz | Rosa, feucht | Kommt selten hervor |

### Requirement: Merkmale: Känguru
Der Katalog MUST die Art „Känguru“ (Gruppe „Andere Säugetiere“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Känguru vollständig beschrieben
- **WHEN** die Merkmale von „Känguru“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurze Ärmchen | Rotbraunes Fell | Federnd |
| Hinterbeine | Gewaltige Sprungbeine | Rotbraunes Fell | Hüpfen beidbeinig |
| Vorderfüße | Händchen mit dunklen Krallen | Rotbraunes Fell | Folgt dem Bein |
| Hinterfüße | Sehr langer Sprungfuß, eine große Zehe | Rotbraunes Fell | Folgt dem Bein |
| Schwanz | Dicker Stützschwanz bis zum Boden | Rotbraunes Fell | Stützt beim Stehen, wippt schwer |
| Rüssel/Nase | Breiter Nasenspiegel | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Schmales, weiches Maul | Helles Fell | Kaut Gras |
| Augen | Groß und dunkel | Runde Pupille | Blinzeln häufiger |
| Ohren | Groß, löffelförmig aufgestellt | Rotbraunes Fell | Zucken, schwingen nach |
| Brust | Schmal | Rotbraunes Fell | Hebt und senkt sich ruhig |
| Bauch | Mit Beutel, aus dem ein Junges schaut | Rotbraunes Fell | Schwingt kaum nach |
| Po | Schwer und sprungkräftig | Rotbraunes Fell | Wiegt sich beim Gehen |
| Kopf | Schmal, sanftes Rehgesicht | Rotbraunes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Lange Wimpern | Feine dunkle Haare | Folgen dem Lid nicht, federn kaum |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Igel
Der Katalog MUST die Art „Igel“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Igel vollständig beschrieben
- **WHEN** die Merkmale von „Igel“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurze Stummelbeine | Struppiges Fell | Federnd |
| Hinterbeine | Kurze Stummelbeine | Struppiges Fell | Federnd |
| Vorderfüße | Kleine Grabpfote | Dunkle Haut | Folgt dem Bein |
| Hinterfüße | Schmale Sohle, fünf Zehen | Dunkle Haut | Folgt dem Bein |
| Schwanz | Winziger Stummel | Struppiges Fell | Pendelt |
| Rüssel/Nase | Schwarze Stupsnase, immer in Bewegung | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Lange, spitze Schnauze | Helles, kurzes Fell | Schmatzt leise |
| Augen | Schwarze Knopfaugen | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein, rund, am Rand der Stacheln | Struppiges Fell | Zucken, schwingen nach |
| Brust | Rund | Struppiges Fell unter Stacheln | Hebt und senkt sich ruhig |
| Bauch | Halbkugel, kann sich einrollen | Struppiges Fell unter Stacheln | Schwingt weit nach |
| Po | Rund | Struppiges Fell unter Stacheln | Wiegt sich beim Gehen |
| Kopf | Klein und spitz, helles Gesicht | Helles, kurzes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Stachelhaube | Spitze, helle Stacheln | Federt kaum |
| Gesichtshaare | Struppiger heller Backenbart | Borstiges Fell | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Borstiger Saum | Struppiges Fell | Schwingt weich mit |
| Po-Haare | Stachelkleid über den ganzen Rücken | Spitze, helle Stacheln | Starr, sträuben sich nach hinten |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Eule
Der Katalog MUST die Art „Eule“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Eule vollständig beschrieben
- **WHEN** die Merkmale von „Eule“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Kurz, bis zu den Zehen befiedert | Weiche, gefleckte Federn | Federnd |
| Vorderfüße | Befiederter Greiffuß, dunkle Dolchkrallen | Helle Schuppen | Folgt dem Bein |
| Hinterfüße | Befiederter Greiffuß, dunkle Dolchkrallen | Helle Schuppen | Folgt dem Bein |
| Schwanz | Kurzer, gerundeter Fächer | Gebänderte Federn | Wippt und fächert leicht |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Kleiner Hakenschnabel zwischen den Augen | Glattes Horn | Klappert gelegentlich |
| Augen | Groß, orange, beide nach vorn im Schleier | Große runde Pupille | Blinzeln selten |
| Ohren | Federohren | Weiche, gefleckte Federn | Zucken, schwingen nach |
| Brust | Breit und flauschig | Weiche, gefleckte Federn | Hebt und senkt sich ruhig |
| Bauch | Rund wie ein Ei | Weiche, gefleckte Federn | Schwingt kaum nach |
| Po | Rund, läuft schmal zu | Weiche, gefleckte Federn | Wiegt sich beim Gehen |
| Kopf | Sehr groß und rund, Gesichtsschleier bis um die Kopfseiten | Heller Gesichtsschleier, dunkel gerandet | Dreht sich weit |
| Hörner | Keine | – | – |
| Flügel | Große, lautlose Schwingen, decken die Flanke | Weiche, dunkel gebänderte Federn | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und spitz | Rosa, feucht | Schnellt selten kurz hervor |

### Requirement: Merkmale: Flamingo
Der Katalog MUST die Art „Flamingo“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Flamingo vollständig beschrieben
- **WHEN** die Merkmale von „Flamingo“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Dünne, sehr lange Stelzenbeine | Rosa Federn | Schreiten bedächtig |
| Vorderfüße | Schwimmfuß mit drei langen Zehen | Rosa Schuppen | Folgt dem Bein |
| Hinterfüße | Schwimmfuß mit drei langen Zehen | Rosa Schuppen | Folgt dem Bein |
| Schwanz | Kurze Schwanzfedern | Rosa Federn | Wippt und fächert leicht |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Dicker Schnabel, in der Mitte nach unten geknickt, schwarze Spitze | Glattes, helles Horn | Seiht und schnattert leise |
| Augen | Klein, hellgelb | Runde Pupille | Blinzeln häufiger |
| Ohren | Unter Federn verborgen | Rosa Federn | Unbewegt |
| Brust | Schmal, leicht gewölbt | Rosa Federn | Hebt und senkt sich ruhig |
| Bauch | Oval, reicht hinter die Beine | Rosa Federn | Schwingt kaum nach |
| Po | Spitz zulaufend | Rosa Federn | Wiegt sich beim Gehen |
| Kopf | Klein auf langem, S-förmigem Hals | Rosa Federn | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Anliegend, kräftig rosa | Rosa und rote Federn | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Dick und fleischig | Rosa, feucht | Pumpt Wasser durch den Schnabel |

### Requirement: Merkmale: Pfau
Der Katalog MUST die Art „Pfau“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Pfau vollständig beschrieben
- **WHEN** die Merkmale von „Pfau“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Schlanke Laufbeine | Leuchtend blaue Federn | Federnd |
| Vorderfüße | Laufvogelfuß, vier Zehen | Graue Schuppen | Folgt dem Bein |
| Hinterfüße | Laufvogelfuß, vier Zehen | Graue Schuppen | Folgt dem Bein |
| Schwanz | Aufgeschlagenes Rad mit Augenflecken | Schillernde Schleppfedern | Zittert und raschelt |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Schlanker, leicht gebogener Schnabel | Glattes Horn | Klappert gelegentlich |
| Augen | Dunkel im weißen Feld | Runde Pupille | Blinzeln häufiger |
| Ohren | Unter Federn verborgen | Leuchtend blaue Federn | Unbewegt |
| Brust | Gewölbt | Leuchtend blaue Federn | Hebt und senkt sich ruhig |
| Bauch | Oval | Grün schillernde Federn | Schwingt kaum nach |
| Po | Schmal | Grün schillernde Federn | Wiegt sich beim Gehen |
| Kopf | Klein mit Federkrone, schlanker Hals | Blaue Federn, weißes Augenfeld | Ruckt beim Gehen |
| Hörner | Keine | – | – |
| Flügel | Kurz, braun gebändert | Braune und rostrote Federn | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und spitz | Rosa, feucht | Schnellt selten kurz hervor |

### Requirement: Merkmale: Chamäleon
Der Katalog MUST die Art „Chamäleon“ (Gruppe „Reptilien und Frösche“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Chamäleon vollständig beschrieben
- **WHEN** die Merkmale von „Chamäleon“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dünne Kletterbeine, seitlich angewinkelt | Körnige grüne Schuppen | Zögern und wippen vor jedem Schritt |
| Hinterbeine | Dünne Kletterbeine, seitlich angewinkelt | Körnige grüne Schuppen | Zögern und wippen vor jedem Schritt |
| Vorderfüße | Zangenfuß aus zwei verwachsenen Zehenpaketen | Körnige Schuppen | Folgt dem Bein |
| Hinterfüße | Zangenfuß aus zwei verwachsenen Zehenpaketen | Körnige Schuppen | Folgt dem Bein |
| Schwanz | Greifschwanz, zur Spirale eingerollt | Körnige Schuppen | Rollt sich langsam ein |
| Rüssel/Nase | Zwei kleine Löcher | Schuppen | Schnuppert leicht |
| Schnauze/Mund | Breite, leicht lächelnde Maulspalte | Helle Schuppen | Schließt sich langsam |
| Augen | Große Kegelaugen auf beschuppten Kuppeln | Winzige Pupille | Blinzeln selten |
| Ohren | Nicht sichtbar | Körnige grüne Schuppen | Unbewegt |
| Brust | Schmal | Körnige Schuppen, türkise Flecken | Hebt und senkt sich ruhig |
| Bauch | Hochkant, Rücken im Bogen | Körnige Schuppen, türkise Flecken | Schwingt kaum nach |
| Po | Schmal | Körnige Schuppen, türkise Flecken | Wiegt sich beim Gehen |
| Kopf | Hoher Helm am Hinterkopf | Körnige grüne Schuppen | Schaukelt wie ein Blatt |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schleuderzunge, länger als der Körper | Rosa, klebrig | Schießt blitzartig heraus |

### Requirement: Merkmale: Schmetterling
Der Katalog MUST die Art „Schmetterling“ (Gruppe „Insekten und Krebse“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schmetterling vollständig beschrieben
- **WHEN** die Merkmale von „Schmetterling“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Hauchdünn, kurz, geknickt | Weicher brauner Pelz | Tippeln |
| Hinterbeine | Hauchdünn, kurz, geknickt | Weicher brauner Pelz | Tippeln |
| Vorderfüße | Winziger Hakenfuß | Glatter Panzer | Folgt dem Bein |
| Hinterfüße | Winziger Hakenfuß | Glatter Panzer | Folgt dem Bein |
| Schwanz | Langer, schlanker, dunkler Hinterleib mit Ringen | Dunkler Pelz | Pumpt leicht |
| Rüssel/Nase | Langer Saugrüssel, zur Spirale gerollt | Glatt und biegsam | Rollt sich leicht auf und ab |
| Schnauze/Mund | Winzig, unter dem Rüssel verborgen | Weicher brauner Flaum | Tastet |
| Augen | Runde, dunkle Knopfaugen mit hellem Glanzpunkt | Dunkel und glänzend | Blinzeln selten |
| Ohren | Keine | Weicher brauner Pelz | Unbewegt |
| Brust | Pelziger Brustkorb | Weicher dunkler Pelz | Hebt und senkt sich ruhig |
| Bauch | Kurz und rund, mit dem mittleren Beinpaar | Weicher dunkler Pelz | Schwingt kaum nach |
| Po | Enge Taille vor dem Hinterleib | Weicher dunkler Pelz | Wiegt sich beim Gehen |
| Kopf | Klein und rund, vom Brustkorb abgesetzt | Weicher brauner Flaum | Nickt ruhig |
| Hörner | Lange Fühler mit Keulen | Glatt, dunkel | Tasten leicht vor und zurück |
| Flügel | Vier sehr große, bunte Flügel mit dunklen Adern | Orange Schuppen, weiß getupfter Rand | Stehen im Stand geschlossen über dem Rücken, schlagen beim Fliegen weit auf |
| Kopfhaare | Weicher Flaum | Kurze, feine Haare | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Hummer
Der Katalog MUST die Art „Hummer“ (Gruppe „Insekten und Krebse“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Hummer vollständig beschrieben
- **WHEN** die Merkmale von „Hummer“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Gegliederte Scherenarme, seitlich abgespreizt | Glatter roter Panzer | Greifend |
| Hinterbeine | Dünne Schreitbeine | Glatter roter Panzer | Trippeln |
| Vorderfüße | Große Schere mit gezähnten Kanten, weit geöffnet | Glatter Panzer | Folgt dem Bein |
| Hinterfüße | Spitzer Schreitfuß | Glatter Panzer | Folgt dem Bein |
| Schwanz | Abgesetzter, gegliederter Hinterleib mit breitem Fächer | Überlappende Panzerringe | Klappt beim Rudern ein |
| Rüssel/Nase | Gezackter Stirndorn | Harter Panzer | Unbewegt |
| Schnauze/Mund | Kieferfüßchen statt Lippen | Harter Panzer | Mahlt unaufhörlich |
| Augen | Schwarze Stielaugen | Glänzend schwarz | Blinzeln selten |
| Ohren | Keine | Glatter roter Panzer | Unbewegt |
| Brust | Gewölbter Rückenpanzer | Glatter roter Panzer | Hebt und senkt sich ruhig |
| Bauch | Langer, flacher Panzer mit drei weiteren Beinpaaren | Glatter roter Panzer | Schwingt kaum nach |
| Po | Ende des Panzers | Glatter roter Panzer | Wiegt sich beim Gehen |
| Kopf | Mit dem Panzer verwachsen | Glatter roter Panzer | Unbewegt |
| Hörner | Zwei körperlange und zwei kurze Fühler | Harter Panzer | Tasten leicht vor und zurück |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Erdmännchen
Der Katalog MUST die Art „Erdmännchen“ (Gruppe „Kleine Säugetiere“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Erdmännchen vollständig beschrieben
- **WHEN** die Merkmale von „Erdmännchen“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dünne Ärmchen, vor der Brust gehalten | Sandfarbenes Fell | Federnd |
| Hinterbeine | Kurz, steht auf der ganzen Sohle | Sandfarbenes Fell | Federnd |
| Vorderfüße | Grabhand mit langen dunklen Krallen | Dunkle Haut | Folgt dem Bein |
| Hinterfüße | Lange, schmale Sohle | Dunkle Haut | Folgt dem Bein |
| Schwanz | Lang und dünn, mit dunkler Spitze, liegt am Boden auf und stützt beim Stehen | Kurzes Fell | Stützt wie ein drittes Bein |
| Rüssel/Nase | Kleine, runde dunkle Nase | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Spitze, schmale Schnauze | Helles Fell | Schnattert leise |
| Augen | Dunkel und wach, mitten in den Augenflecken | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein, dunkel, halbmondförmig an den Kopfseiten | Sandfarbenes Fell | Zucken, schwingen nach |
| Brust | Schmale Schultern | Sandfarbenes Fell, dunkle Querbänder auf dem Rücken | Hebt und senkt sich ruhig |
| Bauch | Birnenförmig und aufrecht, heller Bauch | Sandfarbenes Fell, dunkle Querbänder auf dem Rücken | Schwingt kaum nach |
| Po | Breit, sitzt tief auf den Schenkeln | Sandfarbenes Fell, dunkle Querbänder auf dem Rücken | Wiegt sich beim Gehen |
| Kopf | Klein und rund, dunkle Flecken um die Augen | Helles Fell, dunkle Augenflecken | Hält wachsam Ausschau |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kurze Tasthaare | Feine dunkle Haare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Feine dunkle Querstreifen auf dem hinteren Rücken | Kurzes Fell | Liegt an |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Wombat
Der Katalog MUST die Art „Wombat“ (Gruppe „Andere Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Wombat vollständig beschrieben
- **WHEN** die Merkmale von „Wombat“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr kurz und stämmig | Dichtes graubraunes Fell | Federnd |
| Hinterbeine | Sehr kurz und stämmig | Dichtes graubraunes Fell | Federnd |
| Vorderfüße | Breite Grabpfote, kräftige Krallen | Dunkle Haut | Folgt dem Bein |
| Hinterfüße | Breite Grabpfote, kräftige Krallen | Dunkle Haut | Folgt dem Bein |
| Schwanz | Winziger Stummel, im Fell verborgen | Dichtes Fell | Pendelt |
| Rüssel/Nase | Große, nackte, breite Nase | Dunkelbraun, ledrig | Schnuppert leicht |
| Schnauze/Mund | Kurz, breit und stumpf | Graubraunes Fell | Kaut gemächlich |
| Augen | Klein, dunkel, weit auseinander | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein und rund | Dichtes graubraunes Fell | Zucken, schwingen nach |
| Brust | Breit und tief | Dichtes graubraunes Fell | Hebt und senkt sich ruhig |
| Bauch | Tonne mit flachem Rücken | Dichtes graubraunes Fell | Schwingt kaum nach |
| Po | Rund und steil abfallend | Dichtes graubraunes Fell | Wiegt sich beim Gehen |
| Kopf | Breit, flach und stumpf, sitzt ohne Hals am Rumpf | Dichtes graubraunes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kurze Tasthaare | Feine dunkle Haare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und kurz | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Wolf
Der Katalog MUST die Art „Wolf“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Wolf vollständig beschrieben
- **WHEN** die Merkmale von „Wolf“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Lang und sehnig, große Pfote | Dichtes graues Fell | Federnd |
| Hinterbeine | Lang, stark gewinkelt | Dichtes graues Fell | Federnd |
| Vorderfüße | Große Pfote, vier Zehen | Dichtes graues Fell | Folgt dem Bein |
| Hinterfüße | Große Pfote, vier Zehen | Dichtes graues Fell | Folgt dem Bein |
| Schwanz | Buschig, hängt gerade herab | Dichtes Fell, dunkle Spitze | Pendelt |
| Rüssel/Nase | Breiter Nasenspiegel | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Lang und kräftig, helle Schnauze | Helles Fell | Hechelt, heult gelegentlich |
| Augen | Schräg, gelb | Runde Pupille | Blinzeln häufiger |
| Ohren | Aufrecht, kurz und breit | Dichtes graues Fell | Zucken, schwingen nach |
| Brust | Tief und schmal | Graues Fell, dunkler Sattel, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Schlank, hochgezogen | Graues Fell, dunkler Sattel, heller Bauch | Schwingt kaum nach |
| Po | Kräftig | Graues Fell, dunkler Sattel, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Breit, helle Maske, Halskrause | Graues Fell, helle Wangen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Dichte Halskrause | Langes graues Fell | Schwingt weich mit |
| Gesichtshaare | Heller Backenbart, Tasthaare | Dichtes helles Fell | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Dichte Hosen | Graues Fell | Schwingt weich mit |
| Schwanzhaare | Buschig, dunkle Spitze | Dichtes Fell | Schwingt weich mit |
| Zunge | Lang und breit | Rosa, feucht | Hechelt, hängt dabei über die Zähne |

### Requirement: Merkmale: Koala
Der Katalog MUST die Art „Koala“ (Gruppe „Andere Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Koala vollständig beschrieben
- **WHEN** die Merkmale von „Koala“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kräftige Kletterarme | Dichtes graues Fell | Federnd |
| Hinterbeine | Kurz und dick | Dichtes graues Fell | Federnd |
| Vorderfüße | Greifhand mit zwei Daumen | Dunkle Haut | Folgt dem Bein |
| Hinterfüße | Greiffuß, abstehender großer Zeh | Dunkle Haut | Folgt dem Bein |
| Schwanz | Keiner | – | – |
| Rüssel/Nase | Große, ovale, nackte Nase, steht löffelförmig vor | Schwarz, ledrig | Schnuppert leicht |
| Schnauze/Mund | Klein, unter der Nase verborgen, weißes Kinn | Weißes Fell | Kaut Blätter |
| Augen | Klein, dunkel, weit auseinander | Runde Pupille | Blinzeln häufiger |
| Ohren | Sehr groß, rund und flauschig, innen weiß | Dichtes graues Fell | Zucken, schwingen nach |
| Brust | Rund, weißer Latz | Dichtes graues Fell, weißer Latz | Hebt und senkt sich ruhig |
| Bauch | Kugelrund | Dichtes graues Fell, weißer Latz | Schwingt kaum nach |
| Po | Breit und rund, ohne Schwanz | Dichtes graues Fell, weißer Latz | Wiegt sich beim Gehen |
| Kopf | Groß und kugelrund | Dichtes graues Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Flauschiger weißer Latz | Weiches Fell | Schwingt weich mit |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Ente
Der Katalog MUST die Art „Ente“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Ente vollständig beschrieben
- **WHEN** die Merkmale von „Ente“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Kurz, weit hinten, watschelt | Graue Federn | Federnd |
| Vorderfüße | Breiter Schwimmfuß, Häute zwischen drei Zehen | Orange, ledrige Haut | Folgt dem Bein |
| Hinterfüße | Breiter Schwimmfuß, Häute zwischen drei Zehen | Orange, ledrige Haut | Folgt dem Bein |
| Schwanz | Kurze weiße Federn, darüber zwei schwarze Ringelfedern | Steife Federn | Wackelt beim Watscheln |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Breiter, flacher Löffelschnabel | Gelbes Horn, dunkler Nagel | Schnattert |
| Augen | Klein, dunkel und rund | Runde Pupille | Blinzeln häufiger |
| Ohren | Unter Federn verborgen | Graue Federn | Unbewegt |
| Brust | Volle, kastanienbraune Brust | Kastanienbraune Federn | Hebt und senkt sich ruhig |
| Bauch | Flach und lang wie ein Boot | Graue Federn | Schwingt kaum nach |
| Po | Schmal, schwarz, hochgezogen | Schwarze Federn | Wiegt sich beim Gehen |
| Kopf | Rund und flaschengrün, weißer Halsring | Schillernd grüne Federn | Nickt beim Gehen |
| Hörner | Keine | – | – |
| Flügel | Anliegend, grau mit dunklen Spitzen | Graue und dunkle Federn | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und flach | Rosa, feucht | Seiht Wasser durch den Schnabel |

### Requirement: Merkmale: Krake
Der Katalog MUST die Art „Krake“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Krake vollständig beschrieben
- **WHEN** die Merkmale von „Krake“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dicker Fangarm, trägt und tastet | Glatte Haut, Saugnäpfe an der Unterseite | Schlängelt sich Schritt für Schritt |
| Hinterbeine | Dicker Fangarm, trägt und schiebt | Glatte Haut, Saugnäpfe an der Unterseite | Schlängelt sich Schritt für Schritt |
| Vorderfüße | Eingerollte Armspitze mit Saugnäpfen | Glatte Haut, helle Saugnäpfe | Folgt dem Bein |
| Hinterfüße | Eingerollte Armspitze mit Saugnäpfen | Glatte Haut, helle Saugnäpfe | Folgt dem Bein |
| Schwanz | Zwei Fangarme, die hinterherschleifen und sich einrollen | Glatte Haut, helle Saugnäpfe | Wellen laufen bis in die Spitzen |
| Rüssel/Nase | Kurzer Trichter unter den Augen, durch den sie Wasser stößt | Glatte, feuchte Haut | Pumpt leicht |
| Schnauze/Mund | Zwei Fangarme vor dem Mund, an den Enden aufgerollt | Glatte Haut, helle Saugnäpfe | Rollen sich ein und aus |
| Augen | Sehr groß, golden, hoch auf Wülsten | Waagerechte Pupille | Blinzeln selten |
| Ohren | Keine | Glatte, feuchte Haut | Unbewegt |
| Brust | Flach, hier setzen die vorderen Arme an | Glatte, feuchte Haut | Hebt und senkt sich ruhig |
| Bauch | Kurze, weiche Scheibe unter dem Mantel | Glatte, feuchte Haut | Schwingt kaum nach |
| Po | Flach, hier setzen die hinteren Arme an | Glatte, feuchte Haut | Wiegt sich beim Gehen |
| Kopf | Großer, weicher Mantel, der nach hinten oben ansteigt, davor der Kopf mit den Augen | Glatte, feuchte Haut mit hellen Tupfen | Pumpt langsam |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Schlange
Der Katalog MUST die Art „Schlange“ (Gruppe „Reptilien und Frösche“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schlange vollständig beschrieben
- **WHEN** die Merkmale von „Schlange“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, sie kriecht auf dem Bauch | – | – |
| Hinterbeine | Keine, sie kriecht auf dem Bauch | – | – |
| Vorderfüße | Runder Schuppenstumpf ohne Zehen | Grüne Schuppen | Folgt dem Bein |
| Hinterfüße | Runder Schuppenstumpf ohne Zehen | Grüne Schuppen | Folgt dem Bein |
| Schwanz | Sehr lang, läuft in Bögen dünn aus | Grüne Schuppen mit Rautenmuster | Schlängelt in Wellen |
| Rüssel/Nase | Zwei kleine Löcher | Schuppen | Schnuppert leicht |
| Schnauze/Mund | Lange, lächelnde Maulspalte | Helle Schuppen | Öffnet sich zum Züngeln |
| Augen | Rund, gelb, ohne Lidschlag | Große dunkle Pupille | Blinzeln selten |
| Ohren | Keine | Glatte grüne Schuppen | Unbewegt |
| Brust | Schlank, im Bogen | Grüne Schuppen mit dunklem Rautenmuster, gelber Bauch | Hebt und senkt sich ruhig |
| Bauch | Langer Schlauch ohne Beine, liegt in Bögen am Boden | Grüne Schuppen mit dunklem Rautenmuster, gelber Bauch | Schwingt kaum nach |
| Po | Schlank, im Bogen | Grüne Schuppen mit dunklem Rautenmuster, gelber Bauch | Wiegt sich beim Gehen |
| Kopf | Klein und flach, auf hoch aufgerichtetem, S-förmigem Hals | Glatte grüne Schuppen | Wiegt sich hin und her |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Lang, dünn und gespalten | Dunkelrot, feucht | Züngelt |

### Requirement: Merkmale: Eisbär
Der Katalog MUST die Art „Eisbär“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Eisbär vollständig beschrieben
- **WHEN** die Merkmale von „Eisbär“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dick, riesige Tatze | Dichtes weißes Fell | Federnd |
| Hinterbeine | Lang und dick, riesige Tatze | Dichtes weißes Fell | Federnd |
| Vorderfüße | Riesige, breite Tatze, kurze schwarze Krallen | Dichtes weißes Fell | Folgt dem Bein |
| Hinterfüße | Riesige, breite Tatze, kurze schwarze Krallen | Dichtes weißes Fell | Folgt dem Bein |
| Schwanz | Kurzer Stummel | Dichtes Fell | Pendelt |
| Rüssel/Nase | Schwarzer Nasenspiegel | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Lang und schmal | Weißes Fell | Schnuppert, brummt selten |
| Augen | Klein, dunkel, dicht beisammen | Runde Pupille | Blinzeln häufiger |
| Ohren | Sehr klein und rund | Dichtes weißes Fell | Zucken, schwingen nach |
| Brust | Tief, schmaler als der Po | Dichtes weißes Fell | Hebt und senkt sich ruhig |
| Bauch | Lang und schwer | Dichtes weißes Fell | Schwingt kaum nach |
| Po | Hoch und mächtig, höchster Punkt des Rückens | Dichtes weißes Fell | Wiegt sich beim Gehen |
| Kopf | Klein und schmal auf langem Hals, gerades Profil | Dichtes weißes Fell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Dichtes Fell bis über die Tatzen | Dichtes weißes Fell | Schwingt weich mit |
| Beinhaare | Dichtes Fell bis über die Tatzen | Dichtes weißes Fell | Schwingt weich mit |
| Bauchhaare | Zotteliger Bauch | Dichtes weißes Fell | Schwingt weich mit |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit, blauschwarz | Dunkel, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Gorilla
Der Katalog MUST die Art „Gorilla“ (Gruppe „Menschen und Affen“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Gorilla vollständig beschrieben
- **WHEN** die Merkmale von „Gorilla“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr lange, mächtige Arme, stützt sich auf die Knöchel | Dichtes schwarzes Fell | Federnd |
| Hinterbeine | Kurz, dick und gebeugt | Dichtes schwarzes Fell | Federnd |
| Vorderfüße | Riesige Hand, kurze dicke Finger | Nackte dunkle Haut | Folgt dem Bein |
| Hinterfüße | Greiffuß, abstehender großer Zeh | Nackte dunkle Haut | Folgt dem Bein |
| Schwanz | Keiner | – | – |
| Rüssel/Nase | Flach und breit, zwei große Nasenlöcher | Nackte dunkle Haut | Bläht die Nasenlöcher |
| Schnauze/Mund | Breite, vorgewölbte Schnauze, schmale Lippen | Nackte dunkle Haut | Kaut ruhig |
| Augen | Klein, braun und sanft, tief unter den Brauen | Runde Pupille | Blinzeln selten |
| Ohren | Klein, liegen eng am Kopf | Dichtes schwarzes Fell | Unbewegt |
| Brust | Gewaltige Schultern und breite Brust | Schwarzes Fell, silbergrauer Sattel auf dem Rücken | Hebt und senkt sich ruhig |
| Bauch | Runder Bauch, silberner Rücken | Schwarzes Fell, silbergrauer Sattel auf dem Rücken | Schwingt kaum nach |
| Po | Schmal, ohne Schwanz | Schwarzes Fell, silbergrauer Sattel auf dem Rücken | Wiegt sich beim Gehen |
| Kopf | Hoher Scheitel, schwere Brauenwülste, nacktes dunkles Gesicht | Schwarzes Fell, nackte dunkle Haut | Nickt bedächtig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Kurzer, dichter Schopf auf dem hohen Scheitel | Schwarzes Fell | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Langes, zotteliges Armfell | Schwarzes Fell | Schwingt weich mit |
| Beinhaare | Dichtes Beinfell | Schwarzes Fell | Schwingt weich mit |
| Bauchhaare | Keine | – | – |
| Po-Haare | Struppig | Schwarzes Fell | Schwingt weich mit |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Papagei
Der Katalog MUST die Art „Papagei“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Papagei vollständig beschrieben
- **WHEN** die Merkmale von „Papagei“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Kurz und kräftig, klettert | Leuchtend rote Federn | Federnd |
| Vorderfüße | Kletterfuß, zwei Zehen nach vorn und zwei nach hinten | Graue Schuppen | Folgt dem Bein |
| Hinterfüße | Kletterfuß, zwei Zehen nach vorn und zwei nach hinten | Graue Schuppen | Folgt dem Bein |
| Schwanz | Sehr lang und schmal, länger als der Körper, rot mit blauen Spitzen | Lange, steife Federn | Wippt, fächert sich beim Bremsen |
| Rüssel/Nase | Zwei Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Großer, stark gebogener Hakenschnabel, oben hell, unten schwarz | Glattes Horn | Klappert gelegentlich |
| Augen | Hell und wach, mitten im weißen Gesichtsfeld | Kleine dunkle Pupille | Blinzeln häufiger |
| Ohren | Unter Federn verborgen | Leuchtend rote Federn | Unbewegt |
| Brust | Gewölbte rote Brust | Leuchtend rote Federn | Hebt und senkt sich ruhig |
| Bauch | Aufrecht und schlank | Leuchtend rote Federn | Schwingt kaum nach |
| Po | Schmal, blauer Bürzel | Blaue Federn | Wiegt sich beim Gehen |
| Kopf | Groß und rund, helles nacktes Gesichtsfeld | Rote Federn, weiße Haut um die Augen | Legt den Kopf schief |
| Hörner | Keine | – | – |
| Flügel | Rot an der Schulter, gelbes Band, blaue Schwungfedern | Rote, gelbe und blaue Federn | Schlagen beim Fliegen, liegen im Stand am Körper |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Dick, rund und dunkel | Dunkel, trocken | Tastet und hält Körner fest |

### Requirement: Merkmale: Gepard
Der Katalog MUST die Art „Gepard“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Gepard vollständig beschrieben
- **WHEN** die Merkmale von „Gepard“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr lang und dünn | Goldgelbes Fell mit schwarzen Punkten | Federnd |
| Hinterbeine | Sehr lang, sehnig, stark gewinkelt | Goldgelbes Fell mit schwarzen Punkten | Federnd |
| Vorderfüße | Schmale, harte Pfote | Goldgelbes Fell mit schwarzen Punkten | Folgt dem Bein |
| Hinterfüße | Schmale, harte Pfote | Goldgelbes Fell mit schwarzen Punkten | Folgt dem Bein |
| Schwanz | Sehr lang, am Ende schwarz geringelt mit weißer Spitze | Gepunktetes Fell, schwarze Ringe | Steuert beim Rennen |
| Rüssel/Nase | Kleines schwarzes Dreieck | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz, helle Schnurrhaarkissen, kleines Kinn | Helles Fell | Zirpt und schnurrt |
| Augen | Bernsteinfarben, hoch im Gesicht | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein und rund, hinten schwarz | Goldgelbes Fell mit schwarzen Punkten | Zucken, schwingen nach |
| Brust | Tief und schmal | Goldgelbes Fell mit vollen schwarzen Punkten | Hebt und senkt sich ruhig |
| Bauch | Schlank, weit hochgezogen | Goldgelbes Fell mit vollen schwarzen Punkten | Schwingt kaum nach |
| Po | Schmal und sehnig | Goldgelbes Fell mit vollen schwarzen Punkten | Wiegt sich beim Gehen |
| Kopf | Klein und rund, schwarze Tränenstreifen vom Auge zum Mundwinkel | Goldgelbes Fell, schwarze Tränenstreifen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Schnurrhaare | Lange, feine Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und rau | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Eichhörnchen
Der Katalog MUST die Art „Eichhörnchen“ (Gruppe „Kleine Säugetiere“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Eichhörnchen vollständig beschrieben
- **WHEN** die Merkmale von „Eichhörnchen“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurze Ärmchen, hält die Hände vor der Brust | Rotbraunes Fell | Federnd |
| Hinterbeine | Kurz, mit großen Schenkeln, hockt | Rotbraunes Fell | Federnd |
| Vorderfüße | Geschickte Händchen, vier Finger | Dunkle Haut | Folgt dem Bein |
| Hinterfüße | Langer, schmaler Kletterfuß | Dunkle Haut | Folgt dem Bein |
| Schwanz | Buschig und so groß wie der Körper, steht S-förmig hinter dem Rücken auf | Langes, buschiges Fell | Zuckt und wippt |
| Rüssel/Nase | Kleine dunkle Nase | Dunkel, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz und spitz, Nagezähne | Rotbraunes Fell | Knabbert schnell |
| Augen | Groß, schwarz und glänzend | Runde Pupille | Blinzeln häufiger |
| Ohren | Spitz, mit langen Haarpinseln | Rotbraunes Fell | Zucken, schwingen nach |
| Brust | Schmale Schultern, weiße Brust | Rotbraunes Fell, weißer Bauch | Hebt und senkt sich ruhig |
| Bauch | Rund, weißer Bauch | Rotbraunes Fell, weißer Bauch | Schwingt kaum nach |
| Po | Breit, hockt auf den Schenkeln | Rotbraunes Fell, weißer Bauch | Wiegt sich beim Gehen |
| Kopf | Rundlich mit spitzem Gesicht und großen Augen | Rotbraunes Fell | Ruckt wachsam |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kurze Tasthaare | Feine dunkle Haare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Sehr buschig, lange Haare stehen rundum ab | Langes rotbraunes Fell | Schwingt weich mit |
| Zunge | Winzig | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Esel
Der Katalog MUST die Art „Esel“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Esel vollständig beschrieben
- **WHEN** die Merkmale von „Esel“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und stämmig, kleiner Huf | Graues Fell | Federnd |
| Hinterbeine | Kurz und stämmig, kleiner Huf | Graues Fell | Federnd |
| Vorderfüße | Kleiner, schmaler Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Kleiner, schmaler Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Dünn, mit Quaste am Ende | Kurzes Fell | Schlägt nach Fliegen |
| Rüssel/Nase | Große, dunkle Nüstern | Samtig | Schnuppert leicht |
| Schnauze/Mund | Weiches, helles Maul („Mehlmaul“) | Helles, kurzes Fell | Schreit „I-ah“ |
| Augen | Groß, dunkel und sanft | Dunkel, sanft | Blinzeln häufiger |
| Ohren | Sehr lang, aufrecht, innen hell | Graues Fell | Zucken, schwingen nach |
| Brust | Schmal, mit dunklem Schulterkreuz | Graues Fell, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Rund, heller Bauch | Graues Fell, heller Bauch | Schwingt kaum nach |
| Po | Abfallende, kantige Kruppe | Graues Fell, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Groß und schwer, helle Ringe um die Augen | Graues Fell, helle Augenringe | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Kurze, dunkle Stehmähne | Kurz und borstig | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Dunkles Schulterkreuz und Aalstrich auf dem Rücken | Kurzes dunkles Fell | Liegt an |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Dunkle Quaste | Langes dunkles Haar | Schwingt weich mit |
| Zunge | Lang und schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Waschbär
Der Katalog MUST die Art „Waschbär“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Waschbär vollständig beschrieben
- **WHEN** die Merkmale von „Waschbär“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz, schlanke Hand | Dichtes graues Fell | Federnd |
| Hinterbeine | Kurz und kräftig, Sohlengänger | Dichtes graues Fell | Federnd |
| Vorderfüße | Geschickte Hand mit fünf langen Fingern | Dunkle, nackte Haut | Folgt dem Bein |
| Hinterfüße | Lange Sohle, fünf Zehen | Dunkle, nackte Haut | Folgt dem Bein |
| Schwanz | Buschig, mit fünf schwarzen Ringen | Dichtes Fell, schwarz geringelt | Pendelt |
| Rüssel/Nase | Kleine schwarze Nase | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Spitze, weiße Schnauze | Weißes Fell | Schnuppert und tastet |
| Augen | Dunkel und glänzend, mitten in der Maske | Runde Pupille | Blinzeln häufiger |
| Ohren | Rund, mit weißem Rand | Dichtes graues Fell | Zucken, schwingen nach |
| Brust | Schmal und tief getragen | Dichtes graues Fell | Hebt und senkt sich ruhig |
| Bauch | Rundlich, hoher Buckel | Dichtes graues Fell | Schwingt kaum nach |
| Po | Rund und hoch | Dichtes graues Fell | Wiegt sich beim Gehen |
| Kopf | Breit, schwarze Augenmaske mit weißem Rand | Graues Fell, schwarze Maske, weiße Brauen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Weißer Backenbart, Tasthaare | Dichtes helles Fell | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Buckelwal
Der Katalog MUST die Art „Buckelwal“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Buckelwal vollständig beschrieben
- **WHEN** die Merkmale von „Buckelwal“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr lange Brustflosse mit welligem Vorderrand, zur Spitze hin weiß | Glatte, feste Haut | Rudert sanft |
| Hinterbeine | Keine | – | – |
| Vorderfüße | Breite, runde Paddelflosse | Glatte Haut | Folgt dem Bein |
| Hinterfüße | Breite, runde Paddelflosse | Glatte Haut | Folgt dem Bein |
| Schwanz | Schlanker Schwanzstiel mit sehr breiter Fluke | Glatte Haut | Schlägt langsam auf und ab |
| Rüssel/Nase | Zwei Blaslöcher oben auf dem Kopf | Glatte Haut | Öffnet sich zum Atmen |
| Schnauze/Mund | Riesig, lange gebogene Maullinie, Barten statt Zähnen | Dunkle Oberlippe, helle Kehle | Öffnet sich weit zum Fressen |
| Augen | Klein, dunkel, gleich hinter dem Mundwinkel | Runde Pupille | Blinzeln selten |
| Ohren | Keine | Glatte dunkle Haut | Unbewegt |
| Brust | Mächtig, helle Kehle mit langen Furchen | Glatte dunkelgraue Haut, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Lang und schwer, kleine Finne auf einem Buckel | Glatte dunkelgraue Haut, heller Bauch | Schwingt weit nach |
| Po | Verjüngt sich zum Schwanzstiel | Glatte dunkelgraue Haut, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Lang und flach, Knubbel auf dem Oberkiefer | Glatte dunkelgraue Haut mit Knubbeln | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Lange Kehlfurchen von der Kehle bis zum Bauch | Dunkle Rillen in heller Haut | Dehnen sich beim Fressen |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Riesig und weich | Rosa, feucht | Drückt das Wasser durch die Barten |

### Requirement: Merkmale: Orca
Der Katalog MUST die Art „Orca“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Orca vollständig beschrieben
- **WHEN** die Merkmale von „Orca“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Große, runde Paddelflosse | Glatte, feste Haut | Rudert sanft |
| Hinterbeine | Keine | – | – |
| Vorderfüße | Runde Paddelflosse | Glatte Haut | Folgt dem Bein |
| Hinterfüße | Runde Paddelflosse | Glatte Haut | Folgt dem Bein |
| Schwanz | Kräftiger Schwanzstiel mit breiter, gekerbter Fluke | Glatte Haut | Schlägt kraftvoll auf und ab |
| Rüssel/Nase | Ein Blasloch oben auf dem Kopf | Glatte Haut | Öffnet sich zum Atmen |
| Schnauze/Mund | Breites Maul mit kegelförmigen Zähnen, weißer Unterkiefer | Schwarze Oberlippe, weißer Unterkiefer | Öffnet sich zum Rufen |
| Augen | Klein und dunkel, vor dem weißen Fleck | Runde Pupille | Blinzeln selten |
| Ohren | Keine | Glatte schwarz-weiße Haut | Unbewegt |
| Brust | Kräftig und rund | Schwarz mit weißem Bauch | Hebt und senkt sich ruhig |
| Bauch | Kompakt, hohe Rückenfinne, grauer Sattel dahinter | Schwarz mit weißem Bauch | Schwingt kaum nach |
| Po | Kräftiger Schwanzstiel, weißer Fleck an der Flanke | Schwarz mit weißem Bauch | Wiegt sich beim Gehen |
| Kopf | Stumpfer, runder Kegel, weißer Fleck hinter dem Auge | Schwarz, ovaler weißer Augenfleck | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Robbe
Der Katalog MUST die Art „Robbe“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Robbe vollständig beschrieben
- **WHEN** die Merkmale von „Robbe“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurze Vorderflosse, stützt den Körper beim Robben | Kurzes, glattes Fell | Stützt und rudert |
| Hinterbeine | Keine, die Hinterflossen bilden das Schwanzende | – | – |
| Vorderfüße | Runde Paddelflosse | Kurzes glattes Fell | Folgt dem Bein |
| Hinterfüße | Runde Paddelflosse | Kurzes glattes Fell | Folgt dem Bein |
| Schwanz | Zwei Hinterflossen, die wie ein Fächer nach hinten zeigen | Kurzes glattes Fell | Schlägt beim Schwimmen seitlich |
| Rüssel/Nase | Breite Nase mit schmalen Nasenlöchern | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurze Schnauze mit dicken, hellen Schnurrhaarkissen | Helles Fell | Bellt und gähnt |
| Augen | Sehr groß, dunkel und rund | Dunkel und glänzend | Blinzeln selten |
| Ohren | Keine Ohrmuscheln, nur kleine Öffnungen | Kurzes, glattes graues Fell | Unbewegt |
| Brust | Rund und speckig, vorn aufgerichtet | Kurzes graues Fell mit dunklen Flecken, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Dicke Spindel, liegt auf dem Bauch | Kurzes graues Fell mit dunklen Flecken, heller Bauch | Schwingt kaum nach |
| Po | Läuft schlank in die Hinterflossen aus | Kurzes graues Fell mit dunklen Flecken, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Rund und glatt wie eine Kugel, ohne Ohrmuscheln | Kurzes graues Fell | Reckt sich neugierig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Viele lange, helle Schnurrhaare und Tasthaare über den Augen | Dicke, steife Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Faultier
Der Katalog MUST die Art „Faultier“ (Gruppe „Andere Säugetiere“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Faultier vollständig beschrieben
- **WHEN** die Merkmale von „Faultier“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr lange, dünne Arme | Langes, zottiges Fell | Greift bedächtig |
| Hinterbeine | Kurz und gebeugt | Langes, zottiges Fell | Setzt sich langsam |
| Vorderfüße | Drei sehr lange, gebogene Krallen wie Haken | Zottiges Fell, helle Krallen | Folgt dem Bein |
| Hinterfüße | Drei gebogene Krallen | Zottiges Fell, helle Krallen | Folgt dem Bein |
| Schwanz | Winziger Stummel, im Fell verborgen | Zottiges Fell | Pendelt |
| Rüssel/Nase | Kleine, flache dunkle Nase | Dunkle, feuchte Haut | Schnuppert leicht |
| Schnauze/Mund | Sehr kurz und flach, breites Lächeln | Helles Fell | Kaut sehr langsam |
| Augen | Klein, dunkel und schläfrig, mitten in den Augenstreifen | Runde Pupille | Blinzeln selten |
| Ohren | Winzig, im Fell verborgen | Langes, zottiges graubraunes Fell mit grünem Schimmer | Zucken, schwingen nach |
| Brust | Schmale Schultern | Langes, zottiges Fell mit grünem Schimmer | Hebt und senkt sich ruhig |
| Bauch | Rund wie ein Sack, zottig | Langes, zottiges Fell mit grünem Schimmer | Schwingt kaum nach |
| Po | Rundlich, fast ohne Schwanz | Langes, zottiges Fell mit grünem Schimmer | Wiegt sich beim Gehen |
| Kopf | Rund, sitzt fast ohne Hals; flaches, helles Gesicht mit dunklen Augenstreifen | Zottiges Fell, helles Gesicht | Dreht sich ganz langsam |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Zottiger Schopf, der in die Stirn fällt | Langes, grobes Fell | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Langes, zottiges Armfell, das herabhängt | Langes, grobes Fell | Schwingt weich mit |
| Beinhaare | Zottiges Beinfell | Langes, grobes Fell | Schwingt weich mit |
| Bauchhaare | Zotteln rund um Rücken und Bauch | Langes, grobes Fell mit grünem Schimmer | Schwingt weich mit |
| Po-Haare | Zottig | Langes, grobes Fell | Schwingt weich mit |
| Schwanzhaare | Keine | – | – |
| Zunge | Lang und schmal | Rosa, feucht | Leckt sich sehr langsam das Maul |

### Requirement: Merkmale: Otter
Der Katalog MUST die Art „Otter“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Otter vollständig beschrieben
- **WHEN** die Merkmale von „Otter“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und kräftig | Dichtes, glattes braunes Fell | Federnd |
| Hinterbeine | Kurz und kräftig, große Füße | Dichtes, glattes braunes Fell | Federnd |
| Vorderfüße | Runde Pfote mit Schwimmhäuten zwischen den Zehen | Dunkle Haut, Schwimmhäute | Folgt dem Bein |
| Hinterfüße | Großer Paddelfuß mit Schwimmhäuten | Dunkle Haut, Schwimmhäute | Folgt dem Bein |
| Schwanz | Lang, am Ansatz so dick wie der Körper, flach und spitz auslaufend | Dichtes braunes Fell | Steuert und rudert |
| Rüssel/Nase | Große, breite schwarze Nase | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Breite, stumpfe Schnauze mit dicken hellen Schnurrhaarkissen | Helles Fell | Fiept und knackt Muscheln |
| Augen | Klein, dunkel und munter | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein und rund, liegen eng an | Dichtes, glattes braunes Fell | Zucken, schwingen nach |
| Brust | Schlank, helle Brust | Dichtes braunes Fell, helle Kehle und Brust | Hebt und senkt sich ruhig |
| Bauch | Lang und geschmeidig wie eine Rolle | Dichtes braunes Fell, helle Kehle und Brust | Schwingt kaum nach |
| Po | Kräftig, geht ohne Absatz in den Schwanz über | Dichtes braunes Fell, helle Kehle und Brust | Wiegt sich beim Gehen |
| Kopf | Breit und flach, kleine Ohren weit hinten, helle Kehle | Braunes Fell, helle Kehle und Wangen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Viele lange, steife Schnurrhaare | Dicke, helle Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Roter Panda
Der Katalog MUST die Art „Roter Panda“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Roter Panda vollständig beschrieben
- **WHEN** die Merkmale von „Roter Panda“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und kräftig, schwarz | Dichtes rostrotes Fell | Federnd |
| Hinterbeine | Kurz und kräftig, schwarz | Dichtes rostrotes Fell | Federnd |
| Vorderfüße | Runde, pelzige schwarze Pfote | Schwarzes Fell bis unter die Sohlen | Folgt dem Bein |
| Hinterfüße | Runde, pelzige schwarze Pfote | Schwarzes Fell bis unter die Sohlen | Folgt dem Bein |
| Schwanz | Lang und sehr buschig, hell geringelt mit dunkler Spitze | Dichtes rostrotes Fell mit hellen Ringen | Pendelt |
| Rüssel/Nase | Kleine schwarze Nase | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurze, weiße Schnauze | Weißes Fell | Knabbert Bambus |
| Augen | Dunkel und rund, unter weißen Brauenflecken | Runde Pupille | Blinzeln häufiger |
| Ohren | Groß und spitz, weiß gerandet | Dichtes rostrotes Fell | Zucken, schwingen nach |
| Brust | Rostrot, schwarze Brust | Rostrotes Fell, schwarzer Bauch | Hebt und senkt sich ruhig |
| Bauch | Rundlich, schwarzer Bauch | Rostrotes Fell, schwarzer Bauch | Schwingt kaum nach |
| Po | Rund, trägt den dicken Schwanz | Rostrotes Fell, schwarzer Bauch | Wiegt sich beim Gehen |
| Kopf | Breit und rund, weiße Maske mit rostroten Tränenstreifen | Rostrotes Fell, weiße Wangen und Brauen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Weißer Backenbart, weiße Schnurrhaare | Dichtes weißes Fell | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Sehr buschig | Langes rostrotes Fell | Schwingt weich mit |
| Zunge | Schmal und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Biene
Der Katalog MUST die Art „Biene“ (Gruppe „Insekten und Krebse“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Biene vollständig beschrieben
- **WHEN** die Merkmale von „Biene“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz, dünn und geknickt | Dichter gelbbrauner Pelz | Tippeln |
| Hinterbeine | Kurz und geknickt, mit Körbchen für Blütenstaub | Dichter gelbbrauner Pelz | Tippeln |
| Vorderfüße | Winziger Hakenfuß | Glatter Panzer | Folgt dem Bein |
| Hinterfüße | Winziger Hakenfuß | Glatter Panzer | Folgt dem Bein |
| Schwanz | Dicker, runder Hinterleib mit gelben und schwarzen Ringen und kleinem Stachel | Glatter, kurzer Pelz, gelb-schwarz geringelt | Pumpt beim Atmen |
| Rüssel/Nase | Kurzer Rüssel zum Nektarsaugen | Glatt und biegsam | Tupft und saugt |
| Schnauze/Mund | Winzig, unter dem Rüssel verborgen | Dunkler Flaum | Tastet |
| Augen | Sehr große, runde offene Augen mit hellem Glanzpunkt | Dunkel und glänzend | Blinzeln selten |
| Ohren | Keine | Dichter gelbbrauner Pelz | Unbewegt |
| Brust | Runder, pelziger Brustkorb | Dichter gelbbrauner Pelz | Hebt und senkt sich ruhig |
| Bauch | Kurz und rund, mit dem mittleren Beinpaar | Dichter gelbbrauner Pelz | Schwingt kaum nach |
| Po | Schmale Taille vor dem Hinterleib | Dichter gelbbrauner Pelz | Wiegt sich beim Gehen |
| Kopf | Kugelrund und pelzig, mit großen runden Augen und rosa Bäckchen | Goldgelber Flaum | Nickt beim Sammeln |
| Hörner | Kurze, geknickte Fühler | Glatt, dunkel | Tasten leicht vor und zurück |
| Flügel | Vier durchsichtige Flügel mit feinen Adern | Dünne, klare Haut | Schwirren beim Fliegen, liegen im Stand nach hinten über dem Hinterleib |
| Kopfhaare | Weicher Flaum im Nacken | Kurze, feine Haare | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Dichter, weicher Pelz rund um die Brust | Kurze, feine Haare | Schwingt weich mit |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Marienkäfer
Der Katalog MUST die Art „Marienkäfer“ (Gruppe „Insekten und Krebse“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Marienkäfer vollständig beschrieben
- **WHEN** die Merkmale von „Marienkäfer“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr kurz, dünn und geknickt | Glatter schwarzer Panzer | Krabbeln |
| Hinterbeine | Sehr kurz, dünn und geknickt | Glatter schwarzer Panzer | Krabbeln |
| Vorderfüße | Winziger Hakenfuß | Glatter Panzer | Folgt dem Bein |
| Hinterfüße | Winziger Hakenfuß | Glatter Panzer | Folgt dem Bein |
| Schwanz | Keiner | – | – |
| Rüssel/Nase | Keine, er riecht mit den Fühlern | Glatter Panzer | Schnuppert leicht |
| Schnauze/Mund | Kleine Kauwerkzeuge mit kurzen Tastern | Glatter Panzer | Kaut und tastet |
| Augen | Kleine, dunkle Knopfaugen mit Glanzpunkt | Dunkel und glänzend | Blinzeln selten |
| Ohren | Keine | Glatter schwarzer Panzer | Unbewegt |
| Brust | Flach, schwarz | Glatter schwarzer Panzer | Hebt und senkt sich ruhig |
| Bauch | Flach und breit, mit dem mittleren Beinpaar | Glatter schwarzer Panzer | Schwingt kaum nach |
| Po | Flach, unter den Deckflügeln verborgen | Glatter schwarzer Panzer | Wiegt sich beim Gehen |
| Kopf | Klein und schwarz, mit zwei weißen Flecken, sitzt unter einem breiten Halsschild | Glatter schwarzer Panzer, weiße Flecken | Nickt ruhig |
| Hörner | Kurze Fühler mit kleinen Keulen | Glatt, dunkel | Tasten leicht vor und zurück |
| Flügel | Rote, halbkugelige Deckflügel mit schwarzen Punkten, darunter durchsichtige Flügel | Glänzend rote Deckflügel mit schwarzen Punkten | Klappen zum Fliegen auf, darunter entfalten sich durchsichtige Flügel |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Meerschweinchen
Der Katalog MUST die Art „Meerschweinchen“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Meerschweinchen vollständig beschrieben
- **WHEN** die Merkmale von „Meerschweinchen“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr kurz, kaum zu sehen | Glattes, dreifarbig geschecktes Fell | Federnd |
| Hinterbeine | Sehr kurz, kaum zu sehen | Glattes, dreifarbig geschecktes Fell | Federnd |
| Vorderfüße | Kleine Pfote mit vier Zehen | Rosa Haut | Folgt dem Bein |
| Hinterfüße | Kleiner Fuß mit drei Zehen | Rosa Haut | Folgt dem Bein |
| Schwanz | Keiner | – | – |
| Rüssel/Nase | Kleine rosa Nase | Rosa, feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz, breit und stumpf, Nagezähne | Weißes Fell | Mümmelt und quiekt |
| Augen | Dunkle, glänzende Knopfaugen | Runde Pupille | Blinzeln häufiger |
| Ohren | Dünn und rund wie ein Blütenblatt, hängt seitlich | Dünne, fast nackte Haut | Zucken, schwingen nach |
| Brust | Rund, geht ohne Hals in den Kopf über | Weißes Fell mit orangen Flecken | Hebt und senkt sich ruhig |
| Bauch | Länglicher, runder Laib | Weißes Fell mit orangen Flecken | Schwingt kaum nach |
| Po | Rund, ohne Schwanz | Weißes Fell mit schwarzen Flecken | Wiegt sich beim Gehen |
| Kopf | Groß und stumpf, mit weißer Blesse, sitzt ohne Hals am Körper | Oranges Fell, weiße Blesse | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kurze Tasthaare | Feine dunkle Haare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Winzig | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Hamster
Der Katalog MUST die Art „Hamster“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Hamster vollständig beschrieben
- **WHEN** die Merkmale von „Hamster“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Winzig, rosa Händchen | Weiches goldbraunes Fell | Federnd |
| Hinterbeine | Kurz, rosa Füßchen | Weiches goldbraunes Fell | Federnd |
| Vorderfüße | Rosa Händchen mit vier Fingern | Rosa Haut | Folgt dem Bein |
| Hinterfüße | Rosa Füßchen | Rosa Haut | Folgt dem Bein |
| Schwanz | Winziger Stummel | Kurzes helles Fell | Unbewegt |
| Rüssel/Nase | Kleine rosa Nase | Rosa, feucht | Schnuppert leicht |
| Schnauze/Mund | Winzig und geschlossen, zwischen dicken Backen | Weißes Fell | Knabbert und hamstert |
| Augen | Große, schwarze Knopfaugen | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein und rund, stehen ab, dünn und graurosa | Weiches goldbraunes Fell | Zucken, schwingen nach |
| Brust | Rund, weiße Brust | Goldbraunes Fell, weißer Bauch | Hebt und senkt sich ruhig |
| Bauch | Kugelrund, weißer Bauch | Goldbraunes Fell, weißer Bauch | Schwingt kaum nach |
| Po | Rund und breit | Goldbraunes Fell, weißer Bauch | Wiegt sich beim Gehen |
| Kopf | Groß und rund, dicke weiße Backentaschen | Goldbraunes Fell, weiße Backen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Lange, helle Schnurrhaare | Feine Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Winzig | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Lama
Der Katalog MUST die Art „Lama“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Lama vollständig beschrieben
- **WHEN** die Merkmale von „Lama“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Schlank und gerade, oben wollig | Dichtes rotbraunes Vlies | Federnd |
| Hinterbeine | Schlank, oben wollige Hosen | Dichtes rotbraunes Vlies | Federnd |
| Vorderfüße | Schmale Schwielensohle mit zwei Zehen | Kurzes Fell, dunkle Nägel | Folgt dem Bein |
| Hinterfüße | Schmale Schwielensohle mit zwei Zehen | Kurzes Fell, dunkle Nägel | Folgt dem Bein |
| Schwanz | Kurz und wollig, steht nach oben | Dichte Wolle | Wippt |
| Rüssel/Nase | Schmale Nase mit schrägen Nasenlöchern | Dunkle, weiche Haut | Schnuppert leicht |
| Schnauze/Mund | Schmales Maul mit gespaltener Oberlippe | Kurzes helles Fell | Kaut seitlich und spuckt, wenn es sich ärgert |
| Augen | Groß und dunkel mit langen Wimpern | Dunkel und sanft | Blinzeln häufiger |
| Ohren | Lang und aufgestellt, an der Spitze nach innen gebogen wie eine Banane | Kurzes Fell, innen hell | Drehen sich aufmerksam, legen sich bei Ärger an |
| Brust | Tief und wollig | Dichtes rotbraunes Vlies | Hebt und senkt sich ruhig |
| Bauch | Rund wie ein Fass, dicht bewollt | Dichtes rotbraunes Vlies | Schwingt kaum nach |
| Po | Rund, fällt hinten steil ab | Dichtes rotbraunes Vlies | Wiegt sich beim Gehen |
| Kopf | Klein und schmal auf langem, aufrechtem Hals | Kurzes helles Fell im Gesicht, wolliger Hals | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Wollschopf zwischen den Ohren und dichte Wolle rund um den Hals | Dichte rotbraune Wolle | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Lange, dunkle Wimpern | Feine dunkle Haare | Federt kaum |
| Armhaare | Wollige Manschetten bis zum Knie | Dichte rotbraune Wolle | Federt kaum |
| Beinhaare | Wollige Hosen bis zum Knie | Dichte rotbraune Wolle | Federt kaum |
| Bauchhaare | Dichtes Vlies | Dichte rotbraune Wolle | Federt kaum |
| Po-Haare | Dichtes Vlies | Dichte rotbraune Wolle | Federt kaum |
| Schwanzhaare | Wolliger Puschel | Dichte Wolle | Federt kaum |
| Zunge | Lang und schmal | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Leopard
Der Katalog MUST die Art „Leopard“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Leopard vollständig beschrieben
- **WHEN** die Merkmale von „Leopard“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und sehr kräftig | Goldgelbes Fell mit schwarzen Ringflecken | Federnd |
| Hinterbeine | Kräftig, stark bemuskelt | Goldgelbes Fell mit schwarzen Ringflecken | Federnd |
| Vorderfüße | Breite, weiche Pranke | Goldgelbes Fell mit schwarzen Ringflecken | Folgt dem Bein |
| Hinterfüße | Breite, weiche Pranke | Goldgelbes Fell mit schwarzen Ringflecken | Folgt dem Bein |
| Schwanz | Sehr lang und dick, am Ende schwarz geringelt, die Spitze unten weiß | Fell mit Ringflecken, weiße Unterseite der Spitze | Pendelt beim Klettern |
| Rüssel/Nase | Breites Dreieck | Feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz und breit, helle Schnurrhaarkissen, kräftiges Kinn | Helles Fell | Faucht und sägt heiser |
| Augen | Goldgelb, wach und rund | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein und rund, hinten schwarz | Goldgelbes Fell mit schwarzen Ringflecken | Zucken, schwingen nach |
| Brust | Tief und breit, starke Schultern | Goldgelbes Fell mit schwarzen Ringflecken | Hebt und senkt sich ruhig |
| Bauch | Lang und kräftig, heller Bauch | Goldgelbes Fell mit schwarzen Ringflecken | Schwingt kaum nach |
| Po | Breit und muskulös | Goldgelbes Fell mit schwarzen Ringflecken | Wiegt sich beim Gehen |
| Kopf | Breit und rund, mit kleinen vollen Punkten | Goldgelbes Fell mit kleinen schwarzen Punkten | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Lange weiße Schnurrhaare | Feine, steife Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und rau | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Schwarzer Panther
Der Katalog MUST die Art „Schwarzer Panther“ (Gruppe „Raubtiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schwarzer Panther vollständig beschrieben
- **WHEN** die Merkmale von „Schwarzer Panther“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz und stark, tief gebeugt | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Federnd |
| Hinterbeine | Kräftig, zum Sprung gewinkelt | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Federnd |
| Vorderfüße | Breite, weiche Pranke | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Folgt dem Bein |
| Hinterfüße | Breite, weiche Pranke | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Folgt dem Bein |
| Schwanz | Sehr lang, schleift tief und hebt nur die Spitze | Glänzend schwarzes Fell | Zuckt mit der Spitze |
| Rüssel/Nase | Breites Dreieck | Feucht | Schnuppert leicht |
| Schnauze/Mund | Kurz und breit, dunkelgraue Schnurrhaarkissen | Dunkelgraues Fell | Faucht und sägt heiser |
| Augen | Leuchtend gelbgrün | Leuchten aus dem schwarzen Gesicht | Blinzeln häufiger |
| Ohren | Klein und rund | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Zucken, schwingen nach |
| Brust | Tief geduckt, starke Schultern | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Hebt und senkt sich ruhig |
| Bauch | Lang und geschmeidig, glänzt | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Schwingt kaum nach |
| Po | Muskulös, zum Sprung gespannt | Glänzend schwarzes Fell, in dem die Ringflecken gerade noch zu sehen sind | Wiegt sich beim Gehen |
| Kopf | Breit und rund, tief zwischen den Schultern getragen | Glänzend schwarzes Fell | Hält sich tief und späht |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Lange helle Schnurrhaare | Feine, steife Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und rau, rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Fledermaus
Der Katalog MUST die Art „Fledermaus“ (Gruppe „Kleine Säugetiere“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Fledermaus vollständig beschrieben
- **WHEN** die Merkmale von „Fledermaus“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, die Arme sind Flügel | – | – |
| Hinterbeine | Kurz und dünn | Weiches braunes Fell | Trippeln |
| Vorderfüße | Kleiner Fuß mit Krallen zum Festhalten | Dunkle Haut | Folgt dem Bein |
| Hinterfüße | Kleiner Fuß mit Krallen zum Festhalten | Dunkle Haut | Folgt dem Bein |
| Schwanz | Kurzer Stummel | Kurzes Fell | Unbewegt |
| Rüssel/Nase | Kleine rosa Stupsnase | Rosa, feucht | Schnuppert leicht |
| Schnauze/Mund | Stumpfe, kurze Schnauze mit zwei kleinen Eckzähnen | Helles Fell | Fiept sehr hoch |
| Augen | Groß, dunkel und rund | Dunkel und glänzend | Blinzeln häufiger |
| Ohren | Riesig, spitz und weit offen | Dünne Haut, innen rosa | Zucken, schwingen nach |
| Brust | Klein und pelzig | Weiches braunes Fell, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Rund wie ein Wollknäuel | Weiches braunes Fell, heller Bauch | Schwingt kaum nach |
| Po | Schmal, mit kurzen Beinen | Weiches braunes Fell, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Groß und rund mit riesigen Ohren | Weiches braunes Fell | Dreht sich lauschend |
| Hörner | Keine | – | – |
| Flügel | Große Flughäute zwischen langen Fingern, im Stand halb gefaltet | Dünne, dunkle Flughaut | Schlagen beim Fliegen, stehen im Stand halb gefaltet neben dem Körper |
| Kopfhaare | Flauschiger Kragen rund um den Hals | Weiches, helles Fell | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Weicher Pelz rundum | Weiches braunes Fell | Schwingt weich mit |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Winzig und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Seepferdchen
Der Katalog MUST die Art „Seepferdchen“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Seepferdchen vollständig beschrieben
- **WHEN** die Merkmale von „Seepferdchen“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kleine Brustflosse, flirrt als Fächer | Dünne Flossenhaut | Flirrt schnell |
| Hinterbeine | Keine | – | – |
| Vorderfüße | Kleiner Flossenfächer | Dünne Flossenhaut | Folgt dem Bein |
| Hinterfüße | Kleiner Flossenfächer | Dünne Flossenhaut | Folgt dem Bein |
| Schwanz | Greifschwanz, nach vorn zur Schnecke eingerollt | Haut über Knochenringen | Rollt sich ein und greift |
| Rüssel/Nase | Keine, zwei winzige Löcher | Glatte Haut | Schnuppert leicht |
| Schnauze/Mund | Lange Röhrenschnauze mit kleinem rundem Mund | Glatte Haut | Saugt kleine Krebse ein |
| Augen | Groß und rund, bewegen sich einzeln | Dunkel mit hellem Ring | Blinzeln häufiger |
| Ohren | Kleine Flosse hinter dem Auge | Dünne Flossenhaut | Flirren |
| Brust | Schmale, aufrechte Brust mit Knochenringen | Goldgelbe Haut über Knochenringen, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Runder Bauch, steht senkrecht, kleine Rückenflosse | Goldgelbe Haut über Knochenringen, heller Bauch | Schwingt kaum nach |
| Po | Läuft nach unten schmal in den Schwanz aus | Goldgelbe Haut über Knochenringen, heller Bauch | Wiegt sich beim Schwimmen |
| Kopf | Wie ein Pferdekopf, im rechten Winkel zum Körper geneigt | Goldgelbe Haut | Nickt beim Schweben |
| Hörner | Krönchen aus kurzen Zacken mit runden Enden | Haut über Knochen | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Schwan
Der Katalog MUST die Art „Schwan“ (Gruppe „Vögel“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schwan vollständig beschrieben
- **WHEN** die Merkmale von „Schwan“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, dafür Flügel | – | – |
| Hinterbeine | Kurz und kräftig, weit hinten | Schneeweiße Federn | Federnd |
| Vorderfüße | Großer schwarzer Schwimmfuß | Schwarze, ledrige Haut | Folgt dem Bein |
| Hinterfüße | Großer schwarzer Schwimmfuß | Schwarze, ledrige Haut | Folgt dem Bein |
| Schwanz | Kurze, spitze weiße Schwanzfedern | Steife weiße Federn | Wackelt kurz |
| Rüssel/Nase | Zwei schmale Nasenlöcher im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Oranger Schnabel mit schwarzem Höcker an der Stirn | Oranges Horn, schwarzer Höcker und Nagel | Zischt und gründelt |
| Augen | Klein und dunkel, im schwarzen Zügel | Runde Pupille | Blinzeln häufiger |
| Ohren | Unter Federn verborgen | Schneeweiße Federn | Unbewegt |
| Brust | Volle, gewölbte Brust | Schneeweiße Federn | Hebt und senkt sich ruhig |
| Bauch | Lang und breit wie ein Boot | Schneeweiße Federn | Schwingt kaum nach |
| Po | Schmal und spitz, leicht angehoben | Schneeweiße Federn | Wiegt sich beim Gehen |
| Kopf | Klein auf sehr langem, S-förmig geschwungenem Hals | Weiße Federn, schwarze Zügel | Neigt sich würdevoll |
| Hörner | Keine | – | – |
| Flügel | Groß und weiß, über dem Rücken leicht angehoben wie Segel | Schneeweiße Federn | Schlagen beim Fliegen, stehen im Stand halb gefaltet über dem Rücken |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und fest | Rosa, feucht | Seiht Wasserpflanzen durch den Schnabel |

### Requirement: Merkmale: Schnecke
Der Katalog MUST die Art „Schnecke“ (Gruppe „Insekten und Krebse“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schnecke vollständig beschrieben
- **WHEN** die Merkmale von „Schnecke“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, sie kriecht auf ihrem Fuß | – | – |
| Hinterbeine | Keine, sie kriecht auf ihrem Fuß | – | – |
| Vorderfüße | Weicher, runder Kriechstumpf | Weiche, feuchte Haut | Folgt dem Bein |
| Hinterfüße | Weicher, runder Kriechstumpf | Weiche, feuchte Haut | Folgt dem Bein |
| Schwanz | Spiralförmiges Haus, sitzt mitten auf dem Rücken | Glatte, harte braune Schale mit dunkler Spirallinie | Wippt beim Kriechen ganz leicht |
| Rüssel/Nase | Zwei kurze Fühler, die den Boden abtasten | Weiche, feuchte Haut | Tasten vor und zurück |
| Schnauze/Mund | Winzig, mit einer Raspelzunge darin | Weiche Haut | Raspelt Blätter ab |
| Augen | Sitzen als dunkle Kugeln an den Spitzen zweier langer Fühler | Dunkel und glänzend | Blinzeln selten |
| Ohren | Keine | Weiche, feuchte Haut | Unbewegt |
| Brust | Weich, hebt sich vorn zum Kopf | Weiche, feuchte Haut, helle Sohle | Hebt und senkt sich ruhig |
| Bauch | Breiter, flacher Kriechfuß | Weiche, feuchte Haut, helle Sohle | Schwingt kaum nach |
| Po | Läuft hinten spitz aus | Weiche, feuchte Haut, helle Sohle | Wiegt sich beim Gehen |
| Kopf | Rund und weich, hebt sich aus dem Fuß | Weiche, feuchte Haut | Streckt sich und zieht sich ein |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Spinne
Der Katalog MUST die Art „Spinne“ (Gruppe „Insekten und Krebse“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Spinne vollständig beschrieben
- **WHEN** die Merkmale von „Spinne“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Zwei kräftige, geknickte Beine je Seite, das äußere mit dem Knie hoch über dem Rücken | Kurzer brauner Pelz | Tasten sich vor, das zweite Bein schwingt mit |
| Hinterbeine | Zwei kräftige, geknickte Beine je Seite, nach hinten gestellt | Kurzer brauner Pelz | Schieben, das zweite Bein schwingt mit |
| Vorderfüße | Winziger, weicher Tastfuß | Kurzer Pelz | Folgt dem Bein |
| Hinterfüße | Winziger, weicher Tastfuß | Kurzer Pelz | Folgt dem Bein |
| Schwanz | Großer, kugelrunder pelziger Hinterleib | Weicher brauner Pelz | Wippt beim Laufen |
| Rüssel/Nase | Keine, sie riecht mit den Beinen | Kurzer Pelz | Schnuppert leicht |
| Schnauze/Mund | Zwei weiche, helle Kieferfühler wie ein kleiner Bart | Heller Flaum | Tasten und winken |
| Augen | Zwei sehr große, runde Augen nach vorn, daneben kleinere | Dunkel und glänzend | Blinzeln selten |
| Ohren | Keine | Kurzer, weicher brauner Pelz | Unbewegt |
| Brust | Kleiner, runder Vorderkörper | Kurzer brauner Pelz, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Kurz, trägt die Beine | Kurzer brauner Pelz, heller Bauch | Schwingt kaum nach |
| Po | Schmale Taille vor dem Hinterleib | Kurzer brauner Pelz, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Breites, pelziges Gesicht mit zwei großen und vier kleinen Augen | Kurzer brauner Pelz, heller Bart | Legt sich neugierig schief |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Kurzer, weicher Pelz auf dem Vorderkörper | Kurze, feine Haare | Schwingt weich mit |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Dichter, weicher Pelz rund um den Hinterleib | Kurze, feine Haare | Schwingt weich mit |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Krabbe
Der Katalog MUST die Art „Krabbe“ (Gruppe „Insekten und Krebse“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Krabbe vollständig beschrieben
- **WHEN** die Merkmale von „Krabbe“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Ein Schreitbein und davor ein erhobener Scherenarm mit dicker Schere | Glatter Panzer, helle Scherenspitzen | Trippelt, die Schere winkt mit |
| Hinterbeine | Drei spitze Schreitbeine je Seite, weit zur Seite gespreizt | Glatter Panzer | Trippelt, zwei Beine schwingen mit |
| Vorderfüße | Spitzer Schreitfuß | Glatter Panzer | Folgt dem Bein |
| Hinterfüße | Spitzer Schreitfuß | Glatter Panzer | Folgt dem Bein |
| Schwanz | Keiner, der Hinterleib liegt unter den Bauch geklappt | – | – |
| Rüssel/Nase | Keine, sie riecht mit den Fühlern | Glatter Panzer | Schnuppert leicht |
| Schnauze/Mund | Kleine helle Kieferfüße wie zwei Klappen | Glatter Panzer | Mahlt und blubbert |
| Augen | Runde schwarze Augen auf zwei aufrechten Stielen | Glänzend schwarz | Blinzeln selten |
| Ohren | Keine | Glatter orangeroter Panzer | Unbewegt |
| Brust | Vorderrand des Panzers mit den Scheren | Glatter orangeroter Panzer, helle Unterseite | Hebt und senkt sich ruhig |
| Bauch | Breiter, flacher Panzer, breiter als lang | Glatter orangeroter Panzer, helle Unterseite | Schwingt kaum nach |
| Po | Hinterrand des Panzers | Glatter orangeroter Panzer, helle Unterseite | Wiegt sich beim Gehen |
| Kopf | Mit dem Panzer verwachsen, Stielaugen obenauf | Glatter Panzer | Unbewegt |
| Hörner | Zwei sehr kurze Fühler zwischen den Augen | Glatter Panzer | Tasten leicht vor und zurück |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Clownfisch
Der Katalog MUST die Art „Clownfisch“ (Gruppe „Wassertiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Clownfisch vollständig beschrieben
- **WHEN** die Merkmale von „Clownfisch“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Runde Brustflosse mit schwarzem Rand, fächelt | Dünne Flossenhaut mit schwarzem Saum | Rudert sanft |
| Hinterbeine | Runde Bauchflosse mit schwarzem Rand | Dünne Flossenhaut mit schwarzem Saum | Rudert sanft |
| Vorderfüße | Runder Flossenfächer | Dünne Flossenhaut | Folgt dem Bein |
| Hinterfüße | Runder Flossenfächer | Dünne Flossenhaut | Folgt dem Bein |
| Schwanz | Kurzer Stiel mit weißer Binde, runde Schwanzflosse mit schwarzem Rand | Dünne Flossenhaut | Wedelt schnell und kurz |
| Rüssel/Nase | Zwei winzige Gruben | Schuppen | Schnuppert leicht |
| Schnauze/Mund | Kleines, rundes Maul, das lächelt | Schuppen | Schnappt nach Futter |
| Augen | Groß, rund und dunkel mit hellem Glanz | Dunkel mit orangem Ring | Blinzeln selten |
| Ohren | Kiemendeckel | Leuchtend orange Schuppen mit drei weißen, schwarz gerandeten Binden | Unbewegt |
| Brust | Rundlich und seitlich flach | Orange Schuppen, weiße Binde mit schwarzem Rand | Hebt und senkt sich ruhig |
| Bauch | Oval, mit weißer Binde um die Mitte und runder Rückenflosse | Orange Schuppen, weiße Binde mit schwarzem Rand | Schwingt kaum nach |
| Po | Schmal, läuft in den Schwanzstiel aus | Orange Schuppen, weiße Binde mit schwarzem Rand | Wiegt sich beim Gehen |
| Kopf | Kurz und rund, weiße Binde hinter dem Auge | Orange Schuppen, weiße Binde | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Keine | – | – |

### Requirement: Merkmale: Velociraptor
Der Katalog MUST die Art „Velociraptor“ (Gruppe „Dinosaurier“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Velociraptor vollständig beschrieben
- **WHEN** die Merkmale von „Velociraptor“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurze Arme mit langen Federn wie kleine Flügel | Federn, lange Armfedern | Greifen und spreizen die Federn |
| Hinterbeine | Lange, kräftige Laufbeine mit gefiederten Schenkeln | Rostbraune Federn mit dunklen Streifen | Federnd |
| Vorderfüße | Drei lange Finger mit Hakenkrallen | Schuppige Haut | Folgt dem Bein |
| Hinterfüße | Zwei Zehen tragen, die dritte hält eine große Sichelkralle hoch | Schuppige Haut, dunkle Krallen | Folgt dem Bein |
| Schwanz | Sehr lang, gerade und steif, mit einem Federfächer am Ende | Federn, helle Spitzen am Fächer | Hält das Gleichgewicht, schwingt kaum |
| Rüssel/Nase | Zwei schmale Nasenlöcher vorn an der Schnauze | Glatte Haut | Schnuppert leicht |
| Schnauze/Mund | Lange, schmale und flache Schnauze mit kleinen Zähnen | Glatte Haut, helle Lippen | Schnappt und zirpt |
| Augen | Groß, rund und wach, goldgelb | Runde Pupille | Blinzeln häufiger |
| Ohren | Kleine Öffnungen unter Federn | Rostbraune Federn mit dunklen Streifen | Unbewegt |
| Brust | Schmal und tief | Rostbraune Federn, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Schlank, waagerecht getragen | Rostbraune Federn, heller Bauch | Schwingt kaum nach |
| Po | Schmale Hüfte über langen Laufbeinen | Rostbraune Federn, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Lang, schmal und flach auf geschwungenem Hals | Kurze rostbraune Federn, helle Kehle | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Kurzer Federschopf am Hinterkopf, liegt nach hinten | Schmale Federn mit blauen Spitzen | Federt kaum |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und spitz | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Flugsaurier
Der Katalog MUST die Art „Flugsaurier“ (Gruppe „Dinosaurier“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Flugsaurier vollständig beschrieben
- **WHEN** die Merkmale von „Flugsaurier“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Keine, die Arme sind Flügel | – | – |
| Hinterbeine | Kurz und dünn | Kurzer sandfarbener Flaum | Staksen |
| Vorderfüße | Schmaler Fuß mit vier Zehen | Ledrige Haut | Folgt dem Bein |
| Hinterfüße | Schmaler Fuß mit vier Zehen | Ledrige Haut | Folgt dem Bein |
| Schwanz | Winziger Stummel | Kurzer Flaum | Unbewegt |
| Rüssel/Nase | Zwei schmale Schlitze im Schnabel | Glattes Horn | Schnuppert leicht |
| Schnauze/Mund | Sehr langer, gerader, spitzer Schnabel ohne Zähne | Glattes, helles Horn | Klappert gelegentlich |
| Augen | Rund und dunkel, freundlich | Runde Pupille | Blinzeln häufiger |
| Ohren | Keine sichtbar | Kurzer sandfarbener Flaum | Unbewegt |
| Brust | Kräftige Brust für die Flügel | Kurzer sandfarbener Flaum, heller Bauch | Hebt und senkt sich ruhig |
| Bauch | Klein und kurz | Kurzer sandfarbener Flaum, heller Bauch | Schwingt kaum nach |
| Po | Schmal | Kurzer sandfarbener Flaum, heller Bauch | Wiegt sich beim Gehen |
| Kopf | Schmal auf langem Hals, mit langem Kamm am Hinterkopf | Kurzer Flaum | Nickt ruhig |
| Hörner | Langer, schmaler Kamm, der vom Hinterkopf nach hinten oben zeigt | Glattes Horn, rot und orange | Unbewegt |
| Flügel | Riesige Flughäute, an einem einzigen langen Finger aufgespannt | Dünne, helle Flughaut | Schlagen langsam und weit beim Fliegen, im Stand zusammengelegt mit dem langen Finger nach oben |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Schmal und fest | Rosa, feucht | Schluckt Fische im Ganzen |

### Requirement: Merkmale: Schimpanse
Der Katalog MUST die Art „Schimpanse“ (Gruppe „Menschen und Affen“, steht natürlich auf zwei Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Schimpanse vollständig beschrieben
- **WHEN** die Merkmale von „Schimpanse“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr lange, schlanke Arme, reichen bis unter die Knie | Schwarzes, struppiges Fell | Federnd |
| Hinterbeine | Kurz und gebeugt | Schwarzes, struppiges Fell | Federnd |
| Vorderfüße | Lange Hand mit langen Fingern | Nackte dunkle Haut | Folgt dem Bein |
| Hinterfüße | Greiffuß, abstehender großer Zeh | Nackte dunkle Haut | Folgt dem Bein |
| Schwanz | Keiner | – | – |
| Rüssel/Nase | Klein und flach, zwei Nasenlöcher | Nackte helle Haut | Bläht die Nasenlöcher |
| Schnauze/Mund | Breites, vorgewölbtes Maul mit freundlichem Grinsen | Nackte helle Haut | Grinst, spitzt die Lippen und ruft |
| Augen | Rund, braun und wach | Runde Pupille | Blinzeln selten |
| Ohren | Sehr groß und rund, stehen weit vom Kopf ab | Schwarzes, struppiges Fell | Unbewegt |
| Brust | Breite Schultern, schmale Brust | Schwarzes Fell | Hebt und senkt sich ruhig |
| Bauch | Schlank, leicht gerundet | Schwarzes Fell | Schwingt kaum nach |
| Po | Schmal, ohne Schwanz | Schwarzes Fell | Wiegt sich beim Gehen |
| Kopf | Rund, mit hellem, nacktem Gesicht und flachem Brauenbogen | Schwarzes Fell, helle nackte Haut im Gesicht | Nickt und wiegt sich |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Kurzes Fell auf dem Scheitel, weißer Bart am Kinn | Schwarzes Fell | Schwingt weich mit |
| Gesichtshaare | Keine | – | – |
| Augenbrauen | Keine | – | – |
| Armhaare | Langes, struppiges Armfell | Schwarzes Fell | Schwingt weich mit |
| Beinhaare | Struppiges Beinfell | Schwarzes Fell | Schwingt weich mit |
| Bauchhaare | Keine | – | – |
| Po-Haare | Struppig | Schwarzes Fell | Schwingt weich mit |
| Schwanzhaare | Keine | – | – |
| Zunge | Breit und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Wildschwein
Der Katalog MUST die Art „Wildschwein“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Wildschwein vollständig beschrieben
- **WHEN** die Merkmale von „Wildschwein“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Dünn und kurz unter dem schweren Körper | Dunkles, struppiges Borstenfell | Federnd |
| Hinterbeine | Dünn und kurz | Dunkles, struppiges Borstenfell | Federnd |
| Vorderfüße | Kleine Klauen mit Afterklauen | Schwarzes Horn | Folgt dem Bein |
| Hinterfüße | Kleine Klauen mit Afterklauen | Schwarzes Horn | Folgt dem Bein |
| Schwanz | Gerade und dünn mit einer Quaste | Borstenfell | Schlägt und stellt sich bei Aufregung auf |
| Rüssel/Nase | Rüsselscheibe mit zwei Nasenlöchern | Dunkel, feucht | Schnuppert leicht |
| Schnauze/Mund | Langer, gerader Rüssel, aus dem unten zwei gebogene Hauer ragen | Dunkles Borstenfell, helle Hauer | Grunzt und wühlt |
| Augen | Klein, dunkel und munter | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein, spitz und aufrecht, pelzig | Dunkles, struppiges Borstenfell | Zucken, schwingen nach |
| Brust | Hoch und mächtig, die Schultern sind der höchste Punkt | Dunkelbraunes, struppiges Borstenfell | Hebt und senkt sich ruhig |
| Bauch | Keilförmig, fällt nach hinten ab | Dunkelbraunes, struppiges Borstenfell | Schwingt kaum nach |
| Po | Schmal und niedrig | Dunkelbraunes, struppiges Borstenfell | Wiegt sich beim Gehen |
| Kopf | Lang und keilförmig, ohne Hals am Körper | Dunkles Borstenfell | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Hoher Borstenkamm vom Scheitel über den Nacken | Lange, steife dunkle Borsten | Federt kaum |
| Gesichtshaare | Struppiger Backenbart | Dunkle Borsten | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Borstenkamm auf dem Rücken, über den Schultern am höchsten | Lange, steife dunkle Borsten | Federt kaum |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Dunkle Quaste | Lange Borsten | Schwingt weich mit |
| Zunge | Lang und breit | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Elch
Der Katalog MUST die Art „Elch“ (Gruppe „Huftiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Elch vollständig beschrieben
- **WHEN** die Merkmale von „Elch“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Sehr lang und hell, wie Stelzen | Dunkelbraunes Fell, helle Beine | Federnd |
| Hinterbeine | Sehr lang und hell | Dunkelbraunes Fell, helle Beine | Federnd |
| Vorderfüße | Großer, gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Hinterfüße | Großer, gespaltener Huf | Dunkles Horn | Folgt dem Bein |
| Schwanz | Winziger Stummel | Dunkelbraunes Fell | Pendelt |
| Rüssel/Nase | Sehr breit und weich, hängt über das Maul | Weiche, graubraune Haut | Schnuppert leicht |
| Schnauze/Mund | Breites, weiches Maul unter der überhängenden Oberlippe | Weiche, graubraune Haut | Kaut gemächlich Zweige und Wasserpflanzen |
| Augen | Klein, dunkel und sanft | Dunkel, sanft | Blinzeln häufiger |
| Ohren | Lang und löffelförmig, seitlich unter dem Geweih | Dunkelbraunes Fell, helle Beine | Zucken, schwingen nach |
| Brust | Tief, mit hohem Schulterbuckel | Dunkelbraunes Fell | Hebt und senkt sich ruhig |
| Bauch | Kurz, der Rücken fällt nach hinten ab | Dunkelbraunes Fell | Schwingt kaum nach |
| Po | Schmal und niedriger als die Schultern | Dunkelbraunes Fell | Wiegt sich beim Gehen |
| Kopf | Sehr lang, mit breiter, überhängender Nase | Dunkelbraunes Fell, weiche graubraune Nase | Nickt ruhig |
| Hörner | Riesiges Schaufelgeweih: zwei breite Schalen mit kurzen Zacken am Rand | Raues, helles Geweih | Unbewegt |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kehlbart, der wie eine Glocke unter dem Kinn hängt | Langes dunkles Fell | Schwingt weich mit |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Lang und breit | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Merkmale: Biber
Der Katalog MUST die Art „Biber“ (Gruppe „Kleine Säugetiere“, steht natürlich auf vier Beinen) mit allen Körperstellen beschreiben.

#### Scenario: Biber vollständig beschrieben
- **WHEN** die Merkmale von „Biber“ abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Kurz, mit geschickten Händen | Dichtes, glänzend braunes Fell | Federnd |
| Hinterbeine | Kurz und kräftig, große Füße | Dichtes, glänzend braunes Fell | Federnd |
| Vorderfüße | Kleine Hand mit fünf Fingern | Dunkle, nackte Haut | Folgt dem Bein |
| Hinterfüße | Großer Paddelfuß mit Schwimmhäuten | Dunkle Haut, Schwimmhäute | Folgt dem Bein |
| Schwanz | Breite, platte Kelle mit Schuppen, liegt flach auf dem Boden | Dunkle, ledrige Schuppenhaut | Klatscht aufs Wasser, steuert beim Schwimmen |
| Rüssel/Nase | Breite schwarze Nase | Schwarz, feucht | Schnuppert leicht |
| Schnauze/Mund | Stumpfe Schnauze mit dicken Backen und zwei großen orangen Nagezähnen | Helles Fell, orange Zähne | Nagt und mahlt |
| Augen | Klein, rund und dunkel | Runde Pupille | Blinzeln häufiger |
| Ohren | Klein und rund, sitzen weit hinten | Dichtes, glänzend braunes Fell | Zucken, schwingen nach |
| Brust | Rund, schmaler als der Bauch | Dichtes braunes Fell, hellerer Bauch | Hebt und senkt sich ruhig |
| Bauch | Dick und rund wie ein Fass, hoher runder Rücken | Dichtes braunes Fell, hellerer Bauch | Schwingt kaum nach |
| Po | Breit und schwer, sitzt tief | Dichtes braunes Fell, hellerer Bauch | Wiegt sich beim Gehen |
| Kopf | Breit und rund, sitzt ohne Hals am Körper | Dichtes braunes Fell, helle Backen | Nickt ruhig |
| Hörner | Keine | – | – |
| Flügel | Keine | – | – |
| Kopfhaare | Keine | – | – |
| Gesichtshaare | Kurze, helle Schnurrhaare | Steife Tasthaare | Federt kaum |
| Augenbrauen | Keine | – | – |
| Armhaare | Keine | – | – |
| Beinhaare | Keine | – | – |
| Bauchhaare | Keine | – | – |
| Po-Haare | Keine | – | – |
| Schwanzhaare | Keine | – | – |
| Zunge | Klein und rosa | Rosa, feucht | Leckt sich gelegentlich das Maul |

### Requirement: Säugetiere in drei Gruppen
Der Katalog MUST jede Art genau einer Gruppe zuordnen und die Säugetiere ohne Hufe auf „Raubtiere“, „Kleine Säugetiere“ und „Andere Säugetiere“ verteilen; Menschen, Affen und Meeressäuger bleiben in ihren eigenen Gruppen.

#### Scenario: Vorhandene Arten
- **WHEN** die Arten einer dieser drei Gruppen gelesen werden
- **THEN** gilt:

| Gruppe | Arten |
|---|---|
| Raubtiere | Hund, Katze, Fuchs, Löwe, Tiger, Bär, Panda, Wolf, Eisbär, Gepard, Leopard, Schwarzer Panther |
| Kleine Säugetiere | Maus, Hase, Igel, Erdmännchen, Eichhörnchen, Waschbär, Otter, Roter Panda, Meerschweinchen, Hamster, Fledermaus |
| Andere Säugetiere | Elefant, Mammut, Känguru, Koala, Wombat, Faultier |

#### Scenario: Bestellte Arten
- **WHEN** eine Art aus `docs/backlog.md` gebaut wird
- **THEN** kommt sie in diese Gruppe:

| Gruppe | Bestellte Arten |
|---|---|
| Raubtiere | Hyäne, Säbelzahntiger |
| Kleine Säugetiere | Biber, Schnabeltier, Gürteltier, Stinktier, Stachelschwein |
| Andere Säugetiere | Ameisenbär, Tapir |
| Huftiere | Wildschwein, Elch, Bison, Warzenschwein |
| Menschen und Affen | Schimpanse, Lemur (Katta) |
| Vögel | Truthahn, Tukan, Pelikan, Kiwi, Dodo |
| Reptilien und Frösche | Axolotl |
| Wassertiere | Clownfisch, Walross, Qualle, Rochen, Hammerhai, Kugelfisch, Megalodon |
| Dinosaurier | Velociraptor, Flugsaurier, Ankylosaurus |
| Insekten und Krebse | Krabbe, Libelle, Skorpion |

#### Scenario: Weitere Säugetiere
- **WHEN** ein Säugetier hinzukommt, das in keiner Tabelle steht
- **THEN** entscheidet, worunter ein Kind es suchen würde: große Jäger sowie Hunde, Katzen und Bären zu den Raubtieren, Tiere bis etwa zur Größe eines Bibers zu den kleinen, alle mit Hufen zu den Huftieren und der Rest zu den anderen

#### Scenario: Gruppe wechselt
- **WHEN** eine Art in eine andere Gruppe kommt oder eine Gruppe umbenannt wird
- **THEN** bleiben Kennung, Nummer im Link, gespeicherte Tiere und ihre Bilder unverändert, weil nichts davon die Gruppe nennt
