# Freie Dekorationen im Postgenerator

Bedienung und technische Regeln · 15. Dezember 2026 · [Galerie mit allen 31 Entwürfen](docs/dekorationen.html)

Die Galerie lässt sich direkt im Browser öffnen. Dunkel, Hell und Rostrot wechseln den Untergrund. Die Nummern entsprechen dem Katalog unten. Die Beispiele zeigen Formen mit festem Beispieltext und festen Abmessungen. Die App berechnet die Motive dynamisch im Deko-Editor.

Die Regeln hier konkretisieren [Schritt 4 des Layoutkonzepts](LAYOUT_REFACTORING.md#3-benutzerführung). Für freie Dekorationen gilt jetzt die Aufteilung in zwei Ebenen vor und hinter Texten und Logo.

## 1. Arbeitsablauf

Unter **Gestalten → Deko → Dekorieren** öffnet sich der optionale Editor. Auch die Auftrittshinweise im freien Post verwenden freie Eingaben ohne Verknüpfung zur Terminliste.

Die Werkzeugleiste hat sechs gleich breite Plätze in einer Zeile mit Symbol über dem Namen. **Neu**, **Ebenen**, **Text**, **Schrift**, **Kontur** und **Löschen** behalten ihre Position. Unpassende Werkzeuge sind deaktiviert. Die Vorschau bleibt beim Auswählen und Abwählen gleich groß. Der Dialog liegt über der abgedunkelten Ansicht „Gestalten“. Galerie und Ebenenliste öffnen sich am unteren Bildschirmrand.

1. **Neu** öffnet von unten eine scrollbare Galerie mit Kategorieüberschriften, echten Miniaturen und möglichst vier Spalten. Ein Tipp fügt das Motiv in seiner Standardgröße mittig im Post ein, schließt die Galerie und wählt es aus. Mehrere Exemplare sind möglich.
2. **Auswählen** geht per Tipp auf das Objekt oder im Ebenenmenü. Tippen auf freie Fläche hebt die Auswahl auf.
3. **Schrift** zeigt die Schriftfarbe als Unterstrich, **Kontur** die Konturfarbe als Ring. Bei einfarbigen Motiven trägt der Ring die Beschriftung **Farbe**. Die schwebende Palette zeigt die vier CI-Farben mit markierter Auswahl. Ein Tipp wendet die Farbe an und schließt die Palette. Ein Tipp daneben oder Escape schließt sie ohne Änderung.
4. **Text** öffnet die Texteingabe im selben Dialog. Bei neuen Textmotiven öffnet sie sich automatisch. Griffe, Werkzeugleiste und Editoraktionen verschwinden. Die Vorschau zeigt Änderungen unmittelbar. **Fertig** übernimmt die Eingabe einschließlich Zeilenumbrüchen. **Abbrechen** oder Escape stellt nur den vorherigen Text wieder her. Das Motiv bleibt ausgewählt. Das Schließen der Bildschirmtastatur lässt den Textmodus geöffnet.
5. **Abbrechen** stellt die ursprünglichen Objekte und ihre Reihenfolge wieder her. **Übernehmen** speichert die Änderungen im laufenden Post. Sie erscheinen in jeder Postvorschau und im Export. Nur in „Deko“ reagieren sie auf Eingaben. Die Fotobearbeitung bleibt davon getrennt.

## 2. Bewegung und Anfasser

Alle Funktionen sind mit einem Finger oder der Maus erreichbar. Sichtbare Griffe behalten ihre Bildschirmgröße, ihre Trefferflächen sind größer. Erst das Objekt platzieren, dann bei Bedarf die Ankerpunkte justieren. Beim Ziehen oder Drehen des ganzen Objekts bewegen sich alle Anker mit. Dabei bleibt die Form erhalten.

| Geometrie | Bedienung |
|---|---|
| Proportional | Eckgriffe skalieren gleichmäßig, separater Griff dreht. |
| Frei | Seitengriffe ändern eine Dimension, Eckgriffe beide, separater Griff dreht. |
| Linear | Zwei Endpunkte bestimmen Länge und Richtung. Ziehen am Motiv verschiebt beide. Kein Drehgriff nötig. |
| Textadaptiv | Wie frei, mit textabhängiger Mindestgröße und fester Schriftgröße. Text und Form drehen gemeinsam. |

Konturen behalten bei Größenänderungen ihre Stärke im Koordinatensystem des Posts. Objekte dürfen über den Rand ragen. Am Postrand wird abgeschnitten. Auch bei außerhalb liegenden Griffen muss das Objekt über „Ebenen“ erreichbar bleiben. Für vollständig außerhalb liegende Objekte erscheint nach Auswahl ein Verschiebegriff am Vorschaurand.

## 3. Text und Farben

Alle texttragenden Motive starten mit `[Text eingeben]`. Beim ersten Bearbeiten des unveränderten Platzhalters den Text markieren. Löschen bis zum leeren Text ist erlaubt. Die Form bleibt erhalten. Bei leerer Second Voice ohne Pfeil bleibt der Eintrag über „Ebenen“ bearbeitbar.

Schrift und Linien sollen wirken, als wären sie mit demselben Stift gezeichnet. Ein einziger interner Parameter `penWidth` legt die Strichstärke aller Dekorationen in Postkoordinaten fest. In der Galerie heißt er `--pen-width`. Es gibt dafür keinen Regler in der App.

- **Caveat Brush** gemäß Designguide. Aus dem Verhältnis der bisherigen Vorschau ergibt sich `Schriftgröße = penWidth × 24 / 3,3`. Die Galerie verwendet 3,3 SVG-Einheiten und damit Schriftgröße 24. Bei einer Änderung Text neu messen und die Mindestmaße aller texttragenden Formen neu berechnen.
- Das Skalieren eines einzelnen Objekts ändert weder Stiftbreite noch Schriftgröße. Beim Verkleinern der gesamten Ansicht für Vorschau und Miniaturen skalieren beide gemeinsam.
- Nur manuelle Zeilenumbrüche, auch bei Größenänderungen. Leerzeilen erhalten.
- Die längste Zeile und die Höhe des gesamten Textblocks bestimmen zusammen mit dem Innenabstand das kleinste passende Textfeld. Bei nicht rechteckigen Formen die nutzbare Innenfläche berücksichtigen. Beim Ticket bleibt der linke Abschnitt bis zur Abrisslinie frei.
- Anfangs kleinstmögliche Form. Manuell vergrößerte Breite und Höhe jeweils als Mindestmaß merken. Längerer Text vergrößert die Form bei Bedarf. Kürzerer Text lässt sie bis zum gespeicherten Maß schrumpfen. Text horizontal und vertikal im nutzbaren Feld zentrieren.
- [CI-Palette](public/data/ci.json) mit Frackschwarz, Bauchweiß, Schnabelgold und Rostrot. Wählbare Farben starten bei jedem neuen Objekt mit Schnabelgold. Ausnahme ist die separat wählbare Schriftfarbe, die mit Bauchweiß startet.

| Farbregel | Bedienung |
|---|---|
| Einfarbig | Eine Farbe für Linie, Fläche oder Schrift. Bei Second Voice mit Pfeil gilt sie für beide Teile. |
| Gefüllt | Deckende Fläche frei wählbar. Schrift automatisch kontrastreich in Frackschwarz oder Bauchweiß. |
| Kontur mit Text | Transparente Innenfläche. Kontur und Schrift unabhängig aus allen vier Farben wählen. |
| Blasen | Bauchweiß gefüllt, Schrift Frackschwarz. Entwurf mit frackschwarzer Kontur. Keine Farbauswahl. |
| Textmarker | Grundfarbe wählbar, feste reduzierte Deckkraft. |

## 4. Motivkatalog

Flache Vektoren mit leicht unregelmäßigen Linien. Einzelne Details wie die umgeschlagene Ecke dürfen einen zweiten flachen Farbton nutzen. Keine Verläufe, Texturen oder räumlichen Schatten. Die Nummern aus dem ersten Entwurf bleiben zur Abstimmung erhalten. 21 entfällt, 26 und 28 sind zurückgestellt.

| Nr. | Motiv | Geometrie und Besonderheiten | Farbregel |
|---|---|---|---|
| 01 | Post-it-Note | Textadaptiv, umgeklappte Ecke | Gefüllt |
| 02 | Kringel | Textadaptiv, teilweise doppelte Ellipse | Kontur mit Text |
| 03 | Tape-Streifen | Textadaptiv, zwei Abrisskanten | Gefüllt |
| 04 | Pinselstrich | Textadaptiv, ausgefranste Enden | Gefüllt |
| 05 | Ticket | Textadaptiv, quadratischer linker Abschnitt mit fester Breite bei gleicher Höhe, Aussparungen und Abrisslinie | Gefüllt |
| 06 | Sternchen | Textadaptiver unregelmäßiger Zackenstern | Kontur mit Text |
| 07 | Banner | Textadaptiv, eingeschnittene Enden | Kontur mit Text |
| 08 | Sprechblase | Textadaptiv, Spitze frei setzen, Ansatz folgt der Richtung | Blasen |
| 09 | Gedankenblase | Textadaptiv, Zielpunkt bestimmt Richtung und Abstand der kleinen Blasen | Blasen |
| 10 | Second Voice | Textadaptiv, reine Schrift | Einfarbig |
| 11 | Second Voice mit Pfeil | Textadaptiv, Zielanker für die Pfeilspitze, Ansatz automatisch mittig an einer der vier Textseiten | Einfarbig |
| 12 | Gerader Pfeil | Linear | Einfarbig |
| 13 | Gebogener Pfeil | Linear, zusätzlicher Griff für die Krümmung | Einfarbig |
| 14 | Schleifenpfeil | Linear, Schleife automatisch berechnet | Einfarbig |
| 15 | Unterstreichung | Linear | Einfarbig |
| 16 | Doppelte Unterstreichung | Linear | Einfarbig |
| 17 | Kreis | Frei, auch elliptisch | Einfarbig |
| 18 | Rahmen | Frei | Einfarbig |
| 19 | Rahmenecken | Frei | Einfarbig |
| 20 | Textmarker | Frei | Textmarker |
| 22 | Herz | Proportional | Einfarbig |
| 23 | Stern | Proportional, ohne Text | Einfarbig |
| 24 | Ausrufezeichen | Proportional, Kontur eines unregelmäßigen Rechtecks mit separatem Punkt | Einfarbig |
| 25 | Fragezeichen | Proportional, geschlossene Kontur mit separatem Punkt | Einfarbig |
| 27 | Schnörkel | Proportional | Einfarbig |
| 29 | Welle | Linear, nur entlang der Laufrichtung strecken | Einfarbig |
| 30 | Pinguinspuren | Linear, Anzahl und Position der Füße dynamisch | Einfarbig |
| 31 | Bildmarke | Proportional, ohne Drehgriff | Originalfarben |
| 32 | Wortmarke | Proportional, ohne Drehgriff | Originalfarben |
| 33 | Wort-Bild-Marke nebeneinander | Proportional, ohne Drehgriff | Originalfarben |
| 34 | Wort-Bild-Marke übereinander | Proportional, ohne Drehgriff | Originalfarben |

01–07 bilden die Kategorie „Auftrittshinweise“. Tape und Post-it erscheinen dort nur einmal. 08–11 sind Kommentare, 12–14 Pfeile, 15–17 und 20 Markierungen, 18–19 Rahmen, 22–25 Reaktionen, 27 und 29 Kritzeleien, 30 Marke und 31–34 Logos.

Die Pinguinspuren laufen vom Start zum Ende. Die Füße bleiben gleich groß, wechseln links und rechts und zeigen leicht nach außen. Der Algorithmus verteilt ganze Abdrücke möglichst gleichmäßig. Auch für sehr kurze Strecken muss die Berechnung stabil bleiben.

## 5. Ebenen und Auffindbarkeit

Das Ebenenmenü öffnet von unten. Ganz oben steht das vorderste Objekt. Die Reihenfolge im Menü ist von oben nach unten wie folgt.

1. Vordere Dekorationen
2. Gesperrte Gruppe „Texte und Logo“ einschließlich zugehöriger Hinterlegungen
3. Hintere Dekorationen
4. Gesperrte Gruppe „Foto und Hintergrund“ einschließlich Fotoeffekten

Neue Objekte kommen ganz nach oben in ihrer Gruppe. Tape, Post-it und Textmarker starten hinten, die übrigen vorne. Am Griff lassen sich Dekorationen innerhalb einer Gruppe und über die Grenze „Texte und Logo“ hinweg ziehen. Keine Dekoration wandert unter das Foto.

Jede Zeile zeigt Griff, Motivname, möglichst eine Miniatur des tatsächlichen Objekts mit Farbe und Drehung sowie gegebenenfalls den Textanfang. Die aktuelle Auswahl ist hervorgehoben. Antippen wählt aus und schließt das Menü.

Für Schwarz auf Schwarz und verdeckte Objekte sind ein neutralgrauer Miniaturhintergrund und ein zweifarbiger Auswahlrahmen vorgesehen. Als zusätzliche Orientierung kann die ausgewählte Form kurz kontrastreich hervorgehoben werden. Alle Bedienhilfen liegen außerhalb des exportierten Bilds.

## 6. Layout und Format

Änderungen an Inhalt, Schrift, Logo, Foto, Ausschnitt, Fotomodus und Layout lassen bei gleichbleibendem Format alle Dekorationen unverändert. Es gibt keine automatische Bindung an Text oder Foto.

Bei einem tatsächlichen Wechsel zwischen Feed und Story mit vorhandenen Dekorationen vor jeder Zustandsänderung fragen.

> **Postformat ändern?**
>
> Beim Wechsel des Postformats werden alle Dekorationen gelöscht. Dieser Vorgang kann nicht rückgängig gemacht werden.
>
> **Abbrechen** · **Format ändern**

Abbrechen erhält den vollständigen bisherigen Zustand. Bestätigen löscht alle Dekorationen und die Auswahl und wechselt das Format. Beim Zurückwechseln kehren die Objekte nicht zurück. Ohne Dekorationen entfällt der Dialog. Die bestehenden Bildausschnitte je Format bleiben davon unabhängig.

## 7. Technische Umsetzung

- [Arbeitsstand](apps/post-generator/main.js) um geordnete Objekte mit stabiler Objektreferenz, Motivtyp, Ebene, Transformation, lokalen Ankern, Mindestmaßen, Farben und Text ergänzen. Auswahl und aktive Geste getrennt verwalten. Dekorationen beim Schutz laufender Entwürfe vor Updates berücksichtigen.
- [Grundlayout](packages/layout-engine/layout.js) unabhängig berechnen. Die Zeichenbefehle müssen die Grenze zwischen Foto und regulären Inhalten eindeutig erkennen lassen. [Canvas-Renderer](packages/renderer/canvas.js) an dieser Grenze und nach den regulären Inhalten um die beiden Dekorationsgruppen ergänzen. Die bestehenden [Fotoeffekte](packages/renderer/decorations.js) bleiben eigenständig.
- Geometrie in Postkoordinaten berechnen. Zeigerpositionen aus der CSS-Vorschau umrechnen und für Anker die inverse Objekttransformation anwenden. Für Auswahl und Miniaturen tatsächliche Pfadgrenzen einschließlich Strich, Spitze und Schleife verwenden. Trefferflächen auch für dünne Linien vorsehen.
- Lokale Vorlage für die Umsetzung ist `incoming/frack-decorations.zip`. Das Archiv ist von Git ausgeschlossen. Der [Renderer](packages/renderer/motifs.js) enthält die überarbeiteten Formen, Anker und Farbregeln und benötigt das Archiv nicht. Die Galerie enthält die benötigten Beispielpfade direkt und funktioniert ohne Archiv.
- Handschrift vor dem Messen laden. Bei der Integration Schrift und Lizenz sowie alle erforderlichen Module und Assets im [Pages-Build](.github/build_pages.py) und [Offline-Cache](apps/post-generator/sw.js) berücksichtigen. Vorschau und PNG verwenden denselben Zeichenweg.

## 8. Checkliste für die manuelle Abnahme

- [ ] Alle 31 Motive in Feed und Story auch mehrfach einfügen, auswählen, bearbeiten und löschen. Freier Post ohne Deko bleibt pixelgleich. Direktexport und Auftrittsankündigung bleiben nutzbar.
- [ ] Alle Griffe per Einfingerbedienung und Maus prüfen, auch nach Drehung. Beim Verschieben bleiben Anker relativ zum Objekt an derselben Stelle. Pinguinspuren kurz, lang und in umgekehrter Richtung testen.
- [ ] Interne Stiftbreite um 10 % erhöhen. Alle Konturen und Deko-Schriftgrößen wachsen um 10 %. Die regulären Posttexte bleiben unverändert. Verhältnis in Miniatur, Vorschau und Export vergleichen.
- [ ] Text mit Leerzeilen, langer Zeile und leerem Inhalt testen. Nach Vergrößern, Verlängern und Kürzen stimmen Mindestmaße, Zentrierung und Schriftgröße.
- [ ] Farbregeln und Standardwerte prüfen. Bei 02, 06 und 07 beide Farben unabhängig ändern. Textmarker bleibt teiltransparent und Tape deckend.
- [ ] Schwarze, verdeckte, leere und angeschnittene Objekte per Ebenenmenü wiederfinden. Reihenfolge beidseits der gesperrten Gruppen in Vorschau und PNG vergleichen.
- [ ] Grundlayout ändern, Formatwechsel abbrechen, bestätigen und zurückwechseln. Keine unbeabsichtigte Änderung oder Wiederherstellung.
- [ ] Auf Android und iOS Tastatur, Werkzeugleiste, Ebenenmenü und Galerie prüfen. Export offline in beiden Größen mit der Vorschau vergleichen. Keine Griffe oder Auswahlmarkierungen im PNG.

## 9. Noch abzustimmen

Die erste Fassung nutzt 55 % Deckkraft beim Textmarker, eine frackschwarze Blasenkontur und 8,25 px Stiftbreite bei 60 px Schriftgröße im Post. Die Handhabung vollständig außerhalb liegender Objekte ist noch zu prüfen. Duplizieren, Rückgängig/Wiederholen und Spiegeln bleiben im [Backlog](STATUS.md).
