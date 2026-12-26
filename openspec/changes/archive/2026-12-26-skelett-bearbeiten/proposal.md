# Skelett bearbeiten

## Why

Der Nutzer möchte Gelenke selbst verschieben und festlegen, wie schwer Körperteile sind. Das Tier soll sich danach physikalisch passend bewegen.

## What Changes

- Modus „Skelett“ mit sichtbaren Knochen und Griffen über dem halb zurücktretenden Tier. Griffe lassen sich per Maus, Touch und Pfeiltasten ziehen, der Rest folgt mit inverser Kinematik. Kamera drehen und zoomen geht daneben weiter.
- Die Haltung ist die neue Ruhehaltung in allen Bewegungsarten. Tragende Füße bleiben ohne Rutschen auf dem Boden, Grenzen verhindern Verschlingungen.
- Jeder Griff zeigt das Gewicht seines Körperteils von federleicht bis bleischwer. Es wirkt auf Hängen, Nachschwingen, Neigung, Tempo und Schritt.
- Rückgängig, Zurücksetzen je Punkt und ganz, Ausprobieren der Bewegung ohne den Modus zu verlassen.
- Haltung und Gewichte gehören zum Tier: Sie werden gespeichert, im Link übertragen und überstehen den Tausch von Teilen.
- Geprüft: Der Ellenbogen des Hundes taucht im Gehen nicht mehr in die Bauchhaut ein.
- Neues Messwerkzeug `tools/agent/bars.mjs` für die Leisten am unteren Rand.

## Capabilities

### New Capabilities
- `skelett-bearbeiten`: Gelenke verschieben und Gewichte setzen.

### Modified Capabilities
- `tierprofile`: Haltung und Gewichte werden mitgespeichert.
- `tiere-teilen`: Haltung und Gewichte stehen im Link.
- `projektwissen`: Architektur, Regeln für Haltung und Gewicht, neues Werkzeug.

## Impact

`src/catalog/pose.ts`, `src/animation/`, `src/skeleton/`, `src/view/`, `src/render/stage.ts`, `src/app/`, `src/save/animal.ts`, `src/share/animalLink.ts`, Tests, `tools/agent/`. Die Haut wird nicht neu berechnet, Shader und Bilder der Teileauswahl bleiben unverändert.
