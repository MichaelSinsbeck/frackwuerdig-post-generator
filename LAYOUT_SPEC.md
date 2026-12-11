# Layoutsprache – Spezifikationsentwurf 0.1

Die folgenden Feldnamen und Regeln sind ein konkreter Vorschlag für die erste Implementierung, noch kein endgültiges JSON Schema. Ziel ist ein deterministisches, hierarchisches Rezept ohne beliebige Formeln oder zyklische Abhängigkeiten.

## Dokumentmodell

Ein Rezept enthält `schemaVersion`, `id`, `name`, `canvas` (Breite/Höhe in Zielpixeln), `slots` (required/optional, Typ, ggf. Bildformat), `root` (Elementbaum), `typography` (Standard- und Mindestgrößen je Textrolle), optional `variants` und `editable` (freigegebene Eigenschaften mit Grenzen). Jeder Knoten hat eine eindeutige ID, einen Typ, Größenregeln und optional eine Inhaltsbindung. Dekorationen sind keine vom Nutzer auszuwählenden Slots. Inhalte, Rezept und berechnetes Layout bleiben getrennt.

## Knoten und Größen

Die Vorschau kennt `container`, `text`, `image` und `asset`. Container ordnen ihre Kinder ausschließlich vertikal an und dürfen verschachtelt werden. Die Canvasgröße bestimmt den Wurzelbereich.

## Größen und Abstände

- `{"fixed": 260}` reserviert Zielpixel, `{"relative": 0.5}` die Hälfte des inneren Elternmaßes.
- `"content"` berechnet die Höhe aus Textzeilen, Bildproportionen oder den gestapelten Kindern. Die Inhaltsbreite ist durch die verfügbare Breite begrenzt.
- `"fill"` belegt die verfügbare Breite bzw. teilt die verbleibende Höhe mit anderen flexiblen Kindern. `{"fill": 2}` gibt einer Höhe doppeltes Gewicht. Standardgewicht ist 1. Für Höhe und Breite gelten `minHeight`, `maxHeight`, `minWidth` und `maxWidth` in Pixeln.
- Flexible und prozentuale Höhen erfordern eine bekannte Elternhöhe. Innerhalb eines Containers mit Inhaltshöhe können Kinder feste oder inhaltsbasierte Höhen haben.
- `padding` und `margin` gelten einheitlich oder je Seite (`top`, `right`, `bottom`, `left`). Pixelwerte werden als Zahl angegeben, relative Werte als Objekt wie oben. Padding bezieht sich auf den eigenen Bereich, Margin und `gap` auf das innere Elternmaß. Außenabstände und Gap addieren sich.

## Positionierung und Sichtbarkeit

`justifyContent` verteilt freien Platz vertikal mit `start`, `center`, `end`, `space-between` oder `space-evenly`. Bei einem Kind verhält sich `space-between` wie `start`. Horizontal positioniert `alignItems` Kinder mit `start`, `center` oder `end`. Einzelne Kinder überschreiben dies mit `alignSelf`. Für die volle Breite dient `width: "fill"`.

Im Bildrahmen richten `justify-self` und `align-self` das Bild horizontal und vertikal aus (Standard jeweils `center`). Im Textbereich steuert `align-self` die vertikale und `textAlign` die horizontale Ausrichtung.

Fehlende optionale Elemente und leere Gruppen entfallen einschließlich Hintergrund, Abständen und Dekoration. Anschließend wird der verfügbare Raum neu verteilt.

## Marken und Hintergrund

Der Standardaufbau eines Fotoposts ist ein vertikaler Container mit optionaler Logo-Kopfzeile, Textblock und Foto. Die Terminankündigung auf Seite 20 des Design-Guides ist ein Sonderfall.

Die Vorlage legt die vorbereitete Logografik und einen festen Bereich für sie fest. Beim Fotopost liegt die Kopfzeile mit `fullBleed: true` direkt am oberen Canvasrand über die gesamte Breite. Ihre 260 px Höhe enthalten bereits den Schutzraum, daher entfallen zusätzliches Padding und der Abstand zum Textbereich. Der Post-Generator bietet dafür nur einen Ein-/Aus-Schalter. Die Logogröße ist weder über `editable` noch durch die Textskalierung veränderbar. Das Logo wird proportional mit Schutzraum eingepasst. Bei beiden Vollbildvorlagen bleibt das Foto standardmäßig hinter der transparenten Kopfzeile sichtbar. Mit `content.logoBackground: true` wird die durch `optionalBackground` definierte Fläche zwischen Foto und Logo gezeichnet. Sie hat dieselben Maße wie die Kopfzeile. Beim Ausblenden entfallen die gesamte Kopfzeile und der zugehörige Abstand.

