# Design

## Context

Der Skelettmodus kennt Haltung (dauerhaft, je Gelenk) und Squishy (flüchtig, Gummi). Die Haut entsteht im Worker: Skelett, Abstandsfeld, Surface Nets, Gewebe, Details und Haare, Farbe. Je Modus und Detailstufe ist das Netz ein anderes (Zellen 17 bis 2,85 cm), dazu kommen 2D, Pausenbild, Bilder in „Meine Tiere“, Schatten und der Gummikörper. Alle lesen dieselben Daten eines `MeshSuccess`.

## Goals / Non-Goals

- Kneten direkt auf der Haut, sofort sichtbar, auch auf langsamen Geräten.
- Dieselbe Form in jeder Darstellung, weich und ohne umgestülpte Flächen.
- Die Verformung haftet am Körperteil, überlebt Speichern, Text, Link, Größenänderung und Vererben.
- Tiere ohne Knete bleiben unverändert.
- Nicht: Knete im Kartoffel-Modus, feinere Netze an gekneteten Stellen, Knete der Vorfahren im Link.

## Decisions

### Datenmodell: Striche statt Gitter

Verglichen wurden drei Wege.

| | Striche als Raumverformung | Grobes Gitter je Teil | Versatz je Netzpunkt |
|---|---|---|---|
| Aussehen | Jeder Strich ist eine glatte Kugel auf ihrem Weg; so fein wie der Finger | Nur so fein wie das Gitter; eine Delle von 30 cm braucht Zellen von 10 cm, also Hunderte Werte je Teil | Fein, aber nur für genau dieses Netz |
| Gleiche Form überall | Ja: die Rechnung kennt nur Orte im Raum | Ja | Nein, jede Detailstufe hat andere Punkte |
| Speicher | 11 oder 13 Byte je Strich | 3 Byte je Gitterpunkt, auch wo nichts geknetet ist; ein Rumpf mit 8×8×8 Punkten 1,5 kB | Zehntausende Werte |
| Link und QR | etwa 30 Striche neben dem Tier | ein einziges Teil sprengt den Code | unmöglich |
| Bauzeit | wächst mit der Zahl der Striche: 3 Striche nicht messbar, 160 Striche +8 ms (Performance) und +150 ms (High Quality) | konstant und klein | keine |
| Größe des Teils ändern | Ort und Radius wachsen mit der Hüllbox | Gitter wächst mit | bricht |
| Bewegung | vor der Hautbindung, läuft mit den Knochen | ebenso | ebenso |
| Rückgängig | Liste kürzen | Gitter kopieren | Netz kopieren |
| Übertreiben | Liste wächst; Grenze 160 Striche, Glätten nimmt Striche zurück | bleibt klein, verschmiert aber | — |

Gewählt sind die Striche. Ihr Nachteil, die wachsende Liste, ist mit 160 Strichen begrenzt und kostet auch dann wenig. Das Gitter wäre nur bei unbegrenztem Kneten im Vorteil und passt nie in einen Link.

Ein Strich (`ClayStroke` in `src/clay/clay.ts`) besteht nur aus ganzen Zahlen: Kennung des Teils, Art (`dent`, `bulge`, `pull`), Größe (0 bis 63, Radius = 0,08·1,07^Größe mal Maß des Teils), Ort (je Achse in 1/256 der halben Hüllbox des Teils ab ihrer Mitte), Weg (in 1/32 des Radius) und bei `pull` die Richtung der Haut in zwei Zahlen. Damit sind Speicher, Text und Link dieselben Zahlen, und was der Finger zeigt, ist exakt, was der Worker baut.

Die Hüllbox eines Teils umschließt seine Formen im gebauten Skelett (`partBoxes`). Ändert das Teil seine Größe, wandern Ort und Radius mit. Fehlt das Teil, ruht sein Strich und bleibt gespeichert. Wechselt Art oder Form des Teils, wird er entfernt (`keptClay`).

Die Knete hängt als `shaping.clay` am Tier. Das Feld ist in `src/clay/clay.ts` an `Shaping` angefügt, `src/catalog` bleibt unberührt, und jede Stelle, die ein Shaping weiterreicht, reicht die Knete mit.

### Verformung

Jeder Strich ist eine Kugel, die in kleinen Schritten (15 bis 20 % ihres Radius, am Boden die Hälfte) ihren Weg geht und den Raum um sich mitnimmt. Jeder Teilschritt ist umkehrbar, also auch ihre Folge: Der Raum wird nie umgestülpt, was ein Test an 4000 zufälligen Strichen misst.

