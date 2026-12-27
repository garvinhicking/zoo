# koerperform Specification

## Purpose

Erlaubt es, einzelne Körperteile zu entfernen, zu verlängern und zu verbreitern, um eigene Tiere jenseits der natürlichen Vorbilder zu formen.

## Requirements

### Requirement: Teile entfernen
Das System MUST jedes Körperteil außer Brust, Bauch, Po und Kopf entfernen und wieder einsetzen können.

#### Scenario: Dreibeiniges Tier
- **WHEN** ein Bein entfernt wird
- **THEN** steht das Tier auf den übrigen drei Beinen, der Körper ist an der Stelle geschlossen und das Tier kann weiter gehen

#### Scenario: Ohne Vorderbeine
- **WHEN** beide Vorderbeine entfernt sind
- **THEN** liegt die Brust auf dem Boden und die Hinterbeine tragen den hinteren Teil

#### Scenario: Wieder einsetzen
- **WHEN** ein entferntes Teil über die Teileliste gewählt und eingesetzt wird
- **THEN** hat es seine vorherige Art, Länge und Breite

### Requirement: Länge und Breite ändern
Das System MUST für jedes Körperteil einzeln Länge und Breite über Slider zwischen 50 % und 170 % anbieten, soweit beides für das Teil sinnvoll ist.

#### Scenario: Ein Bein verlängern
- **WHEN** nur ein Vorderbein verlängert wird
- **THEN** ändert sich nur dieses Bein, und alle Füße stehen weiterhin auf dem Boden

#### Scenario: Langer Hals
- **WHEN** beim Kopf die Länge erhöht wird
- **THEN** wird der Hals länger, der Kopf behält seine Größe und trägt weiterhin alle seine Teile

### Requirement: Vorschau beim Ziehen
Das System MUST die Form schon während des Ziehens an einem Slider in grober Auflösung zeigen und danach fein nachrechnen.

#### Scenario: Slider ziehen
- **WHEN** ein Slider bewegt wird
- **THEN** folgt das Tier ohne Feenstaub und mit weniger Dreiecken, und nach dem Loslassen erscheint die volle Auflösung

### Requirement: Form zurücksetzen
Das System MUST Länge und Breite eines Teils mit einem Tipp auf 100 % zurücksetzen.

#### Scenario: Zurücksetzen
- **WHEN** „Zurücksetzen“ gewählt wird
- **THEN** hat das Teil wieder seine ursprüngliche Form

### Requirement: Stand auf zwei oder vier Beinen
Das System MUST jedes Tier mit Hinterbeinen über seine Beine zwischen dem Stand auf zwei und auf vier Beinen umschalten können.

#### Scenario: Aufrichten
- **WHEN** ein vierbeiniges Tier auf zwei Beine gestellt wird
- **THEN** richtet sich der Rumpf auf, die Vorderbeine hängen als Arme von den Schultern und der Kopf blickt nach vorn

#### Scenario: Ohne Hinterbeine
- **WHEN** das Tier keine Hinterbeine besitzt
- **THEN** bleibt es in der Haltung für vier Beine

### Requirement: Tiere ohne tragende Beine
Das System MUST Tiere mit Flossen schwebend und Tiere ganz ohne Beine liegend zeigen.

#### Scenario: Fisch
- **WHEN** ein ganzer Fisch gewählt wird
- **THEN** schwebt er über dem Boden und seine Flossen bewegen sich

### Requirement: Stumpf statt Fuß
Das System MUST Füße und Hände entfernen können, ohne dass das Bein aufhört zu tragen.

#### Scenario: Fuß entfernen
- **WHEN** ein Fuß entfernt wird
- **THEN** endet das Bein in einem geschlossenen, runden Stumpf, auf dem das Tier steht und läuft

#### Scenario: Hand entfernen
- **WHEN** die Hand eines Arms entfernt wird
- **THEN** endet der Arm in einem Stumpf in der Nähe des Handgelenks

### Requirement: Größe von Füßen und Händen
Das System MUST Länge und Breite jedes Fußes einzeln ändern, zusätzlich zur Breite seines Beins.

#### Scenario: Langer Fuß
- **WHEN** nur ein Fuß verlängert wird
- **THEN** werden seine Zehen und seine Sohle länger, Bein und Körper bleiben unverändert und der Fuß steht auf dem Boden

### Requirement: Länge und Fülle der Haare
Das System MUST Haare in Länge und Fülle und die Zunge in Länge und Breite einzeln ändern.

#### Scenario: Langer Schweif
- **WHEN** die Länge der Schwanzhaare erhöht wird
- **THEN** werden nur sie länger und enden spätestens am Boden

#### Scenario: Lange Zunge
- **WHEN** die Zunge verlängert wird
- **THEN** passt sie in Ruhe weiter ins Maul und reicht beim Herausstrecken weiter hinaus

### Requirement: Arten auf den ersten Blick erkennbar
Das System MUST jede Art so bauen, dass sie in reiner Seitenansicht, schräg von vorn und am Kopf an Umriss, Proportionen, Kopfform, Maul oder Schnabel, Flügeln oder Flossen und Haltung erkennbar ist, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Fische
- **WHEN** Goldfisch, Hai oder Delfin von der Seite gezeigt werden
- **THEN** hat der Goldfisch einen hohen, seitlich flachen Körper mit Schleierschwanz und Rückensegel, der Hai eine spitze Schnauze mit unterständigem Maul, Kiemenspalten, dreieckiger Rückenflosse und senkrechter Sichelflosse, der Delfin einen Schnabel, eine gebogene Finne und eine waagerechte Fluke

#### Scenario: Vögel
- **WHEN** Adler, Huhn oder Pinguin stehen
- **THEN** liegen ihre Flügel gefaltet am Körper, ihr Gefieder zeigt längliche, schräg nach hinten liegende Federn, der Adler trägt einen Hakenschnabel aus einem Stück, das Huhn Kamm, Kehllappen und aufgerichtete Schwanzfedern, der Pinguin steht aufrecht mit weißem Bauch und schmalen Flossenflügeln

#### Scenario: Fabelwesen mit Flügeln
- **WHEN** Drache, Pegasus oder Greif stehen
- **THEN** stehen ihre Flügel halb gefaltet über dem Rücken: beim Drachen Flughaut mit gebogtem Rand zwischen dunklen Fingerstreben, bei Pegasus und Greif ein Flügelbug am Widerrist mit überlappenden Deck- und Schwungfedern, die nach hinten unten hängen

#### Scenario: Frosch
- **WHEN** der Frosch steht
- **THEN** hockt er mit gefalteten Hinterbeinen, deren Knie seitlich neben dem Körper liegen, und zeigt ein breites Maul, hochstehende Augen und feuchte, gefleckte Haut

#### Scenario: Nilpferd und Katze
- **WHEN** Nilpferd oder Katze am Kopf gezeigt werden
- **THEN** hat das Nilpferd ein breites, kastenförmiges Maul mit Hauern und Augenhöckern, die Katze ein kurzes Gesicht mit Schnurrhaarkissen, kleiner Nase und spitzen Ohren

