## MODIFIED Requirements

### Requirement: Letztes Tier wiederherstellen
Das System MUST beim Start das zuletzt fertig gebaute Tier zeigen, auch wenn es nicht unter einem Namen gespeichert wurde. Ein Link mit einem geteilten Tier hat Vorrang.

#### Scenario: Neu laden
- **WHEN** ein Teil getauscht wurde, das neue Tier zu sehen ist und die Anwendung neu geladen wird
- **THEN** erscheint wieder dieses Tier
