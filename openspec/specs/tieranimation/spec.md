# tieranimation Specification

## Purpose

Lässt das zusammengesetzte Tier lebendig wirken, indem jedes Körperteil sich gemäß den Bewegungseigenschaften seiner Art bewegt.

## Requirements

### Requirement: Bewegungsart wählen
Das System MUST die Bewegungsarten Stehend, Langsam, Normal, Trabend, Galoppierend, Rasend schnell, Springend, Stolpernd, Rollend, Fallend, Fliegend, Schwebend, Schwimmend und Tauchend anbieten.

#### Scenario: Startzustand
- **WHEN** die Anwendung zum ersten Mal geladen ist
- **THEN** ist „Stehend“ aktiv

#### Scenario: Neu laden
- **WHEN** die Anwendung danach neu geladen wird
- **THEN** ist die zuletzt gewählte Bewegungsart aktiv

#### Scenario: Wechsel
- **WHEN** „Normal“ gewählt wird
- **THEN** beginnt das Tier ohne sichtbaren Sprung zu gehen

### Requirement: Stehend
Das System MUST das stehende Tier ohne Vorwärtsbewegung leicht bewegen.

#### Scenario: Leben im Stand
- **WHEN** „stehend“ aktiv ist
- **THEN** atmet das Tier, blinzelt und bewegt Nase, Ohren und Schwanz leicht, während die Füße am Ort bleiben

### Requirement: Gehend
Das System MUST einen Schrittgang zeigen, bei dem das Tier im Bild bleibt und der Boden sich passend bewegt.

#### Scenario: Bodenkontakt
- **WHEN** ein Fuß in der Standphase ist
- **THEN** rutscht er nicht sichtbar über den Boden und sinkt nicht ein

#### Scenario: Gemischte Beine
- **WHEN** ein Tier mit Elefanten- und Hundebeinen geht
- **THEN** bleiben alle Beine im gemeinsamen Schrittrhythmus

#### Scenario: Unebener Boden
- **WHEN** ein Tier über Steine oder am Hang geht
- **THEN** tritt jeder Fuß auf den Boden an seiner Stelle, seine Sohle neigt sich mit ihm, und der Rumpf hebt, senkt und neigt sich ohne Sprung

### Requirement: Artspezifische Bewegung
Das System MUST jedes Körperteil nach den Bewegungseigenschaften seiner Art im Merkmalskatalog bewegen.

#### Scenario: Hundeschwanz am Elefanten
- **WHEN** der Elefant einen Hundeschwanz trägt
- **THEN** wedelt dieser schneller, als der Elefantenschwanz pendeln würde

### Requirement: Pause
Das System MUST neben den Bewegungsarten eine „Pause“ anbieten, die das Tier als unbewegtes, flaches 2D-Bild im Profil zeigt.

#### Scenario: Pause einschalten
- **WHEN** „Pause“ gewählt wird
- **THEN** schwenkt die Ansicht zur Seite und geht innerhalb von zwei Sekunden in ein flaches 2D-Profilbild derselben Tierkombination über

#### Scenario: Passende Haltung
- **WHEN** ein laufendes, fliegendes, tauchendes oder anders bewegtes Tier pausiert
- **THEN** zeigt das Profilbild einen typischen Moment dieser Bewegung vollständig im Bild

#### Scenario: Flacher Stil
- **WHEN** das Profilbild eines stehenden oder gehenden Tieres gezeigt wird
- **THEN** besteht das Tier aus wenigen einheitlichen Farbflächen mit Umrisslinie, und alle vier Beine sind erkennbar

#### Scenario: Umgebung im Profilbild
- **WHEN** das Profilbild gezeigt wird
- **THEN** zeigt es Ort, Tageszeit und Himmel der gewählten Umgebung, und die Füße stehen auf deren Boden

#### Scenario: Zeichen
- **WHEN** der Knopf für die Pause zu sehen ist
- **THEN** zeigt er zwei senkrechte Striche und während der Pause ein Abspieldreieck, auf Bildschirmen ab 481 CSS-Pixeln Breite mit dem Wort „Pause“ oder „Weiter“

### Requirement: Keine Grafiklast in der Pause
Das System MUST während der Pause keine 3D-Bilder berechnen und nichts animieren.

#### Scenario: Stillstand
- **WHEN** das Profilbild vollständig zu sehen ist
- **THEN** werden bis zum Ende der Pause keine weiteren Bilder gezeichnet

### Requirement: Pause beenden
Das System MUST die Pause beenden, sobald eine Bewegungsart oder ein Körperteil gewählt wird, und in den zuletzt aktiven Modus zurückkehren, 3D oder 2D.

#### Scenario: Weiter in 3D
- **WHEN** der 2D-Modus aus ist und in der Pause „Weiter“ oder eine Bewegungsart gewählt wird
- **THEN** erscheint das Tier wieder in 3D und die Kamera kehrt zur Ansicht vor der Pause zurück