### Requirement: Flügel und Flossen bleiben frei tauschbar
Das System MUST Flügel, Flossen und gefaltete Beine jeder Art an jedem fremden Körper schlüssig ansetzen.

#### Scenario: Flügel an fremdem Körper
- **WHEN** ein Hund Adlerflügel trägt
- **THEN** sitzen die Schultern knapp unter der Haut der Flanke, und die gefalteten Flügel liegen am Rumpf an, ohne in ihn einzutauchen

#### Scenario: Fabelwesen mit Flügeln
- **WHEN** Drache, Pegasus oder Greif stehen
- **THEN** stehen ihre Flügel halb gefaltet über dem Rücken: beim Drachen Flughaut mit gebogtem Rand zwischen dunklen Fingerstreben, bei Pegasus und Greif ein Flügelbug am Widerrist mit überlappenden Deck- und Schwungfedern, die nach hinten unten hängen

#### Scenario: Froschbein an fremdem Körper
- **WHEN** ein Elefant Froschbeine trägt
- **THEN** steht er auf gefalteten Beinen mit den Füßen unter den Fußgelenken und bewegt sich in jeder Bewegungsart

#### Scenario: Budget
- **WHEN** eine beliebige Mischung in „Performance“ gebaut wird
- **THEN** bleibt sie bei höchstens 15.000 Dreiecken und behält ihre Haare an allen Stellen

### Requirement: Arten mit eigenen Formen
Das System MUST Känguru, Igel, Eule, Flamingo, Pfau, Chamäleon, Schmetterling und Hummer an ihren eigenen Formen erkennbar machen, von der Seite, schräg von vorn und am Kopf, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Känguru und Igel
- **WHEN** Känguru oder Igel stehen
- **THEN** stützt sich das Känguru aufrecht auf schwere Sprungbeine und einen dicken Schwanz, und aus dem Beutel schaut ein Junges; der Igel trägt vom Kopf bis zum Po abstehende, helle Stacheln über einem hellen Gesicht mit schwarzer Nase

#### Scenario: Vögel
- **WHEN** Eule, Flamingo oder Pfau stehen
- **THEN** hat die Eule einen hellen, dunkel gerandeten Gesichtsschleier mit zwei großen Augen nach vorn und Federohren, der Flamingo einen S-förmigen Hals, einen geknickten Schnabel mit schwarzer Spitze und Stelzenbeine, der Pfau eine Federkrone und ein aufgeschlagenes Rad mit Augenflecken, das auch von der Seite breit wirkt

#### Scenario: Chamäleon
- **WHEN** das Chamäleon steht
- **THEN** zeigt es Kopfhelm, Kegelaugen, Rückenkamm, Zangenfüße und einen zur Spirale gerollten Schwanz

#### Scenario: Schmetterling und Hummer
- **WHEN** Schmetterling oder Hummer stehen
- **THEN** hält der Schmetterling vier bunte, dunkel geaderte Flügel über dem Rücken und trägt Keulenfühler und einen Rollrüssel; der Hummer zeigt zwei große Scheren, Stielaugen, körperlange Fühler und einen gegliederten Schwanz mit Fächer

### Requirement: Dünne Beine
Das System MUST Beine zeigen können, die dünner sind als das Raster der Haut, und sie mit jedem Fuß, jeder Körpermitte und in jeder Bewegungsart tragen lassen.

#### Scenario: Elefantenfuß am Flamingobein
- **WHEN** ein dünnes Bein einen fremden Fuß bekommt
- **THEN** bleibt das Bein dünn, der Fuß ist geschlossen, wird höchstens im Ganzen kleiner und steht flach auf dem Boden

#### Scenario: Ohne Fuß
- **WHEN** der Fuß eines dünnen Beins entfernt wird
- **THEN** endet es in einem geschlossenen Stumpf am Boden

### Requirement: Neue Elemente passen auf jeden Körper
Das System MUST Stacheln, Stielaugen, Fühler, Scheren, Rad, Spirale und Schmetterlingsflügel an jeder Art schlüssig ansetzen.

#### Scenario: Stacheln
- **WHEN** ein beliebiges Tier die Po-Haare des Igels bekommt
- **THEN** bedecken Stacheln seinen Rücken innerhalb des Dreiecksbudgets

#### Scenario: Stielaugen
- **WHEN** ein beliebiger Kopf die Augen von Chamäleon oder Hummer bekommt
- **THEN** stehen die Augäpfel frei über der Kopfhaut und blinzeln

#### Scenario: Schmetterlingsflügel
- **WHEN** ein beliebiges Tier Schmetterlingsflügel bekommt
- **THEN** sind die aufgestellten Flügel im Bild der Kamera und der Übersicht vollständig zu sehen

### Requirement: Säugetiere, Krokodil und Delfin an Umriss und Kopf erkennbar
Das System MUST Katze, Schwein, Hase, Schaf, Tiger, Affe, Nilpferd, Delfin, Krokodil und Kuh so bauen, dass sie in Seitenansicht und am Kopf ohne ihre Farbe erkennbar sind, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Schwein und Nilpferd
- **WHEN** Schwein oder Nilpferd von der Seite gezeigt werden
- **THEN** ist ihr Rumpf eine Walze mit geradem Rücken ohne Taille; das Schwein trägt eine flache Rüsselscheibe am Ende eines Kegels und große, nach vorn gekippte Dreiecksohren, das Nilpferd eine Kastenschnauze, deren Unterkiefer flacher ist als der Oberkiefer und in Ruhe geschlossen bleibt

#### Scenario: Kuh und Schaf
- **WHEN** Kuh oder Schaf von der Seite gezeigt werden
- **THEN** tragen sie den Kopf an einem kurzen Hals etwa auf Höhe des Rückens; die Kuh hat ein breites, stumpfes Maul mit flachem Flotzmaul und ein Euter mit Zitzen vor den Hinterbeinen, das Schaf ein Vlies aus großen runden Wollbüscheln über Hals, Rücken, Flanken und Po, das in „Performance“ wie in „Hohe Qualität“ eine geschlossene, wollige Kontur ergibt und ein Horn, das sich hinter und unter dem Auge einrollt

#### Scenario: Hase
- **WHEN** der Hase steht
- **THEN** duckt er sich auf kurzen Vorderbeinen mit rundem Rücken und höherem Po, der Kopf sitzt dicht am Körper, und die Ohren sind lange Löffel, die in der Mitte am breitesten sind

#### Scenario: Katze und Tiger
- **WHEN** Katze oder Tiger am Kopf gezeigt werden
- **THEN** haben sie ein kurzes Gesicht mit Schnurrhaarkissen und einer flachen dreieckigen Nase; die Schnauze der Katze steht in der Seitenansicht aus dem Gesicht hervor, der Tiger hat einen breiten runden Kopf auf kurzem dickem Hals, eine tiefe Brust, kräftige Beine und einen dicken Schwanz

