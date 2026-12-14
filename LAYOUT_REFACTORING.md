# frackwürdig Webapp – Vereinfachung des Layoutsystems

> **Stand 14. Dezember 2026** · Dieses Dokument hält den ursprünglichen Plan fest. Für die umgesetzte Bedienung einschließlich späterer Änderungen gilt [REQUIREMENTS.md](REQUIREMENTS.md). Den Teststand dokumentiert [STATUS.md](STATUS.md).
>
> Der freie Post hat vier Schritte. Freie Dekorationen bleiben im Backlog. Der Regler sitzt im Schritt „Layout“ und zeigt beim Verschieben eine Hilfslinie. Klassisch erlaubt freien Zuschnitt. Nur Randlos und Vollbild bieten drei Logomodi. Bei Klassisch und reinen Textposts gilt mit Logo immer der volle Schutzraum. Rechtsbündiger Text und einfarbige Vollbildtexte ohne Hinterlegung sind ergänzt. Die Auftrittsankündigung bleibt zurückgestellt.

## 1. Zielsetzung

Das bestehende vorlagenbasierte Layoutsystem soll durch ein regelbasiertes, dynamisches Layoutsystem ersetzt werden. Die meisten Posts bestehen aus einer vertikalen Anordnung eines Textblocks und eines Fotos oder aus einem Textblock über einem vollflächigen Foto.

Ziele:
- Weniger Komplexität in Code, Datenmodell und Benutzeroberfläche.
- Beliebige Kombinationen von Textelementen ohne individuelle Layoutvorlagen ermöglichen.
- Sinnvolle automatische Layouts mit wenigen manuellen Anpassungsmöglichkeiten erzeugen.
- Die frackwürdig-CI und bestehende Exportqualität erhalten.

## 2. Vorgehen beim Umbau

Analysiere zunächst die bestehende Implementierung, insbesondere Layoutdefinitionen, Matching, Rendering, Zustandsverwaltung, Navigation und Export. Verwende vorhandene Komponenten und Funktionen weiter, soweit sinnvoll. Entferne das Matching-System und die individuellen Layoutvorlagen nach erfolgreicher Umstellung. Ein separater Vorlageneditor ist für das neue Grundlayout nicht mehr erforderlich.

Prüfe Abhängigkeiten, gespeicherte Entwürfe und gegebenenfalls erforderliche Migrationen, bevor alte Datenstrukturen entfernt werden. Andere Funktionen sollen nicht unnötig verändert werden.

## 3. Benutzerführung

Die bestehenden Post-Modi bleiben erhalten:
- Freier Post
- Auftrittsankündigung

Die oben beschriebenen Änderungen in der Layout-Engine betreffen nur den Modus "Freier Post". Bei der Auftrittsankündigung gelten andere Regelungen, die wir später implementieren.

### Schritt 1: Inhalte

- Textelemente auswählen und befüllen (Überschrift, Unterüberschrift, Fließtext sowie weitere bereits unterstützte Textelemente).
- Optional ein Foto auswählen.

### Schritt 2: Layout

- Fotomodus: Klassisch, Randlos oder Vollbild.
- Bei Klassisch und Randlos: Text oben oder unten.
- Ein einziger kontextabhängiger Slider für Platzverhältnis bzw. vertikale Textposition.
- Logo: An (=Overlay), Aus, Hinterlegt.
- Live-Vorschau aller Änderungen.
- Ohne Foto automatisch ein reines Textlayout verwenden und nicht anwendbare Fotosteuerungen ausblenden.

### Schritt 3: Anpassen

Hier wird die visuelle Erscheinung angepasst, nicht die grundsätzliche Anordnung:
- Die Logooptionen hier entfernen und nach "Layout" verschieben.
- Text und Bild Optionen wie bisher implementiert.

### Schritt 4: Dekoration (optionales Features für später, bittes ins Backlog)

Optionale, frei platzierbare Gestaltungselemente auf einer separaten Ebene:
- Stempel, Formen, Tape, Doodles, Pfeile.
- Texttragende Dekorationen wie Sprechblasen und Second Voice.
- Auswahl von Farbe sowie Positionierung, Skalierung und Rotation, soweit für das jeweilige Element sinnvoll.

Die Dekorationen beeinflussen nicht die automatische Berechnung des Grundlayouts. Bestehende Dekorationsfunktionen erhalten; noch nicht implementierte Funktionen sind ein separates Feature und keine Voraussetzung für das Layout-Refactoring.

### Schritt 5: Export

- Finale Vorschau.
- Bild herunterladen.
- Bild teilen, soweit technisch unterstützt.
- Bestehende Exportformate und Auflösungen beibehalten.

### Navigation

Mobile-first, mit durchgängiger Schrittnavigation und Zurück-/Weiter-Funktion. Nur die erforderlichen Inhalte müssen eingegeben werden; alle weiteren Bearbeitungsschritte sind optional und verwenden sinnvolle Defaults. Ein direkter Wechsel zum Export soll möglich sein, sobald ein gültiger Post vorliegt. Beim Wechsel zwischen Schritten dürfen keine Eingaben verloren gehen.

