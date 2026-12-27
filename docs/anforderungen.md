# Ursprungsanforderungen des Nutzers

Wortlaut vom 25.12.2026, nur leicht gekürzt. Stand der Umsetzung: `openspec list` (offen) und `openspec list --specs` (gültig).

- Tier-Kombinations-Spiel als skelettbasierte 3D-Simulation. Körperteile austauschbar wie in einem Klappbuch: vier Beine einzeln, Schwanz, Rüssel/Nase, Augen, Augenbrauen, Ohren, Schnauze/Mund, Kopfhaare, Gesichtshaare, Zunge, Armhaare, Beinhaare, Bauchhaare, Po-Form, Po-Haare, Schwanzhaare, Nasenhorn, mit/ohne Flügel, Brustform, Bauchform, Füße für jedes Bein, Hände für jedes Bein.
- Jede Körperstelle hat einen Node, wählbar per Maus oder Touch; er glüht, die Kamera zoomt heran, das Teil kann geändert oder entfernt werden (Tiere mit drei Beinen, ohne Schwanz). Vorderbeine können zu Armen werden; an den Arm-Nodes wird gesteuert, ob das Tier auf 2 oder 4 Füßen steht.
- Alle denkbaren Gliedmaßen und Besonderheiten, abgeleitet aus einem Index aller Tierarten, zentral als OpenSpec-Dokument (Spec `merkmalskatalog`). Auch Dinosaurier, Fabelwesen, Fische, Vögel, alle Vier- und Zweibeiner, Menschen.
- Gliedmaßen per Slider länger/kürzer und breiter/schmaler, jeder Endpunkt einzeln.
- Abwählen mit grünem „OK“, Kamera zeigt wieder das ganze Tier. Es bewegt sich leicht im Stand, passend zum Teil: Flügel flattern, Augen blinzeln, Rüssel schlackern.
- Stil photorealistisch, gut aufgelöste Texturen, Übergänge gemorpht.
- Kamera drehbar. Tiere speichern und als Profil laden.
- Hintergründe: einfarbig (Farbwähler), Wiese, Wüste, Steppe, Stadt, Stall, Wohnung, auf dem Wasser, unter Wasser, auf Steinen, auf den Bergen. Die Füße stehen passend auf dem Untergrund.
- Tageszeit: Tag, Nacht, Abenddämmerung, Morgendämmerung.
- Himmel: viele, wenige, keine Wolken, mit Blättern, Regen, Schneeflocken, Sonne, Mond, Mars, Atompilz. Landschaftsdetails grob animiert und eher comichaft.
- Modus „Skelett bearbeiten“: Gelenke mit inverser Kinematik verschieben. Nodes mit „Gewicht“ versehen, damit sie sich in der Animation physikalisch passend verhalten.
- Bewegungs-Presets: normal, langsam, stehend, trabend, galoppierend, rasend schnell, springend, stolpernd, rollend, fallend, fliegend, schwebend, schwimmend, tauchend.
- Gut bedienbar auf dem Fire-Tablet, Level-of-Detail-Slider. Browser, Three.js, WASM erlaubt. Nur Open-Source-Komponenten.
- Zu jedem Change schnelle Unit-/Funktionstests, möglichst algorithmisch mit Fixtures, so wenige UI- und visuelle Tests wie möglich.
- Nachträglich: squishy Haut mit Muskeln, Pause als flaches 2D-Profilbild, Vollbild, Punkte ausblendbar, Feenstaub beim Umbau, QR-Code für Messwerte, Build-Nummer mit Uhrzeit, wenige markante Zähne je Art plus grobe Zahnreihe.
- Zusatz vom 26.12.2026: Sind alle Aufgaben erledigt, gern an zusätzlichen Tierelementen weiterarbeiten.
- Zusatz vom 26.12.2026: Übersichtsseite mit allen Modellen in der Seitenansicht, sortiert von „am besten aussehend“ zu „am schlechtesten aussehend“ (am wenigsten realistisch). Echtes Rendering für genau einen Frame, keine statischen Screenshots. Die Modelle werden nacheinander gerendert, bis dahin steht dort ein Platzhalter mit dem Namen. Die schlechtesten 10 Modelle gehen an Fable zur Optimierung.
- Präzisierung vom 26.12.2026: Die Übersichtsseite kommt direkt als nächstes, zunächst alphabetisch sortiert, mit Dropdown für die Reihenfolge: nach Gattung, alphabetisch, nach Erstellungsdatum und später „nach Qualität“. Qualitätsrangfolge und Optimierung durch Fable bleiben auf Platz 7.
- Zusatz vom 26.12.2026: Jedes Tier soll per QR-Code mit anderen teilbar sein. Das Modell wird per URI übertragen und daraus geladen. Grundlage ist die gerade aufgerufene URL. Platz 4 im Backlog.
- Zusatz vom 26.12.2026: In der scrollbaren Auswahl der Körperteile bei gewähltem Node ist oberhalb jeder Box das jeweilige Tiersymbolbild sichtbar. In der Box selbst ist das zugehörige Körperteil des jeweiligen Tieres als statisches Bild abgebildet.

