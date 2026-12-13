# Layoutrezepte · Format 0.1

Referenz sind die [Fotopost-Vorlage](public/templates/fotopost.v1.json) und der dazu passende [Testinhalt](tests/fixtures/fotopost.json). Die folgenden Konventionen beschreiben das implementierte Format. Die [Architektur](ARCHITECTURE.md) erklärt, welche Module das Rezept prüfen und rendern.

## Dokument und Inhalte

| Feld | Bedeutung |
|---|---|
| `schemaVersion` | Kennzeichnung des Rezeptformats, derzeit `"0.1"`. Es findet keine automatische Migration statt. |
| `id`, `version`, `name` | Stabile Vorlagen-ID, positive ganzzahlige Rezeptversion und Anzeigename. Der Generator verwendet `id@version` als Schlüssel. |
| `canvas`, `background` | Breite und Höhe in Zielpixeln, jeweils ganze Zahlen von 1 bis 8192, sowie Hintergrunddefinition. |
| `slots` | Deklarierte Inhaltsrollen mit `type` und `required`. Jede deklarierte Rolle muss im Baum oder im Hintergrund verwendet werden. |
| `typography` | Je verwendeter Textrolle positive `defaultSize` und `minSize` in Zielpixeln. |
| `root` | Vertikaler Container über die gesamte Canvasfläche. Seine Kinder stehen in `children` in Darstellungsreihenfolge. |
| `variants`, `editable` | Optionale Farbabbildungen und im Generator freigegebene Einstellungen. |

Knoten brauchen eine eindeutige `id`. `__proto__` und `textScale` sind reserviert. Der Baum umfasst höchstens 500 Knoten bei einer Tiefe bis 30, die Wurzel hat Tiefe 0. Der Typ `container` besitzt mindestens ein Kind und den Modus `vertical`. Blattknoten referenzieren einen `slot`.

| Slot | Knotentyp | Wert in `content` |
|---|---|---|
| `logo` | `asset` | Boolescher Schalter für die fertige Kopfzeile |
| `ueberschrift`, `unterueberschrift`, `kommentar` | `text` | Je ein Text mit optionalen manuellen Umbrüchen |
| `foto` | `image` oder Canvas-Hintergrund | Ein Bild mit optionalem `crop`. Katalogisierte Testdaten verwenden zusätzlich `src`. |

`slots.foto.formats` kann die Auswahl auf `portrait`, `landscape` und/oder `square` begrenzen. Eine fehlende oder leere Liste erlaubt alle Formate. Grundlage sind Breite und Höhe des gewählten Ausschnitts in Originalpixeln. Bei weniger als 0,5 px Differenz gilt er als quadratisch.

## Größen und Abstände

- `{"fixed": 260}` reserviert Zielpixel, `{"relative": 0.5}` die Hälfte des inneren Elternmaßes.
- `"content"` berechnet die Höhe aus Textzeilen, Bildproportionen oder den gestapelten Kindern. Die Inhaltsbreite ist durch die verfügbare Breite begrenzt.
- `"fill"` belegt die verfügbare Breite bzw. teilt die verbleibende Höhe mit anderen flexiblen Kindern. `{"fill": 2}` gibt einer Höhe doppeltes Gewicht. Standardgewicht ist 1. Für Höhe und Breite gelten `minHeight`, `maxHeight`, `minWidth` und `maxWidth` in Pixeln.
- Flexible und prozentuale Höhen erfordern eine bekannte Elternhöhe. Innerhalb eines Containers mit Inhaltshöhe können Kinder feste oder inhaltsbasierte Höhen haben.
- `padding` und `margin` gelten einheitlich oder je Seite (`top`, `right`, `bottom`, `left`). Pixelwerte werden als Zahl angegeben, relative Werte als Objekt wie oben. Padding bezieht sich auf den eigenen Bereich, Margin und `gap` auf das innere Elternmaß. Außenabstände und Gap addieren sich.

## Positionierung und Sichtbarkeit

