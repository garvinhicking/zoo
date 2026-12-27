# kartoffel-werkstatt Specification

## Purpose

In der Werkstatt baut man ein Wesen frei aus Körperteilen aller Arten: Teile ziehen, an Löchern anstecken, abnehmen, vergrößern und das Ergebnis laufen lassen.

## Requirements

### Requirement: Einstieg in die Werkstatt
Das Spiel MUST unter „Modus“ den Eintrag „Kartoffel“ anbieten. Eine leere Werkstatt MUST ohne Lesen dazu einladen, einen Bauch aus der Liste in die Welt zu ziehen, und MUST bis dahin nur Bäuche anbieten.

#### Scenario: Leere Werkstatt
- **WHEN** jemand den Modus zum ersten Mal öffnet
- **THEN** zeigt die Wiese einen pulsierenden Kreis mit Pfeil, die Liste nur Bäuche aller Arten
- **AND** Teileliste, Tiere, Punkte und Skelett sind ausgeblendet, 2D-Modus, Umgebung, Bewegungen und Pause erscheinen erst beim Ausprobieren; „Meine Tiere“ bleibt in der Symbolleiste

#### Scenario: Erster Bauch
- **WHEN** ein Bauch irgendwo auf der Wiese losgelassen wird
- **THEN** steht er in der Mitte, ein Plopp erklingt, und die Reiter aller übrigen Teilarten erscheinen

### Requirement: Liste aller Körperteile
Die Liste MUST alle Körperteile aller Arten mit den vorhandenen Bildern zeigen, zuerst nach Teilart, dann nach Tier in den Gruppen der übrigen Listen. Sie MUST ein eigenes Modul mit kleiner Schnittstelle sein, das weder Arten noch das Spiel kennt, und Bilder MUST nur in der Nähe des Sichtbaren geladen sein.

#### Scenario: Teil herausziehen
- **WHEN** ein Finger einen Eintrag zehn Pixel weit zieht und sein Weg weniger als 65° vom geraden Weg aus der Liste abweicht, oder eine Maus ihn zehn Pixel bewegt
- **THEN** hängt das Teil am Finger, auch wenn er schräg direkt zum Ziel zieht

#### Scenario: In der Liste wischen
- **WHEN** ein Finger fast längs der Liste wischt
- **THEN** folgt die Liste dem Finger und läuft nach dem Loslassen mit Schwung aus; ein Finger darauf hält sie an, und kein Teil wird genommen
- **AND** verlässt der wischende Finger die Reihe der Einträge zur Seite, hängt das Teil doch an ihm

#### Scenario: Teil antippen
- **WHEN** ein Eintrag angetippt oder mit der Eingabetaste gewählt wird
- **THEN** steckt das Teil in einem freien Loch, wenn es eines gibt
- **AND** sonst gehen Beine, Kopf, Schwanz und Flügel an einen Bauch, Füße an ein Bein, Augen, Ohren, Nase, Maul und Hörner an einen Kopf, falls einer da ist; das gewählte Teil hat Vorrang, wenn es passt
- **AND** die Stelle ist frei und liegt nicht im Inneren eines anderen Teils

#### Scenario: Zurücklegen
- **WHEN** ein Teil über der Liste losgelassen wird
- **THEN** leuchtet die Liste vorher auf, das Teil verschwindet samt allem, was daran hängt, und „Zurück“ bringt es wieder

### Requirement: Löcher und Stecker
Ein gezogenes Teil MUST seinen Stecker zeigen und neben dem Finger sichtbar bleiben. Loch und Stecker MUST deutlich leuchten, sobald Loslassen verbindet, und das Teil MUST sichtbar einrasten. Nichts DARF verloren gehen.

#### Scenario: Auf den Körper ziehen
- **WHEN** ein Teil über der Haut oder bis zu 40 Pixel daneben schwebt
- **THEN** steht es in der passenden Richtung vor seinem künftigen Loch, Loch und Stecker leuchten grün
- **AND** beim Loslassen rastet es ein, mit Plopp und Zauberstaub