## Paarungsmodus (26.12.2026, wörtlich)

> Baue einen "Paarungsmodus". Dort können zwei Tiere bearbeitet werden, bestehende Tier-Favoriten können auch geladen werden. Dann können beide Tiere mit einem Knopf dann ein Junges erzeugen. Beide Tiere laufen dann aufeinander zu und mit der animation der körperteiländerung verschmelzen beide zusammen und ergeben ein Kind, was die Bestandteile der Eltern miteinander mischt. Mit einem Regler zwischen 100% tier 1 und 100% tier 2 kann es genauer geregelt werden.
>
> Das resultierende kind kann dann ler genealogie weiter gepaart werden und zeigt später seinen "stammbaum" an. Dies wird als JSON serialisiert und soll enkodiert auch im QR Code des Tieres landen.

Geklärt mit dem Nutzer:

| Frage | Entscheidung |
|---|---|
| Mischung | Jedes Körperteil kommt ganz von einem Elternteil, Größen und Haltung liegen dazwischen; der Regler bestimmt, wie viele Teile von wem kommen. Die Art der Mischung wird in den Einstellungen gewählt |
| **Notiz für später** | Zweite Mischart: Auch Farben und Muster mischen sich (z. B. ein graues Zebra). Vom Nutzer angekündigt, noch nicht bauen, aber Einstellung und Datenformat darauf vorbereiten |
| Zufall | Bei gleicher Reglerstellung entsteht jedes Mal ein anderes Kind |
| Größe | Das Kind ist gleich so groß wie die Eltern |
| Eltern | Sie verschmelzen zum Kind und sind danach im Stammbaum zu finden und wieder ladbar |
| Stammbaum im QR-Code | Eltern und Großeltern als vollständige, ladbare Tiere, ältere nur mit Namen, soweit Platz ist; kompakte Form mit demselben Inhalt |
| Speichern | Alle Daten liegen vollständig im lokalen Speicher, als JSON |
| JSON | Im „Teilen“-Fenster lässt sich das Tier als JSON-Text exportieren und später per Texteingabe importieren |

## Modus „Kartoffel“ (26.12.2026, wörtlich)

> Ein weiterer Modus "Kartoffel" ermöglicht, ein Tier aus beliebigen Komponenten zusammenzubauen. Als erstes muss ein Bauch platziert werden. Dann können aus der Liste aller Körperteile diese per drag and drop aus der Liste in die 3D Welt gezogen werden (oder zuruck gelegt). Die Bauteile haben jeweils ihre "joints" und können über die vorhandene Teile verbunden werden. Es können so auch mehrere Beine an einen Bauch geheftet werden, oder mehrere Beine aneinander, oder gar Köpfe.
>
> Die Körperteile können per pinch/spread auch in der größe geändert werden und "snappen" an den anderen angebauten körperteilen dann an. Sie können auch wieder abgenommen werden und wo anders angesetzt. Dazu soll es eine Art Steckerloch und Steckerpin geben, die jeweils leuchten wenn klar ist dass dort losgelassen werden kann. Man setzt so also erst ein "Loch" an eine Stelle des körpers, kann dies per drag and drop versetzen und dann den Steckerteil dort einstöpseln. Es gibt dann auch ein sattes "Plopp" geräusch beim koppeln, und ein "schmatz" geräusch beim entkoppeln.
>
> Per skelett inverser kinematik sollen sich alle Bauteile entsprechend am Skelett ausrichten und gangbar sein.

Geklärt mit dem Nutzer:

| Frage | Entscheidung |
|---|---|
| Verbindungen | Beide Arten, umschaltbar in den Einstellungen: Haut wächst weich zusammen, oder Teile bleiben sichtbar gesteckt |
| Loch | Beides: selbst ein Loch setzen und verschieben, oder ein Teil direkt auf den Körper ziehen, dann entsteht das Loch dort von selbst |
| Laufen | Alle Beine, die den Boden erreichen, laufen mit, die übrigen zappeln; ohne Beine robbt oder hüpft das Wesen auf dem Bauch |
| Bewegungen | Zuerst Stehen, Gehen, Rennen, Hüpfen, Fliegen; die übrigen später |
| Anzahl der Teile | Unbegrenzt, mit einer Warnung beim 25. Teil |
| Beide Seiten | Abschaltbarer Schalter, der ein Teil gespiegelt doppelt ansetzt |
| Speichern, Teilen, Paaren | Speichern und Teilen ja, Paaren erst in einem späteren Schritt |
| Töne | Vom Spiel selbst erzeugt, in den Einstellungen abschaltbar |
| Modelle | Fable für die Teile, die gute Qualität erfordern, danach ein Review mit Opus 5.6 |

