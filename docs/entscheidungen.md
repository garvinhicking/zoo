# Entscheidungen außerhalb der Specs

Entscheidungen, die der Agent beim selbständigen Arbeiten getroffen hat, weil Specs und Ursprungsanforderungen sie offenlassen. Zeiten in Europe/Berlin. Die Build-Nummer nennt den ersten Build, der die Entscheidung enthält.

| Zeit | Build | Thema | Entscheidung und Grund |
|---|---|---|---|
| 26.12.2026, 00:20 | – | Reihenfolge | Erst Rumpf und Kopf tauschbar, dann Teile entfernen und formen, dann viele Tierarten. Speichern, Umgebung, Bewegungen, Zweibeiner, Haare und Skelett-Bearbeitung bauen darauf auf. |
| 26.12.2026, 00:20 | 21 | Weiche Haut archiviert | Rund 22 FPS in „High Quality“ auf dem Fire-Tablet hat der Nutzer akzeptiert. Die Spec verlangt 30 FPS nur im Modus „Performance“. |
| 26.12.2026, 00:35 | 23 | Review | Ich prüfe jeden Change selbst anhand von Tests und Bildern, wie gewünscht. Unabhängige Sonnet-Reviews mache ich gebündelt nach größeren Abschnitten, damit es zügig vorangeht. |
| 26.12.2026, 00:35 | 23 | Körperstellen | Zusätzlich zur Ursprungsliste ist auch der Kopf mit Hals tauschbar. Ohne eigenen Schädel wäre keine andere Art erkennbar. |
| 26.12.2026, 00:35 | 23 | Entfernen | Brust, Bauch, Po und Kopf lassen sich nicht entfernen, weil alles andere daran hängt. Fehlen beide Vorder- oder Hinterbeine, liegt dieser Teil auf dem Boden. |
| 26.12.2026, 00:35 | 23 | Slider | Bereich 50 bis 170 Prozent. Beim Kopf ändert die Länge den Hals und die Breite die Kopfgröße. |
| 26.12.2026, 00:35 | 23 | Ungleiche Beine | Ein einzeln verlängertes Bein setzt höher am Rumpf an, damit immer alle Füße am Boden stehen. |
| 26.12.2026, 00:55 | 24 | Größe der Tiere | Alle 41 Arten sind etwa elefantengroß, damit sich Teile frei mischen lassen. Echte Größenverhältnisse gibt es nicht. |
| 26.12.2026, 00:55 | 24 | Tierliste | Die Arten sind in Gruppen sortiert. Alle Arten entstehen aus gemeinsamen Bauformen mit eigenen Maßen. |
| 26.12.2026, 00:55 | 24 | Fische und Meerestiere | Tiere ohne tragende Beine schweben auf etwa 1,35 m Höhe, bis es Wasser als Umgebung gibt. |
| 26.12.2026, 00:55 | 24 | Arme | Steht ein Tier auf zwei Füßen, werden seine Vorderbeine zu Armen. Wie aufrecht es steht, hängt von der Art ab. |
| 26.12.2026, 00:55 | 24 | Mensch | Der Mensch trägt Hemd und Hose als Farbe der Haut. |
| 26.12.2026, 00:55 | 24 | Merkmalskatalog | Die Tabellen in der Spec sind aus dem Katalog im Code erzeugt, ein Test vergleicht beide. |
| 26.12.2026, 00:55 | 24 | Review | Statt Sonnet nach jedem Change prüfe ich selbst anhand von Bildern. Ein gebündeltes Sonnet-Review folgt nach größeren Abschnitten. |
| 26.12.2026, 00:55 | 24 | Frischer Kontext | Meinen eigenen Kontext kann ich nicht leeren. Deshalb übernimmt jeden Change ein neuer Agent, der nur die Specs kennt. Wissen und offene Aufgaben stehen in der Spec projektwissen und in vorbereiteten Changes. |
| 26.12.2026, 01:02 | 25 | Meine Tiere | Eigener runder Knopf mit Herz statt eines Abschnitts in der Tierliste, damit eigene Tiere mit einem Tipp erreichbar sind. Ein Name wird vorgeschlagen, Speichern geht ohne Tippen. |
| 26.12.2026, 01:02 | 25 | Rückgängig statt Nachfrage | Löschen und Überschreiben wirken sofort und lassen sich mit „Rückgängig“ zurücknehmen, bis die nächste Aktion folgt oder die Fläche geschlossen wird. |
| 26.12.2026, 01:02 | 25 | Namen | Jeder Name kommt nur einmal vor, Groß- und Kleinschreibung zählt nicht. Speichern unter vorhandenem Namen überschreibt, der Knopf heißt dann „Überschreiben“. |
| 26.12.2026, 01:02 | 25 | Unbekannte Arten | Kennt das Spiel eine gespeicherte Art nicht, tritt die häufigste andere Art des Tieres an ihre Stelle, mit Hinweis. Tiere aus neueren Versionen bleiben unangetastet in der Liste. |
| 26.12.2026, 01:02 | 25 | Weitergabe | Tiere als Text oder QR-Code weiterzugeben ist hier nicht enthalten, dafür gibt es den Change `tiere-teilen`. Lesen und Prüfen fremder Tiere (`src/save/animal.ts`) ist dafür schon vom Browser-Speicher getrennt. |
| 26.12.2026, 01:02 | 25 | Kamera | Beim Laden und beim Wählen eines ganzen Tieres fährt die Kamera so, dass es ganz zu sehen ist. Vorher ragten große Tiere aus dem Bild. |
| 26.12.2026, 01:10 | 26 | Modellübersicht | Sie öffnet sich über „Alle Modelle ansehen“ ganz oben in der Tierliste oder direkt über die Adresse mit `#modelle`. Ein sechster runder Knopf hätte auf kleinen Bildschirmen kaum Platz. Die Zurück-Taste des Browsers schließt sie. |
| 26.12.2026, 01:10 | 26 | Darstellung der Übersicht | Es gelten Modus und Detailgrad der Hauptansicht, damit die Bilder dem Spiel entsprechen. Jedes Tier füllt seine Karte, ein gemeinsamer Maßstab gilt nicht. Fertige Bilder bleiben bis zum Neuladen oder bis zur Änderung von Modus oder Detailgrad. |
| 26.12.2026, 01:10 | 26 | Reihenfolge der Übersicht | „Nach Gattung“ und „Nach Erstellungsdatum“ zeigen Überschriften. Die Wahl gilt bis zum Neuladen, danach ist wieder alphabetisch sortiert. |
| 26.12.2026, 01:10 | 26 | Eigenes Tier ersetzt | Wer aus Übersicht oder Tierliste ein ganzes Tier wählt, kann sein nicht gespeichertes eigenes Tier über einen Hinweis zurückholen. Eine Nachfrage vorher gibt es nicht. |
| 26.12.2026, 01:10 | 26 | Smoke-Test | Er läuft in sechs unabhängigen Teilen gleichzeitig und braucht rund 8 statt 21 Sekunden. |
| 26.12.2026, 01:36 | 27 | Umgebung und Tier | Die Umgebung ist eine Einstellung der Anwendung und nicht Teil eines gespeicherten Tieres. Beim Laden eines Tieres bleibt sie, wie sie ist. So lässt sich dasselbe Tier an vielen Orten zeigen. |
| 26.12.2026, 01:36 | 27 | Himmel | Wolken, Wetter und Himmelskörper sind drei getrennte Angaben und frei kombinierbar. Grundeinstellung ist „Je nach Zeit“: tags die Sonne, nachts der Mond. Eine Sonne in der Nacht steht rot am Horizont. |
| 26.12.2026, 01:36 | 27 | Orte ohne Himmel | Unter Wasser und vor der einfarbigen Wand entfallen Wolken, Wetter und Himmelskörper. In Stall und Wohnung sieht man sie durch echte Fensteröffnungen. |
| 26.12.2026, 01:36 | 27 | Auf dem Wasser | Landtiere schwimmen mit halb eingetauchtem Rumpf und paddeln beim Gehen mit ihrem normalen Schritt. Eigene Schwimmbewegungen folgen mit bewegungsarten. |
| 26.12.2026, 01:36 | 27 | Schwimmer an Land | Fische, Hai und Delfin schweben an Land weiter über dem Boden. |
| 26.12.2026, 01:36 | 27 | Licht | Sonne oder Mond stehen in der ersten Ansicht über dem Tier, das Licht kommt trotzdem von vorn. Sonst läge das Tier im eigenen Schatten. |
| 26.12.2026, 01:36 | 27 | Kamera | Die Gesamtansicht schaut etwas flacher als bisher, damit der Himmel zu sehen ist. Der Geschwindigkeitstest behält seine alte Kamerafahrt und die alte schlichte Wiese. |
| 26.12.2026, 01:36 | 27 | Freie Sicht | Häuser, Bäume und Möbel zwischen Kamera und Tier schrumpfen weg, Wände sind nur von innen sichtbar. |
| 26.12.2026, 01:36 | 27 | Hochformat | Auf schmalen Bildschirmen öffnet sich die Umgebung unten, damit das Tier beim Ausprobieren sichtbar bleibt. |
| 26.12.2026, 02:05 | 28 | Bewegungsarten | „Normal“ ist der bisherige Schritt „Gehend“. Der Vorderfuß folgt jetzt dem Hinterfuß derselben Seite wie bei Elefant und Pferd, vorher war es die andere Seite. Beim ersten Start steht das Tier. |
| 26.12.2026, 02:05 | 28 | Rollend | Das Tier rollt sich ein und schlägt Purzelbäume nach vorn, weil auch die Landschaft nur nach vorn zieht. Vor einem Wechsel dreht es sich erst auf die Füße, das dauert höchstens etwa eine Sekunde. |
| 26.12.2026, 02:05 | 28 | Fallend | Das Tier fällt auf den Bauch, federt wie auf einem Trampolin hoch und fällt wieder. Ein endloser freier Fall wäre ohne senkrecht ziehende Landschaft kaum zu erkennen. |
| 26.12.2026, 02:05 | 28 | Fliegend ohne Flügel | Vierbeiner rudern mit abgespreizten Beinen, breite Ohren wedeln mit, Aufrechte liegen waagerecht und schlagen mit den Armen. |
| 26.12.2026, 02:05 | 28 | Schwimmen und Tauchen an Land | Das Tier bewegt sich genauso durch die Luft, ein Hinweis in der Auswahl erklärt es. Die Umgebung wechselt nie von selbst. |
| 26.12.2026, 02:05 | 28 | Bedienung der Bewegungen | Ein Knopf unten nennt die aktuelle Bewegung und öffnet alle 14. Die Auswahl bleibt beim Ausprobieren offen und das Tier rückt nach oben ins freie Bild. Pause heißt während der Pause „Weiter“. |
| 26.12.2026, 02:05 | 28 | Bearbeiten in Bewegung | Ist ein Körperteil gewählt, steht das Tier still. Nach „OK“ läuft die gewählte Bewegung weiter. |
| 26.12.2026, 02:05 | 28 | Bewegung und Tier | Die Bewegungsart ist wie die Umgebung eine Einstellung der Anwendung und nicht Teil eines gespeicherten Tieres. |
| 26.12.2026, 02:05 | 28 | Pause | Das 2D-Bild zeigt je Bewegung immer denselben typischen Moment, nicht den zufälligen Augenblick des Antippens. |
| 26.12.2026, 02:05 | 28 | Bewegung reduzieren | Meldet das Gerät diese Einstellung, schaukelt das Tier statt zu rollen, fällt weniger tief und rennt langsamer. |
| 26.12.2026, 02:05 | 28 | Arme | Arme werden abgespreizt gebaut und hängen erst in der Haltung. Vorher verwuchs ihre Haut mit dem Rumpf und spannte sich beim Schwingen wie ein Tuch. |
| 26.12.2026, 02:14 | 29 | Teilen | QR-Code und Link stehen in „Meine Tiere“: „Dieses Tier teilen“ für das gezeigte Tier, ein Symbol je gespeichertem Tier. Ein siebter runder Knopf passt im niedrigen Querformat nicht. |
| 26.12.2026, 02:14 | 29 | Inhalt des Links | Arten, entfernte Teile, Größen, Haltung und der Name. Umgebung und Bewegungsart gehören nicht dazu. Größen sind auf ganze Prozent genau. |
| 26.12.2026, 02:14 | 29 | Adresse nach dem Öffnen | Der Tier-Anteil verschwindet sofort aus der Adresse, damit Neuladen spätere Änderungen nicht überschreibt. |
| 26.12.2026, 02:14 | 29 | Zurückholen | Das ersetzte eigene Tier übersteht jetzt das Neuladen, auch nach der Wahl einer Art. Weitere geöffnete Links verdrängen es nicht, solange das empfangene Tier unverändert ist. |
| 26.12.2026, 02:14 | 29 | Links mit Zusatz | Zeichen, die ein Messenger anhängt, werden ignoriert. Eine Prüfsumme erkennt abgeschnittene und veränderte Links. |
| 26.12.2026, 02:32 | 30 | Füße und Hände | Vier neue Körperstellen „Fuß/Hand vorn/hinten links/rechts“. Unterscheiden sich Vorder- und Hinterfuß einer Art, etwa Hand und Fuß des Menschen, stehen an jedem Bein beide zur Wahl. |
| 26.12.2026, 02:32 | 30 | Fuß folgt dem Bein | Solange ein Fuß von derselben Art wie sein Bein ist, wechselt er mit ihm. Ein eigens gewählter Fuß bleibt. |
| 26.12.2026, 02:32 | 30 | Mensch | Er steht jetzt barfuß statt in Schuhen, damit seine Füße als solche erkennbar sind. Das gilt auch für bereits gespeicherte Menschen. |
| 26.12.2026, 02:32 | 30 | Größe fremder Füße | Sie passen sich dem Bein etwas an, höchstens auf 75 bis 150 %. Ein Vogelfuß am Elefantenbein wird größer, bleibt aber zierlicher als ein Elefantenfuß. |
| 26.12.2026, 02:32 | 30 | Arten ohne Beine | Fische und Delfin bieten Flossen als Füße an, Vögel ihre Vogelfüße auch für vorn. An einer Flosse oder ohne Bein ist kein Fuß wählbar. |
| 26.12.2026, 02:32 | 30 | Entfernter Fuß | Das Bein endet in einem runden Stumpf in der Farbe des Beins und behält seine Länge. |
| 26.12.2026, 02:32 | 30 | Punkte der Füße | Liegen sie zu nah an anderen Punkten, rücken nur sie zur Seite. Auf sehr kleinen Bildschirmen sitzen sie dann knapp neben dem Fuß. |
| 26.12.2026, 03:05 | 31 | Mammut | Mammutzotteln brauchen eine Art, zu der sie gehören. Statt den Elefanten zottelig zu machen, gibt es das Mammut als 42. Art. |
| 26.12.2026, 03:05 | 31 | Haare folgen ihrem Teil | Haare, Brauen und Zunge wechseln mit Kopf, Maul, Bein, Bauch, Po oder Schwanz mit, bis sie einzeln gewählt werden. Armhaare gehören zum linken Vorderbein, Beinhaare zum linken Hinterbein, beide gelten für beide Seiten. |
| 26.12.2026, 03:05 | 31 | Punkte erst in der Nahansicht | 29 Punkte wären in der Gesamtansicht zu eng. Haare und Zunge erscheinen nach der Wahl einer Körperstelle oder beim Heranzoomen; Schaltflächen neben dem Namen und die Teileliste führen auch ohne Punkte hin. |
| 26.12.2026, 03:05 | 31 | Mensch | Trägt jetzt Frisur, Augenbrauen und Vollbart, alles entfernbar. Beinhaare hat er nicht, weil sie auf der Hose wachsen würden. |
| 26.12.2026, 03:05 | 31 | Haare in Performance | Reicht das Budget von 15.000 Dreiecken nicht, werden die Strähnen überall gleichmäßig weniger statt an einzelnen Stellen zu fehlen. |
| 26.12.2026, 03:05 | 31 | Zunge zeigen | Solange die Zunge ausgewählt ist, hält das Tier das Maul offen, sonst sähe man bei den meisten Arten nichts. |
| 26.12.2026, 03:05 | 31 | Prüfgrenze Links | Der längste mögliche Link darf 500 statt 460 Zeichen haben, weil neun Körperstellen dazukamen. Die Grenzen für die Größe des QR-Codes gelten unverändert. |
| 26.12.2026, 03:25 | 32 | Tiersymbole | Kopfporträts der eigenen Modelle auf blauem Grund statt ganzer Tiere: Bei 44 px sind sie besser zu unterscheiden. Emoji gibt es nicht für alle Arten. |
| 26.12.2026, 03:25 | 32 | Bilder der Körperteile | Das Teil ist in Farbe, der Rest des Tieres blass. Was beim Tausch mitwechselt (Fuß am Bein, Mähne am Kopf), ist mit in Farbe. |
| 26.12.2026, 03:25 | 32 | Teile, die es nicht gibt | Hat eine Art an der Stelle nichts, etwa Hörner beim Hund, steht dort ein durchgestrichener Kreis. Arten mit unsichtbaren Ohren zeigen ihren ganzen Kopf ohne Ohren. |
| 26.12.2026, 03:25 | 32 | Leiste der Auswahl | Im Querformat stehen Regler und Schaltflächen jetzt neben dem Namen, auf schmalen Handys steht OK oben rechts. So kosten die Bilder weniger Platz; im niedrigen Querformat ist die Leiste sogar niedriger als vorher. |
| 26.12.2026, 03:25 | 32 | Liste bleibt stehen | Beim Antippen einer anderen Art bleibt die Auswahl an ihrer Stelle, statt zur gewählten Art zu springen. |
| 26.12.2026, 03:57 | 33 | Skelett bearbeiten | Der Modus öffnet sich über „Skelett“ neben Bewegung und Pause. Ein weiterer runder Knopf passt im niedrigen Querformat nicht. |
| 26.12.2026, 03:57 | 33 | Füße im Skelettmodus | Ein Fuß lässt sich versetzen oder deutlich anheben und bleibt dann oben, zum Beispiel als Pfötchen. Mindestens zwei Füße tragen weiter, bei Zweibeinern einer. Füße wechseln nicht auf die andere Körperseite. |
| 26.12.2026, 03:57 | 33 | Gewicht je Körperteil | Das Gewicht gehört zum Körperteil, nicht zum einzelnen Gelenk: Schwanzmitte und Schwanzspitze teilen es sich, Bein und Fuß haben je ein eigenes. Neun Stufen, Farbe und Größe der Griffe zeigen sie. |
| 26.12.2026, 03:57 | 33 | Haltung in schnellen Bewegungen | Beim Rennen und Springen duckt und neigt sich der Rumpf weniger als im Stand, weil die Beine sonst den Boden nicht erreichen. Weit versetzte Füße machen kürzere Schritte. |
| 26.12.2026, 03:57 | 33 | Haltung nach Teiletausch | Passt eine Haltung nicht zum neuen Körper, nimmt er sie nur so weit wie möglich ein. Gespeichert bleibt die ursprüngliche. |
| 26.12.2026, 03:57 | 33 | Nicht beweglich | Kiefer, Augen, Finger, Zehen und Hörner haben keine Griffe, damit das Bild übersichtlich bleibt. |
| 26.12.2026, 03:57 | 33 | Prüfgrenze Links | Der größte denkbare Link mit allen Gelenken und Gewichten darf 77 statt 61 Module je Seite haben. Ohne Haltung gelten die alten Grenzen unverändert, übliche Haltungen brauchen etwa 41 bis 49 Module. |
| 26.12.2026, 03:57 | 33 | Ellenbogen des Hundes | Nachgemessen: Im Gehen und im Galopp berührt sich nichts mehr. Beim Rennen sind es für Sekundenbruchteile bis 21 mm, beim Traben und Springen bis 10 mm. Nicht geändert, damit unbearbeitete Tiere exakt gleich bleiben. |
| 26.12.2026, 04:19 | 34 | Ersetzte Tiere | Statt eines Platzes gibt es acht. „Zurückholen“ tauscht das gezeigte mit dem zuletzt ersetzten Tier und lässt sich wiederholen. Alle übrigen stehen in „Meine Tiere“ unter „Zuletzt ersetzt oder gelöscht“, auch nach dem Schließen des Hinweises. |
| 26.12.2026, 04:19 | 34 | Gelöschte Tiere | Gelöschte und überschriebene Tiere bleiben dort ebenfalls erreichbar, weil „Rückgängig“ mit dem Menü verschwindet. Unveränderte ganze Tiere nicht, sie sind jederzeit wählbar. |
| 26.12.2026, 04:19 | 34 | Zurück im Browser | Schließt immer nur das Oberste: Dialog, Menü, Modellübersicht, dann Skelett oder Körperteil. Ist nichts offen, verlässt ein einziges Zurück das Spiel. Die Pause gilt nicht als offen. |
| 26.12.2026, 04:19 | 34 | Worte unter Symbolen | Nur ab 700 × 521 Pixeln. Auf Handys nähme eine lesbare Schrift dem Tier zu viel Platz, dort bleiben es Symbole. |
| 26.12.2026, 04:19 | 34 | Kurzwege | Neben dem Teilenamen stehen höchstens drei, mit kurzen Namen wie „Bein“ oder „Fuß/Hand“. Von Arm- und Beinhaaren geht es nur noch zu den Beinen, nicht mehr direkt zu den Füßen. |
| 26.12.2026, 04:19 | 34 | Umgebung im Hochformat | Die Fläche liegt auf jedem hochkant gehaltenen Bildschirm unten, und das Tier rückt in den Platz darüber. |
| 26.12.2026, 04:19 | 34 | Ausprobieren | Eine hier gewählte Bewegungsart gilt auch danach. Die beim Ausprobieren gesperrten Knöpfe zum Zurücknehmen sind solange ausgeblendet. |
| 26.12.2026, 05:01 | 35 | modell-qualitaet: Flügel | Flügel sind eine eigene Bauform (`build/wings.ts`): flach ausgebreitet gebaut, im Stand in Dritteln gefaltet am Körper (`fold`), geöffnet über `Figure.spread` bei Fliegen, Schweben, Springen, Stolpern, Fallen, Schwimmen, Tauchen. Ein von Hand gezogener Flügel öffnet sich. Gilt auch für Strauß, Pegasus und Drache. |
| 26.12.2026, 05:01 | 35 | modell-qualitaet: Fische und Frosch | Fischkörper dürfen höher als breit sein (`torso depth`), Flossen sind geschlossene Blätter, Fischschwänze eigene Bauformen. Der Frosch hockt auf gefaltet gebauten Hinterbeinen; der Poser liest die seitliche Knierichtung aus der Ruhehaltung. |
| 26.12.2026, 05:01 | 35 | modell-qualitaet: geänderte Prüfungen | `poses.json` für Adler, Hai, Frosch, Drache neu (gewollt neue Gestalt; Elefant, Hund, Mensch, Giraffe unverändert). Kniegrenze im Bewegungstest: 125° oder die gebaute Ruhefaltung plus 10°. „Landet beim Fallen“ misst Ellipsoide senkrecht statt mit dem kleinsten Radius. Kamera-Fokus auf Flügel wird am gefalteten Flügel gemessen. `STYLE` der Teilebilder 2, alle 685 Bilder neu. |
| 26.12.2026, 05:01 | 35 | modell-qualitaet: Rangfolge | Vorläufige Rangfolge in `src/catalog/quality.ts` nach eigener Einschätzung des Umsetzenden: Hai, Frosch, Goldfisch, Katze, Huhn, Adler, Greif ins Mittelfeld, Delfin, Nilpferd, Pinguin ins untere Drittel. Ein unabhängiges Review ersetzt sie (offener Task 5.1). |
| 26.12.2026, 05:01 | 35 | modell-qualitaet: Drachenflügel sparsam | Flughaut je Drittel nur eine Fläche und gerade Finger, weil die zotteligste Mischung mit Drachenflügeln sonst Haare an der Schwanzspitze verliert (Budget 15.000). |
| 26.12.2026, 05:01 | 35 | modell-qualitaet: release.sh | `CO_AUTHOR` wählt das Modell in der Attributionszeile, Standard bleibt Opus. |
| 26.12.2026, 05:16 | 36 | modell-qualitaet: aufgestellte Flügel | Nach dem Review stehen die Flügel von Drache, Pegasus und Greif im Stand halb gefaltet über dem Rücken (`rest: 'raised'`), Vögel behalten die anliegende Faltung. Drachenflügel 2,1 statt 1,9, schmalere Flughaut mit gebogtem Rand und dunklen Fingern; Bartfäden des Drachen entfernt (nur Kinnbart). |
| 26.12.2026, 05:16 | 36 | modell-qualitaet: Nachbesserung Arten | Adler: Haken aus einem dicken Stück, kürzerer Hals, weniger aufrecht (38°), dünnere Flügelvorderkante. Goldfisch: flacherer Bauch, Kiemendeckel als Bogen. Nilpferd: breitere Schnauze, kleinere Unterkieferwülste, größere Ohren und Augenhöcker, schlankere abgesetzte Beine. Katze: kürzerer Hals, kurze Tasthaare über den Augen. Delfin: kleinere Melone, breitere Fluke. Gefieder aller Vögel länglich; `STYLE` 3, `poses.json` für Adler und Drache erneut. |
| 26.12.2026, 05:22 | 37 | Rangfolge der Modelle | Die Sortierung „nach Qualität“ stammt aus einem unabhängigen Sonnet-Review von Build 36 und ersetzt die vorläufige Einschätzung. Im Mittelfeld liegen die Arten eng beieinander. |
| 26.12.2026, 05:22 | 37 | Nachbesserung der Flügel | Nach dem ersten Review sahen Drache und Pegasus schlechter aus als vorher. Deshalb gab es eine zweite Runde mit Fable vor der Veröffentlichung. |
| 26.12.2026, 05:50 | 38 | Acht neue Arten | Känguru, Igel, Eule, Flamingo, Pfau, Chamäleon, Schmetterling, Hummer. Ausgewählt nach auffälligen eigenen Formen. Fledermaus, Krake, Seepferdchen, Biene und Krabbe verworfen, Gründe im archivierten Design von weitere-arten-und-elemente. |
| 26.12.2026, 05:50 | 38 | Keine neue Körperstelle | Fühler sind „Hörner“, Rollrüssel und Stirndorn „Rüssel/Nase“, Stacheln „Kopfhaare“ und „Po-Haare“, Scheren sind Hände. So bleiben Speicherformat und Links unverändert. |
| 26.12.2026, 05:50 | 38 | Insekten auf vier Beinen | Schmetterling und Hummer haben vier statt sechs oder zehn Beine, weil höchstens vier tragende Beine die Regel sind. |
| 26.12.2026, 05:50 | 38 | Rad des Pfaus | Es wölbt sich wie ein halb offener Schirm nach hinten, weil ein flaches Rad von der Seite nur ein Strich wäre. |
| 26.12.2026, 05:50 | 38 | Rangfolge mit neuen Arten | Die acht neuen Arten sind nach eigener Einschätzung in „Nach Qualität“ einsortiert, die Reihenfolge der übrigen 42 ist unverändert. |
| 26.12.2026, 05:50 | 38 | Unterschenkel des Froschs | Runde Gliedabschnitte der rechten Seite waren nach innen gewendet und falsch beleuchtet. Behoben, Form und Maße des Froschs sind gleich. |
| 26.12.2026, 05:50 | 38 | Tests | Keine Grenze gelockert. Der Test gegen zerrissene Haut setzt seinen Startwert jetzt selbst, damit neue Arten seine Zufallshaltungen nicht verschieben; er prüft dieselben Haltungen wie vorher. Der Test auf Bodenkontakt misst bei dünnen Beinen deren Details, weil es dort keine Formen gibt. Der Browser-Test zählt die Arten, statt 42 anzunehmen. |