## 4. Dynamische Layout-Engine

### 4.1 Grundlayouts

| Fotomodus | Textposition | Beschreibung |
| --- | --- | --- |
| Klassisch | Oben | Textblock über Foto, Foto mit Außenabstand |
| Klassisch | Unten | Foto mit Außenabstand über Textblock |
| Randlos | Oben | Textblock über Foto, Foto reicht seitlich bis zum Rand |
| Randlos | Unten | Foto über Textblock, Foto reicht seitlich bis zum Rand |
| Vollbild | Per Slider | Foto füllt den gesamten Post, Textblock liegt darüber |
| Kein Foto | Automatisch | Reines Textlayout |

Bei Randlos soll das Foto auch an der jeweils äußeren oberen bzw. unteren Postkante bündig abschließen. Der Text behält seinen CI-konformen Innenabstand. Bei Klassisch gelten die vorgesehenen Außenabstände. Bei Vollbild liegt das Foto hinter allen regulären Textelementen.

Diese sechs Grundvarianten werden dynamisch berechnet und sind keine separaten Vorlagendateien. Alle Grundvarianten mit Foto sind unabhängig von der Kombination der vorhandenen Textelemente verfügbar. Kein Matching anhand von Elementtypen oder Fotoformaten.

In den Varianten "Klassisch" und "Randlos" gibt es einen Parameter "Balance", der die Größenaufteilung zwischen dem Bild und dem Text regelt, also die Grenze nach oben oder unten verschiebt. In der Variante "Vollbild" gibt es einen Parameter "Position", der die vertikale Position des Textblocks regelt. In beiden Fällen soll der Parameter in der Ansicht "Anpassen" veränderbar sein über einen Slider.

### 4.2 Textblock

- Alle aktiven Textelemente werden in einem gemeinsamen vertikalen Block angeordnet.
- Eine zentrale, konsistente Reihenfolge der Elemente verwenden, orientiert an der bestehenden CI und Implementierung.
- Nicht ausgewählte oder leere Elemente erzeugen keine Platzhalter oder zusätzlichen Abstände.
- Textumbruch, tatsächliche Texthöhen, Schriftgrößenverhältnisse und Abstände dynamisch berücksichtigen.
- Der Textblock soll auch bei wechselnder Textmenge ein ausgewogenes Layout ergeben.
- Reine Textposts erhalten eine sinnvolle automatische vertikale Anordnung, beispielsweise einen vertikal zentrierten Block.

### 4.3 Kontextabhängiger Slider

Es gibt im Layout-Schritt genau einen Slider. Er verwendet einen normierten Parameter `balance` zwischen 0 und 1 mit Default 0.5.

**Klassisch und Randlos:**
- Der Slider verändert das Platzverhältnis zwischen Foto und Textblock.
- Links: mehr Platz für Text; rechts: mehr Platz für das Foto.
- Die Grenzen werden dynamisch aus Textbedarf, Innenabständen und einer sinnvollen Mindestgröße des Fotos bestimmt.
- Der Mittelwert entspricht einer automatisch berechneten ausgewogenen Aufteilung, nicht zwingend einer geometrischen 50:50-Aufteilung.
- Zwischen minimaler Fotogröße, automatischer Aufteilung und maximaler Fotogröße kontinuierlich interpolieren.
- Die Reihenfolge von Text und Foto wird unabhängig davon über die Textposition eingestellt.

**Vollbild:**
- Derselbe Slider verändert die vertikale Position des gesamten Textblocks. Default: Unten (=1)
- Links: oben; Mitte: mittig; rechts: unten.
- Der mögliche Bewegungsbereich berücksichtigt die tatsächliche Höhe des Textblocks und die notwendigen Innenabstände.
- Eine zusätzliche Auswahl Text oben/unten ist hier nicht erforderlich.

**Kein Foto:**
- Slider und Textpositionsauswahl ausblenden.

Beschriftung des Sliders abhängig vom Modus ändern. Eine Rückkehr zur automatischen Grundeinstellung (0.5) ermöglichen. Beim Wechsel des Fotomodus sollte der Slider auf die sinnvolle Grundeinstellung des neuen Modus zurückgesetzt werden, sofern keine passende Einstellung gespeichert ist.

### 4.4 Logo

Im Layout-Schritt eine dreistufige Auswahl anbieten:
- An: Logo normal anzeigen, als Overlay, falls oben ein Foto ist.
- Aus: Logo vollständig ausblenden; kein reservierter Platz.
- Hinterlegt: Logo mit der vorgesehenen CI-konformen Hinterlegung anzeigen.

Das bestehende Logo-Asset unverändert verwenden. Vorhandene Regeln zur Hinterlegung übernehmen. Falls es dafür noch keine Definition gibt, diese vor einer neuen gestalterischen Festlegung klären. Keine zusätzliche freie Logopositionierung im Rahmen dieses Umbaus.