Für den Canvas wählt `background` entweder `{"type":"color","color":"frackschwarz"}` oder `{"type":"image","slot":"foto"}`. Ohne Angabe gilt die Standardfarbe aus der CI-Datei. Ein Hintergrundfoto füllt den gesamten Canvas mit `cover` und benötigt keinen eigenen Knoten im Stapel.

Texte und Container erhalten optional eine Fläche wie `"background": {"color":"frackschwarz","opacity":0.75}`. Die CI-Farbe füllt den Bereich einschließlich Padding. Die Deckkraft von 0 bis 1 (Standard 1) gilt nur für die Fläche. Ohne Hintergrund bleibt der Bereich transparent.

## Text und Typografiegruppen

Es gibt drei Textrollen: Überschrift, Unterüberschrift und Kommentar. Das Layout legt für jede Rolle eine Standardschriftgröße in Zielpixeln fest. Alle vorhandenen Texte bilden unabhängig von ihrer Position im Elementbaum eine gemeinsame Typografiegruppe. Fehlende optionale Texte entfallen.

Textknoten definieren Slot, Schriftart (CI-Fontrolle), Schriftschnitt, Schriftfarbe (CI-Farb-ID), Textausrichtung (links, zentriert oder rechts), Zeilenabstand (Zeilenhöhe als Faktor der Schriftgröße), maximale Zeilenzahl. Manuelle Umbrüche bleiben erhalten. Im MVP gibt es keine automatische Silbentrennung.

Zunächst prüft die Engine alle Texte in ihren Standardgrößen. Passt auch nur ein Text nicht in seinen Bereich, verkleinert sie alle Texte mit demselben Faktor. Die Größenverhältnisse bleiben erhalten. Beispielsweise werden aus 80, 50 und 40 px bei Faktor 0,8 entsprechend 64, 40 und 32 px. Kurze Texte werden nie über die Standardgröße hinaus vergrößert.

Für jeden Kandidaten berechnet die Engine Schriftgrößen aus den Standardgrößen, misst und umbricht alle aktiven Texte mit den tatsächlichen Fonts und berechnet die betroffenen Container neu. Sie wählt den größten gemeinsamen Faktor bis einschließlich 1, bei dem alle Texte in Breite, Höhe und Zeilenzahl passen und ihre Mindestschriftgrößen einhalten. Auch untrennbare Wörter müssen vollständig passen. Gibt es keinen gültigen Faktor, meldet die Engine die betroffenen Elemente und schließt die Vorlage aus.

## Bilder und Dekoration

Der Bildausschnitt ist eine Eigenschaft des Inhalts. `foto.crop` enthält `x`, `y`, `width` und `height` relativ zum Originalbild ab links oben. Alle Werte liegen zwischen 0 und 1. Breite und Höhe sind positiv, der Ausschnitt liegt vollständig im Bild. Ohne Angabe wird das ganze Bild verwendet.

`contain` zeigt den Ausschnitt vollständig und proportional im berechneten Rahmen. `allowUpscale: false` verhindert eine Vergrößerung. `cover` beschneidet den Ausschnitt bei Bedarf mittig weiter, damit er den Rahmen vollständig füllt. Für Höhe `content` gilt das Seitenverhältnis des gewählten Ausschnitts.

## Dekorationen

Für reguläre Fotos unterstützt die Vorschau `decoration` mit `none`, `tape` oder `polaroid`. Die Dekoration wird innerhalb des Fotobereichs eingeplant und am sichtbaren Bild ausgerichtet. Tape sitzt mit 60 % der Originalgröße mittig auf der Oberkante, die halbe Höhe wird oben reserviert. Beim Polaroid liegt ein Rechteck in Bauchweiß hinter dem Foto, mit 32 px Rand oben und seitlich sowie 64 px unten. Hintergrundfotos bleiben undekoriert.

### Weitere geplante Dekorationen

