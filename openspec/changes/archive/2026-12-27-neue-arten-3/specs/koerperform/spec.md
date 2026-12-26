## ADDED Requirements

### Requirement: Arten der dritten bestellten Gruppe
Das System MUST Robbe, Faultier, Otter, Roten Panda, Biene, Marienkäfer, Meerschweinchen und Hamster an ihren eigenen Formen erkennbar machen, am schwarzen Umriss von der Seite und am Kopf, in „Performance“ wie in „Hohe Qualität“.

#### Scenario: Robbe
- **WHEN** die Robbe an Land liegt
- **THEN** ist ihr Körper eine Spindel, vorn am dicksten und nach hinten schmal, der Vorderkörper ist aufgerichtet, der runde Kopf hat große dunkle Augen, lange Schnurrhaare und keine Ohrmuscheln, die Vorderflossen sind kurz, und zwei Hinterflossen zeigen nach hinten

#### Scenario: Robbe an Land und im Wasser
- **WHEN** die Robbe sich an Land bewegt oder im Wasser ist
- **THEN** robbt sie an Land auf dem Bauch und schwimmt im Wasser

#### Scenario: Faultier
- **WHEN** das Faultier steht
- **THEN** ist es zottig und graubraun mit grünlichem Schimmer, hat sehr lange Arme, die anderthalbmal so lang sind wie die Beine, drei große gebogene Krallen an jeder Hand, einen runden Kopf fast ohne Hals mit flachem, hellem Gesichtsfeld, breiten dunklen Streifen von den Augen schräg nach außen unten, kleiner dunkler Nase und breitem Lächeln und kaum einen Schwanz; seine Schritte sind ruhiger als die anderer Arten gleicher Größe

#### Scenario: Otter neben dem Erdmännchen und dem Waschbären
- **WHEN** Otter, Erdmännchen und Waschbär nebeneinander stehen
- **THEN** ist der Otter der längste und niedrigste, mit einem dicken Schwanz, der am Ansatz so breit ist wie der Rumpf und flach ausläuft, einem flachen Kopf mit breiter Schnauze und Schnurrhaaren, kleinen Ohren, Schwimmhäuten an den Pfoten und heller Kehle

#### Scenario: Roter Panda
- **WHEN** der Rote Panda steht
- **THEN** ist er rostrot mit schwarzen Beinen und schwarzem Bauch, hat ein weißes Gesicht mit rostroten Tränenstreifen vom Auge zum Mundwinkel, große, weiß gerandete Ohren und einen langen, buschigen, geringelten Schwanz

#### Scenario: Biene
- **WHEN** die Biene steht oder fliegt
- **THEN** hat sie einen gelb und schwarz gestreiften Hinterleib mit scharfen Grenzen und kleinem Stachel, eine pelzige Brust, vier durchsichtig wirkende Flügel, große runde, offene Augen mit Glanzpunkt, rosa Bäckchen und geknickte Fühler; vier Beine tragen, das dritte Paar ist Zierde

#### Scenario: Marienkäfer
- **WHEN** der Marienkäfer steht
- **THEN** ist er eine rote Halbkugel aus zwei Deckflügeln mit schwarzen Punkten und einer Naht in der Mitte, mit einem schwarzen Kopf mit zwei weißen Flecken, kurzen Fühlern und kurzen Beinen

#### Scenario: Marienkäfer fliegt
- **WHEN** der Marienkäfer fliegt
- **THEN** klappen die Deckflügel nach oben und außen auf, und darunter schlagen durchsichtig wirkende Flügel

#### Scenario: Meerschweinchen und Hamster neben der Maus
- **WHEN** Meerschweinchen, Hamster und Maus nebeneinander stehen
- **THEN** ist das Meerschweinchen ein Laib ohne Hals und Schwanz mit großem Kopf, stumpfer Schnauze und Ohren wie Blütenblätter, dreifarbig in Weiß, Orange und Schwarz mit klaren Grenzen; der Hamster ist fast eine Kugel mit dicken weißen Backen neben einem kleinen geschlossenen Maul, kleinen runden Ohren, die vom Kopf abstehen, winzigem Schwanz und rosa Pfötchen, goldbraun mit weißem Bauch; die Maus bleibt an großen Ohren und langem Schwanz erkennbar

### Requirement: Runde Details in beiden Modi
Das System MUST runde, glatte Formen, an denen eine Art erkannt wird, in „Performance“ so rund und scharf begrenzt zeigen wie in „Hohe Qualität“.

#### Scenario: Kuppel, Punkte und Streifen
- **WHEN** Marienkäfer oder Biene in „Performance“ gezeigt werden
- **THEN** ist die Kuppel der Deckflügel rund statt kantig, die Punkte sind rund, und die Streifen des Hinterleibs haben scharfe Grenzen

#### Scenario: An einem anderen Tier
- **WHEN** ein Tier die Flügel des Marienkäfers oder den Schwanz der Biene bekommt
- **THEN** trägt es Deckflügel mit Punkten oder den gestreiften Hinterleib mit

### Requirement: Nasen sitzen auf dem Gesicht
Das System MUST eine Nase auf die Haut des Gesichts setzen, auch wenn das gewählte Maul ihren Ansatz weit außerhalb des gewählten Kopfes vorgibt.

#### Scenario: Maul mit Nase oben auf dem Kopf an einem kleinen Kopf
- **WHEN** ein kleiner Kopf ein Maul bekommt, das seine Nase oben auf einem großen Kopf erwartet, etwa das Walmaul am Hühnerkopf
- **THEN** sitzt die Nase auf der nächsten Haut des Gesichts, und das Netz bleibt ein Stück

#### Scenario: Vorhandene Tiere
- **WHEN** der Ansatz der Nase weniger als 12 cm von der Haut entfernt ist
- **THEN** bleibt er unverändert