#### Scenario: Loch setzen und versetzen
- **WHEN** jemand das Lochwerkzeug antippt und dann auf die Haut tippt, oder das Werkzeug mit Finger oder Maus auf die Haut zieht
- **THEN** entsteht dort ein freies Loch; ein Finger auf seinem Ring versetzt es
- **AND** ein Teil, das in 48 Pixeln um den Ring losgelassen wird, steckt in diesem Loch
- **AND** das nächste Tippen auf das Werkzeug wirkt wieder, und ohne gedrückte Taste entsteht kein Loch

#### Scenario: Loch weglegen
- **WHEN** ein vorhandenes Loch über die Liste gezogen wird
- **THEN** leuchtet die Liste, und beim Loslassen ist das Loch weg; in der Luft losgelassen bleibt es, wo es war

#### Scenario: Abnehmen und umstecken
- **WHEN** ein Finger ein angestecktes Teil wegzieht
- **THEN** löst es sich mit einem Schmatz samt allem, was daran hängt, und kann anderswo eingesteckt werden

#### Scenario: Loslassen in der Luft
- **WHEN** ein Teil losgelassen wird, wo nichts ist, oder die Geste abbricht
- **THEN** gleitet es an seinen letzten Platz oder in die Liste zurück, und der Bauplan ist unverändert

#### Scenario: Einzelnes Teil nahe der Mitte
- **WHEN** ein Kopf, Schwanz oder anderes einzelnes Teil weniger als 24 cm neben der Mitte eines mittigen Trägers landet
- **THEN** sitzt es in der Mitte

### Requirement: Größe und Drehung
Die Größe des gewählten Teils MUST sich mit zwei Fingern, dem Mausrad und Knöpfen ändern lassen, seine Drehung um den Stecker mit zwei Fingern und Knöpfen. Gesten auf freier Fläche MUST die Kamera bewegen und DÜRFEN nichts bauen.

#### Scenario: Zwei Finger auf einem Teil
- **WHEN** zwei Finger auf einem Teil oder zu beiden Seiten eines dünnen Teils auseinandergehen
- **THEN** wächst das Teil zwischen ihnen sofort sichtbar zwischen 0,4 und 2,5, die Kamera bleibt stehen, und beim Loslassen ist es ein Schritt des Verlaufs

#### Scenario: Gewähltes Teil
- **WHEN** ein Teil gewählt ist und zwei Finger höchstens 44 Pixel neben seinem Ring aufsetzen
- **THEN** gilt die Geste dem gewählten Teil, was auch immer unter den Fingern liegt

#### Scenario: Zweiter Finger kommt etwas später
- **WHEN** der erste Finger ein Teil schon ein Stück gezogen hat und binnen 280 ms der zweite aufsetzt, oder binnen 700 ms, solange das Teil weniger als 36 Pixel bewegt wurde
- **THEN** sitzt das Teil wieder an seinem Platz, und beide Finger ändern seine Größe

#### Scenario: Zweiter Finger beim Ziehen
- **WHEN** später während des Ziehens ein zweiter Finger aufsetzt
- **THEN** bleibt das Teil am ersten Finger, und weder Kamera noch Größe ändern sich

#### Scenario: Mausrad
- **WHEN** das Rad auf dem gewählten Teil gedreht wird
- **THEN** ändert jede Raste die Größe um etwa 8 %, und nach 260 ms Ruhe ist es ein Schritt
- **AND** was auch immer vorher geschieht, ein Griff, ein Knopf, eine Taste oder das Verlassen, schließt den Schritt zuerst ab; danach kommt nichts mehr nach

#### Scenario: Bauch
- **WHEN** ein Finger am ersten Bauch zieht
- **THEN** dreht sich die Kamera; ein Tippen wählt ihn, zwei Finger ändern seine Größe

### Requirement: Beide Seiten
Ein Schalter „Beide Seiten“ MUST ein Teil spiegeln und abschaltbar sein. Vor dem Loslassen MUST das Gegenstück auf der anderen Seite zu sehen sein.

#### Scenario: Bein mit Gegenstück
- **WHEN** der Schalter an ist und ein Bein seitlich am Bauch schwebt
- **THEN** zeigt die andere Seite Bein und gestrichelten Ring, und nach dem Loslassen stehen zwei Beine