#### Scenario: Affe
- **WHEN** der Affe steht
- **THEN** ist sein Rumpf vornübergebeugt, die Arme reichen bis zum Boden, die Beine sind kurz, die Schnauze ist flach und breit und der Schwanz biegt sich nach oben

#### Scenario: Delfin
- **WHEN** der Delfin von der Seite gezeigt wird
- **THEN** sind die Flipper unter der Brust deutlich zu sehen, die Stirn wölbt sich als Melone über einem schlanken Schnabel, und der Körper läuft ohne Wellen in den Schwanzstiel aus

#### Scenario: Krokodil
- **WHEN** das Krokodil steht
- **THEN** stehen seine Füße neben dem Körper, die Oberschenkel zeigen seitlich aus der Flanke, der Bauch hängt tief zwischen den Beinen, auf dem Rücken stehen Reihen gezackter Schilde, und der dicke Schwanz trägt einen Zackenkamm

#### Scenario: Gestreifte Arten
- **WHEN** Katze, Tiger, Zebra oder T-Rex gezeigt werden
- **THEN** schwellen ihre Streifen entlang ihres Verlaufs an und ab, ohne abzureißen, und am Übergang zwischen Rumpf und Beinen entstehen keine feinen Ringe

### Requirement: Abgespreizte Beine bleiben frei tauschbar
Das System MUST abgespreizte Beine an jedem fremden Körper schlüssig ansetzen und jede Fußform, jedes Beinhaar und jede Bewegungsart daran erlauben.

#### Scenario: Krokodilbeine an fremdem Körper
- **WHEN** ein Elefant Krokodilbeine trägt
- **THEN** sitzen die Hüften an der Flanke, die Füße stehen neben dem Körper auf dem Boden, und das Tier ist ein zusammenhängender Körper

#### Scenario: Fremde Füße und Haare
- **WHEN** ein Krokodil Pferdehufe und Fesselbehang trägt oder seine Füße entfernt sind
- **THEN** wachsen die Haare am Bein, und das Tier steht auf Hufen oder geschlossenen Stümpfen

### Requirement: Schwache Arten am schwarzen Umriss erkennbar
Das System MUST Schmetterling, Hummer, Tiger, Chamäleon, Delfin, Nilpferd, Schwein, Affe, Katze und Eule so bauen, dass sie allein am Umriss der Seitenansicht erkennbar sind, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Katze, Tiger und Affe
- **WHEN** Katze, Tiger oder Affe am Kopf gezeigt werden
- **THEN** haben Katze und Tiger einen runden Kopf mit kurzer heller Schnauze und innen hell gefütterten Ohren, der Tiger dazu runde schwarze Ohren mit weißem Fleck auf der Rückseite; der Affe hat ein nacktes helles Gesicht mit flacher Schnauze und seitlich abstehende runde Ohren

#### Scenario: Schwein, Nilpferd und Delfin
- **WHEN** Schwein, Nilpferd oder Delfin von der Seite gezeigt werden
- **THEN** trägt das Schwein dünne, nach vorn kippende Ohren und einen sichtbar geringelten Schwanz, das Nilpferd einen dicken Unterkiefer und Augenwülste oben am Kopf, und der Delfin ist eine Spindel mit runder Melone, abgesetztem Schnabel und einer Rückenfinne in der Körpermitte

#### Scenario: Eule und Chamäleon
- **WHEN** Eule oder Chamäleon stehen
- **THEN** steht die Eule aufrecht mit großem Kopf ohne sichtbaren Hals und anliegenden Flügeln; das Chamäleon hält die Beine seitlich abgespreizt und trägt Querbänder

#### Scenario: Schmetterling und Hummer
- **WHEN** Schmetterling oder Hummer stehen
- **THEN** zeigt der Schmetterling sechs und der Hummer mit den Scheren zehn Beine, von denen höchstens vier tragen; die übrigen sind Zierde am Bauch, und die Scheren des Hummers heben sich vor dem Körper vom Boden ab

### Requirement: Köpfe ohne störende Marken
Das System MUST Köpfe so bauen, dass Ohröffnungen, Schnäbel und Lippen nicht wie Fehler wirken.

#### Scenario: Ohröffnung
- **WHEN** eine Art ohne Ohrmuschel gezeigt wird
- **THEN** ist die Ohröffnung eine kleine Scheibe im Ton der Haut und wirkt nicht wie ein weiteres Auge

#### Scenario: Maul in Ruhe
- **WHEN** ein Säugetier ruhig steht, dessen Art kein offenes Maul vorsieht
- **THEN** ist das Maul geschlossen und zeigt höchstens eine schmale Lippenlinie

#### Scenario: Schnabel in Ruhe
- **WHEN** ein Vogel mit schlankem oder gebogenem Schnabel ruhig steht
- **THEN** liegen Ober- und Unterschnabel aneinander

### Requirement: Eigene Kopfformen für Pferde und Raubkatzen
Das System MUST Pferd, Zebra, Einhorn und Pegasus mit einem Pferdekopf und Löwe, Tiger und Katze mit einem Raubkatzenkopf bauen, die sich vom gemeinsamen Schnauzenkopf der übrigen Säugetiere unterscheiden.

#### Scenario: Pferdekopf
- **WHEN** Pferd, Zebra, Einhorn oder Pegasus von der Seite gezeigt werden
- **THEN** hängt der Kopf schräg nach unten an einem kräftigen, gebogenen Hals, hat eine tiefe Ganasche, eine gerade Nasenlinie und ein kurzes weiches Maul mit Nüstern, und die vier Arten unterscheiden sich in Größe, Neigung, Hals und Ohren; das Zebra trägt schmale Streifen quer über die Nase und schräg über die Wange, ein gut erkennbares Auge und ein dunkles Maul

#### Scenario: Raubkatzenkopf
- **WHEN** Löwe, Tiger oder Katze am Kopf gezeigt werden
- **THEN** haben sie eine kurze breite Schnauze mit Nasenrücken, flacher Nase, Schnurrhaarpolstern und kleinem Kinn, die Augen blicken nach vorn, und der Löwe ist kastig mit Mähne rund um das Gesicht, der Tiger schwer und breit, die Katze klein und rund mit spitzen Dreieckohren

#### Scenario: Geneigter Kopf mit fremdem Maul
- **WHEN** ein fremdes Maul oder eine fremde Nase an einem Pferdekopf sitzt oder ein Pferdemaul an einem fremden Kopf
- **THEN** folgen Maul, Nase, Maulspalt und Zunge der Neigung des Kopfs, und das Maul öffnet sich ohne Riss

### Requirement: Panda, Affe, Pinguin, Eule, Schmetterling und Pegasus auf den ersten Blick erkennbar
Das System MUST diese Arten an ihren bekanntesten Merkmalen erkennbar und freundlich bauen, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Panda und Affe
- **WHEN** Panda oder Affe am Kopf gezeigt werden
- **THEN** hat der Panda einen runden weißen Kopf mit schwarzen Augenflecken und runden schwarzen Ohren, und der Affe ein offenes, freundliches Gesicht mit kleinen flachen Ohren und nicht hervorquellenden Augen

