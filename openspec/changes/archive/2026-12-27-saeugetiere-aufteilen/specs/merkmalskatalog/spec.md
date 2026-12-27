## ADDED Requirements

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

## MODIFIED Requirements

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
