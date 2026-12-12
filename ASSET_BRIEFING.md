# frackwürdig · SVG-Grafiken für die Fotogestaltung

## Auftrag an ChatGPT

Erstelle mit mir die unten beschriebenen SVG-Grafiken für den Postgenerator der Improtheatergruppe **frackwürdig**. Arbeite jeweils an einem Motiv. Wenn ich keines nenne, beginne mit **A · Gerissene Papierkante**. Zeige mir eine Vorschau und liefere die fertigen SVG-Dateien einzeln zum Download. Falls ein Dateidownload nicht möglich ist, gib den vollständigen SVG-Quelltext pro Datei in einem eigenen Codeblock aus. Warte nach jedem Motiv auf mein Feedback.

Die Grafiken werden später in einer Webapp über beliebige Fotos gelegt, gedreht, skaliert oder als Schnittmasken verwendet. Die App erzeugt Posts mit 1080 × 1350 Pixeln. Sie übernimmt das Zusammensetzen, die Schatten und die Platzierung. Liefere nur die einzelnen Grafiken. Beispielfotos, Hintergrundflächen und Beschriftungen gehören ausschließlich in die Vorschau.

## Gestaltungsrichtung

Der Stil heißt „geordnetes Chaos“. Die Fotos sollen wirken, als hätte jemand sie von Hand ausgeschnitten, aufgeklebt oder in ein Album gesteckt. Kleine Unregelmäßigkeiten sind willkommen. Die Silhouetten sollen auch auf einem Handy gut erkennbar sein. Verwende klare Formen und sparsame Details. Vermeide Glanzverläufe, Leuchteffekte und starke 3D-Effekte.

| Farbe | Hexwert | Einsatz |
|---|---|---|
| Frackschwarz | `#292F33` | Typischer Hintergrund der Vorschau, dunkle Details |
| Bauchweiß | `#F4F1EA` | Papier, Rahmen, Fotoecken |
| Schnabelgold | `#F0C151` | Klebeband und kleine Akzente |
| Rostrot | `#E55C2A` | Sparsamer Akzent, falls ausdrücklich gewünscht |

## Lieferumfang

Vier Grundmotive ergeben fünf benötigte Dateien. Vorder- und Rückseite der Büroklammer bitte gemeinsam bearbeiten und prüfen.

| Motiv | Dateiname | Zeichenfläche in px |
|---|---|---|
| A · Gerissene Papierkante | `torn-edge.svg` | 1600 × 100 |
| B · Notizblocklochung | `notebook-tear.svg` | 100 × 100 |
| C · Büroklammer hinten | `paperclip-back.svg` | 120 × 300 |
| C · Büroklammer vorne | `paperclip-front.svg` | 120 × 300 |
| D · Fotoecke | `photo-corner.svg` | 150 × 150 |

Optional folgen zwei zusätzliche Lochungen und zwei Varianten des vorhandenen goldenen Klebebands. Die Webapp erzeugt den gleichmäßigen Fotorand, den Polaroidrahmen, die Briefmarkenperforation, die handgeschnittenen und gekritzelten Kanten sowie die Drehungen selbst.

## Technische Vorgaben für alle Dateien

- Erzeuge echte, editierbare SVG-Vektorgrafiken mit transparentem Hintergrund. Nutze einfache Pfade und solide Füllfarben. Keine eingebetteten Rasterbilder, externen Dateien, Schriften, Skripte oder Filter.
- Setze `xmlns="http://www.w3.org/2000/svg"`, `width`, `height` und eine passende `viewBox` mit Ursprung links oben. Beispiel für die Papierkante: `viewBox="0 0 1600 100"`. Die x-Achse läuft nach rechts, die y-Achse nach unten.
- Verwende direkte Koordinaten im Maßsystem der Zeichenfläche. Besonders bei Schnittmasken sollen die Pfade ohne Gruppen- oder Pfadtransformationen auslesbar sein. Gib Farben und Füllregeln direkt an den jeweiligen Pfaden an.
- Löcher und Zwischenräume müssen transparent bleiben. Prüfe jede Grafik auf einem dunklen und einem farbigen Untergrund. Keine Schlagschatten, Hilfslinien, Texte oder Wasserzeichen in den Lieferdateien.
- Halte die vereinbarten Zeichenflächen und Bezugspunkte ein. Kein automatisches Beschneiden auf sichtbare Pixel. Wenn du von den vorgeschlagenen Maßen abweichen möchtest, besprich das zuerst mit mir.