`justifyContent` verteilt freien Platz vertikal mit `start`, `center`, `end`, `space-between` oder `space-evenly`. Bei einem Kind verhält sich `space-between` wie `start`. Horizontal positioniert `alignItems` Kinder mit `start`, `center` oder `end`. Bei `stretch` nutzt eine Inhaltsbreite den verfügbaren Platz. Einzelne Kinder überschreiben dies mit `alignSelf`. Für die volle Breite dient `width: "fill"`.

Im Bildrahmen richten `justify-self` und `align-self` das Bild horizontal und vertikal aus (Standard jeweils `center`). Im Textbereich steuert `align-self` die vertikale und `textAlign` die horizontale Ausrichtung.

Fehlende optionale Elemente und leere Gruppen entfallen einschließlich Hintergrund, Abständen und Dekoration. Anschließend wird der verfügbare Raum neu verteilt.

## Marken und Hintergrund

Der Standardaufbau eines Fotoposts ist ein vertikaler Container mit optionaler Logo-Kopfzeile, Textblock und Foto. In `fotopost.v1.json` belegt der Fotobereich immer die untere Hälfte der Innenhöhe. Bei 1350 px Höhe und 64 px Padding oben und unten sind das 611 px ab y = 675. Der Textblock wird darüber als Einheit vertikal zentriert. Die Engine berechnet relative Höhen direkter Wurzelkinder vor Abzug der Kopfzeile. Dadurch bleibt die Fotoposition auch beim Umschalten des Logos konstant.

Das Logo muss als erstes Kind der Wurzel mit `fullBleed: true`, `width: "fill"` und `height: {"fixed": 260}` definiert sein. Die [SVG](public/assets/logos/logo_header.svg) enthält den Schutzraum. Bei 1080 × 260 px liegen die sichtbaren Außenkanten von Pinguin und Wortmarke jeweils 64 px vom seitlichen Canvasrand entfernt. Das entspricht dem äußeren Textbereich auch bei randlosen Fotos. Sie wird proportional ohne zusätzlichen Rand oder Gap am oberen Canvasrand eingepasst. Der Generator schaltet die Kopfzeile als Ganzes ein oder aus. Die Textskalierung verändert ihre Größe nicht.

Die randlosen Fotovorlagen verwenden einen eigenen Bildknoten mit `width: "fill"`, `height: {"fixed": 607.5}` und `fit: "cover"`. Der Textblock besitzt links und rechts 64 px Innenabstand. Der Zuschnitt bleibt bei allen Logooptionen 16:9. Für diese Fotos sind keine Modifier im Generator freigegeben.

`overlayFirstPhoto: true` an der Logo-Kopfzeile setzt voraus, dass direkt danach ein Bildknoten folgt. Ohne Hinterlegung zeichnet die Engine das Logo über das Foto und reserviert dafür keinen Platz im Stapel. Bei aktiver Hinterlegung beginnt der Stapel unter der 260 px hohen Kopfzeile. Ohne die Eigenschaft gilt das bisherige Verhalten.

Bei beiden Vollbildvorlagen bleibt das Foto standardmäßig hinter der transparenten Kopfzeile sichtbar. Mit `content.logoBackground: true` wird die durch `optionalBackground` definierte Fläche zwischen Foto und Logo gezeichnet. Sie hat dieselben Maße wie die Kopfzeile. Beim Ausblenden entfallen die gesamte Kopfzeile und der zugehörige Abstand.

Farb-IDs stammen aus [ci.json](public/data/ci.json). Für den Canvas wählt `background` entweder `{"type":"color","color":"frackschwarz"}` oder `{"type":"image","slot":"foto"}`. Ohne Angabe gilt die Standardfarbe aus der CI-Datei. Ein Hintergrundfoto füllt den gesamten Canvas mit `cover` und schließt einen zusätzlichen Fotoknoten im Stapel aus.

Texte und Container erhalten optional eine Fläche wie `"background": {"color":"frackschwarz","opacity":0.75}`. Die CI-Farbe füllt den Bereich einschließlich Padding. Die Deckkraft von 0 bis 1 (Standard 1) gilt nur für die Fläche. Ohne Hintergrund bleibt der Bereich transparent.

## Text und Typografiegruppen

Alle aktiven Textrollen bilden unabhängig von ihrer Position im Elementbaum eine gemeinsame Typografiegruppe.