#### Scenario: Einzelne Teile
- **WHEN** ein Kopf, Schwanz oder Bauch angesteckt wird
- **THEN** bekommt er von selbst kein Gegenstück; der Schalter kann es für das gewählte Teil einschalten

#### Scenario: Träger steht schon auf beiden Seiten
- **WHEN** ein Teil an ein Teil gesteckt wird, das selbst oder über einen Träger ein Gegenstück hat
- **THEN** erscheint es auf jeder Seite genau einmal, die Vorschau zeigt beide, und es bekommt kein eigenes Gegenstück
- **AND** neun Beine aneinander ergeben mit dem Bauch 19 Teile, nicht 515

### Requirement: Töne
Koppeln MUST ein sattes „Plopp“ machen, Entkoppeln ein „Schmatz“, beide aus WebAudio erzeugt und je nach Größe des Teils etwas verschieden. Töne MUST in den Einstellungen abschaltbar sein, erst nach einer Berührung beginnen und DÜRFEN nie einen Fehler auslösen.

#### Scenario: Gemessene Töne
- **WHEN** die Proben für Größen von 0,4 bis 2,5 erzeugt werden
- **THEN** dauern sie 0,09 bis 0,26 s, beginnen und enden unter 2 % Pegel, erreichen höchstens 0,5
- **AND** der Plopp hat seinen stärksten Ton unter 420 Hz und mehr als die Hälfte seiner Energie unter 400 Hz, der Schmatz seinen Schwerpunkt mindestens dreimal so hoch
- **AND** größere Teile klingen tiefer und länger

#### Scenario: Kleine Lautsprecher
- **WHEN** nur zählt, was über 500 Hz liegt
- **THEN** hat der Plopp dort ein hohles Klopfen mit mehr als 10 % seiner Energie zwischen 500 und 900 Hz und ist 0,6- bis 1,5-mal so laut wie der Schmatz

#### Scenario: Kein Ton möglich
- **WHEN** der Browser keinen Ton erlaubt oder kennt
- **THEN** läuft das Spiel ohne Ton und ohne Meldung weiter

### Requirement: Verbindungen
Die Einstellungen MUST zwischen weich zusammengewachsenen und gesteckten Verbindungen wählen lassen. Beim Bauen MUST alles sofort reagieren; die weiche Haut DARF erst entstehen, wenn kurz nichts bewegt wird, MUST in einem Worker gerechnet werden und einblenden.

#### Scenario: Weich nach einer Pause
- **WHEN** 450 ms lang nichts geändert und nichts gehalten wird
- **THEN** wird die weiche Haut bestellt und blendet ein, sobald sie da ist; die Bilder laufen dabei weiter

#### Scenario: Berührung während des Rechnens
- **WHEN** jemand ein Teil anfasst, während die Haut gerechnet wird oder zu sehen ist
- **THEN** ist sofort das gesteckte Wesen zu sehen, und die Haut kommt nach der nächsten Pause, auch wenn sich nichts geändert hat

#### Scenario: Haut kommt immer zurück
- **WHEN** eine Geste nichts ändert: zwei Finger ohne Größenänderung, eine abgebrochene Geste, eine winzige Raddrehung, ein Loch in der Luft, oder ein Griff, während der Worker noch rechnet
- **THEN** ist 450 ms nach dem Ende wieder eine weiche Haut bestellt und blendet ein

#### Scenario: Eng stehende Teile
- **WHEN** zwei Teile am selben Träger so eng stehen, dass sie sich berühren
- **THEN** hat jedes seine eigene Haut, die nur mit dem Träger verwächst; kein Dreieck hängt an beiden

### Requirement: Ausprobieren
Ein Knopf MUST das Wesen aufstehen lassen und dieselbe Leiste wie bei Tieren zeigen: alle 14 Bewegungen mit denselben Symbolen und die Pause; ein weiterer MUST zum Bauen zurückführen. Beim Ausprobieren MUST der gewählte Ort samt Tageszeit und Wetter und der 2D-Modus gelten.

#### Scenario: Aufstehen
- **WHEN** „Los!“ gedrückt wird
- **THEN** richtet sich das Wesen in 0,9 s aus seiner Bauhaltung auf, die Liste weicht der Bewegungsleiste mit „Bauen“, und die Wiese dem gewählten Ort