Reihenfolge: zuerst beide Modi, danach die Tiergruppen 2 bis 8.

## Symbole und Hinweise (26.12.2026, wörtlich)

> Das UI braucht mehr symbole:
> * "Körperteile" sollen einen Tierkörper anzeigen (Elefant)
> * "2D" soll wie eine Weltkugel aussehen die je nach Zustand entweder rund und echt, oder flach aussieht
> * "Vollbild" soll zwei Pfeile haben die nach Aussen zeigen
> * Unten "Bewegung" soll ein laufendes Tier anzeigen.
> * "Pause soll ein "||" Symbol zeigen, Weiter dann ein "|>".
> * Das "Meine Tiere" Menü soll snapshots des gespeicherten Tieres zeigen
> * Die schwarzen notifications oben links sollen nach 5 sekunden automatisch ausblenden. Die "Undo"-Funktion soll dann im "Modus" Button als Unterpunkt zur Verfügung stehen.

Nachtrag vom selben Tag, wörtlich:

> nochmal zu den buttons: Auch "Entfernen" soll ein "Daumen runter" haben, ein "Fertig/OK" einen Daumen hoch. Die Buttons für "+ Bauchaare" sollen dann auch Haare anzeigen.

Symbole für alle übrigen Knöpfe, vom Nutzer freigegeben mit „Super, alle so wie vorgeschlagen“:

| Knopf | Symbol |
|---|---|
| Auf 2 Beine / Auf 4 Beine stellen | Männchen machendes Tier / Tier auf allen vieren |
| Zurücksetzen (Größe) | Radiergummi |
| Einsetzen nach „Entfernen“ | Puzzleteil |
| Regler Länge und Breite | Giraffenhals und dicker Bauch |
| Rückgängig | gebogener Pfeil zurück |
| Punkt zurücksetzen | einzelner Knochen mit Pfeil |
| Alles zurücksetzen | ganzes Skelett mit Pfeil |
| Ausprobieren / Weiter bearbeiten | hüpfendes Tier / Schraubenschlüssel |
| Regler Gewicht | Feder und Amboss an den Enden |
| Speichern / Überschreiben | Herz mit Plus / Herz mit Pfeil |
| Dieses Tier teilen, Senden | Papierflieger |
| Stammbaum | Baum mit Pfoten |
| Link kopieren / Text kopieren | Kettenglied / zwei Blätter |
| Als Text (JSON) / QR-Code | Zettel / QR-Muster |
| Tier laden, Dieses Tier laden | Tier springt aus einer Kiste |
| Noch eins | Würfel oder Ei |
| Weiter paaren | zwei Herzen |
| Zurück zum Paar | zwei Tiere |
| Zurück; Schließen und Abbrechen | Pfeil zurück; Kreuz |
| Alle Modelle ansehen | Gitter aus Tierköpfen |
| Geschwindigkeit testen | Tacho |
| Performance / High Quality | Hase / Diamant |
| Alle 14 Bewegungen | kleines Tier in passender Haltung |
| Umgebung | Tageszeit (Sonne, Mond, Dämmerung), Wolken (keine, wenige, viele), Wetter (trocken, Blätter, Regen, Schnee) und Himmelskörper |

Grundsätze: Alle Symbole an einer Stelle gesammelt und einheitlich gezeichnet. Text bleibt neben dem Symbol, wo Platz ist, sonst bleibt der Name für Hilfsmittel. Gleiche Bedeutung, gleiches Symbol.

## „Squishy“ im Skelettmodus (26.12.2026, wörtlich)

> Im Skelettmodus soll es einen "Squishy"-Modus geben (Toggle an/aus, mit einem Gummisymbol), bei dem man die Nodes weit wegziehen kann und dann "flitschen" lassen kann. Dann wird alles wibbly wobbly zurück und wubbelt noch etwas hin und her. Je weiter man daran zieht desto mehr vom restlichen körper wird verzogen, physikalisch so korrekt wie möglich anhand der inversen kinematik, muskel/sehen-fäden.

Festgelegt, solange der Nutzer nichts anderes sagt: Das Tier schwingt in die Haltung zurück, die es vor dem Ziehen hatte; Flitschen verändert weder die gespeicherte Haltung noch „Rückgängig“.