Textknoten definieren Slot, `font` (Lexend oder Caveat Brush), `weight` (400, bei Lexend auch 700), `color` (CI-Farb-ID), `textAlign` (left, center, right), `lineHeight` als Faktor der Schriftgröße und optional `maxLines`. Manuelle Umbrüche bleiben erhalten. Im MVP gibt es keine automatische Silbentrennung.

In [Nur Text](public/templates/textpost.v1.json) hat der Fließtext (`kommentar`) kein `maxLines`. Die verfügbare Höhe und die gemeinsame Skalierung begrenzen die Textmenge. Die Schriftgröße des Fließtexts beginnt bei 38 px und darf bis auf 25 px sinken. Überschrift und Unterüberschrift behalten ihre Grenzen von drei bzw. zwei Zeilen. Die Fotovorlagen behalten ihre bisherigen Vorgaben.

Zunächst prüft die Engine alle Texte in ihren Standardgrößen. Passt auch nur ein Text nicht in seinen Bereich, verkleinert sie alle Texte mit demselben Faktor. Die Größenverhältnisse bleiben erhalten. Beispielsweise werden aus 80, 50 und 40 px bei Faktor 0,8 entsprechend 64, 40 und 32 px. Kurze Texte werden nie über die Standardgröße hinaus vergrößert.

Die Suche startet bei 1 und geht in Schritten von 0,001 bis zum größten Quotienten aus Mindest- und Standardgröße aller aktiven Texte. Die Engine prüft auch die exakte Untergrenze. Bei jedem Versuch misst sie die Schrift neu, bricht den Text um und berechnet die Container. Der erste Faktor, bei dem alle Texte in Breite, Höhe und Zeilenzahl passen, gewinnt. Auch untrennbare Wörter müssen vollständig passen.

## Bildausschnitt und Rahmen

Der Bildausschnitt ist eine Eigenschaft des Inhalts. `foto.crop` enthält `x`, `y`, `width` und `height` relativ zum Originalbild ab links oben. Alle Werte liegen zwischen 0 und 1. Breite und Höhe sind positiv, der Ausschnitt liegt vollständig im Bild. Ohne Angabe wird das ganze Bild verwendet.

`contain` zeigt den Ausschnitt vollständig und proportional im berechneten Rahmen. `allowUpscale: false` verhindert eine Vergrößerung. `cover` beschneidet den Ausschnitt bei Bedarf mittig weiter, damit er den Rahmen vollständig füllt. Für Höhe `content` gilt das Seitenverhältnis des gewählten Ausschnitts.

## Fotogestaltung

Ein regulärer Fotoknoten kann drei kombinierbare Vorgaben in `modifiers` enthalten, etwa `{"edge":"polaroid","mount":"clip","position":"left2"}`. Ohne Vorgabe gilt je Gruppe `none`. Hintergrundfotos bleiben undekoriert.

| Gruppe | Werte |
|---|---|
| Kanten · `edge` | `none`, `photo`, `polaroid`, `torn`, `stamp`, `cut`, `notebook`, `sketch`, `double` |
| Befestigung · `mount` | `none`, `tape`, `corners`, `diagonal`, `clip`, `album` |
| Rotation · `position` | `left5`, `left2`, `none`, `right2`, `right5` |

Die Fotogestaltung bleibt innerhalb des Fotobereichs. „Foto“ verwendet 16 px Bauchweiß rundum, „Polaroid“ unten 80 px. Bei allen drei Tape-Varianten ist jeder Streifen halb so breit wie die kürzere Papierseite, höchstens 210 px. Der Notizblock hat die Lochung links. „Gerissen“ und „Handgeschnitten“ beschneiden den äußeren Motivrand. Der Renderer dreht die gesamte Kombination um 2° oder 5° und verkleinert sie bei Bedarf proportional. Die handgezeichneten Konturen sind reproduzierbar.

Ältere Vorgaben in `decoration` bleiben lesbar. Das bisherige `polaroid` entspricht dem neuen `edge: "photo"`, das bisherige `tape` dem neuen `mount: "tape"`. Für die Auswahl im Generator die gewünschten Gruppennamen unter `editable` freigeben. Nicht freigegebene Gruppen behalten die Vorgabe des Fotoknotens.