#### Scenario: Körperteil wählen
- **WHEN** in der Pause ein Körperteil aus der Teileliste gewählt wird
- **THEN** endet die Pause und die Körperstelle wird wie gewohnt herangezoomt

#### Scenario: Weiter in 2D
- **WHEN** der 2D-Modus an ist und in der Pause „Weiter“ oder eine Bewegungsart gewählt wird
- **THEN** bewegt sich das Tier im flachen Stil weiter, und der Zoom vor der Pause gilt wieder

#### Scenario: Modus während der Pause umschalten
- **WHEN** der Umschalter „2D“ in der Pause gedrückt wird
- **THEN** bleibt das Pausenbild ohne neue 3D-Bilder stehen, und „Weiter“ führt in den neu gewählten Modus

### Requirement: Änderungen während der Pause
Das System MUST das Profilbild aktuell halten, wenn sich Fenstergröße, Modus, Detailgrad oder Umgebung in der Pause ändern.

#### Scenario: Gerät drehen
- **WHEN** sich in der Pause die Fenstergröße ändert
- **THEN** wird das Profilbild passend neu gezeichnet und die Pause bleibt bestehen

#### Scenario: Umgebung wechseln
- **WHEN** in der Pause eine andere Umgebung gewählt wird
- **THEN** zeigt das Profilbild sie, ohne dass die Bildschleife anläuft

### Requirement: Arme, Flügel und Flossen bewegen sich
Das System MUST Arme beim Gehen gegengleich schwingen, Flügel leicht flattern und Flossen rudern lassen.

#### Scenario: Aufrechter Gang
- **WHEN** ein Tier auf zwei Beinen geht
- **THEN** schwingen seine Arme im Schritttakt und die Füße rutschen nicht

#### Scenario: Schrittlänge
- **WHEN** ein Tier mit kurzen Beinen geht
- **THEN** macht es entsprechend kleinere Schritte und der Boden bewegt sich langsamer

### Requirement: Stehen auf jedem Untergrund
Das System MUST jeden tragenden Fuß auf die Höhe des Bodens an seiner Stelle setzen, bei zwei bis vier Beinen und verschieden langen Beinen.

#### Scenario: Steine und Berge
- **WHEN** ein Tier auf Steinen oder am Hang steht
- **THEN** berührt jede Sohle den Boden, keine ragt mehr als 1,5 cm hinein, und kein Bein reißt aus dem Körper

#### Scenario: Fehlende Beine
- **WHEN** einem Tier vorn oder hinten beide Beine fehlen
- **THEN** liegt dieses Körperende auf dem Boden an seiner Stelle

### Requirement: Im Wasser
Das System MUST Tiere auf dem Wasser und unter Wasser passend zu ihrem Körper zeigen.

#### Scenario: Landtier auf dem Wasser
- **WHEN** ein Tier mit Beinen auf dem Wasser ist
- **THEN** taucht sein Rumpf etwa zur Hälfte ein, die Augen bleiben über Wasser, die Beine sind durch das Wasser zu sehen, und das Tier hebt und senkt sich mit den Wellen

#### Scenario: Schwimmer
- **WHEN** ein Tier mit Flossen statt Beinen auf dem Wasser ist
- **THEN** ragt nur sein Rücken heraus

#### Scenario: Unter Wasser
- **WHEN** „Unter Wasser“ gewählt ist
- **THEN** schweben Schwimmer sanft über dem Grund, und Tiere mit Beinen stehen darauf

### Requirement: Gangarten
Das System MUST Schritt, Trab, Galopp und rasendes Rennen mit eigenen Schrittfolgen zeigen, bei denen Rumpf, Kopf und Schwanz mitgehen.

#### Scenario: Schrittfolge auf vier Beinen
- **WHEN** ein Tier auf vier Beinen geht oder läuft
- **THEN** gilt:

| Gangart | Füße | Schwebephase |
|---|---|---|
| Langsam, Normal | einzeln, der Vorderfuß folgt dem Hinterfuß derselben Seite | keine, zwei bis vier Füße tragen |
| Trabend | diagonale Paare | zwei kurze je Schrittzyklus |
| Galoppierend | erst beide Hinterfüße, dann beide Vorderfüße | eine mit gesammelten Beinen |
| Rasend schnell | wie Galopp, mit gebeugtem und gestrecktem Rücken | zwei, gestreckt und gesammelt |

#### Scenario: Zweibeiner
- **WHEN** ein Tier auf zwei Beinen läuft
- **THEN** wechseln sich die Beine ab, die Arme schwingen gegengleich mit gebeugten Ellenbogen, und der Rumpf neigt sich mit dem Tempo nach vorn

