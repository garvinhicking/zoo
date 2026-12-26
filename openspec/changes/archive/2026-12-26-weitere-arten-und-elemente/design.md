# Design

## Auswahl

Gewählt wurden Arten, die sich im Umriss deutlich unterscheiden und Teile mitbringen, die an jedem anderen Tier sofort auffallen. Verworfen: Fledermaus (Flughaut gibt es beim Drachen), Krake (mehr als vier Arme), Seepferdchen (aufrechte Haltung ohne Beine wäre eine neue Körperhaltung), Biene (Schmetterling ist auffälliger). Hummer statt Krabbe, weil er von der Seite erkennbar ist.

## Dünne Beine

Das Raster zeigt in „Performance“ nichts unter etwa 24 cm Dicke. `LegEnd.slim` zeichnet deshalb alles unterhalb der Hüfte als geschlossene Details. Fremde Füße werden dort ebenfalls zu Details: Kapseln zu Gliedabschnitten, runde Säulenfüße zu einem Zylinder mit flacher Sohle, Nägel rücken auf den Rand.

## Gebogener Hals

`HeadDef.neckCurve` nennt die Abweichung von der Geraden an drei Stellen. Die beiden Halsknochen bleiben, jeder trägt zwei Kapseln. Mähnen folgen den Kapseln statt der Geraden.

## Augen auf Stielen

`EyeDef.stalk` setzt eine Kapsel zwischen Kopfhaut und Augapfel. Kegelaugen sind dieselbe Form mit breitem Fuß.

## Stacheln als Haar

Das Stachelkleid nutzt den Haarwuchs. So passt es ohne eigene Logik auf jeden Körper, und das Budget regelt sich selbst.

## Mäuler ohne Kiefer

Insekten und Krebse bekommen Taster statt Lippen. Ohne Kiefer fehlt das Zungenbett, `canCarry` bietet dort keine Zunge an; ein Bart wächst unter dem Maul.

## Schmetterlingsflügel

Farbzellen und Adern liegen nebeneinander in einer Fläche, damit nichts flimmert. Gefaltet stehen die Flügel höher, als sie gebaut sind; `WingFold.tall` lässt Kamera und Übersicht die gefaltete Haltung messen.

## Budget und Zeit

Alle acht Arten liegen unter 10.700 Dreiecken und rechnen in „Performance“ 9 bis 33 ms in der Sandbox, der Elefant 49 ms.