#### Scenario: Pinguin und Eule
- **WHEN** Pinguin oder Eule stehen
- **THEN** zeigt der Pinguin eine seitlich anliegende Paddelflosse, einen abgesetzten Kopf, eine scharfe Grenze zwischen dunklem Rücken und hellem Bauch und orange Schwimmfüße; die Eule ist gedrungen mit großem rundem Kopf, hellem Gesichtsschleier um große Augen und ohne Maullinie quer über das Gesicht

#### Scenario: Schmetterling und Pegasus
- **WHEN** Schmetterling oder Pegasus gezeigt werden
- **THEN** beherrschen beim Schmetterling die Flügel den kleinen braunen Körper, und der Pegasus trägt große Federflügel, die über den Rücken hinausragen

### Requirement: Zehn Arten am Umriss erkennbar
Das System MUST Eule, Schmetterling, Nashorn, Maus, Nilpferd, Hummer, Adler, Delfin, Mensch und Stegosaurus so bauen, dass man sie am Umriss von der Seite erkennt, freundlich und in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Eule, Adler und Schmetterling
- **WHEN** Eule, Adler oder Schmetterling von der Seite gezeigt werden
- **THEN** tritt das Gesicht der Eule im Profil vor und ihr heller Schleier reicht bis um die Kopfseiten; der Adler hat eine flache Stirn mit Wulst über den Augen und einen kräftigen Hakenschnabel; der Schmetterling hat einen dunklen Körper aus kleinem abgesetztem Kopf, kurzem Brustkorb und langem schlankem Hinterleib; sein Kopf trägt weichen braunen Flaum und kleine dunkle Augen mit einem hellen Glanzpunkt, der in beiden Modi zu sehen ist

#### Scenario: Nashorn, Nilpferd und Maus
- **WHEN** Nashorn, Nilpferd oder Maus von der Seite gezeigt werden
- **THEN** trägt das Nashorn einen schweren Kopf gesenkt vor einer tief hängenden Tonne auf kurzen Beinen, mit zwei Hörnern, von denen das vordere groß und gebogen ist; das Nilpferd hat eine tiefe, stumpfe Kastenschnauze, die vorn höher und dicker ist als in der Mitte, einen kräftigen Unterkiefer mit einer einzigen Maullinie und Augen und Ohren auf Höckern oben am Kopf; die Maus ist ein kleines Ei mit rundem Rücken, großen runden Ohren und einem dünnen Schwanz, der in beiden Modi dünn bleibt

#### Scenario: Hummer, Delfin, Mensch und Stegosaurus
- **WHEN** Hummer, Delfin, Mensch oder Stegosaurus von der Seite gezeigt werden
- **THEN** hat der Hummer einen kurzen dicken Panzer und einen abgesetzten gegliederten Hinterleib, und sein Gesicht ist nicht von den Scheren verdeckt; der Delfin ist eine dicke Spindel mit abgesetztem Schnabel, Sichelflosse und großer Fluke; der Mensch hat einen runden Kopf auf kurzem Hals und ein mattes Hemd; der Stegosaurus trägt zwei Reihen großer Platten mit dem höchsten Punkt über der Hüfte und vier kräftige Schwanzstacheln

### Requirement: Runde Federflügel
Das System MUST Federflügel als gerundete, gewölbte Fläche mit gestaffelten Schwungfedern bauen, die in Ruhe eng am Körper liegt.

#### Scenario: Flügel in Ruhe und im Flug
- **WHEN** Adler, Eule, Huhn, Pfau, Flamingo, Strauß, Greif oder Pegasus stehen oder fliegen
- **THEN** zeigen die Flügel keine ebene, eckige Platte und kein Gestänge an der Vorderkante, und die Flügel des Pegasus sind weiß

#### Scenario: Flosse des Pinguins
- **WHEN** der Pinguin steht oder schwimmt
- **THEN** ist seine Flosse ein gerundetes Paddel, das seitlich anliegt

### Requirement: Getrennte Ohren und sauberes Maul in „Performance“
Das System MUST im Modus „Performance“ zwei getrennte Ohren und ein Maul ohne roten Rand zeigen, wo das Vorbild keinen hat.

#### Scenario: Ohren der Pferde
- **WHEN** Pferd, Zebra, Einhorn oder Pegasus in „Performance“ von vorn gezeigt werden
- **THEN** sind zwei getrennte Ohren zu sehen

#### Scenario: Maul von Zebra und Pinguin
- **WHEN** Zebra oder Pinguin in „Performance“ mit geschlossenem Maul gezeigt werden
- **THEN** ist am Maul kein roter Rand zu sehen, und der Schnabel des Pinguins ist glatt

### Requirement: Zehn Arten nach den Maßen des Vorbilds
Das System MUST Delfin, Eule, Mensch, Greif, Nilpferd, Affe, Katze, Triceratops, Hummer und Hase mit den Verhältnissen ihres Vorbilds in der Seitenansicht bauen, freundlich und in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Delfin, Nilpferd und Triceratops
- **WHEN** Delfin, Nilpferd oder Triceratops von der Seite gezeigt werden
- **THEN** ist der Rumpf des Delfins etwa ein Fünftel so hoch, wie das Tier lang ist, die Sichelflosse sitzt in der Mitte, der Schnabel ist von der Stirn abgesetzt und die Fluke von der Seite zu sehen; das Nilpferd hat einen tief hängenden Bauch, einen Unterkiefer, der bündig mit der Schnauze schließt, Nasenlöcher auf Höckern und Ohren, die höchstens ein Fünftel so hoch sind wie der Kopf; der Kopf des Triceratops ist samt Nackenschild etwa ein Drittel so lang wie das Tier, das Schild steht schräg nach hinten oben, ist die höchste Stelle des Umrisses und trägt Zacken am Rand, die Überaugenhörner sind lang und zeigen nach vorn, das Nasenhorn ist kurz

#### Scenario: Eule, Greif und Hummer
- **WHEN** Eule, Greif oder Hummer von der Seite gezeigt werden
- **THEN** ist die Eule eiförmig ohne Kante am Bauch, ihr Kopf ist etwa so breit wie der Körper, und im Profil sind Schleier, ein großes Auge, der Hakenschnabel und spitze Federohren zu sehen; der Greif hat einen hellen Adlerkopf mit Federkragen, einen goldgelben Löwenleib, Flügel, die über den Kopf hinaus aufgestellt sind, und einen Löwenschwanz, der hinter dem Körper zu sehen ist; der Hummer hat einen langen flachen Panzer, dünne Scherenarme, Scheren mit einem sichtbaren Spalt zwischen den Fingern, aufgefächerte Beine und einen abgesetzten Hinterleib mit Schwanzfächer, und sein Gesicht ist nicht von den Scheren verdeckt