## Varianten und Anpassungen

Benannte Varianten ersetzen Farb-IDs in Canvas, Texten und Hinterlegungen. Die Logografik selbst bleibt unverändert. `editable` verwendet Element-IDs, mit einer Ausnahme für die gemeinsame Textskalierung. Im folgenden Beispiel hat der Fotoknoten die ID `foto`.

```json
{
  "variants": [{"name": "Akzent", "colors": {"schnabelgold": "rostrot"}}],
  "editable": {
    "post": {"textOptions": ["align"]},
    "foto": {"modifiers": ["edge", "mount", "position"]},
    "textScale": {"min": 0.85}
  }
}
```

Der Generator kann die Standardgrößen hier bis auf 85 % reduzieren, soweit die Mindestgrößen das zulassen. Die automatische Einpassung folgt anschließend. Der Ausschnitt gehört weiterhin zum Inhalt. Die Freigabe des Logokastens erfolgt gesondert über `optionalBackground`.

### Textoptionen im Generator

`editable.<Wurzel-ID>.textOptions` gibt die Bedienelemente für den gesamten Textblock frei. Die sieben Vorlagen verwenden die Wurzel-ID `post`. Vorlagen ohne diese Freigaben behalten ihre eigene Gestaltung.

| Freigabe | Wirkung |
|---|---|
| `align` | Links (Vorgabe) oder zentriert. Bei Einzeltexten werden auch die inhaltsbreiten Kästen ausgerichtet. |
| `position` | Oben, Mitte oder Unten über `justifyContent` der Wurzel. Die Vollbildvorlagen starten unten. |
| `background` | Aus entfernt die Texthinterlegungen. Normal verwendet die Rezeptwerte. Stark setzt die Deckkraft auf 1. |
| `color` | Nur bei ausgeschalteter Hinterlegung. Invers ersetzt Bauchweiß durch Frackschwarz. Ohne Hinterlegung ist der Titel immer Schnabelgold. |

Die letzten drei Freigaben setzen ein Hintergrundfoto voraus. `color` erfordert zusätzlich `background`. Die optionale Logo-Hinterlegung bleibt unabhängig. Der Generator wendet Änderungen auf eine Kopie des Rezepts an.

## Ergebnis und Fehler

`layout()` liefert `width`, `height`, `background`, `commands`, `boxes` und `scale`. Die geordneten Zeichenbefehle enthalten Flächen, Bildquell- und Zielrechtecke oder Textzeilen mit Schrift und Grundlinie. `boxes` dient der Auswahl und den Hilfslinien. `scale` ist der ermittelte automatische Textfaktor.

Fehlende Pflichtinhalte, ungültige Referenzen, unauflösbare Größen oder Textüberlauf führen zu Fehlern. Diese werden soweit möglich mit der Knoten-ID gemeldet. Die Haupt-Apps prüfen zusätzlich die Struktur und zulässige Bildformate. Der Generator prüft vorab, ob die Vorlage alle gewählten Inhalte aufnehmen kann.

## Referenzen

| Rezept | Besonderheit |
|---|---|
| [Foto unten · Klassisch](public/templates/fotopost.v1.json) | Foto unten, Textgruppe oben, Foto vollständig sichtbar |
| [Foto unten · Randlos](public/templates/fotopost-randlos.v1.json) | Foto unten ab y = 742,5, unabhängig vom Logo |
| [Foto oben · Klassisch](public/templates/foto-oben.v1.json) | Umgekehrte Reihenfolge von Foto und Textgruppe |
| [Foto oben · Randlos](public/templates/foto-oben-randlos.v1.json) | Foto oben ab y = 0, bei hinterlegtem Logo ab y = 260 |
| [Vollbild · Textblock](public/templates/vollbild.v1.json) | Ein gemeinsamer halbtransparenter Textkasten |
| [Vollbild · Textstreifen](public/templates/akzente.v1.json) | Einzelne Textflächen auf einem Hintergrundfoto |
| [Nur Text](public/templates/textpost.v1.json) | Linksbündige oder zentrierte Texte ohne Fotoslot |
