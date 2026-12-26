# zoo

A pet project.

3D-Browserspiel, in dem man Tiere aus Körperteilen verschiedener Arten zusammensetzt. Zur Wahl stehen 50 Arten, von Elefant und Mensch über Dinosaurier bis zu Drache und Hummer. Körperteile lassen sich einzeln tauschen, entfernen und in der Größe ändern, Gelenke verschieben. Die Tiere bewegen sich in verschiedenen Umgebungen, lassen sich im Browser speichern und per Link oder QR-Code teilen.

Spielen: <https://garvinhicking.github.io/zoo/>

Geplant und entwickelt wird mit [OpenSpec](https://github.com/Fission-AI/OpenSpec), siehe `openspec/`.

## Starten

Benötigt Node.js ab Version 22.12.

```bash
npm install
npm run dev        # Entwicklung, Port 5173
npm run build      # Fertige Dateien nach dist/
npm run preview    # Gebauten Stand ausliefern, Port 4173
```

## Tests

```bash
npm test           # Schnelle Tests ohne Browser
npm run typecheck
npm run test:shader # Vergleicht Shader und Referenz, benötigt Chromium
npm run smoke      # Browser-Test, benötigt Chromium (Pfad über CHROMIUM_PATH)
```

## Auf Tablet oder Smartphone öffnen

Für ältere Geräte immer den gebauten Stand verwenden, nicht `npm run dev`:

```bash
npm run build && npm run preview
```

Läuft das Projekt in einer Docker-Sandbox, muss der Port auf dem Host für das Heimnetz freigegeben werden (`<sandbox-name>` ersetzen):

```bash
sbx port publish <sandbox-name> 0.0.0.0:4173:4173/tcp
```

Danach auf dem Gerät `http://<IP-des-Rechners>:4173/` öffnen. Der Gerätetest liegt unter `http://<IP-des-Rechners>:4173/probe.html` und zeigt, welche 3D-Funktionen der Browser unterstützt.

Gerätetest und Geschwindigkeitstest zeigen ihr Ergebnis auch als QR-Code. Der gescannte Text beginnt mit `ZOO1` und wird so wieder lesbar:

```bash
npm run decode -- ZOO1...
```

Freigabe wieder aufheben:

```bash
sbx port unpublish <sandbox-name> 0.0.0.0:4173:4173/tcp
```