#### Scenario: Kein Rutschen
- **WHEN** ein Fuß in einer beliebigen Gangart, beim Springen oder Stolpern trägt
- **THEN** bleibt er an seiner Stelle auf dem Boden, auch auf Steinen und am Hang

### Requirement: Springen, Stolpern, Rollen und Fallen
Das System MUST Bewegungen mit Schwung zeigen, bei denen der Körper den Boden verlässt oder auf ihm landet, ohne in ihn einzusinken.

#### Scenario: Springend
- **WHEN** „Springend“ gewählt ist
- **THEN** geht das Tier in die Knie, stößt sich mit allen tragenden Beinen ab, fliegt eine Wurfbahn und federt die Landung ab

#### Scenario: Stolpernd
- **WHEN** „Stolpernd“ gewählt ist
- **THEN** torkelt das Tier, setzt die Füße unregelmäßig, sackt immer wieder nach vorn weg und fängt sich

#### Scenario: Rollend
- **WHEN** „Rollend“ gewählt ist
- **THEN** rollt sich das Tier ein und schlägt Purzelbäume über den Boden

#### Scenario: Fallend
- **WHEN** „Fallend“ gewählt ist
- **THEN** fällt das Tier mit rudernden Gliedmaßen auf den Bauch, federt hoch und fällt wieder

### Requirement: Fliegen und Schweben
Das System MUST jedes Tier fliegen und schweben lassen, auch wenn es keine Flügel hat.

#### Scenario: Mit Flügeln
- **WHEN** ein Tier mit Flügeln fliegt
- **THEN** schlagen sie kräftig, der Körper hebt sich im Takt, und die Beine sind angelegt

#### Scenario: Elefant ohne Flügel
- **WHEN** ein Elefant fliegt
- **THEN** rudert er mit abgespreizten Beinen und wedelt mit den Ohren

#### Scenario: Aufrechte Tiere
- **WHEN** ein Mensch fliegt
- **THEN** liegt er waagerecht in der Luft und schlägt mit den Armen

#### Scenario: Schwebend
- **WHEN** „Schwebend“ gewählt ist
- **THEN** treibt das Tier sanft auf der Stelle und seine Beine hängen locker

### Requirement: Schwimmen und Tauchen
Das System MUST Schwimmen und Tauchen im Wasser glaubwürdig und an Land verständlich zeigen.

#### Scenario: Auf dem Wasser
- **WHEN** ein Tier auf dem Wasser schwimmt
- **THEN** bleibt sein Rücken an der Oberfläche, Vierbeiner paddeln, aufrechte Tiere kraulen waagerecht, und Fische schlagen mit dem Schwanz

#### Scenario: Tauchen
- **WHEN** ein Tier taucht
- **THEN** gleitet es in Bögen ab und auf, die Nase zeigt in die Richtung der Bewegung, und auf dem Wasser verschwindet es dabei zeitweise unter der Oberfläche

#### Scenario: An Land
- **WHEN** an Land „Schwimmend“ oder „Tauchend“ gewählt ist
- **THEN** bewegt sich das Tier genauso durch die Luft, und ein Hinweis erklärt das

### Requirement: Jede Bewegung für jedes Tier
Das System MUST jede Bewegungsart mit jeder Kombination von Körperteilen zeigen.

#### Scenario: Ungewöhnliche Körper
- **WHEN** ein Tier drei Beine, ein Bein, keine Beine, Flossen, Arme oder verschieden lange Beine hat
- **THEN** bewegt es sich in jeder Bewegungsart passend dazu: Einbeiner hüpfen, Beinlose robben, Schwimmer schlängeln sich, und kein Gelenk überschreitet seine Grenze

### Requirement: Weiche Übergänge
Das System MUST von jeder Bewegungsart zu jeder anderen ohne Sprung wechseln, auch wenn der vorige Wechsel noch läuft.

#### Scenario: Aus dem Purzelbaum
- **WHEN** ein rollendes Tier eine andere Bewegungsart bekommt
- **THEN** dreht es sich erst zügig auf die Füße

### Requirement: Rücksicht auf Bewegungsempfindliche
Das System MUST schwindelerregende Bewegungen abschwächen, wenn das Gerät „Bewegung reduzieren“ meldet.

#### Scenario: Rollend
- **WHEN** die Einstellung aktiv ist und „Rollend“ gewählt wird
- **THEN** schaukelt das Tier sanft auf der Stelle, statt sich zu überschlagen, und schnelle Gangarten laufen langsamer

### Requirement: Bewegungsart bedienen
Das System MUST alle Bewegungsarten über einen Knopf anbieten, der die aktuelle nennt und ein Tier in Bewegung zeigt.

#### Scenario: Touch
- **WHEN** die Auswahl auf einem schmalen Bildschirm im Hochformat geöffnet ist
- **THEN** sind alle 14 Bewegungsarten ohne Scrollen zu sehen (ab 700 Pixeln Höhe), jede Schaltfläche ist mindestens 44 CSS-Pixel hoch, und das Tier bleibt darüber ganz sichtbar