Die folgenden Einträge sind vorläufige Beispiele. Die endgültigen Listen folgen später. Für Texte und Fotos gibt es jeweils eine feste, zentral gepflegte Liste von Dekorationen. Im Vorlageneditor lässt sich für jedes Element unabhängig genau ein Eintrag aus der passenden Liste auswählen. Standard ist jeweils „Keine“.

- Texte – Keine, Unterstrichen, Textmarker, Eingerahmt
- Fotos – Keine, Polaroidrahmen, Klebeband

Der Text- oder Bildknoten speichert die Auswahl als `decoration` mit einer stabilen ID (`none` für „Keine“). Unbekannte oder für den Elementtyp unzulässige IDs führen zu einem Validierungsfehler am Element. Die Vorlage kann die Auswahl über `editable` auch im Post-Generator freigeben.

Die Definition der Dekoration legt fest, wie sie sich an Textzeilen, Textblock oder Fotorahmen ausrichtet und ob sie vor oder hinter dem Inhalt erscheint. Platzbedarf für Rahmen und Innenabstände fließt in die Layoutberechnung ein. Nach Textumbruch, Skalierung oder Änderung der Rahmengröße passt sich die Dekoration automatisch an.

## Varianten und Anpassungen

CI-Referenzen statt duplizierter Farb-/Fontwerte. Benannte Varianten ersetzen Farb-IDs, zum Beispiel `"variants": [{"name":"Akzent","colors":{"schnabelgold":"rostrot"}}]`. `editable` referenziert stabile Knoten-IDs und erlaubte Eigenschaften mit Typ und Grenzen. So schaltet `"editable": {"foto":{"decoration":["none","tape","polaroid"]},"textScale":{"min":0.85}}` die Dekoration am Element mit ID `foto` und eine gemeinsame Verkleinerung der Standardschriftgrößen bis 85 % frei. Die Mindestschriftgrößen bleiben verbindlich. Der Generator erzeugt daraus passende Bedienelemente, alle Änderungen erneut validieren. Bildausschnitt darf unabhängig vom Layout gespeichert werden.

## Berechnetes Layout und Validierung

Ergebnis enthält absolute Rechtecke in Canvas-Koordinaten, Textzeilen mit Baselines, Fontdaten, Bildausschnitte, Farben, Clipping und Zeichenreihenfolge sowie Diagnosen mit Knoten-ID. Fehler: fehlende Pflichtslots, nicht unterstützte gewählte Slots, ungültige Referenzen, unauflösbare Größen, Textüberlauf, Mindestgrößenverletzung, unerlaubter Überstand. Beabsichtigte Überlagerungen sind kein Fehler. Warnungen können z.B. starken Bildbeschnitt melden. Keine ungültigen Layouts exportieren. Engine muss terminieren; rekursive Tiefe und Iterationen begrenzen.

## Referenzrezepte

Die fünf Vorlagen unter `public/templates/` zeigen Foto unten, Foto oben, Vollbild mit gemeinsamem Textkasten, Vollbild mit einzelnen Textkästen und einen reinen Textpost.

Für Terminankündigungen wird später ein eigener Layouttyp mit engeren Vorgaben definiert.

## Tests

Für jedes Rezept kurze/lange Texte, fehlende optionale Slots samt Dekoration und Neuverteilung des Platzes, Logo ein/aus und konstante Logogröße bei wechselndem Inhalt, Standardfarbe und ungültige Farb-IDs, lange Wörter, manuelle Umbrüche und Bildformate prüfen. Unit-Tests für Größenverteilung, Verschachtelung, Bildausschnitte, Textfit, Fehlerfälle und Varianten. Golden-Layout-Tests auf berechneten Koordinaten; visuelle Regression mit kontrollierten Fonts/Browser. Editor und Generator müssen dieselbe Pipeline nutzen.

## Noch zu präzisieren

Konkretes JSON Schema, Rundungsregeln, ausgewogene Umbruchstrategie, Grenzwerte für Zoom/Dateigröße, Verhalten bei quadratischen Fotos und endgültige CI-Assets. Diese Punkte vor der jeweiligen Implementierungsphase festlegen.

Die optionale Liste `slots.foto.formats` filtert nach `portrait`, `landscape` und `square` anhand des gewählten Ausschnitts. Fehlt die Liste, sind alle Formate möglich.