- Eindrücken: Kern `(1−u)³(1−3,6u)` mit u = Abstand²/Radius². Die Mitte geht hinein, der Rand kommt etwas heraus; über die Fläche gemittelt bleibt wenig Volumen auf der Strecke (gemessen unter 3 %).
- Aufblasen und Ziehen: Kern `(1−u²)³`, oben flach, damit Gezogenes rund endet und nicht spitz.
- Ziehen entlang der Haut nimmt zusätzlich Masse mit: hinter der Kugel eine flache Mulde, vor ihr ein Hügel (Anteil 0,14).
- Der Boden ist ein Spiegel: Eine zweite Kugel unter der Erde hält die Ebene y = 0 fest, Sohlen bleiben flach. Die Mitte einer Kugel taucht nicht tiefer als 45 % ihres Radius über den Boden.
- Normalen folgen über die Kofaktoren der Ableitung und bleiben Länge 1.
- Details bis 30 cm Größe (Augen, Zähne, Krallen, einzelne Haare) wandern als Ganzes mit ihrer Mitte und drehen sich mit der Haut, werden aber nicht verbogen. Größere (Stoßzähne, Federn) werden wie Haut geknetet.

Die Verformung läuft im Worker als letzter Schritt nach dem Färben, vor der Übergabe. Gewebe, Hautbindung und Farbe gehören so zum ungekneteten Punkt und laufen mit. Die Näherung dabei: Die Steigungen des Weichgewebes und die Schutzrichtung der Haare werden nicht mitgedreht.

### Kneten am Finger

`Kneader` (`src/clay/knead.ts`, ohne Browser prüfbar) hält die gebaute Form, die Form vor dem laufenden Strich und Flicken für das Zurücknehmen. Der Finger wird als Strahl gegen das mit den Knochenmatrizen gestellte Netz geprüft. Der laufende Strich wird bei jeder Bewegung von der Form davor neu gerechnet, aber nur für die Punkte im Ring. `Stage.reshape` lädt nur den geänderten Bereich hoch. Ein fertiger Strich braucht keinen neuen Bau: Die Daten auf der Bühne sind bereits, was der Worker bauen würde.

Grenzen setzt der Kneter, bevor ein Strich gespeichert wird: Der Weg wird so lange um ein Fünftel gekürzt, bis kein Punkt weiter als 0,8 m von seinem gebauten Ort ist und keine Kante der Haut mehr als 3,5-fach gedehnt oder 4,5-fach gestaucht wird (bezogen auf das gebaute Netz, und nur soweit der Strich es verschlimmert). Das fühlt sich an wie Knete, die nicht weiter nachgibt. Der Ball eines Strichs ist breiter als der Finger (Eindrücken 1,4-fach, Ziehen 1,3-fach), damit Dellen im groben Performance-Netz weich bleiben und Gezogenes die Haut dahinter nicht dünn zieht. Fremde Daten kennen diese Grenzen nicht; für sie begrenzt der Worker Radien (0,1 bis 0,9 m) und holt Punkte jenseits von 1,5 m weich bei 2 m ein.

### Bedienung

- Ein Knopf, drei Stellungen im Kreis; drei Punkte unter dem Symbol zeigen, welche. Ein Knopf statt dreier spart auf 320 Pixeln Breite zwei Plätze.
- In „Fimo“ ersetzen die Werkzeuge den Hinweistext. Kein Werkzeug braucht Worte; sie stehen als Namen für Vorlesegeräte bereit.
- Finger auf dem Tier knetet, daneben dreht er die Kamera, zwei Finger zoomen. Kommt binnen 0,3 s ein zweiter Finger dazu oder bricht das Gerät ab, bleibt vom ersten nichts.
- Eindrücken und Aufblasen wachsen mit der Zeit (0,9 und 1,1 s bis zum Großteil). Wandert der Finger dabei, entsteht eine Spur aus einzelnen Strichen.
- Ziehen über weite Wege besteht aus geraden Stücken von höchstens 2,4 Radien.
- Glätten ist kein eigener Strich: Es verkürzt die Wege der Striche in der Nähe um bis zu 55 % je Berührung und entfernt, was kaum noch wirkt. So wird die Liste kleiner statt größer.
- Rückgängig und Wiederholen führen eine gemeinsame Geschichte für Haltung, Gewichte und Knete.
- „Ausprobieren“ zeigt das geknetete Tier in Bewegung; geknetet wird nur am stehenden Tier. Wechsel der Stellung und Verlassen des Modus (auch über Escape oder die Zurück-Taste) lassen einen laufenden Strich fertig werden. Beim Drehen des Bildschirms ordnet sich nur die Leiste neu; am Gerät ist das nicht geprüft.
- Speicher voll: Die Knete ist höchstens 3,4 kB Text. Meldet der Speicher „voll“, gilt die bestehende Meldung für das ganze Tier.

