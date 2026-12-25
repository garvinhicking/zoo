# merkmalskatalog Specification

## Purpose

Führt zentral alle Tierarten mit ihren Körperteilen, Merkmalen und Bewegungseigenschaften. Der Katalog ist die maßgebliche Quelle dafür, was im Spiel wählbar ist.

## Requirements

### Requirement: Körperstellen
Der Katalog MUST jede austauschbare Körperstelle mit einer eindeutigen Kennung führen.

#### Scenario: Körperstellen des Prototyps
- **WHEN** die Körperstellen abgefragt werden
- **THEN** enthält der Katalog mindestens diese vierzehn Einträge:

| Kennung | Körperstelle |
|---|---|
| `legFrontLeft` | Linkes Vorderbein mit Fuß |
| `legFrontRight` | Rechtes Vorderbein mit Fuß |
| `legHindLeft` | Linkes Hinterbein mit Fuß |
| `legHindRight` | Rechtes Hinterbein mit Fuß |
| `tail` | Schwanz |
| `nose` | Rüssel/Nase |
| `mouth` | Schnauze/Mund |
| `eyes` | Augen (Paar) |
| `earLeft` | Linkes Ohr |
| `earRight` | Rechtes Ohr |
| `chest` | Brust |
| `belly` | Bauch |
| `rump` | Po |
| `head` | Kopf mit Hals |

### Requirement: Merkmale des Elefanten
Der Katalog MUST für den Elefanten jede Körperstelle mit Form, Oberfläche und Bewegungseigenschaft beschreiben.

#### Scenario: Elefant vollständig beschrieben
- **WHEN** die Merkmale des Elefanten abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Säulenförmig, runder Fuß mit Nägeln | Graue, faltige Haut | Steif, geringe Beugung |
| Hinterbeine | Säulenförmig, ovaler Fuß mit Nägeln | Graue, faltige Haut | Steif, leichte Kniebeugung |
| Schwanz | Lang, dünn, mit Quaste | Graue Haut, dunkle Quaste | Pendelt langsam |
| Rüssel/Nase | Langer, sich verjüngender Rüssel | Haut mit Querfalten | Schlackert, mehrgliedrig |
| Schnauze/Mund | Kurzer Unterkiefer, zwei Stoßzähne | Haut, Elfenbein | Kaum bewegt |
| Augen | Klein, seitlich | Braun, runde Pupille | Blinzeln selten |
| Ohren | Groß, flach, fächerförmig | Dünne graue Haut | Fächern langsam |
| Brust | Breit und tief | Graue, faltige Haut | Hebt und senkt sich ruhig |
| Bauch | Rund und schwer | Graue, faltige Haut | Schwingt weit nach |
| Po | Breit und rund | Graue, faltige Haut | Wiegt sich beim Gehen |
| Kopf | Hoch, zwei Stirnbeulen, kurzer Hals | Graue, faltige Haut | Nickt ruhig |

### Requirement: Merkmale des Hundes
Der Katalog MUST für den Hund jede Körperstelle mit Form, Oberfläche und Bewegungseigenschaft beschreiben.

#### Scenario: Hund vollständig beschrieben
- **WHEN** die Merkmale des Hundes abgefragt werden
- **THEN** gelten diese Werte:

| Körperstelle | Form | Oberfläche | Bewegung |
|---|---|---|---|
| Vorderbeine | Schlank, Pfote mit vier Zehen | Braunes Kurzfell | Federnd, deutliche Beugung |
| Hinterbeine | Gewinkelt mit Sprunggelenk, Pfote | Braunes Kurzfell | Federnd, starke Beugung |
| Schwanz | Mittellang, leicht gebogen | Braunes Kurzfell | Wedelt schnell |
| Rüssel/Nase | Kurzer Nasenspiegel | Schwarz, feucht glänzend | Schnuppert leicht |
| Schnauze/Mund | Längliche Schnauze mit Lefzen | Braunes Kurzfell, dunkle Lefzen | Hechelt leicht |
| Augen | Mittelgroß, nach vorn gerichtet | Dunkelbraun, runde Pupille | Blinzeln häufiger |
| Ohren | Dreieckig, hängend | Braunes Kurzfell | Zucken, schwingen nach |
| Brust | Schmal und tief | Braunes Kurzfell | Hebt und senkt sich ruhig |
| Bauch | Schlank, nach hinten hochgezogen | Braunes Kurzfell | Schwingt kaum nach |
| Po | Schmal und fest | Braunes Kurzfell | Wiegt sich beim Gehen |
| Kopf | Rund mit flacher Stirn, aufrechter Hals | Braunes Kurzfell | Nickt ruhig |

### Requirement: Übereinstimmung von Katalog und Auswahl
Die im Spiel wählbaren Körperteile MUST vollständig mit dem Katalog übereinstimmen.

#### Scenario: Fehlender Eintrag
- **WHEN** eine Art für eine Körperstelle keinen Eintrag besitzt
- **THEN** schlägt die automatische Katalogprüfung fehl und nennt Art und Körperstelle