## A · Gerissene Papierkante

**Datei** `torn-edge.svg` · **Größe** 1600 × 100 px

Gestalte die obere Kante eines abgerissenen Fotoabzugs. Oberhalb der Kante ist die Grafik transparent. Unterhalb beginnt das Papier. Zwischen dem äußeren Abriss und dem Beginn des Fotos ist ein schmaler, unterschiedlich breiter Streifen Bauchweiß sichtbar. Er soll wie freigelegte Papierfasern wirken.

Kombiniere wenige sanfte Richtungswechsel über längere Strecken mit kurzen Einrissen und einzelnen feinen Fasern. Vermeide ein regelmäßiges Sägezahnmuster oder eine gleichmäßige Welle. Die App wird für die anderen Bildseiten unterschiedliche Abschnitte drehen und spiegeln.

### Zwei separat auslesbare Masken

Lege zwei geschlossene SVG-Pfade mit genau diesen IDs an. Beide laufen an ihrer individuellen Oberkante von links nach rechts und schließen sich über die beiden unteren Ecken der Zeichenfläche. Die App liest die jeweiligen `d`-Attribute einzeln aus.

| Pfad-ID | Funktion | Gestaltung |
|---|---|---|
| `outer-edge` | Gesamte Papiersilhouette | Bauchweiß gefüllt. Die Abrisslinie liegt ungefähr zwischen y = 12 und 48. |
| `inner-edge` | Sichtbarer Fotobereich | Mit `fill="none"` und ohne sichtbare Kontur anlegen. Die Linie liegt an jeder Stelle etwa 4 bis 20 px unter der äußeren Abrisslinie. |

Die beiden Abrisslinien dürfen sich nicht kreuzen. Sie sollen verwandt wirken, aber auch kleine unabhängige Abweichungen haben. Die innere Maske muss vollständig in der äußeren liegen. Die Unterkante beider Flächen liegt bei y = 100.

**Vorschau:** Zeige zusätzlich eine zusammengesetzte Probe mit einem farbigen Rechteck als Foto, das durch `inner-edge` beschnitten wird. So kann ich die Breite und Natürlichkeit der freiliegenden Papierfasern beurteilen. In der SVG-Datei selbst bleibt die innere Maske unsichtbar.

## B · Herausgerissene Notizblocklochung

**Datei** `notebook-tear.svg` · **Größe** 100 × 100 px

Gestalte ein einzelnes Segment der linken Kante eines aus einem Spiralblock gerissenen Blatts. Das Papier ist bauchweiß. Etwa mittig in der Höhe liegt ein ausgestanztes, leicht abgerundetes Loch. Ein schmaler, unregelmäßig aufgerissener Kanal verbindet das Loch mit der linken Außenkante. Die kleinen Papierzungen daneben dürfen etwas ausfransen.

- Die linke Papierkante beginnt oben und endet unten bei x = 12. Halte die ersten und letzten 8 px in der Höhe gerade, damit sich die Segmente nahtlos stapeln lassen.
- Als Ausgangspunkt für das Loch eignen sich ein Mittelpunkt bei etwa (38, 50) und eine Größe von rund 22 × 30 px.
- Die rechte Seite ab x = 70 ist durchgehend bauchweiß und reicht bis x = 100. Dort schließt die App den restlichen Rahmen an.
- Das Loch und der Riss sind transparent. Am einfachsten lässt sich beides als zusammenhängende Aussparung in der Außenkontur zeichnen.
- Liefere nur das wiederholbare Segment. Die App ergänzt den bauchweißen Rahmen an allen vier Seiten des Fotos.

**Vorschau:** Staple fünf Kopien direkt untereinander. Prüfe die Übergänge und zeige, dass der Hintergrund durch Loch und Riss sichtbar bleibt.

**Optional:** Erstelle später `notebook-tear-02.svg` und `notebook-tear-03.svg` mit individuellen Rissen. Lochabstand, Zeichenfläche und Anschlusskanten bleiben identisch.

## C · Büroklammer