#### Scenario: Katze, Hase und Affe
- **WHEN** Katze, Hase oder Affe von der Seite gezeigt werden
- **THEN** ist der Rumpf der Katze gut doppelt so lang wie hoch, ihre Ohren sind große, breit angesetzte Dreiecke und ihre Augen groß; der Hase ist gedrungen und rund mit großen Schenkeln und Hinterbeinen, die deutlich höher sind als die Vorderbeine; der Affe ist ein Schwanzaffe mit heller Gesichtsmaske, runden Ohren seitlich am Kopf, gehockten Hinterbeinen, Händen am Boden und einem rund gebogenen Schwanz

#### Scenario: Mensch
- **WHEN** der Mensch von vorn, von der Seite oder in „Performance“ gezeigt wird
- **THEN** hat er ein flaches Gesicht mit Nase, lächelndem Mund und Kinn, klare Augen und schmale Brauen, keinen Bart und keine braunen Flecken im Gesicht, und der Maulspalt läuft nicht quer durch das Gesicht

### Requirement: Geschlossene Pfoten
Das System MUST Pfoten von Katze, Hase und Tiger als geschlossene runde Pfote ohne ausgefahrene Krallen bauen.

#### Scenario: Pfote an eigenem und fremdem Bein
- **WHEN** die Pfote von Katze, Hase oder Tiger an einem beliebigen Bein gewählt wird
- **THEN** besteht sie aus kurzen, dicken Zehen ohne Krallen und steht flach auf dem Boden

### Requirement: Haare anderer Arten am Menschenkopf
Das System MUST Schnurrhaare und Bärte anderer Arten auch am Kopf des Menschen wachsen lassen.

#### Scenario: Bart und Schnurrhaare
- **WHEN** Gesichtshaare einer anderen Art zum Kopf und Mund des Menschen gewählt werden
- **THEN** wachsen sie sichtbar an Oberlippe oder Kinn

### Requirement: Arten der ersten bestellten Gruppe
Das System MUST Erdmännchen, Wombat, Wolf, Koala, Ente, Krake, Schlange und Eisbär an ihren eigenen Formen erkennbar machen, am schwarzen Umriss von der Seite und am Kopf, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Erdmännchen und Wombat
- **WHEN** Erdmännchen oder Wombat stehen
- **THEN** steht das Erdmännchen schlank und aufrecht auf den Hinterbeinen, stützt sich auf einen dünnen Schwanz und hat eine spitze Schnauze mit dunklen Flecken um die Augen; der Wombat ist eine Walze auf sehr kurzen Beinen mit breitem, stumpfem Kopf, großer nackter Nase und kleinen runden Ohren

#### Scenario: Wolf neben Hund und Fuchs
- **WHEN** Wolf, Hund und Fuchs nebeneinander stehen
- **THEN** trägt der Wolf den Kopf tiefer als der Hund, hat einen breiteren Kopf und eine tiefere Brust, eine Halskrause, eine helle Maske und einen buschigen Schwanz mit dunkler Spitze, der gerade herabhängt

#### Scenario: Koala und Eisbär
- **WHEN** Koala oder Eisbär stehen
- **THEN** hat der Koala zwei große, dicke, runde Ohren, die seitlich über den Kopf hinausstehen, eine große ovale schwarze Nase und keinen Schwanz; der Eisbär hat einen langen Hals mit kleinem, schmalem Kopf weit vor der Brust, kleine Ohren, eine Kruppe über Schulterhöhe und große Tatzen

#### Scenario: Ente
- **WHEN** die Ente steht
- **THEN** hat sie einen flachen, breiten gelben Schnabel, einen grünen Kopf über weißem Halsring, einen bootsförmigen Rumpf, kurze Beine mit Schwimmfüßen und Lockenfedern am Schwanz

### Requirement: Fangarme an Bein, Schwanz und Mund
Das System MUST die acht Arme der Krake auf Körperstellen verteilen, sodass jedes Tier Fangarme als Beine, als Schwanz und als Mund tragen kann.

#### Scenario: Reine Krake
- **WHEN** die Krake steht
- **THEN** tragen vier Arme den Körper, zwei schleppen als Schwanz nach hinten und zwei rollen sich vor dem Mund; der Kopf trägt den großen Mantel mit zwei großen Augen, und die Arme haben helle Saugnäpfe

#### Scenario: Fangarme an einem anderen Tier
- **WHEN** ein Tier Beine der Krake bekommt
- **THEN** steht und läuft es auf höchstens vier Fangarmen, und kein Fuß schwebt oder steckt im Boden

### Requirement: Leib ohne Beine an Land
Das System MUST einen Körper ohne Beine, der nicht schwimmt, auf den Boden legen und kriechen lassen.

#### Scenario: Reine Schlange
- **WHEN** die Schlange steht
- **THEN** liegt ihr Leib in Windungen auf dem Boden, der Hals hebt einen kleinen Kopf mit gespaltener Zunge, und der Schwanz läuft dünn aus

#### Scenario: Schlange bekommt Beine
- **WHEN** die Schlange Beine einer anderen Art bekommt
- **THEN** steht sie auf diesen Beinen

#### Scenario: Schlangenleib an einem anderen Tier
- **WHEN** ein Tier mit Beinen Brust, Bauch oder Po der Schlange bekommt
- **THEN** tragen seine Beine den Schlauch, und die Stücke schließen in der Mitte an ihre Nachbarn an

### Requirement: Acht Arten der siebten Qualitätsrunde
Das System MUST Mensch, Krake, Nashorn, Delfin, Koala, Hummer, Erdmännchen und Nilpferd so bauen, dass sie von der Seite, von vorn und am Kopf auf einen Blick erkennbar und freundlich sind, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Mensch
- **WHEN** der Mensch von vorn, von der Seite oder am Kopf gezeigt wird
- **THEN** hat er einen runden Kinderkopf mit Hinterkopf, eine flache Gesichtslinie, eine kleine Stupsnase, ein Kinn, sichtbare Ohren auf Augenhöhe, eine geschlossene weiche Frisur mit Pony, Brauen als Linie, einen lächelnden Mund, gerade kräftige Beine und einfache Füße

#### Scenario: Krake
- **WHEN** der Krake von der Seite oder von vorn gezeigt wird
- **THEN** hat er einen einzigen großen Mantel, der nach hinten oben kippt, große Augen hoch direkt darunter, keine Nase und keinen zweiten Hinterleib, und seine Arme stehen im Kranz unter dem Kopf, sind an der Wurzel dick, werden dünner und rollen sich weich ein; der Körper liegt tief

#### Scenario: Nashorn
- **WHEN** das Nashorn von der Seite gezeigt wird
- **THEN** trägt es den langen, tiefen Kopf mit breitem stumpfem Maul tief, auf der Nasenspitze sitzt ein dicker Kegel mit breiter Basis und dahinter ein kleines zweites Horn, die Ohren sind aufrechte Tüten, über den Schultern liegt ein Nackenbuckel, und am Rumpf sind keine Striche

