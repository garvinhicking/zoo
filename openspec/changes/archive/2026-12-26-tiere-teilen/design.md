# Design

## Context

`writeAnimal` und `readAnimal` beschreiben ein Tier unabhängig vom Speicher. `src/share/` erzeugt bereits Base32 und QR-Codes für Messwerte. `#modelle` nutzt den Teil nach `#` für die Übersicht.

## Goals / Non-Goals

**Goals:** kurze Links, die dauerhaft lesbar bleiben; gut lesbare QR-Codes; kein Verlust des eigenen Tieres.

**Non-Goals:** Kurzlinks über einen Server, Teilen mehrerer Tiere, Umgebung und Bewegungsart, QR-Codes in der Anwendung scannen.

## Decisions

### 1. Aufbau des Links
`<Adresse>#tier<Version>-<Base32>`. Base32 hat nur Großbuchstaben und Ziffern: Der QR-Code speichert sie kompakt als eigenes Segment, und Messenger kodieren sie nicht um. Kleinschreibung, `%2D` und angehängte Zeichen werden geduldet.

### 2. Inhalt
Abschnitte aus Nummer, Länge und Inhalt (Teile, entfernt, Größen, Haltung, Name), danach CRC-16. Unbekannte Abschnitte überspringt der Leser. Die Teile bestehen aus Anzahl der Stellen, häufigster Art, Maske der Abweichungen und deren Arten. Die Anzahl zeigt, welche Stellen es beim Erzeugen gab. So füllt `readAnimal` später hinzugekommene Stellen nach seinen Regeln statt mit der häufigsten Art.

### 3. Feste Nummern
`SPECIES_CODES` und `SLOT_CODES` sind eigene Tabellen und hängen nicht von der Reihenfolge der Listen ab. TypeScript verlangt für jede neue Art eine Nummer. Ein Test hält die vergebenen Nummern fest.

### 4. Prüfung
Länge, Prüfsumme und Aufbau werden streng geprüft, danach läuft alles durch `readAnimal`. Namen werden gekürzt, von Steuerzeichen befreit und nur als Text eingesetzt. Zugangsdaten einer Adresse werden nicht weitergegeben.

### 5. Öffnen
Der Tier-Anteil verschwindet sofort aus der Adresse, und das Tier wird als aktuelles gemerkt. Neuladen zeigt deshalb den letzten Stand. Das eigene Tier liegt als `zoo.replaced` im Speicher. Ein unverändert empfangenes Tier verdrängt es nicht. Lässt sich ein empfangenes Tier nicht berechnen, kommt das eigene zurück.

### 6. Bedienung
Teilen steht in „Meine Tiere“, weil neben den sechs runden Knöpfen im niedrigen Querformat kein Platz ist. Jedes Quadrat des QR-Codes ist eine ganze Zahl von Bildpunkten groß.

## Risks / Trade-offs

- [Alte Version im Zwischenspeicher öffnet neuen Link] → unbekannte Abschnitte werden übersprungen, unbekannte Arten ersetzt und gemeldet
- [Links über lokale Adressen funktionieren nur dort] → Hinweis bei `localhost`
- [Sehr lange Adresse passt in keinen QR-Code] → Meldung, der Link bleibt
