# Proposal

## Why

Zoo soll ein 3D-Spiel werden, in dem man Tiere wie in einem Klappbuch aus Körperteilen verschiedener Arten zusammensetzt. Bevor viele Arten und Funktionen dazukommen, muss ein kleiner Prototyp zeigen, dass der nahtlose Teiletausch funktioniert und auf dem vorhandenen Fire-Tablet (Fire HD 10 von 2021) flüssig genug läuft.

## What Changes

- Browser-Anwendung mit einem Elefanten als Basistier
- Zehn Körperstellen lassen sich einzeln zwischen Elefant und Hund tauschen; die Übergänge verschmelzen
- Körperstellen sind per Maus oder Touch wählbar, glühen und werden von der Kamera herangezoomt; ein grüner OK-Button führt zurück zur Gesamtansicht
- Drehbare 3D-Kamera
- Zwei Animationen: stehend und gehend
- Zwei Render-Modi: „High Quality“ (iPhone, macOS) und „Performance“ (Fire-Tablet), dazu ein Detail-Slider
- Eingebauter Geschwindigkeitstest, der beide Modi vergleichbar misst
- Vollbild-Modus, ausblendbare Punkte und eine Feenstaub-Animation während des Umbaus
- Zentraler Merkmalskatalog als Spec, zunächst mit Elefant und Hund

Nicht enthalten, jeweils als eigener späterer Change: Teile entfernen, Längen- und Breiten-Slider, Speichern und Laden, weitere Arten, Haare, Flügel, separate Hände und Füße, Arme und Zweibeiner, Hintergründe, Tageszeit und Himmel, Skelett-Bearbeitung mit IK und Gewichten, weitere Animationen.

## Capabilities

### New Capabilities
- `merkmalskatalog`: Zentrale Liste aller Arten, Körperstellen, Merkmale und Bewegungseigenschaften
- `tierbaukasten`: Zusammensetzen eines Tieres und nahtloser Tausch einzelner Körperteile
- `kamera-und-auswahl`: Auswahl von Körperstellen, Kamerazoom, Drehen und Rückkehr zur Gesamtansicht
- `tieranimation`: Wählbare Bewegungsarten passend zu den verbauten Körperteilen
- `render-modi`: Qualitätsmodi, Detailgrad und Geschwindigkeitstest

### Modified Capabilities

Keine.

## Impact

- Neues Projekt: bisher existiert kein Anwendungscode
- Neue Abhängigkeiten: TypeScript, Three.js, Vite, Vitest
- Läuft vollständig im Browser, ohne Server-Backend
- Keine externen Modelle oder Texturen nötig
