# Proposal

## Why

Die 3D-Darstellung rechnet ununterbrochen, auch wenn man das Tier nur betrachten möchte. Eine Pause soll Akku und GPU schonen und das Tier zugleich in einem eigenen Stil zeigen: als flaches Profilbild wie in einem Bilderbuch.

## What Changes

- Neben „Stehend“ und „Gehend“ gibt es „Pause“
- Die Kamera schwenkt in die Seitenansicht, danach geht das Bild in eine flache 2D-Illustration ohne Bewegung über
- Während der Pause steht die 3D-Darstellung vollständig still
- Mit „Stehend“, „Gehend“ oder der Wahl eines Körperteils geht es in 3D an der vorherigen Kameraposition weiter

Nicht enthalten: Speichern oder Teilen des Bildes, andere Blickwinkel in der Pause.

## Capabilities

### New Capabilities

Keine.

### Modified Capabilities
- `tieranimation`: neue Anforderungen für die Pause mit 2D-Profilbild

## Impact

- Neuer Software-Zeichner ohne WebGL, der die vorhandene Körperberechnung nutzt
- Bedienleiste, Bildschleife und Kamera der Anwendung
- Keine neuen Abhängigkeiten