#### Scenario: Delfin
- **WHEN** der Delfin von der Seite gezeigt wird
- **THEN** hat er einen kurzen kräftigen Schnabel unter einer weichen Stirn, eine lächelnde Maullinie, eine Finne in der Mitte des Rückens, einen glatten spindelförmigen Leib und eine breite Fluke

#### Scenario: Koala
- **WHEN** der Koala von der Seite oder von vorn gezeigt wird
- **THEN** steht seine löffelförmige nackte Nase im Profil vor

#### Scenario: Hummer
- **WHEN** der Hummer von der Seite oder von vorn gezeigt wird
- **THEN** sind seine Scheren vom Boden erhoben und öffnen sich wie ein V, eine steht höher als die andere, von vorn ist das Gesicht zwischen ihnen frei, und der Schwanz endet in einem Fächer aus fünf Blättern

#### Scenario: Erdmännchen
- **WHEN** das Erdmännchen von der Seite oder von vorn gezeigt wird
- **THEN** ist sein Rumpf birnenförmig und geht ohne Stufe in die Schenkel über, feine dunkle Querstreifen liegen nur auf dem hinteren Rücken, die Unterarme sind vor der Brust zu sehen, der lange Schwanz mit dunkler Spitze reicht bis auf den Boden, und die Nase ist in jeder Darstellungsart klein und rund

#### Scenario: Nilpferd
- **WHEN** das Nilpferd von der Seite oder von vorn gezeigt wird
- **THEN** hat es eine breite Kastenschnauze, die vorn am breitesten ist, flache Nasenhügel, eine lange Maullinie, die hinten nach oben läuft, Augen, die von vorn über der Schnauze zu sehen sind, und einen tief hängenden Tonnenleib

### Requirement: Ungleiche Scheren
Das System MUST dem Hummer zwei verschieden hoch erhobene Scheren geben und beide einzeln wählbar halten.

#### Scenario: Schere an fremdem Bein
- **WHEN** die linke oder die rechte Schere des Hummers an einem beliebigen Bein gewählt wird
- **THEN** steht ihr Handgelenk auf dem Boden, die Schere erhebt sich davor, und der Fuß rutscht beim Gehen nicht

### Requirement: Arten der zweiten bestellten Gruppe
Das System MUST Gorilla, Papagei, Gepard, Eichhörnchen, Esel, Waschbär, Buckelwal und Orca an ihren eigenen Formen erkennbar machen, am schwarzen Umriss von der Seite und am Kopf, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Gorilla neben dem Affen
- **WHEN** Gorilla und Affe nebeneinander stehen
- **THEN** stützt sich der Gorilla auf lange, mächtige Arme, hat breitere Schultern, einen hohen Scheitel, schwere Brauenwülste über kleinen braunen Augen, ein nacktes dunkles Gesicht mit zwei großen Nasenlöchern, einen silbergrauen Rücken und keinen Schwanz

#### Scenario: Papagei
- **WHEN** der Papagei steht
- **THEN** steht er aufrecht auf Kletterfüßen mit zwei Zehen nach vorn und zwei nach hinten, hat einen großen gebogenen Schnabel, oben hell und unten schwarz, ein weißes Gesichtsfeld um das Auge, Flügel in Rot, Gelb und Blau und einen Schwanz, der länger ist als der Körper

#### Scenario: Gepard neben Tiger und Katze
- **WHEN** Gepard, Tiger und Katze nebeneinander stehen
- **THEN** ist der Gepard viel schmaler als der Tiger, steht höher auf langen dünnen Beinen, hat eine tiefe Brust und einen hochgezogenen Bauch, einen kleinen runden Kopf mit schwarzen Tränenstreifen vom Auge zum Mundwinkel, volle schwarze Punkte und einen langen Schwanz mit schwarzen Ringen und weißer Spitze

#### Scenario: Eichhörnchen und Waschbär
- **WHEN** Eichhörnchen oder Waschbär stehen
- **THEN** steht das Eichhörnchen aufgerichtet auf den Hinterbeinen, rotbraun mit weißem Bauch, mit Pinseln an den Ohren, großen schwarzen Augen und einem buschigen Schwanz, der S-förmig hinter dem Rücken so hoch steht wie der Kopf; der Waschbär trägt eine schwarze Augenmaske mit weißem Rand, eine spitze weiße Schnauze, einen runden Rücken, der über der Hüfte am höchsten ist, und einen buschigen Schwanz mit fünf schwarzen Ringen

#### Scenario: Esel neben dem Pferd
- **WHEN** Esel und Pferd nebeneinander stehen
- **THEN** ist der Esel niedriger, hat mehr als doppelt so lange Ohren, einen großen Kopf mit hellem Maul und hellen Augenringen, eine kurze Stehmähne, ein dunkles Kreuz über den Schultern und einen dünnen Schwanz mit Quaste

#### Scenario: Buckelwal und Orca neben Delfin und Hai
- **WHEN** Buckelwal, Orca, Delfin und Hai nebeneinander schwimmen
- **THEN** ist der Buckelwal der größte, mit sehr langen, zur Spitze weißen Brustflossen mit welligem Vorderrand, Knubbeln auf dem Kopf, einem langen Maul mit gebogener Linie, hellen Kehlfurchen, einer kleinen Finne auf einem Buckel und einer breiten Fluke; der Orca ist kompakt und schwarz mit weißem Bauch, einem ovalen weißen Fleck hinter dem Auge, einem grauen Sattel, einer Rückenfinne so hoch wie sein Körper und runden Brustflossen

### Requirement: Scharfe Zeichnungen in beiden Modi
Das System MUST Zeichnungen, an denen eine Art erkannt wird, in „Performance“ mit derselben klaren Grenze zeigen wie in „Hohe Qualität“.

#### Scenario: Ringe, Maske und Flecken
- **WHEN** Waschbär, Gepard, Orca oder Papagei in „Performance“ gezeigt werden
- **THEN** haben die Ringe der Schwänze, die Maske, die Tränenstreifen, der Augenfleck und das Gesichtsfeld einen scharfen Rand und verlaufen nicht in die Nachbarfarbe

#### Scenario: Zeichnung an einem anderen Tier
- **WHEN** ein Tier den Kopf oder den Schwanz einer dieser Arten bekommt
- **THEN** trägt es die Zeichnung an diesem Teil mit

### Requirement: Arten der dritten bestellten Gruppe
Das System MUST Robbe, Faultier, Otter, Roten Panda, Biene, Marienkäfer, Meerschweinchen und Hamster an ihren eigenen Formen erkennbar machen, am schwarzen Umriss von der Seite und am Kopf, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Robbe
- **WHEN** die Robbe an Land liegt
- **THEN** ist ihr Körper eine Spindel, vorn am dicksten und nach hinten schmal, der Vorderkörper ist aufgerichtet, der runde Kopf hat große dunkle Augen, lange Schnurrhaare und keine Ohrmuscheln, die Vorderflossen sind kurz, und zwei Hinterflossen zeigen nach hinten