### 4.5 Automatische Größenberechnung und Grenzfälle

- Die Layout-Engine berechnet zuerst den tatsächlichen Platzbedarf der Texte und anschließend die verfügbare Fotofläche.
- Bilder proportional skalieren; keine Verzerrung. Bestehende Crop-Funktionalität erhalten.
- Hoch- und Querformatfotos in allen Fotomodi unterstützen.
- Bei Vollbild auf ausreichenden Textkontrast achten und bestehende CI-konforme Hinterlegungs- bzw. Kontrastmechanismen nutzen.
- Bei zu langen Texten zunächst vorhandene zulässige Anpassungsregeln anwenden. Falls kein gültiges Layout möglich ist, eine verständliche Warnung anzeigen, statt Inhalte stillschweigend abzuschneiden oder zu überlagern.
- Layout bei Änderungen von Text, Schriftgröße, Logo, Foto oder Slider neu berechnen.
- Keine unnötigen Leerflächen durch fehlende Elemente.

## 5. Datenmodell

Das Grundlayout wird durch wenige Parameter beschrieben. Beispiel (an bestehende Typen und Konventionen anpassen):

```json
{
  "layout": {
    "photoMode": "classic",
    "textPosition": "bottom",
    "balance": 0.5,
    "logoMode": "on"
  }
}
```

Parameter:
- `photoMode`: `classic`, `edge`, `full`; ohne Foto effektiv `none`.
- `textPosition`: `top` oder `bottom`; nur bei `classic` und `edge` relevant.
- `balance`: Zahl von 0 bis 1; Bedeutung abhängig vom Fotomodus.
- `logoMode`: `on`, `off`, `backed`.

Inhalte, Layoutparameter, visuelle Gestaltung, Bildausschnitt und Dekorationen logisch getrennt halten. Die errechneten Elementpositionen sind abgeleitete Renderdaten und keine separat zu pflegenden Layoutvorlagen.

## 6. Architektur und Rendering

- Eine gemeinsame Layout-Engine für alle Post-Modi und Elementkombinationen.
- Zentrale CI-Regeln für Schriften, Farben, Größenverhältnisse, Abstände und zulässige Anpassungen; keine redundanten Definitionen pro Layout.
- Layoutberechnung möglichst unabhängig von UI-Komponenten halten.
- Dieselbe Layoutberechnung für Live-Vorschau und Export verwenden, damit die Ergebnisse übereinstimmen.
- Bestehende Rendering-Technologie weiterverwenden, sofern kein konkreter technischer Grund für einen Wechsel vorliegt.
- Ebenenreihenfolge: Hintergrund, Foto, reguläre Inhalte einschließlich Logo, freie Dekorationen (jeweilige Hinterlegungen unmittelbar hinter dem zugehörigen Element).
- Keine neue allgemeine Drag-and-drop-Layout-Engine für reguläre Inhalte einführen. Freie Positionierung bleibt den Dekorationen vorbehalten.

## 7. Abnahmekriterien

- Alle sechs Grundvarianten funktionieren ohne Layout-Matching und ohne individuelle Layout-JSONs.
- Unterschiedliche Kombinationen aktiver Textelemente funktionieren in allen anwendbaren Fotomodi.
- Hoch- und Querformatbilder werden korrekt dargestellt.
- Ohne Foto wird automatisch ein Textlayout verwendet; irrelevante Bedienelemente sind ausgeblendet.
- Es gibt genau einen Layout-Slider mit der jeweils korrekten Funktion und Beschriftung.
- Slider-Minimum, -Mitte und -Maximum liefern gültige Layouts oder bei nicht unterbringbaren Inhalten eine verständliche Warnung.
- Alle drei Logomodi funktionieren; ein ausgeblendetes Logo belegt keinen Platz.
- Die fünf Bearbeitungsschritte funktionieren in allen drei Post-Modi.
- Optionale Schritte können übersprungen werden; Zustände bleiben beim Navigieren erhalten.
- Dekorationen bleiben unabhängig vom Grundlayout.
- Vorschau und Export stimmen hinsichtlich Positionen, Größen und Gestaltung überein.
- Bestehende Auftrittsdatenübernahme, CI-Assets und nicht betroffene Funktionen bleiben erhalten.

## 8. Umsetzung und Abschluss

Erstelle zunächst einen kurzen Refactoring-Plan anhand des tatsächlichen Codes. Implementiere anschließend das neue Layoutsystem und passe die Benutzerführung an. Teste insbesondere kurze und lange Texte, unterschiedliche Elementkombinationen, beide Fotoorientierungen, alle Fotomodi, alle Logomodi und die Slider-Grenzen. Entferne obsolete Implementierung erst nach erfolgreicher Umstellung. Dokumentiere abschließend geänderte Module, Tests, gegebenenfalls notwendige Datenmigrationen und offene Punkte.
