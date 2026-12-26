# Ursprungsanforderungen des Nutzers

Wortlaut vom 25.12.2026, nur leicht gekürzt. Stand der Umsetzung: `openspec list` (offen) und `openspec list --specs` (gültig).

- Tier-Kombinations-Spiel als skelettbasierte 3D-Simulation. Körperteile austauschbar wie in einem Klappbuch: vier Beine einzeln, Schwanz, Rüssel/Nase, Augen, Augenbrauen, Ohren, Schnauze/Mund, Kopfhaare, Gesichtshaare, Zunge, Armhaare, Beinhaare, Bauchhaare, Po-Form, Po-Haare, Schwanzhaare, Nasenhorn, mit/ohne Flügel, Brustform, Bauchform, Füße für jedes Bein, Hände für jedes Bein.
- Jede Körperstelle hat einen Node, wählbar per Maus oder Touch; er glüht, die Kamera zoomt heran, das Teil kann geändert oder entfernt werden (Tiere mit drei Beinen, ohne Schwanz). Vorderbeine können zu Armen werden; an den Arm-Nodes wird gesteuert, ob das Tier auf 2 oder 4 Füßen steht.
- Alle denkbaren Gliedmaßen und Besonderheiten, abgeleitet aus einem Index aller Tierarten, zentral als OpenSpec-Dokument (Spec `merkmalskatalog`). Auch Dinosaurier, Fabelwesen, Fische, Vögel, alle Vier- und Zweibeiner, Menschen.
- Gliedmaßen per Slider länger/kürzer und breiter/schmaler, jeder Endpunkt einzeln.
- Abwählen mit grünem „OK“, Kamera zeigt wieder das ganze Tier. Es bewegt sich leicht im Stand, passend zum Teil: Flügel flattern, Augen blinzeln, Rüssel schlackern.
- Stil photorealistisch, gut aufgelöste Texturen, Übergänge gemorpht.
- Kamera drehbar. Tiere speichern und als Profil laden.
- Hintergründe: einfarbig (Farbwähler), Wiese, Wüste, Steppe, Stadt, Stall, Wohnung, auf dem Wasser, unter Wasser, auf Steinen, auf den Bergen. Die Füße stehen passend auf dem Untergrund.
- Tageszeit: Tag, Nacht, Abenddämmerung, Morgendämmerung.
- Himmel: viele, wenige, keine Wolken, mit Blättern, Regen, Schneeflocken, Sonne, Mond, Mars, Atompilz. Landschaftsdetails grob animiert und eher comichaft.
- Modus „Skelett bearbeiten“: Gelenke mit inverser Kinematik verschieben. Nodes mit „Gewicht“ versehen, damit sie sich in der Animation physikalisch passend verhalten.
- Bewegungs-Presets: normal, langsam, stehend, trabend, galoppierend, rasend schnell, springend, stolpernd, rollend, fallend, fliegend, schwebend, schwimmend, tauchend.
- Gut bedienbar auf dem Fire-Tablet, Level-of-Detail-Slider. Browser, Three.js, WASM erlaubt. Nur Open-Source-Komponenten.
- Zu jedem Change schnelle Unit-/Funktionstests, möglichst algorithmisch mit Fixtures, so wenige UI- und visuelle Tests wie möglich.
- Nachträglich: squishy Haut mit Muskeln, Pause als flaches 2D-Profilbild, Vollbild, Punkte ausblendbar, Feenstaub beim Umbau, QR-Code für Messwerte, Build-Nummer mit Uhrzeit, wenige markante Zähne je Art plus grobe Zahnreihe.
- Zusatz vom 26.12.2026: Sind alle Aufgaben erledigt, gern an zusätzlichen Tierelementen weiterarbeiten.
- Zusatz vom 26.12.2026: Übersichtsseite mit allen Modellen in der Seitenansicht, sortiert von „am besten aussehend“ zu „am schlechtesten aussehend“ (am wenigsten realistisch). Echtes Rendering für genau einen Frame, keine statischen Screenshots. Die Modelle werden nacheinander gerendert, bis dahin steht dort ein Platzhalter mit dem Namen. Die schlechtesten 10 Modelle gehen an Fable zur Optimierung.
- Präzisierung vom 26.12.2026: Die Übersichtsseite kommt direkt als nächstes, zunächst alphabetisch sortiert, mit Dropdown für die Reihenfolge: nach Gattung, alphabetisch, nach Erstellungsdatum und später „nach Qualität“. Qualitätsrangfolge und Optimierung durch Fable bleiben auf Platz 7.
- Zusatz vom 26.12.2026: Jedes Tier soll per QR-Code mit anderen teilbar sein. Das Modell wird per URI übertragen und daraus geladen. Grundlage ist die gerade aufgerufene URL. Platz 4 im Backlog.
- Zusatz vom 26.12.2026: In der scrollbaren Auswahl der Körperteile bei gewähltem Node ist oberhalb jeder Box das jeweilige Tiersymbolbild sichtbar. In der Box selbst ist das zugehörige Körperteil des jeweiligen Tieres als statisches Bild abgebildet.
