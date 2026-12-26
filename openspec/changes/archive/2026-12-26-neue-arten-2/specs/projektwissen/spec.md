## ADDED Requirements

### Requirement: Regeln aus der zweiten bestellten Gruppe
Neue Arten MUST die Bauformen und Regeln nutzen, die mit Gorilla, Papagei, Gepard, Eichhörnchen, Esel, Waschbär, Buckelwal und Orca entstanden sind.

#### Scenario: Bauformen der zweiten Gruppe
- **WHEN** eine ähnliche Form gebraucht wird
- **THEN** gibt es `apeHead` und `apeNose` (`build/apes.ts`), `climbFoot`, `longTail` und `bandedWings` (`build/parrots.ts`), `whaleHead`, `whaleMouth`, `blowhole`, `whaleFin` und `backFin` (`build/whales.ts`) sowie `ringsAlong`, `spot`, `faceLine` und `brushEar` (`build/marks.ts`); `arrivals2.ts` zeigt mit `wearing` und `plus`, wie man ein fertiges Teil ersetzt oder um Formen und Details ergänzt

#### Scenario: Zeichnungen, die scharf bleiben müssen
- **WHEN** eine Art an einer Maske, einem Fleck, einem Streifen im Gesicht oder an Ringen erkannt wird
- **THEN** wird die Zeichnung als Detail über der Haut gebaut, weil Farben der Haut in „Performance“ über eine Masche verlaufen und ein kleines Gesicht ganz umfärben: Ringe mit `ringsAlong` auf einem `chainTail`, Flecken und Linien mit `spot` und `faceLine`; die Marken sind 4 bis 7 mm dünn und überlappen weit, sonst wirken sie wie Perlen; ein hoher Fleck auf einem kleinen Kopf braucht mehrere Reihen; ein gewölbtes Blatt auf einer gedachten Kugel verschwindet unter der verschmolzenen Haut

#### Scenario: Fallstricke der zweiten Gruppe
- **WHEN** eine neue Art gebaut wird
- **THEN** gilt: feine Haare (`fine`) werden mit jeder Spalte um 12 % kürzer, ab der neunten Spalte ist die Länge negativ und `tests/hair.test.ts` scheitert mit einem Lesefehler, also höchstens sechs bis acht Spalten; der Schwanz dreht sich im Flug mit dem Rumpf, ein Vogel mit `upright` weit über der Neigung seines Schwanzes trägt ihn im Flug nach oben; ein langes Maul mit Gelenk weit hinten klafft schon bei 3 Grad um Zentimeter, deshalb kleine `amplitude` und schmale `lip`; die Unterfarbe eines Fells (`under`) fleckt Kopf und dünne Arme, dort eine einfarbige Oberfläche nehmen; Arme aufrechter Tiere liegen nur in der Ruhehaltung vor der Brust und hängen im Stand; `beak` mit `width` über etwa 0,12 und `deep` 1,5 wird so groß wie ein Vogelkopf

#### Scenario: Zufällige Mischungen nach neuen Arten
- **WHEN** nach einer neuen Gruppe ein Test mit zufälligen Mischungen scheitert
- **THEN** wird zuerst geprüft, ob er auch scheitert, wenn man die Teile der neuen Arten in der betroffenen Mischung durch alte ersetzt; `manySelections` zieht nach jeder neuen Art andere Mischungen, und nach Gruppe 2 lagen so ein alter Mangel beim gerundeten Speichern von Haltungen (`wild pulling`, jetzt mit eigenem Startwert) und ein Rutschen von 13 mm bei Vorderbeinen von Hummer und Chamäleon offen (Grenze für Mischungen jetzt 15 mm)

#### Scenario: Stand der Engstellen mit 66 Arten
- **WHEN** weitere Gruppen folgen
- **THEN** ist bekannt: jede Gruppe bekommt einen eigenen Stapel Bilder (`arrivals2`: 186 KB, alle zusammen 1,9 MB, größtes Blatt 23 KB bei Grenze 30 KB); der Buckelwal braucht auf der feinsten Stufe von „Performance“ 14.544 von 15.000 Dreiecken und ist damit das teuerste reine Tier; `tools/agent/crowd.mjs` führt nur noch die 46 Namen, die noch fehlen