## „Fimo“ im Skelettmodus (26.12.2026, wörtlich)

> Der Squishy Modus soll noch in einen "Fimo" Modus änderbar sein. Hier kann man die Geometrie der Tiere dauerhaft verformen. Man kann die "Masse" entweder eindrücken oder nach oben/unten/links/rechts ziehen und verteilen. Je länger man gedrückt hält, desto mehr "Masse" tritt aus.

Festgelegt, solange der Nutzer nichts anderes sagt:

- Drei Stellungen statt zwei Schaltern: Aus, Squishy (schnellt zurück), Fimo (bleibt verformt).
- Werkzeuge in Fimo: Eindrücken, Herausquellen (länger halten gibt mehr Masse), Ziehen und Verteilen in Wischrichtung; dazu Pinselgröße, Rückgängig und „Glatt machen“ für das ganze Tier.
- Die Verformung gehört zum Tier: Sie bewegt sich mit, bleibt beim Speichern, im JSON-Text und beim Neuladen erhalten. Im Link und QR-Code reist sie mit, soweit Platz ist; reicht er nicht, sagt das Spiel es vor dem Teilen.
- Sie haftet am Körperteil. Wird dieses Teil ausgetauscht, verschwindet nur dessen Verformung, mit Rückgängig.
- Paaren: Das Kind erbt die Verformung mit dem jeweiligen Körperteil.

## Kartoffel-Wesen in den normalen Modus übernehmen (27.12.2026, wörtlich)

> Kartoffelmodus geht sehr gut. Man soll das dort gebaute Tier dann in den normalen Modus übernehmen können (und dort Skelett usw. Weiter bearbeiten).

Festgelegt, solange der Nutzer nichts anderes sagt:

- Das Wesen wird vollständig übernommen, kein Teil geht verloren, auch wenn es zehn Beine oder drei Köpfe hat. Es wird nicht in die festen Körperstellen gepresst.
- Im normalen Modus stehen dafür bereit: Punkte an jedem Teil (Teil austauschen, Größe, entfernen), Skelett mit Haltung und Gewichten, Squishy, Fimo, alle Bewegungen, Umgebungen, 2D, Pause, „Meine Tiere“, Teilen.
- Der Weg zurück in die Werkstatt bleibt offen, mit allen Änderungen. Das vorherige Tier im normalen Modus lässt sich zurückholen.

## Fantasiewesen (27.12.2026, wörtlich)

> Was gibts sonst noch für coole Wesen / Tiere? Ich denke an sowas wie: Yeti, Superman, Spiderman, Hulk, AT AT Walker, Fuchur
>
> Ja füge alle der todo liste hinzu. Und den grüffelo.

Bestellt sind damit Yeti, fünf eigene Figuren anstelle der geschützten Vorbilder, 31 weitere vorgeschlagene Wesen und ein eigenes Zottelmonster anstelle des Grüffelo. Liste und Regeln stehen in `docs/backlog.md`.

## Antworten zu Fimo, Squishy, Faultier und Säugetieren (27.12.2026, wörtlich)

> Ja, Fimo stärker ziehen können. Squishy soweit gut. Faultiertempo so lassen. Säugetiere gerne aufteilen.

Festgelegt, solange der Nutzer nichts anderes sagt:

- Fimo: Ziehen reicht deutlich weiter als bisher, ohne dass die Haut reißt oder zerknittert. Bereits geknetete Tiere behalten ihre Form.
- Squishy und das Tempo des Faultiers bleiben, wie sie sind.
- Aus „Säugetiere“ werden drei Gruppen: „Raubtiere“, „Kleine Säugetiere“ und „Andere Säugetiere“. Die übrigen Gruppen bleiben.

## Tiere in die Kartoffel-Werkstatt nehmen (27.12.2026, wörtlich)

> Auch normale tiere sollen in die kartoffelwernstatt genommen werden können

Festgelegt, solange der Nutzer nichts anderes sagt:

- Jedes Tier des normalen Modus geht: natürliche, gemischte, gespeicherte, geteilte und Kinder aus dem Paaren. Es kommt so in die Werkstatt, wie es dasteht (Arten je Teil, Größen, entfernte Teile, Haltung, Gewichte, Knete), soweit der Bauplan das abbilden kann. Was nicht mitkommt, sagt das Spiel.
- Einstieg ist derselbe grüne Knopf „Werkstatt“ in der Bewegungsleiste, den übernommene Wesen schon haben.
- Nichts geht verloren: Das Tier bleibt zurückholbar, und ein Wesen, das schon auf dem Tisch lag, kommt in die Ablage.