**Dateien** `paperclip-back.svg` und `paperclip-front.svg` · **Größe** jeweils 120 × 300 px

Zeichne eine einzelne senkrechte Büroklammer aus gebogenem Draht. Sie wird von oben auf ein Foto gesteckt. Die App setzt sie später leicht schräg an die obere linke Seite des Fotos. Zeichne sie zunächst gerade.

Die Form soll auf den ersten Blick als klassische Büroklammer mit ineinanderliegenden Drahtschlaufen erkennbar sein. Verwende als Ausgangspunkt einen silbergrauen Draht mit einer schmalen hellen Lichtkante und einer dunkleren Kontur, damit er auf dunklen Fotos und bauchweißem Papier sichtbar bleibt. Halte die Drahtstärke über die Biegungen hinweg gleichmäßig. Runde die Drahtenden ab.

### Gemeinsamer Bezugspunkt

Die obere Papierkante liegt in beiden Dateien gedanklich bei **y = 60**. Das Papier bedeckt den Bereich darunter. Zeichne keine Papierfläche in die Dateien.

1. `paperclip-back.svg` enthält den Drahtteil, der hinter das Papier greift. Oberhalb der Papierkante bleibt dieser Teil sichtbar.
2. `paperclip-front.svg` enthält den Drahtteil, der vor dem Papier liegt, einschließlich der nötigen Verbindung am oberen Bogen.

Beide Dateien haben exakt dieselbe Zeichenfläche und denselben Ursprung. Entwickle zuerst eine zusammenhängende Drahtform und teile sie dann auf. Achte darauf, dass an den Übergängen keine Lücken oder doppelten Drahtenden entstehen.

**Vorschau:** Zeige beide Dateien deckungsgleich mit einem dazwischenliegenden Testblatt ab y = 60. Prüfe die Reihenfolge Rückseite → Blatt → Vorderseite. Zeige zusätzlich beide Teile ohne Blatt übereinander.

## D · Fotoecke

**Datei** `photo-corner.svg` · **Größe** 150 × 150 px

Gestalte eine klassische aufgeklebte Fotoalbumecke aus gefaltetem bauchweißem Papier. Sie sitzt oben links. Die App erzeugt die übrigen drei Ecken durch Rotation.

- Die beiden rechtwinkligen Außenkanten liegen oben und links. Die sichtbare diagonale Papierkante verläuft von links unten nach rechts oben.
- Der Bereich rechts unterhalb der Diagonalen bleibt transparent, damit das Foto sichtbar ist.
- Eine feine Falzlinie oder eine schmale zweite Papierlage entlang der Diagonalen darf die Materialwirkung unterstützen. Die Ecke soll auch auf einem bauchweißen Fotorand zu erkennen sein.
- Halte das Motiv schlicht. Keine zusätzliche Rahmenfläche und kein Foto in der Datei.

**Vorschau:** Zeige vier gedrehte Exemplare auf einem Testfoto, einmal mit und einmal ohne bauchweißen Fotorand.

## E · Optionale Klebebandvarianten

**Dateien** `tape-02.svg` und `tape-03.svg` · **Größe** jeweils 652 × 142 px

Das Projekt besitzt bereits eine Datei `tape.svg`. Bitte mich für diesen optionalen Schritt um das Original, falls es noch nicht hochgeladen wurde. Nutze es als Referenz für Farbe, Proportionen und Detailgrad.

Erzeuge zwei waagerechte Varianten mit unterschiedlich abgerissenen kurzen Enden. Behalte das Schnabelgold und den Charakter der Vorlage bei. Lasse die Streifen ungedreht. Die App skaliert und platziert sie oben mittig, an vier Ecken oder an zwei gegenüberliegenden Ecken.

## Abschlussprüfung je Motiv

Prüfe, soweit deine Werkzeuge es erlauben, ob sich die Dateien als SVG öffnen lassen, die Zeichenflächen stimmen und die geforderten Pfade vorhanden sind. Kontrolliere die motivspezifische Vorschau. Nenne mir kurz, welche Prüfungen du tatsächlich durchgeführt hast und was noch offen ist. Gib die Dateien unter den vereinbarten Namen aus.

Zielordner in der Webapp ist `public/assets/decorations/`.
