## Decisions

- **CSS zuerst:** `touch-action: pan-x pan-y` an `html` und `body` verhindert beide Arten von Zoom und lässt Wischen zu; `user-select: none` am `body` mit Ausnahme der Felder.
- **Skript nur für den Rest:** Safari zoomt über `gesturestart`, Bilder öffnen Menüs oder lassen sich ziehen. Tastatur und Fokus bleiben unberührt.
- **Zugänglichkeit:** Wer größere Schrift braucht, stellt sie im Browser oder System ein; Zoom über die Tastatur (Strg und Plus) geht weiter.
