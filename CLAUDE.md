# Zoo

3D-Browserspiel, in dem man Tiere aus Körperteilen verschiedener Arten zusammensetzt. Nicht-kommerzielles Open-Source-Projekt.

## Zuerst lesen

- **Die Specs sind das dauerhafte Gedächtnis.** Mit frischem Kontext zuerst `openspec/specs/projektwissen/spec.md` lesen (Ablauf, Architektur, Regeln, Fallstricke), dann `docs/anforderungen.md`, `docs/backlog.md` (Reihenfolge der offenen Changes) und `openspec list`.
- Jeder Change beginnt mit frischem Kontext. Alles Wichtige steht deshalb vor dem Archivieren in den Specs.

## Arbeitsweise

- Dieses Projekt wird spec-driven mit OpenSpec entwickelt. Jedes Feature läuft über einen Change in `openspec/changes/`, gültige Specs liegen in `openspec/specs/`.
- Einstieg: `openspec list`, `openspec list --specs` oder der Skill `openspec`.
- Arten, Körperteile und Bewegungseigenschaften werden zentral in der Spec `merkmalskatalog` geführt.

## Selbständiges Arbeiten

- Ablauf je Feature: Change vorschlagen, umsetzen, Review, committen, veröffentlichen, archivieren.
- Entscheidungen, die Specs und Anforderungen offenlassen, in `docs/entscheidungen.md` festhalten, Probleme für den Nutzer in `docs/zu-pruefen.md`, jeweils mit Uhrzeit und Build-Nummer.

## Sprache

- Kommunikation, Specs und Dokumentation auf Deutsch, Code und Bezeichner auf Englisch.
- In Specs bleiben die OpenSpec-Schlüsselwörter englisch (`MUST`, `SHALL`, `WHEN`, `THEN`, Abschnittstitel).

## Zeitangaben

- Alle Uhrzeiten und Datumsangaben in der Zeitzone **Europe/Berlin** angeben: in der Anwendung, in Dokumenten und in Antworten, auch bei Zeitpunkten wie Token- oder Limit-Resets.

## Modelle

- **Opus:** Standard für Umsetzung und Einarbeiten von Review-Feedback
- **Sonnet:** analysiert Testergebnisse und führt zum Abschluss jedes Features 1 bis 3 Reviews durch (Bedienbarkeit, Realismus, Performance)
- **Haiku:** führt Tests aus
- **Fable:** nur für schwere oder detaillierte Aufgaben und Recherche

## Tests

- Jeder Change braucht schnelle Unit- oder Funktionstests, möglichst algorithmisch und mit Fixtures.
- So wenige UI- und visuelle Tests wie möglich.

## Ergebnisse von Geräten

- Schickt der Nutzer einen Text, der mit `ZOO1` oder `ZOO0` beginnt, ist das ein gescanntes Testergebnis. Mit `npm run decode -- <Text>` entschlüsseln.

## Git

- Committen ist in diesem Projekt jederzeit ohne Rückfrage erlaubt.
- **Niemals pushen.** Das kann und macht nur der Nutzer.

## Veröffentlichen über `daemon.sh`

- `daemon.sh` läuft auf dem Host des Nutzers und führt dort `/Users/garvin/Code/publish-zoo.sh` aus. Der Nutzer prüft und kontrolliert dieses Skript streng.
- **`daemon.sh` niemals ohne vorherige ausdrückliche Zustimmung des Nutzers anfassen**: nicht ändern, ersetzen, verschieben, löschen oder in den Dateirechten anpassen. Gewünschte Änderungen nur vorschlagen und auf die Freigabe warten.
- `daemon.sh` nicht selbst starten. Das macht der Nutzer auf dem Host.
- Veröffentlicht wird genau der aktuelle Inhalt von `dist/` nach <https://garvinhicking.github.io/zoo/>. Branch und Commit-Stand spielen dafür keine Rolle, `dist/` bleibt von Git ignoriert.
- Sagt der Nutzer „publish“ oder „publish on github“, ist damit dieser Weg gemeint, kein eigenes `git push`. Nach jedem fertig umgesetzten und geprüften Change darf und soll der Agent das auch selbständig auslösen, ohne nachzufragen. Unfertige Zwischenstände nur auf ausdrücklichen Wunsch veröffentlichen. Ablauf:
  1. Änderungen committen, damit die angezeigte Build-Nummer zum Stand passt. Danach `npm run typecheck`, `npm test` und `npm run build` ausführen. Schlägt etwas fehl, nicht veröffentlichen, sondern melden.
  2. `rm -f .daemon/publish.result && mkdir -p .daemon && touch .daemon/publish.request`
  3. Der Daemon prüft alle 2 Sekunden, löscht die Anfrage und startet das Skript. Verschwindet die Anfrage nicht innerhalb von etwa 10 Sekunden, läuft er nicht: Anfrage wieder löschen und den Nutzer bitten, `./daemon.sh` auf dem Host zu starten.
  4. Nach dem Ende steht in `.daemon/publish.result` der Exit-Code, z. B. `exit 0`. Die Ausgabe des Skripts sieht nur der Nutzer in seinem Terminal. Erfolg erst bei `exit 0` melden.