#### Scenario: Ausprobieren
- **WHEN** eine Bewegungsart gewählt wird
- **THEN** wirkt sie sofort, und die Auswahl bleibt offen

#### Scenario: Bilder der Bewegungen
- **WHEN** die Auswahl offen ist
- **THEN** steht über jedem Namen ein kleines Tier in der passenden Haltung, und der Knopf zeigt das der gewählten Bewegung, bei „Stehend“ ein laufendes

### Requirement: Hände an Armen
Das System MUST Hände an Armen locker hängen lassen, mit dem Daumen nach vorn und der Handfläche zum Körper.

#### Scenario: Aufrechter Stand
- **WHEN** ein Tier mit Händen auf zwei Beinen steht
- **THEN** setzen seine Hände die Arme gerade fort und die Finger zeigen nach unten

#### Scenario: Auf vier Beinen
- **WHEN** eine Hand ein Bein trägt
- **THEN** liegt sie in allen Bewegungsarten am Boden mit der Handfläche auf und richtet sich nach dessen Neigung

### Requirement: Flügel falten und öffnen
Das System MUST Flügel, die sich falten lassen, im Stand und bei allen Gangarten gefaltet zeigen, je nach Art am Körper anliegend oder halb gefaltet über dem Rücken aufgestellt, und für Fliegen, Schweben, Springen, Stolpern, Fallen, Schwimmen und Tauchen weich öffnen.

#### Scenario: Stand
- **WHEN** ein Adler steht oder geht
- **THEN** liegen seine Flügel in drei Abschnitten übereinander gefaltet am Rumpf und zucken nur leicht

#### Scenario: Aufgestellte Flügel
- **WHEN** ein Drache, Pegasus oder Greif steht oder geht
- **THEN** stehen die Flügel halb geschlossen in einer Ebene längs der Flanke über dem Rücken, Arm nach oben hinten, Hand und Spitze wie ein Fächer geschlossen

#### Scenario: Flug
- **WHEN** der Adler zu fliegen beginnt
- **THEN** öffnen sich die Flügel im weichen Übergang und schlagen ausgebreitet

#### Scenario: Flügel von Hand bewegen
- **WHEN** im Skelett-Modus ein Flügel oder seine Spitze gezogen wird
- **THEN** öffnet sich der Flügel mit dem Zug und folgt dem Finger

#### Scenario: Breiter Körper
- **WHEN** ein gefalteter Flügel an einem breiten oder aufrechten Körper sitzt
- **THEN** hängt er nur so weit herab, dass er nicht in den Körper eintaucht

### Requirement: Gefaltete Beine
Das System MUST ein Bein, das gefaltet gebaut ist, in seiner Faltung stehen und gehen lassen: Das Knie zeigt in seine natürliche Richtung, auch seitlich, und darf sich so weit beugen wie in der Ruhehaltung.

#### Scenario: Frosch steht
- **WHEN** der Frosch steht
- **THEN** entspricht die Haltung seiner Hinterbeine der gebauten Hockstellung, und die Füße rutschen nicht

### Requirement: Bewegung der neuen Elemente
Das System MUST Fühler, Taster und Schmetterlingsflügel lebendig und das Känguru artgerecht bewegen.

#### Scenario: Fühler
- **WHEN** ein Tier Fühler statt Hörnern trägt
- **THEN** tasten sie leicht vor und zurück, während Hörner und Geweihe unbewegt bleiben

#### Scenario: Schmetterlingsflügel
- **WHEN** ein Tier mit Schmetterlingsflügeln steht oder geht
- **THEN** stehen sie geschlossen über dem Rücken und öffnen sich beim Fliegen, Springen und Schwimmen weit

#### Scenario: Känguru
- **WHEN** ein Tier zwei Hinterbeine des Kängurus hat und auf vier Beinen schnell läuft oder springt
- **THEN** stoßen sich beide Hinterbeine gemeinsam ab wie bei Hase und Frosch

### Requirement: Dünne Schwanzstücke bewegen sich
Das System MUST jedes Stück eines Schwanzes aus mehreren Stücken bewegen, auch wenn das Stück zu dünn für die Haut ist und nur als Detail gezeichnet wird.

#### Scenario: Kette mit dünnem Ende
- **WHEN** Erdmännchen, Schlange oder Krake gehen
- **THEN** schwingt der Schwanz bis in seine Spitze, bei der Krake beide Arme des Schwanzes

#### Scenario: Schlange in Bewegung
- **WHEN** die Schlange geht, läuft oder galoppiert
- **THEN** kriecht sie mit seitlichen Wellen durch Leib und Schwanz über den Boden, ohne zu schweben
