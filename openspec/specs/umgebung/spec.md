# umgebung Specification

## Purpose

Umgibt das Tier mit wählbaren Orten, Tageszeiten und Himmeln, ohne ihm die Schau zu stehlen oder schwache Geräte zu überlasten.

## Requirements

### Requirement: Ort wählen
Das System MUST die Orte Wiese, Steppe, Wüste, Auf Steinen, Auf den Bergen, Auf dem Wasser, Unter Wasser, Stadt, Stall, Wohnung und Einfarbig anbieten.

#### Scenario: Ort wechseln
- **WHEN** ein Ort gewählt wird
- **THEN** steht das Tier sofort dort, und Tier, Bewegung und Kameraansicht bleiben erhalten

#### Scenario: Einfarbig
- **WHEN** „Einfarbig“ gewählt ist
- **THEN** lässt sich die Farbe über fertige Farbtöne oder einen Farbwähler bestimmen, und außer dem Tier ist nur sein Schatten zu sehen

#### Scenario: Gehen
- **WHEN** das Tier geht
- **THEN** zieht die Landschaft ohne Lücke an ihm vorbei

#### Scenario: Freie Sicht
- **WHEN** Haus, Baum, Möbelstück oder Wand zwischen Kamera und Tier geraten
- **THEN** weichen sie, sodass das Tier zu sehen ist

### Requirement: Tageszeit wählen
Das System MUST Morgendämmerung, Tag, Abenddämmerung und Nacht mit eigenem Himmel und Licht anbieten.

#### Scenario: Nacht
- **WHEN** „Nacht“ gewählt ist
- **THEN** ist die Landschaft deutlich dunkler, Lampen und Fenster leuchten, und das Tier hebt sich weiter vom Hintergrund ab

### Requirement: Himmel wählen
Das System MUST Wolken (keine, wenige, viele), Wetter (trocken, Blätter, Regen, Schnee) und Himmelskörper (je nach Zeit, Sonne, Mond, Mars, Atompilz, nichts) unabhängig voneinander anbieten.

#### Scenario: Kombinieren
- **WHEN** Mars, viele Wolken und Schnee zugleich gewählt sind
- **THEN** ist alles gemeinsam zu sehen und der Schnee liegt auch auf der Landschaft

#### Scenario: Je nach Zeit
- **WHEN** als Himmelskörper „Je nach Zeit“ gewählt ist
- **THEN** steht nachts der Mond am Himmel, sonst die Sonne

#### Scenario: Stall und Wohnung
- **WHEN** das Tier in einem Raum steht
- **THEN** sind Himmel und Niederschlag nur durch die Fenster zu sehen und ein Hinweis erklärt das

#### Scenario: Ort ohne Himmel
- **WHEN** „Unter Wasser“ oder „Einfarbig“ gewählt ist
- **THEN** fehlen die Angaben zum Himmel, ein Hinweis nennt den Grund, und nach einem Ortswechsel gelten sie wieder

### Requirement: Umgebung bedienen
Das System MUST alle Angaben über einen eigenen Knopf „Umgebung“ anbieten und jede Wahl sofort zeigen.

#### Scenario: Touch
- **WHEN** die Umgebung per Touch gewählt wird
- **THEN** ist jede Schaltfläche mindestens 44 × 44 CSS-Pixel groß und die Fläche ohne seitliches Scrollen bedienbar

#### Scenario: Hochformat
- **WHEN** die Fläche auf einem Handy oder Tablet im Hochformat geöffnet ist
- **THEN** liegt sie am unteren Rand, und das ganze Tier rückt in den freien Platz darüber

#### Scenario: Neu laden
- **WHEN** die Anwendung neu geladen wird
- **THEN** gilt die zuletzt gewählte Umgebung; unbekannte oder beschädigte Angaben werden einzeln durch die Grundeinstellung ersetzt

#### Scenario: Gespeichertes Tier laden
- **WHEN** ein gespeichertes oder ganzes Tier gewählt wird
- **THEN** bleibt die Umgebung unverändert

### Requirement: Kosten der Umgebung
Das System MUST Umgebungen im Browser berechnen und ihre Kosten begrenzen.

#### Scenario: Budget in „Performance“
- **WHEN** eine beliebige Umgebung im Modus „Performance“ gezeigt wird
- **THEN** kostet sie höchstens vier Draw Calls und 6.000 Dreiecke zusätzlich zum Tier

#### Scenario: High Quality
- **WHEN** der Modus „High Quality“ aktiv ist
- **THEN** zeigt die Landschaft mehr Einzelheiten und das Tier wirft einen echten Schatten auf sie

#### Scenario: Ressourcen
- **WHEN** die Umgebung gewechselt wird
- **THEN** wird der Speicher der vorherigen freigegeben

#### Scenario: Ohne Downloads
- **WHEN** eine Umgebung gewählt wird
- **THEN** wird dafür nichts aus dem Netz geladen
