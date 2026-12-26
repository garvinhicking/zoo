## ADDED Requirements

### Requirement: Einstieg in die Werkstatt
Das Spiel MUST unter „Modus“ den Eintrag „Kartoffel“ anbieten. Eine leere Werkstatt MUST ohne Lesen dazu einladen, einen Bauch aus der Liste in die Welt zu ziehen, und MUST bis dahin nur Bäuche anbieten.

#### Scenario: Leere Werkstatt
- **WHEN** jemand den Modus zum ersten Mal öffnet
- **THEN** zeigt die Wiese einen pulsierenden Kreis mit Pfeil, die Liste nur Bäuche aller Arten
- **AND** 2D-Modus, Pause, Umgebung, Teileliste, Tiere, Meine Tiere und Punkte sind ausgeblendet

#### Scenario: Erster Bauch
- **WHEN** ein Bauch irgendwo auf der Wiese losgelassen wird
- **THEN** steht er in der Mitte, ein Plopp erklingt, und die Reiter aller übrigen Teilarten erscheinen

### Requirement: Liste aller Körperteile
Die Liste MUST alle Körperteile aller Arten mit den vorhandenen Bildern zeigen, zuerst nach Teilart, dann nach Tier in den Gruppen der übrigen Listen. Sie MUST ein eigenes Modul mit kleiner Schnittstelle sein, das weder Arten noch das Spiel kennt, und Bilder MUST nur in der Nähe des Sichtbaren geladen sein.

#### Scenario: Teil herausziehen
- **WHEN** ein Finger einen Eintrag quer zur Laufrichtung der Liste zieht, oder eine Maus ihn zehn Pixel bewegt
- **THEN** hängt das Teil am Finger; längs der Liste wird weiter gescrollt

#### Scenario: Teil antippen
- **WHEN** ein Eintrag angetippt oder mit der Eingabetaste gewählt wird
- **THEN** setzt sich das Teil von selbst an eine freie, sinnvolle Stelle des gewählten Teils oder des Bauchs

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
- **WHEN** jemand das Lochwerkzeug antippt und dann auf die Haut tippt, oder das Werkzeug auf die Haut zieht
- **THEN** entsteht dort ein freies Loch; ein Finger auf seinem Ring versetzt es
- **AND** ein Teil, das in 48 Pixeln um den Ring losgelassen wird, steckt in diesem Loch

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
- **WHEN** zwei Finger auf einem Teil auseinandergehen
- **THEN** wächst es sofort sichtbar zwischen 0,4 und 2,5, die Kamera bleibt stehen, und beim Loslassen ist es ein Schritt des Verlaufs

#### Scenario: Zweiter Finger beim Ziehen
- **WHEN** während des Ziehens ein zweiter Finger aufsetzt
- **THEN** bleibt das Teil am ersten Finger, und weder Kamera noch Größe ändern sich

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

### Requirement: Töne
Koppeln MUST ein sattes „Plopp“ machen, Entkoppeln ein „Schmatz“, beide aus WebAudio erzeugt und je nach Größe des Teils etwas verschieden. Töne MUST in den Einstellungen abschaltbar sein, erst nach einer Berührung beginnen und DÜRFEN nie einen Fehler auslösen.

#### Scenario: Gemessene Töne
- **WHEN** die Proben für Größen von 0,4 bis 2,5 erzeugt werden
- **THEN** dauern sie 0,09 bis 0,26 s, beginnen und enden unter 2 % Pegel, erreichen höchstens 0,5
- **AND** der Plopp hat seinen stärksten Ton unter 420 Hz, der Schmatz seinen Schwerpunkt mindestens dreimal so hoch
- **AND** größere Teile klingen tiefer und länger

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

### Requirement: Ausprobieren
Ein Knopf MUST das Wesen aufstehen lassen und Stehen, Gehen, Rennen, Hüpfen und Fliegen anbieten; ein weiterer MUST zum Bauen zurückführen.

#### Scenario: Aufstehen
- **WHEN** „Los!“ gedrückt wird
- **THEN** richtet sich das Wesen in 0,9 s aus seiner Bauhaltung auf, die Liste weicht den fünf Bewegungen

#### Scenario: Zurück
- **WHEN** „Bauen“ oder Escape gedrückt wird
- **THEN** steht das Wesen wieder in der Bauhaltung und die Liste ist da

### Requirement: Verlauf, Hinweis und Speicher
Jeder Schritt MUST zurückgenommen und wiederholt werden können, auch „Neu anfangen“. Beim 25. Teil MUST einmal ein freundlicher Hinweis erscheinen; eine Obergrenze gibt es nicht. Das Wesen MUST Neuladen und Moduswechsel im Speicher des Browsers als JSON überleben.

#### Scenario: Hinweis
- **WHEN** das Wesen mit einem Schritt 25 oder mehr Teile bekommt
- **THEN** erscheint der Hinweis einmal und verschwindet von selbst; erst nach weniger als 25 Teilen kommt er wieder

#### Scenario: Neuladen
- **WHEN** die Seite im Modus neu geladen wird
- **THEN** öffnet sich der Modus wieder mit demselben Wesen

#### Scenario: Speicher gesperrt
- **WHEN** der Browser das Speichern verbietet oder Unlesbares gespeichert ist
- **THEN** beginnt die Werkstatt leer und ohne Fehler

### Requirement: Bedienbarkeit
Alle Bedienelemente MUST mindestens 44 Pixel groß sein und in allen Formaten ab 320 × 600 und 640 × 360 Platz haben; mindestens 40 % des Bildschirms MUST dem Wesen bleiben. Die Werkstatt MUST ohne Zeiger bedienbar sein, soweit sinnvoll.

#### Scenario: Niedriger Bildschirm
- **WHEN** der Bildschirm quer und höchstens 520 Pixel hoch ist
- **THEN** steht die Liste links, und die Kamera zeigt das Wesen in der freien Fläche daneben

#### Scenario: Tastatur und Vorlesen
- **WHEN** jemand nur die Tastatur nutzt
- **THEN** setzen Einträge mit der Eingabetaste Teile an, ein nur bei Fokus sichtbarer Knopf wählt das nächste Teil, Strg+Z und Strg+Y gehen durch den Verlauf, und jede Änderung wird angesagt

#### Scenario: Zurück-Taste
- **WHEN** die Zurück-Taste gedrückt wird
- **THEN** endet erst das Ausprobieren, dann die Wahl eines Teils, dann der Modus
