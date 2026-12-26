# tierprofile Specification

## Purpose

Bewahrt gebaute Tiere im Browser auf, damit sie benannt, wieder geladen und verwaltet werden können.

## Requirements

### Requirement: Tier speichern
Das System MUST das gezeigte Tier mit Arten, entfernten Teilen, Größen, Zahl der Standbeine, bewegten Gelenken und Gewichten unter einem Namen im Browser speichern.

#### Scenario: Ohne Tippen speichern
- **WHEN** „Meine Tiere“ geöffnet und „Speichern“ gedrückt wird
- **THEN** steht das Tier unter einem vorgeschlagenen, noch freien Namen in der Liste

#### Scenario: Name schon vergeben
- **WHEN** der eingegebene Name schon in der Liste steht
- **THEN** heißt der Knopf „Überschreiben“, und nach dem Drücken lässt sich das vorherige Tier mit „Rückgängig“ zurückholen

### Requirement: Tier laden
Das System MUST jedes lesbare gespeicherte Tier vollständig wiederherstellen.

#### Scenario: Laden
- **WHEN** ein Tier in der Liste angetippt wird
- **THEN** erscheint es mit denselben Arten, entfernten Teilen, Größen, derselben Haltung und denselben Gewichten wie beim Speichern, und die Kamera zeigt es ganz

#### Scenario: Ungespeichertes Tier auf der Bühne
- **WHEN** beim Laden ein eigenes, so nicht gespeichertes Tier zu sehen ist
- **THEN** bietet ein Hinweis „Zurückholen“ an

### Requirement: Tiere verwalten
Das System MUST das Umbenennen und Löschen gespeicherter Tiere erlauben.

#### Scenario: Umbenennen
- **WHEN** ein Tier einen neuen, freien Namen bekommt
- **THEN** steht es an derselben Stelle unter dem neuen Namen

#### Scenario: Umbenennen auf vergebenen Namen
- **WHEN** der neue Name schon einem anderen Tier gehört
- **THEN** bleibt alles unverändert und ein Hinweis nennt den Grund

#### Scenario: Löschen
- **WHEN** ein Tier gelöscht wird
- **THEN** verschwindet es aus der Liste und lässt sich mit „Rückgängig“ an dieselbe Stelle zurückholen

#### Scenario: Touch
- **WHEN** die Liste per Touch bedient wird
- **THEN** ist jede Schaltfläche mindestens 44 × 44 CSS-Pixel groß

#### Scenario: Doch noch gebraucht
- **WHEN** ein gelöschtes oder überschriebenes Tier erst nach dem Schließen von „Meine Tiere“ vermisst wird
- **THEN** steht es dort unter „Zuletzt ersetzt oder gelöscht“, sofern es kein unverändertes ganzes Tier war

### Requirement: Letztes Tier wiederherstellen
Das System MUST beim Start das zuletzt fertig gebaute Tier zeigen, auch wenn es nicht unter einem Namen gespeichert wurde. Ein Link mit einem geteilten Tier hat Vorrang.

#### Scenario: Neu laden
- **WHEN** ein Teil getauscht wurde, das neue Tier zu sehen ist und die Anwendung neu geladen wird
- **THEN** erscheint wieder dieses Tier

### Requirement: Fremde und beschädigte Daten
Das System MUST gespeicherte Daten unabhängig von Alter und Zustand ohne Absturz lesen und darf nicht Lesbares nicht stillschweigend vernichten.

#### Scenario: Unbekannte Art
- **WHEN** ein gespeichertes Tier eine Art nennt, die es nicht gibt
- **THEN** wird sie durch die häufigste bekannte Art dieses Tieres ersetzt und ein Hinweis erscheint

#### Scenario: Fehlende Felder
- **WHEN** Körperstellen, Größen, Haltung oder Version fehlen
- **THEN** wird das Tier mit natürlichen Werten geladen

#### Scenario: Neuere Version
- **WHEN** ein Tier mit einer neueren Formatversion gespeichert wurde
- **THEN** ist es als nicht lesbar gekennzeichnet und bleibt beim Ändern anderer Tiere erhalten

#### Scenario: Beschädigte Liste
- **WHEN** die gespeicherte Liste kein gültiges Format hat
- **THEN** startet die Anwendung normal, ein Hinweis erscheint, und vor dem nächsten Speichern wird der alte Inhalt gesichert

### Requirement: Voller oder gesperrter Speicher
Das System MUST melden, wenn ein Tier nicht gespeichert werden kann, und dabei bedienbar bleiben.