#### Scenario: Robbe an Land und im Wasser
- **WHEN** die Robbe sich an Land bewegt oder im Wasser ist
- **THEN** robbt sie an Land auf dem Bauch und schwimmt im Wasser

#### Scenario: Faultier
- **WHEN** das Faultier steht
- **THEN** ist es zottig und graubraun mit grünlichem Schimmer, hat sehr lange Arme, die anderthalbmal so lang sind wie die Beine, drei große gebogene Krallen an jeder Hand, einen runden Kopf fast ohne Hals mit flachem, hellem Gesichtsfeld, breiten dunklen Streifen von den Augen schräg nach außen unten, kleiner dunkler Nase und breitem Lächeln und kaum einen Schwanz; seine Schritte sind ruhiger als die anderer Arten gleicher Größe

#### Scenario: Otter neben dem Erdmännchen und dem Waschbären
- **WHEN** Otter, Erdmännchen und Waschbär nebeneinander stehen
- **THEN** ist der Otter der längste und niedrigste, mit einem dicken Schwanz, der am Ansatz so breit ist wie der Rumpf und flach ausläuft, einem flachen Kopf mit breiter Schnauze und Schnurrhaaren, kleinen Ohren, Schwimmhäuten an den Pfoten und heller Kehle

#### Scenario: Roter Panda
- **WHEN** der Rote Panda steht
- **THEN** ist er rostrot mit schwarzen Beinen und schwarzem Bauch, hat ein weißes Gesicht mit rostroten Tränenstreifen vom Auge zum Mundwinkel, große, weiß gerandete Ohren und einen langen, buschigen, geringelten Schwanz

#### Scenario: Biene
- **WHEN** die Biene steht oder fliegt
- **THEN** hat sie einen gelb und schwarz gestreiften Hinterleib mit scharfen Grenzen und kleinem Stachel, eine pelzige Brust, vier durchsichtig wirkende Flügel, große runde, offene Augen mit Glanzpunkt, rosa Bäckchen und geknickte Fühler; vier Beine tragen, das dritte Paar ist Zierde

#### Scenario: Marienkäfer
- **WHEN** der Marienkäfer steht
- **THEN** ist er eine rote Halbkugel aus zwei Deckflügeln mit schwarzen Punkten und einer Naht in der Mitte, mit einem schwarzen Kopf mit zwei weißen Flecken, kurzen Fühlern und kurzen Beinen

#### Scenario: Marienkäfer fliegt
- **WHEN** der Marienkäfer fliegt
- **THEN** klappen die Deckflügel nach oben und außen auf, und darunter schlagen durchsichtig wirkende Flügel

#### Scenario: Meerschweinchen und Hamster neben der Maus
- **WHEN** Meerschweinchen, Hamster und Maus nebeneinander stehen
- **THEN** ist das Meerschweinchen ein Laib ohne Hals und Schwanz mit großem Kopf, stumpfer Schnauze und Ohren wie Blütenblätter, dreifarbig in Weiß, Orange und Schwarz mit klaren Grenzen; der Hamster ist fast eine Kugel mit dicken weißen Backen neben einem kleinen geschlossenen Maul, kleinen runden Ohren, die vom Kopf abstehen, winzigem Schwanz und rosa Pfötchen, goldbraun mit weißem Bauch; die Maus bleibt an großen Ohren und langem Schwanz erkennbar

### Requirement: Runde Details in beiden Modi
Das System MUST runde, glatte Formen, an denen eine Art erkannt wird, in „Performance“ so rund und scharf begrenzt zeigen wie in „Hohe Qualität“.

#### Scenario: Kuppel, Punkte und Streifen
- **WHEN** Marienkäfer oder Biene in „Performance“ gezeigt werden
- **THEN** ist die Kuppel der Deckflügel rund statt kantig, die Punkte sind rund, und die Streifen des Hinterleibs haben scharfe Grenzen

#### Scenario: An einem anderen Tier
- **WHEN** ein Tier die Flügel des Marienkäfers oder den Schwanz der Biene bekommt
- **THEN** trägt es Deckflügel mit Punkten oder den gestreiften Hinterleib mit

### Requirement: Nasen sitzen auf dem Gesicht
Das System MUST eine Nase auf die Haut des Gesichts setzen, auch wenn das gewählte Maul ihren Ansatz weit außerhalb des gewählten Kopfes vorgibt.

#### Scenario: Maul mit Nase oben auf dem Kopf an einem kleinen Kopf
- **WHEN** ein kleiner Kopf ein Maul bekommt, das seine Nase oben auf einem großen Kopf erwartet, etwa das Walmaul am Hühnerkopf
- **THEN** sitzt die Nase auf der nächsten Haut des Gesichts, und das Netz bleibt ein Stück

#### Scenario: Vorhandene Tiere
- **WHEN** der Ansatz der Nase weniger als 12 cm von der Haut entfernt ist
- **THEN** bleibt er unverändert

### Requirement: Arten der vierten bestellten Gruppe
Das System MUST Lama, Leopard, Schwarzen Panther, Fledermaus, Seepferdchen, Schwan, Schnecke und Spinne an ihren eigenen Formen erkennbar und freundlich zeigen, am schwarzen Umriss von der Seite und am Kopf, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Lama neben Kamel und Schaf
- **WHEN** Lama, Kamel und Schaf nebeneinander stehen
- **THEN** trägt das Lama seinen Kopf auf einem langen, aufrechten Hals hoch über dem Rücken, hat aufgestellte, bananenförmige Ohren, dichtes Vlies an Körper und Hals, ein schmales helles Gesicht mit großen bewimperten Augen und gespaltener Oberlippe, schlanke helle Beine und einen kurzen, nach oben getragenen Schwanz; es hat keinen Höcker und ist kleiner als das Kamel

#### Scenario: Leopard neben dem Gepard
- **WHEN** Leopard und Gepard nebeneinander stehen
- **THEN** ist der Leopard kräftiger und deutlich niedriger, mit tiefer Schulter, kurzen starken Beinen und breitem Kopf; sein Fell trägt ringförmige Rosetten statt voller Punkte, und der lange Schwanz hat eine weiße Unterseite an der Spitze

#### Scenario: Rosetten in allen Darstellungen
- **WHEN** Leopard oder Panther in „Performance“, in „Hohe Qualität“, im 2D-Modus oder im Pausenbild gezeigt werden
- **THEN** sind die Rosetten offene Ringe mit klarem Rand

#### Scenario: Schwarzer Panther
- **WHEN** der Schwarze Panther steht
- **THEN** ist er ein Leopard in glänzendem Schwarz, dessen Rosetten gerade noch zu erkennen sind, mit leuchtend gelbgrünen Augen, in geduckter, schleichender Haltung mit tief getragenem Kopf; Glanzlichter und hellere Formzeichnung an Schnauze, Ohren und Schwanzspitze halten die Form lesbar

