# Design

## Context

Ein Tier ist durch `Selection` und `Shaping` vollständig beschrieben. Einstellungen liegen schon im `localStorage`. Spätere Changes ergänzen Körperstellen, Umgebung, Bewegungsart, Gelenkhaltung und Gewichte.

## Goals / Non-Goals

**Goals:** Ein Format, das ältere und neuere Daten verträgt; kein stiller Datenverlust; Bedienung mit einem Finger.

**Non-Goals:** Weitergabe, Konten, Abgleich zwischen Geräten, Vorschaubilder.

## Decisions

### 1. Format
`zoo.animals` enthält `{ version, animals: [{ name, savedAt, animal }] }`, `zoo.current` enthält `{ name, animal }`. Ein `animal` ist `{ version, parts, removed, sizes, stance? }`. Neue Angaben kommen als optionale Felder dazu und erhöhen die Version nicht. Die Version steigt nur, wenn alter Code die Daten falsch verstehen würde; solche Tiere zeigt alter Code als nicht lesbar an und behält sie.

### 2. Nachsichtig lesen
`readAnimal` prüft jedes Feld einzeln. Eine unbekannte oder fehlende Art wird durch die häufigste bekannte Art des Tieres ersetzt, Größen werden begrenzt, Unbekanntes ignoriert. Ohne eine einzige bekannte Art gilt das Tier als nicht lesbar. Umbenennen und Löschen arbeiten auf den Rohdaten und erhalten unbekannte Felder.

### 3. Name als Schlüssel
Namen sind ohne Beachtung der Großschreibung eindeutig, eine Kennung entfällt. Speichern unter vorhandenem Namen überschreibt, der Knopf heißt dann „Überschreiben“.

### 4. Rückgängig statt Nachfrage
Löschen und Überschreiben wirken sofort und bieten „Rückgängig“ an. Das ist auf dem Tablet schneller als ein Dialog.

### 5. Schreiben
Vor jeder Änderung wird die Liste neu gelesen, damit ein zweiter Tab nichts verliert. Eine beschädigte Liste wird vor dem Überschreiben nach `zoo.animals.damaged` kopiert, eine Liste mit neuerer Version nie überschrieben. Das aktuelle Tier wird erst nach erfolgreicher Berechnung gemerkt, damit ein Fehler nicht jeden Start verhindert.

## Risks / Trade-offs

- [Browser löschen Webseitendaten, Safari nach sieben Tagen ohne Besuch] → als offener Punkt vermerkt, Abhilfe bringt `tiere-teilen`
- [Laden ersetzt ein ungespeichertes Tier] → wie bisher bei der Tierliste