#### Scenario: Ort und 2D-Modus
- **WHEN** beim Ausprobieren Ort, Tageszeit, Wetter oder 2D-Modus geändert werden
- **THEN** wirkt das sofort und bleibt für Tiere und Wesen gemeinsam gewählt

#### Scenario: Pause
- **WHEN** „Pause“ gedrückt wird
- **THEN** hält das Wesen mitten in der Bewegung still, lässt sich weiter von allen Seiten ansehen, in 2D wie in 3D, und macht mit „Weiter“ genau dort weiter

#### Scenario: Zurück
- **WHEN** „Bauen“ oder Escape gedrückt wird
- **THEN** steht das Wesen in 3D auf der ebenen Wiese wieder in der Bauhaltung, und die Liste ist da

### Requirement: Verlauf, Hinweis und Speicher
Jeder Schritt MUST zurückgenommen und wiederholt werden können, auch „Neu anfangen“. Beim 25. Teil MUST einmal ein freundlicher Hinweis erscheinen; eine Obergrenze gibt es nicht. Das Wesen MUST Neuladen und Moduswechsel im Speicher des Browsers als JSON überleben.

#### Scenario: Hinweis
- **WHEN** das Wesen mit einem Schritt 25 oder mehr Teile bekommt
- **THEN** erscheint der Hinweis einmal und verschwindet von selbst; erst nach weniger als 25 Teilen kommt er wieder

#### Scenario: Hinweise wie im übrigen Spiel
- **WHEN** der Hinweis zum 25. Teil oder zum vollen Speicher erscheint
- **THEN** hat er die Bauform der Hinweise des Spiels (dunkel, oben links, Kreuz zum Schließen), wird einmal vorgelesen und blendet nach deren Regeln aus: der Hinweis zum 25. Teil nach 5 Sekunden, der zum Speicher als Problem nach 20; die Zeit steht, solange ein Zeiger darauf liegt

#### Scenario: Neuladen
- **WHEN** die Seite im Modus neu geladen wird
- **THEN** öffnet sich der Modus wieder mit demselben Wesen

#### Scenario: Speicher gesperrt
- **WHEN** der Browser das Speichern verbietet oder Unlesbares gespeichert ist
- **THEN** beginnt die Werkstatt leer und ohne Fehler

#### Scenario: Speicher voll
- **WHEN** ein Schritt nicht gespeichert werden kann
- **THEN** sagt ein freundlicher Hinweis einmal, dass das Wesen nach dem Schließen weg ist; gebaut wird weiter

#### Scenario: Weggeräumtes nach dem Neuladen
- **WHEN** „Neu anfangen“ oder das Weglegen des Bauchs die Werkstatt geleert hat und die Seite neu geladen wird
- **THEN** bringt „Zurück“ das Wesen wieder, solange nichts Neues gebaut wurde

### Requirement: Kamera beim Bauen
Die Kamera MUST dem Wesen ruhig folgen: Sie DARF nur so weit zurückweichen, wie das Wesen es braucht, MUST wieder näher kommen, wenn es deutlich kleiner wird, und MUST stillstehen, während eine Größe geändert wird.

#### Scenario: Langer Hals
- **WHEN** an einen Pferdebauch ein Giraffenkopf gesteckt wird
- **THEN** weicht die Kamera von gut 6 m auf höchstens 11 m zurück, nicht auf 14 m

#### Scenario: Wesen wird kleiner
- **WHEN** ein großes Teil abgenommen wird und niemand selbst gezoomt hat
- **THEN** kommt die Kamera wieder näher, sobald das Wesen weniger als 72 % des Ausschnitts braucht

#### Scenario: Selbst gezoomt
- **WHEN** jemand herangezoomt hat
- **THEN** bleibt die Kamera dort, bis das Wesen um mehr als 30 % aus dem Bild wächst

### Requirement: Verlassen und Wiederkommen
Der Modus MUST beim Verlassen alles vergessen, was Finger begonnen haben, und DARF danach nichts mehr an Bühne oder Bauplan ändern.

