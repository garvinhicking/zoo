## ADDED Requirements

### Requirement: Punkte für Haare und Zunge
Das System MUST für jede Haarstelle und die Zunge einen eigenen Punkt bieten, auch wenn das Merkmal gerade fehlt, ohne die Gesamtansicht zu überladen.

#### Scenario: Gesamtansicht
- **WHEN** das ganze Tier zu sehen und nichts ausgewählt ist
- **THEN** sind diese Punkte ausgeblendet

#### Scenario: Nahansicht
- **WHEN** eine Körperstelle gewählt oder die Kamera deutlich herangezoomt ist
- **THEN** erscheinen sie und weichen anderen Punkten aus

#### Scenario: Kurzer Weg
- **WHEN** eine Körperstelle gewählt ist
- **THEN** führen Schaltflächen neben ihrem Namen zu benachbarten Stellen, zum Beispiel vom Kopf zu Kopfhaaren und Augenbrauen, und ein Plus kennzeichnet, was noch fehlt

#### Scenario: Teileliste
- **WHEN** die Teileliste geöffnet ist
- **THEN** stehen diese Stellen in einem eigenen Abschnitt „Haare und Zunge“