#### Scenario: Fledermaus
- **WHEN** die Fledermaus steht
- **THEN** hockt sie aufrecht auf zwei kleinen Füßen, mit kleinem pelzigem Körper, sehr großen Ohren, stumpfer rosa Schnauze, kleinen Eckzähnen und halb gefalteten Flughäuten zwischen langen Fingern

#### Scenario: Fledermaus fliegt
- **WHEN** die Fledermaus fliegt
- **THEN** sind die Flughäute ganz ausgebreitet und schlagen

#### Scenario: Seepferdchen
- **WHEN** das Seepferdchen gezeigt wird
- **THEN** schwebt es aufrecht, mehr als doppelt so hoch wie lang, mit geneigtem Pferdekopf, Röhrenschnauze und Krönchen, rundem Bauch, Knochenringen um den Körper, kleiner Rückenflosse und nach vorn geringeltem Schwanz; es hat keine Beine und schwimmt aufrecht

#### Scenario: Schwan neben Ente und Flamingo
- **WHEN** Schwan, Ente und Flamingo nebeneinander stehen
- **THEN** ist der Schwan weiß, mit einem S-förmigen Hals, der den Kopf weit über die Brust hebt, orangem Schnabel mit schwarzem Höcker und schwarzen Zügeln, leicht angehobenen Flügeln über einem bootsförmigen Körper und kurzen schwarzen Füßen

#### Scenario: Schnecke
- **WHEN** die Schnecke kriecht
- **THEN** liegt ihr weicher Fuß ohne Beine flach am Boden, sie trägt ein spiralförmiges Haus, hat vier Fühler, von denen die großen die Augen an den Spitzen tragen, und einen kleinen freundlichen Mund

#### Scenario: Schneckenhaus auf anderen Tieren
- **WHEN** ein anderes Tier den Schwanz der Schnecke bekommt
- **THEN** sitzt das Haus als eigenes Teil auf seinem Po

#### Scenario: Spinne
- **WHEN** die Spinne steht
- **THEN** hat sie einen runden, pelzigen Hinterleib, der höher und breiter ist als der kleine Vorderkörper, acht abgewinkelte Beine mit Knien über dem Rücken, zwei große und vier kleine dunkle, glänzende Augen, rosa Bäckchen und weiche Kieferfühler; vier Beine tragen, vier sind Zierde und bewegen sich mit

#### Scenario: Spinnenbeine an anderen Tieren
- **WHEN** ein anderes Tier die Beine der Spinne bekommt
- **THEN** steht es auf vier dieser Beine, und jedes bringt sein zweites Bein mit

### Requirement: Arten der fünften bestellten Gruppe
Das System MUST Krabbe, Clownfisch, Velociraptor, Flugsaurier, Schimpanse, Wildschwein, Elch und Biber an ihren eigenen Formen erkennbar und freundlich zeigen, am schwarzen Umriss von der Seite und am Kopf, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Krabbe neben dem Hummer
- **WHEN** Krabbe und Hummer nebeneinander stehen
- **THEN** ist der Panzer der Krabbe breiter als lang und flach, sie hat keinen langen Hinterleib und keinen Schwanzfächer, hält zwei Scheren vor dem Körper erhoben, trägt die Augen in beiden Modi auf zwei getrennten Stielen und spreizt acht Beine zur Seite, von denen vier tragen

#### Scenario: Clownfisch
- **WHEN** der Clownfisch schwimmt
- **THEN** ist er rundlich und orange mit drei weißen, schwarz gerandeten Binden, runden Flossen mit schwarzem Saum und großen Augen

#### Scenario: Binden in allen Darstellungen
- **WHEN** der Clownfisch in „Performance“, in „Hohe Qualität“, im 2D-Modus oder im Pausenbild gezeigt wird
- **THEN** liegen die weißen Binden als glatte, geschlossene Bänder mit schwarzem Rand um Kopf, Rumpf und Schwanzstiel und stehen nirgends als Zacken ab

#### Scenario: Velociraptor neben dem T-Rex
- **WHEN** Velociraptor und T-Rex nebeneinander stehen
- **THEN** ist der Velociraptor deutlich kleiner und schlank, hält Rumpf und steifen Schwanz waagerecht, trägt Federn an den Armen, einen Federfächer am Schwanzende und einen Federschopf, hat eine schmale Schnauze und an jedem Fuß eine erhobene Sichelkralle

#### Scenario: Flugsaurier
- **WHEN** der Flugsaurier steht
- **THEN** steht er auf zwei kurzen Beinen, mit langem zahnlosem Schnabel, einem langen Knochenkamm am Hinterkopf und gefalteten Flughäuten, deren Handgelenke nach unten zeigen

#### Scenario: Flugsaurier fliegt
- **WHEN** der Flugsaurier fliegt
- **THEN** sind die Flughäute weit ausgebreitet, als eine Haut vom langen Flugfinger zum Rumpf

#### Scenario: Schimpanse neben Gorilla und Affe
- **WHEN** Schimpanse, Gorilla und Affe nebeneinander stehen
- **THEN** ist der Schimpanse schmaler als der Gorilla, schwarz behaart an Körper, Schädel, Wangen, Hinterkopf und Hals, mit einer hellen nackten Maske um Augen und Schnauze unter einem dunklen Brauenwulst, großen hellen abstehenden Ohren, vorgewölbtem Maul mit Grinsen und langen Armen; er hat keinen Schwanz

#### Scenario: Wildschwein neben dem Schwein
- **WHEN** Wildschwein und Schwein nebeneinander stehen
- **THEN** ist das Wildschwein schmaler und keilförmig mit hoher Schulter und abfallendem Rücken, dunkel mit Borstenkamm, mit langem Rüssel, Hauern, aufgestellten Ohren, dünnen Beinen und einem geraden Schwanz mit Quaste

#### Scenario: Elch neben dem Hirsch
- **WHEN** Elch und Hirsch nebeneinander stehen
- **THEN** hat der Elch einen höheren, schwereren Rumpf auf längeren Beinen, einen Schulterbuckel, einen langen Kopf mit überhängender Nase und Kehlbart und ein breites Schaufelgeweih statt Stangen

#### Scenario: Biber neben dem Otter
- **WHEN** Biber und Otter nebeneinander stehen
- **THEN** ist der Biber kürzer und rundlich, hat eine flache, breite, schuppige Kelle statt eines langen Schwanzes, zwei orange Schneidezähne, kleine runde Ohren, Hände vorn und Schwimmhäute an den Hinterfüßen

#### Scenario: Teile der fünften Gruppe an anderen Tieren
- **WHEN** Scheren, Flughäute, Kamm, Schaufelgeweih, Kelle oder Sichelfüße an einem anderen Tier sitzen
- **THEN** sind sie geschlossen, sitzen an der Hautfläche und bewegen sich mit ihrem Knochen
