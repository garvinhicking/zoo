# Spec Delta

## ADDED Requirements

### Requirement: Auswahl aus vielen Arten
Das System MUST alle Arten nach Gruppen geordnet für ganze Tiere und je Körperstelle zur Wahl stellen.

#### Scenario: Ganzes Tier
- **WHEN** die Tierliste geöffnet und eine Art angetippt wird
- **THEN** erscheint dieses Tier mit allen natürlichen Teilen in seiner natürlichen Haltung

#### Scenario: Einzelnes Teil
- **WHEN** eine Körperstelle gewählt ist
- **THEN** lassen sich alle Arten seitlich durchblättern und die gewählte Art ist sichtbar markiert

### Requirement: Fell- und Hautmuster
Das System MUST Streifen, Flecken und Netzmuster der Arten auf jeder Detailstufe scharf darstellen.

#### Scenario: Zebra im Modus Performance
- **WHEN** ein Zebra auf der niedrigsten Detailstufe gezeigt wird
- **THEN** sind seine Streifen klar begrenzt
