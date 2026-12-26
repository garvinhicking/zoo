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