#### Scenario: Speichern schlägt fehl
- **WHEN** der Speicher des Browsers voll oder gesperrt ist
- **THEN** nennt ein Hinweis den Grund und die bisherige Liste bleibt unverändert

### Requirement: Tiere aus der Zeit vor den Füßen
Das System MUST gespeicherte Tiere und Links ohne Angaben zu Füßen mit den Füßen ihrer Beine laden.

#### Scenario: Älteres Tier
- **WHEN** ein gespeichertes Tier oder Link ein Hundebein, aber keinen Fuß nennt
- **THEN** trägt dieses Bein eine Hundepfote, und es erscheint kein Hinweis auf ersetzte Teile

#### Scenario: Hand am Hinterbein
- **WHEN** ein Tier mit der Hand einer Art an einem Hinterbein gespeichert oder geteilt wird
- **THEN** erscheint es wieder mit dieser Hand

### Requirement: Tiere aus der Zeit vor den Haaren
Das System MUST gespeicherte Tiere und Links ohne Angaben zu Haaren und Zunge mit denen der Teile laden, zu denen sie vorher gehörten.

#### Scenario: Älteres Tier
- **WHEN** ein älteres Tier einen Löwenkopf, ein Ziegenmaul und einen Pferdeschwanz nennt
- **THEN** trägt es Löwenmähne, Ziegenbart, Ziegenzunge und Pferdeschweif, und es erscheint kein Hinweis auf ersetzte Teile

### Requirement: Ersetzte Tiere aufheben
Das System MUST jedes eigene, so nicht gespeicherte Tier aufheben, das durch ein anderes ersetzt wird, auf jedem Weg und auch über das Neuladen hinweg. Aufgehoben werden die letzten acht.

#### Scenario: Tausch hin und zurück
- **WHEN** nach dem Ersetzen das neue Tier umgebaut und dann „Zurückholen“ gedrückt wird
- **THEN** erscheint das frühere Tier, das umgebaute wird aufgehoben, und erneutes „Zurückholen“ tauscht beide wieder

#### Scenario: Mehrere ersetzte Tiere
- **WHEN** Tier A ersetzt, das nächste zu Tier B umgebaut und dieses ebenfalls ersetzt wird
- **THEN** holt der Hinweis Tier B zurück, und A steht in „Meine Tiere“ unter „Zuletzt ersetzt oder gelöscht“

#### Scenario: Hinweis geschlossen
- **WHEN** der Hinweis geschlossen wird oder verblasst
- **THEN** bleibt das Tier in „Meine Tiere“ und im Menü „Modus“ erreichbar, auch nach dem Neuladen, und der Hinweis erscheint erst nach dem nächsten Ersetzen wieder

#### Scenario: Neuladen mitten im Umbau
- **WHEN** die Seite neu geladen wird, bevor ein zurückgeholtes Tier fertig berechnet ist
- **THEN** erscheint dieses Tier, und keines ist verloren

#### Scenario: Letztes Tier lässt sich nicht darstellen
- **WHEN** die Berechnung des zuletzt gebauten Tieres beim Start scheitert
- **THEN** erscheint der Elefant, und das Tier lässt sich für einen neuen Versuch zurückholen

### Requirement: Bilder der eigenen Tiere
Das System MUST in „Meine Tiere“ zu jedem gespeicherten und jedem zuletzt ersetzten oder gelöschten Tier ein kleines Bild zeigen, ohne die Hauptansicht spürbar anzuhalten.

#### Scenario: Erstes Öffnen
- **WHEN** „Meine Tiere“ mit vielen Tieren geöffnet wird
- **THEN** entstehen nacheinander nur die Bilder der sichtbaren Einträge, und bis dahin steht dort das Symbol der Art ihres Kopfes

#### Scenario: Erneutes Öffnen
- **WHEN** die Liste danach wieder geöffnet wird, auch nach dem Neuladen
- **THEN** sind die Bilder sofort da, solange dieselbe Version des Spiels läuft

#### Scenario: Platz für Tiere
- **WHEN** Bilder zwischengespeichert werden
- **THEN** belegen sie keinen Platz im Speicher der Tiere, und ohne Datenbank des Browsers bleiben sie nur bis zum Schließen der Seite

#### Scenario: Nicht darstellbar
- **WHEN** ein Bild nicht gezeichnet werden kann
- **THEN** bleibt das Symbol stehen, und alles andere funktioniert