### Link und QR-Code

Abschnitt 11, je Strich 11 Byte (Teil, Art und Größe, Ort 3×2, Weg 3×1), bei `pull` 13. In den Code mit 81 Modulen passen neben einem Tier ohne Familie 26 (nur Züge) bis 31 (nur Dellen) Striche.

Reihenfolge des Weichens: zuerst die Vorfahren (bestehende Kürzung in `familyUrl`), dann die schwächsten Striche (`strongest`: Weg mal Fläche). Begründung: Die Form ist das, was das Kind gerade gemacht hat und dem Empfänger zeigen will; der Stammbaum ist Beiwerk und lässt sich über den Text vollständig weitergeben. Die Knete von Vorfahren steht nie im Link. Alte Spielversionen überspringen den unbekannten Abschnitt und zeigen das Tier glatt.

### Wiederverwendetes und geänderter gemeinsamer Code

- `PotatoSound.playOwn` in `src/app` spielt das Knetgeräusch über die bestehende Tonausgabe; `src/potato` ist unverändert.
- `CreatureGeometry.reshape`, `Stage.kneading`, `Stage.reshape`, `Stage.ray` sind neu und ändern nichts am Bestehenden.
- `runMeshJob` liefert bei Knete zusätzlich `unkneaded`.

### Was für Kartoffel-Wesen fehlt

Die Knete ist an eine allgemeine Kennung (`part`, Buchstaben, Ziffern, Punkt, bis 32 Zeichen) gebunden, nicht an die Liste der Körperstellen. Für `kartoffel-uebernehmen` fehlt:

1. Hüllboxen für die Teile eines freien Bauplans: `partBoxes` liest `shape.part`; das Skelett eines Kartoffel-Wesens muss dort je Teil eine eindeutige, über Umbauten stabile Kennung tragen (etwa `p12`).
2. Ein Code für solche Kennungen im Link: `packClay` kennt nur `SLOT_CODES` und lässt andere Kennungen aus. Vorschlag: Codes ab 64 für die Nummer des Teils im Plan.
3. Der Kneter nimmt die Daten eines `MeshSuccess`; die Haut des Kartoffel-Modus (`src/potato/skin.ts`) braucht dieselben Felder (Netz, Details, Knochengewichte, `unkneaded`) und den Aufruf von `kneadAll` als letzten Schritt.
4. Regeln beim Umstecken: Knete bleibt am Teil (Kennung), verschwindet mit ihm und wächst mit seiner Größe; das leistet `partBoxes` bereits, `keptClay` braucht eine Fassung für Pläne.
5. Bedienung: Die drei Stellungen und `Fimo` hängen am Skelett-Editor; der Kartoffel-Modus bräuchte denselben Zugang oder die Übernahme in den normalen Modus.

## Risks / Trade-offs

- Die Haut wird nicht neu vernetzt. Weit Gezogenes hat lange Dreiecke, im Performance-Modus (Zellen 13 cm) sichtbar kantiger als in High Quality. Die Dehngrenze hält das im Rahmen, begrenzt aber einen Zug auf etwa 1,4 Fingerbreiten je Stelle.
- Sehr viele starke Striche übereinander sehen klumpig aus (160 wilde Striche: 0,4 m² der Haut liegen gefaltet). Es bleibt Knete, aber kein schönes Tier; „Glatt machen“ hilft.
- Die Zuordnung zum Teil folgt dem Knochen des nächsten Netzpunkts. An Übergängen (Schulter) gehört eine Delle dann zum Bein und verschwindet mit ihm.
- Die Kameraübersicht und die Schattengröße rechnen mit dem Skelett; weit herausgezogene Knete kann den Bildrand berühren.
- Im 2D-Modus zeichnet die Tinte an Dellen und Wülsten Innenlinien, weil sie Kanten der Form sind.
