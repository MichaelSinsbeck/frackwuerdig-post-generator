# Layoutsprache – Spezifikationsentwurf 0.1

Die folgenden Feldnamen und Regeln sind ein konkreter Vorschlag für die erste Implementierung, noch kein endgültiges JSON Schema. Ziel ist ein deterministisches, hierarchisches Rezept ohne beliebige Formeln oder zyklische Abhängigkeiten.

## Dokumentmodell

Ein Rezept enthält `schemaVersion`, `id`, `name`, `canvas` (Breite/Höhe in Zielpixeln), `slots` (required/optional, Typ, ggf. Bildformat), `root` (Elementbaum), optional `typographyGroups`, `variants` und `editable` (freigegebene Eigenschaften mit Grenzen). Jeder Knoten hat eine eindeutige ID, einen Typ, Größenregeln und optional eine Inhaltsbindung. Dekorationen sind keine vom Nutzer auszuwählenden Slots. Inhalte, Rezept und berechnetes Layout bleiben getrennt.

## Knoten und Größen

Typen: `container`, `text`, `image`, `shape` (Fläche/Verlauf), `asset` (Logo/SVG). Container besitzen geordnete Kinder und einen Modus `vertical`, `horizontal` oder `overlay`. Größen je Achse: `fixed` (px), `relative` (Anteil am inneren Elternmaß), `content` (intrinsisch), `fill` (verfügbarer Raum). Min/Max begrenzen Größen. Seitenverhältnis optional; bei widersprüchlichen harten Regeln Fehler statt stiller Verzerrung. Padding, Gap und Offset in px oder relativen Einheiten; Prozentwerte intern als 0..1. Abstände entlang einer Achse beziehen sich auf das innere Elternmaß dieser Achse. Root hat feste Canvasgröße.

## Flow-Container

Vertical: Hauptachse Y; horizontal: X. Kinder in Reihenfolge anordnen. Zunächst feste/relative/intrinsische Größen und Mindestabstände reservieren; verbleibenden Raum an fill-Kinder nach Gewichten (Standard 1) verteilen, unter Beachtung von Min/Max. Nicht verteilbarer Rest bleibt für Ausrichtung. Kein stilles Unterschreiten von Mindestgrößen. Hauptachsenausrichtung start/center/end/space-between/space-evenly; Querachse start/center/end/stretch. Bei space-between mit einem Kind: start. Mindest-Gap wird vor zusätzlicher Raumverteilung berücksichtigt. Optionale fehlende Kinder entfernen, einschließlich ihrer Gaps; leere rein strukturelle Gruppen entfernen.

## Overlay

Kinder teilen sich dieselbe Fläche, Zeichenreihenfolge von hinten nach vorne gemäß Liste. Jedes Kind erhält horizontalen und vertikalen Anker (start/center/end), Offset und Größenregeln. Anker richtet entsprechende Kante bzw. Mitte des Kindes an Elternkante/Mitte aus. Foto kann beide Achsen füllen, Textgruppe unten verankert werden. Größe des Overlays entweder extern bestimmt oder intrinsisch über ein explizites Hauptelement; übrige Kinder beeinflussen dann seine Größe nicht. Das Hauptelement darf nicht von einer noch unbekannten Overlaygröße abhängen. Drehung um definierten Pivot (Standard Mitte), Deckkraft 0..1, Clipping optional. Transformationen verändern standardmäßig nicht die Flow-Größe; absichtliches Überstehen muss explizit erlaubt sein.

## Text und Typografiegruppen

Textknoten definieren Slot, Fontrolle, Schnitt, Farbe, Ausrichtung, Zeilenhöhe relativ zur Schriftgröße, max. Zeilen und optional Großschreibung/ausgewogene Umbrüche. Manuelle Umbrüche erhalten. Keine automatische Silbentrennung im MVP. Untrennbare zu breite Wörter führen zu kleinerer Schrift oder Ungültigkeit, nicht zu Abschneiden.