#### Scenario: Finger liegt beim Verlassen auf
- **WHEN** der Modus verlassen wird, während ein Finger aufliegt, und später wieder geöffnet wird
- **THEN** wählt ein Tippen wieder Teile und ein Ziehen nimmt sie ab

#### Scenario: Offene Raddrehung beim Verlassen
- **WHEN** der Modus verlassen wird, bevor eine Raddrehung zum Schritt wurde
- **THEN** ist die Größe gespeichert, und im normalen Spiel steht kein Kartoffelwesen

#### Scenario: Ein anderes Tier wird gezeigt
- **WHEN** bei offener Werkstatt „Zurückholen“ oder „‚X‘ speichern“ im Menü „Modus“ oder im Hinweis gewählt wird oder ein Tier als Link ankommt
- **THEN** endet der Modus zuerst wie beim Wechsel zu „Basteln“, das Tier steht sichtbar auf der Bühne, und das Wesen der Werkstatt ist beim nächsten Öffnen unverändert da

### Requirement: Bedienbarkeit
Alle Bedienelemente MUST mindestens 44 Pixel groß sein und in allen Formaten ab 320 × 600 und 640 × 360 Platz haben; mindestens 40 % des Bildschirms MUST dem Wesen bleiben. Die Werkstatt MUST ohne Zeiger bedienbar sein, soweit sinnvoll.

#### Scenario: Niedriger Bildschirm
- **WHEN** der Bildschirm quer und höchstens 520 Pixel hoch ist
- **THEN** steht die Liste links, und die Kamera zeigt das Wesen in der freien Fläche daneben

#### Scenario: Tastatur und Vorlesen
- **WHEN** jemand nur die Tastatur nutzt
- **THEN** setzen Einträge mit der Eingabetaste Teile an, ein nur bei Fokus sichtbarer Knopf wählt das nächste Teil, Strg+Z und Strg+Y gehen durch den Verlauf, und jede Änderung wird angesagt

#### Scenario: Symbole
- **WHEN** die Werkzeuge, die Leiste des gewählten Teils oder die Leiste beim Ausprobieren zu sehen sind
- **THEN** trägt jeder Knopf ein Symbol aus der gemeinsamen Sammlung des Spiels, gleiche Bedeutungen dasselbe wie dort (Rückgängig, Weglegen, Ausprobieren, Bauen, die Bewegungen), und sein Wort bleibt als Name für Vorlesen und Tooltip; im Menü „Modus“ ist „Kartoffel“ eine Kartoffel mit Gesicht und Beinen

#### Scenario: Zurück-Taste
- **WHEN** die Zurück-Taste gedrückt wird
- **THEN** endet erst das Ausprobieren, dann die Wahl eines Teils, dann der Modus

### Requirement: Übernehmen in den normalen Modus
Die Werkstatt MUST einen Knopf „Übernehmen“ mit eigenem Symbol zeigen, in der Werkzeugleiste und in der Leiste beim Ausprobieren, der das Wesen in den normalen Modus stellt (siehe `kartoffel-uebernehmen`).

#### Scenario: Aus der Werkstatt
- **WHEN** bei einem Wesen mit mindestens einem Teil „Übernehmen“ gedrückt wird
- **THEN** steht es in der gewählten Umgebung mit den Leisten des normalen Modus, und die Werkstatt ist nicht mehr zu sehen

#### Scenario: Leere Werkstatt
- **WHEN** nichts gebaut ist
- **THEN** ist der Knopf gesperrt

#### Scenario: Beim Ausprobieren
- **WHEN** das Wesen ausprobiert wird
- **THEN** steht „Übernehmen“ neben „Bauen“ in der Bewegungsleiste

#### Scenario: Schmale Bildschirme
- **WHEN** der Bildschirm schmaler als 340 Pixel ist
- **THEN** fehlt der Knopf in der Werkzeugleiste, damit sie nicht umbricht, und „Übernehmen“ steht nach „Los!“ in der Leiste; auf Bildschirmen bis 480 Pixel Breite stehen „Bauen“ oder „Werkstatt“ und „Übernehmen“ als eigene kleine Leiste über der Bewegungsleiste