Typografiegruppe: gemeinsame Basisgröße mit min/max in Zielpixeln, Faktor pro Text (z.B. 1 / 0.5 / 0.35), optional Abstände als Faktor der Basisgröße. Texte außerhalb einer Gruppe können feste oder eigene adaptive Größen besitzen. Bei jeder Kandidatengröße tatsächliche Fontmetriken verwenden, umbrechen und gesamten relevanten Container neu berechnen. Größte gültige Basisgröße wählen (zunächst diskrete Suche in 1-px-Schritten ab Maximum, optimierbar). Breite, Höhe, Zeilenzahl und Mindestgrößen aller aktiven Texte prüfen. Keine gültige Größe: Diagnose und Vorlage ausschließen. Für MVP Typografiegruppen auf einen gemeinsamen Teilbaum mit von außen begrenztem Platz beschränken; keine überlappenden Gruppen oder zyklischen Größenabhängigkeiten. Mehrere unabhängige Gruppen benötigen definierte Platzbudgets; globale Optimierung später.

## Bilder und Dekoration

`cover`: proportional füllen und beschneiden; `contain`: proportional vollständig zeigen. Fokuspunkt normalisiert (0..1), Zoom >= 1 für cover, Ausschnitt innerhalb der Bildgrenzen halten. Natürliche Bildgröße und Orientierung vor Layoutberechnung bestimmen. Rahmen per Padding/Hintergrund oder Overlay; Tape und Unterstreichungen als SVG mit relativer Größe, Anker und Drehung. Ein intrinsisches Overlay kann Text als Hauptelement und Unterstreichung als dekoratives Kind verwenden.

## Varianten und Anpassungen

CI-Referenzen statt duplizierter Farb-/Fontwerte. Benannte Varianten überschreiben zusammengehörige Farbrollen und Assetreferenzen; keine beliebigen Strukturänderungen im MVP. `editable` referenziert stabile Knoten-IDs und erlaubte Eigenschaften mit Typ und Grenzen. Generator erzeugt daraus passende Controls; alle Änderungen erneut validieren. Bildausschnitt darf unabhängig vom Layout gespeichert werden.

## Berechnetes Layout und Validierung

Ergebnis enthält absolute Rechtecke in Canvas-Koordinaten, Textzeilen mit Baselines, Fontdaten, Bildausschnitte, Farben, Transformationen, Clipping und Zeichenreihenfolge sowie Diagnosen mit Knoten-ID. Fehler: fehlende Pflichtslots, nicht unterstützte gewählte Slots, ungültige Referenzen, unauflösbare Größen, Textüberlauf, Mindestgrößenverletzung, unerlaubter Überstand. Beabsichtigte Überlagerungen sind kein Fehler. Warnungen können z.B. starken Bildbeschnitt melden. Keine ungültigen Layouts exportieren. Engine muss terminieren; rekursive Tiefe und Iterationen begrenzen.

## Referenzrezepte in Worten

- Polaroid: vertical root mit Logo, fill-Textgruppe und Foto-Overlay; weißer Rahmen, Tape oben mittig; Überschrift maximal passend, Untertitel Faktor 0.45.
- Vollbild: overlay root; cover-Foto, dunkler Verlauf, Logo oben, vertical Textgruppe unten mit Randabstand.
- Ankündigung: vertical root mit Logo, Titel, Datum und Ort; Titel adaptiv, Datum ggf. unabhängig skaliert.

## Tests

Für jedes Rezept kurze/lange Texte, fehlende optionale Slots, lange Wörter, manuelle Umbrüche und Bildformate prüfen. Unit-Tests für Größenverteilung, Anker, intrinsische Overlays, Textfit, Fehlerfälle und Varianten. Golden-Layout-Tests auf berechneten Koordinaten; visuelle Regression mit kontrollierten Fonts/Browser. Editor und Generator müssen dieselbe Pipeline nutzen.

## Noch zu präzisieren

Konkretes JSON Schema, Rundungsregeln, ausgewogene Umbruchstrategie, Grenzwerte für Zoom/Dateigröße, Verhalten bei quadratischen Fotos und endgültige CI-Assets. Diese Punkte vor der jeweiligen Implementierungsphase festlegen.
