# Anforderungen an den frackwürdig-Postgenerator

## Ziel und Geltungsbereich

Gruppenmitglieder sollen ohne grafische Vorkenntnisse wiedererkennbare Posts erstellen. Freie Foto- und Textposts unterstützen Feed und Story. Ein Auftritt kann Thema eines freien Posts sein. Die standardisierte Terminankündigung hat einen eigenen Modus.

## Postgenerator · Mobile First

Die Startseite zeigt das Logo, den Infobutton und die Karten „Auftrittsankündigung“ und „Post frei gestalten“. Unter ⓘ stehen Version, Release-Datum, Build, Offline-Status und die Updateprüfung.

„Freier Post“ hat drei direkt anwählbare Schritte. „Zurück“ im Export führt zum jeweiligen Einstiegsschritt. Fortschritt und Fußnavigation bleiben außerhalb der Editoren sichtbar. Dazwischen scrollt der Arbeitsbereich. In beiden Modi stehen Haus und Schritte in einer Zeile. Drei gleich breite Balken zeigen den aktuellen Schritt in Gold, vorherige Schritte in hellem Gold und kommende Schritte in Grau. In „Gestalten“ bleibt die Vorschau mit etwa 30 % der App-Höhe über den scrollbaren Einstellungen stehen. Vorschaufläche, Werkzeugleiste und Fußnavigation haben denselben abgedunkelten Bauchweißton. Die Schatten von Werkzeugleiste und Fußnavigation fallen in die scrollbaren Optionen. Die Großansicht zeigt Feed und Story vollständig vor der abgedunkelten Bearbeitungsansicht. Ein Tipp an beliebiger Stelle schließt sie und erhält Entwurf, Schritt und Scrollposition. Die Rücknavigation erhält alle Eingaben. Die Schritte sind nummeriert, vorherige Schritte zeigen einen Haken. Das Haus führt ohne Rückfrage zur Startseite.

**Bearbeitung fortsetzen.** Unter einer Trennlinie erscheint eine dritte Karte mit Miniatur im Ausgabeformat und bis zu zwei Titelzeilen. Ein freier Post qualifiziert sich ab Gestalten oder Direktexport. Eine manuelle oder gegenüber der Vorlage geänderte Ankündigung qualifiziert sich beim Erreichen des Exports. Ein unveränderter Listentermin allein genügt nicht. Vor dieser Schwelle verwirft das Haus die Eingaben. Danach bleiben Schritt, Scrollposition, Werkzeug und Eingaben auch nach Export oder später ungültiger Eingabe erhalten. Dann gilt die letzte gültige Miniatur. Beide neuen Modusstarts erfordern bei vorhandener Bearbeitung eine Bestätigung. Abbrechen erhält die Karte.

1. **Inhalte.** Die Überschrift ist immer sichtbar und auch bei der späteren Textbearbeitung erforderlich. „+ Unterüberschrift hinzufügen“ und „+ Fließtext hinzufügen“ öffnen das jeweilige Feld und setzen den Fokus hinein. Der Papierkorb entfernt Feld und Inhalt. Bei vorhandenem Text fragt die App vorher nach. Die Fotoauswahl ist immer sichtbar. Das Foto ist optional. Ein gültiger Post kann direkt exportiert werden. Beispieltexte sind Platzhalter. „Fließtext“ ist die Bezeichnung in der mobilen Oberfläche für die Rolle `kommentar`.
Posttyp „Feed“ (Vorgabe, 4:5, 1080 × 1350 px) oder „Story“ (9:16, 1080 × 1920 px) wählen. Jedes Format behält seine eigenen Bildausschnitte.

2. **Gestalten.** Unter der Vorschau bleibt die Werkzeugleiste mit Symbolen über den Namen Layout, Foto, Text und Deko fest stehen. Ohne Foto verteilen sich die drei übrigen Bereiche gleichmäßig. Neue Posts starten mit Layout. Der aktive Bereich ist fett und gold unterstrichen. Wechsel per Tipp oder Tastatur, ohne Wischgesten. Nur der ausgewählte Bereich scrollt. Position je Bereich und Auswahl beim Schrittwechsel erhalten. Entfällt der aktive Fotobereich, auf Layout zurückfallen. Deko zeigt die Zusammenfassung und den Button „Dekorieren“. Nur passende Optionen einblenden. Die vier Editoren für Bildausschnitt, Fotoeffekte, Texte und Dekorationen öffnen sich als modale Dialoge mit abgedunkeltem Rand auf allen Seiten, linksbündiger Überschrift und gleich breiten Aktionen „Abbrechen“ und „Übernehmen“. Beim Schließen bleibt die Scrollposition erhalten. Ein Tipp auf den Hintergrund schließt den Editor nicht.

   **Layout.** Reihenfolge im Fotopost: Fotomodus, Logo, Regler und zuletzt „Text oben / Text unten“. Im Vollbild entfällt die letzte Zeile. [Dynamische Layoutregeln](packages/layout-engine/layout.js) mit Live-Vorschau anwenden. Klassisch und Randlos erlauben Text oben oder unten und einen Regler für die Aufteilung. Im Vollbild und bei reinen Textposts verschiebt derselbe Regler den Textblock vertikal. Die Ausgangsposition ist im Vollbild unten und beim Textpost mittig. Beide Positionen bleiben unabhängig voneinander erhalten. Klassisch und reine Textposts bieten „Ohne Logo“ und „Mit Logo“. Mit Logo bleiben die oberen 260 px für das Logo reserviert, auch wenn das Foto oben steht. Nur Randlos und Vollbild bieten „Ohne Logo“, „Mit Logo“ (Vorgabe) und „Logo + Balken“. Beide sichtbaren Varianten reservieren für den Text die 260 px hohe Kopfzeile. Fotos dürfen bei „Mit Logo“ hinter das Logo reichen. Bei „Logo + Balken“ beginnt auch das Foto unter der Kopfzeile. Während der Reglerbedienung markiert eine horizontale Hilfslinie bei Klassisch und Randlos die Aufteilung und bei reinen Textposts die Oberkante des Textblocks. Im Vollbild bleibt sie ausgeblendet.

   **Foto und Text.** Bildausschnitt und bei Klassisch und Randlos Fotoeffekte bearbeiten. Texte ändern, ausrichten und skalieren. Die Vorschau nach jeder Änderung neu berechnen.

   **Deko.** Optional 31 [freie Dekorationen](DECORATIONS.md) per Griff platzieren und gestalten. Das Ebenenmenü erlaubt die Auswahl und Sortierung vor und hinter Texten und Logo. Ein bestätigter Formatwechsel entfernt alle Dekorationen. Die übrigen Layoutänderungen erhalten sie.

3. **Export.** Fertigen Post nochmals zeigen, in der Zielauflösung als PNG speichern und bei unterstützter Dateifreigabe nativ teilen. Hilfslinien und Bedienelemente dürfen nicht im PNG erscheinen.

**Abnahmekriterium für „Nur Text“.** Der vollständige [frackwürdig-Standardtext](tests/apps.js) mit der Überschrift „frackwürdig Improvisationstheater“ und der Unterüberschrift „Frack an, Bühne frei!“ muss mit voreingestelltem Logo sowohl mit vorgegebenen Zeilenumbrüchen als auch mit automatischem Umbruch passen. Er dient als Testfall und wird beim Start nicht eingefügt.

Das Bild bleibt auf dem Gerät. Die Fotoauswahl übernimmt das vollständige Original ohne weiteren Dialog. Unter „Inhalte“ öffnet die Miniatur mit „Zuschneiden“ optional den Grundzuschnitt. Ein geänderter Grundzuschnitt oder ein neues Foto setzt die individuellen Ausschnitte zurück.

Unter „Gestalten“ gilt der Ausschnitt nur für das aktuelle Layout. Grundzuschnitt und individuelle Ausschnitte bleiben beim Schrittwechsel erhalten. Der Grundzuschnitt und „Klassisch“ erlauben freie Seitenverhältnisse. Unter dem Bild steht je nach Modus „Seitenverhältnis frei“ oder „Seitenverhältnis fest“ ohne Formatwahl oder Zahlenwert. Der gewählte Ausschnitt bleibt vollständig sichtbar und wird im Fotobereich zentriert. Bei `cover` öffnet sich der tatsächlich sichtbare Ausschnitt mit festem Rahmenverhältnis. Der Rahmen lässt sich in der Mitte verschieben und an Ecken oder Kanten verstellen. Bei festem Verhältnis bleibt die gegenüberliegende Ecke oder Kantenmitte verankert. Das Original bleibt zugänglich.

Unter „Text“ bietet jedes Layout die Ausrichtung Links (Vorgabe), Zentriert und Rechts an. Vollbildposts erlauben zusätzlich eine Hinterlegung in den Stufen Aus, Normal oder Stark (100 %). Ohne Hinterlegung stehen Normal, Invers, Schwarz und Weiß zur Wahl. Bei Normal und Invers bleibt die Überschrift schnabelgold, die weiteren Texte sind bauchweiß bzw. frackschwarz. Schwarz und Weiß setzen alle Texte einschließlich Überschrift in Frackschwarz bzw. Bauchweiß. Die Textausrichtung gilt für den gesamten Post.

„Texte bearbeiten“ zeigt die aktiven Felder mit Live-Vorschau. Übernehmen aktualisiert Texte und manuelle Zeilenumbrüche für den gesamten Post. Bei Überlauf eine verständliche Warnung zeigen. Abbrechen verwirft die Änderungen.

Klassische Fotos unterstützen Kanten, Befestigung und Rotation. Für Kanten und Befestigung zeigen horizontal scrollbare Kacheln das eigene Foto. Für die Drehung stehen fünf Stufen von −5° bis +5° bereit. Pro Gruppe gilt genau eine Auswahl einschließlich „Keine“ bzw. „Gerade“. Die Kombination bleibt während der Bearbeitung je Layout erhalten.

Keine Anmeldung und keine Cloud-Synchronisierung. Keine manuelle Entwurfsverwaltung. Genau eine Bearbeitung bleibt pro Fenster im Arbeitsspeicher. Keine dauerhafte Speicherung. Der Generator soll auf unterstützten Geräten installierbar sein und nach vollständigem Caching offline funktionieren.

## Gestaltungsentscheidungen

Die gestalterische Referenz ist der **frackwürdig Design Guide, Version 1, Dezember 2026**. Im lokalen Arbeitsbereich liegt er außerhalb des Repositories unter `../Designguide/design_guide.pdf`. Die Typst-Quelle `../Designguide/design_guide.typ` bindet `style.typ` und die Dateien in `kapitel/` ein. Die mobile Bedienoberfläche orientiert sich zusätzlich an der bereitgestellten Referenz „Mobile-App-Oberfläche für Post-Erstellung.png“.

- Seite 20 zeigt eine spezielle Ankündigung. Für freie Fotoposts ist die übliche Reihenfolge Logo, Text und Foto maßgeblich. Den großen Pinguin mit seitlichem Datenblock nicht als Standard übernehmen.
- Frackschwarz und Bauchweiß prägen die Gestaltung. Schnabelgold und Rostrot setzen sparsame Akzente. Für kleine Schrift besonders die Kombinationen Bauchweiß/Schnabelgold und Schnabelgold/Rostrot vermeiden. Fotos dürfen natürliche Farben behalten.
- Lexend Regular und Bold tragen die Hauptinformationen. Caveat Brush ist für ergänzende handschriftliche Hinweise vorgesehen. Wichtige Daten bleiben in der Hauptschrift. Die Wortmarke inklusive Untertitel wird aus der gelieferten Grafik übernommen.
- Klare Hierarchie und bewusst gewählte Freiräume haben Vorrang. Handschriftliche Details und Tape vermitteln das „geordnete Chaos“. Lesbarkeit vor Fotos und ästhetische Qualität bleiben Gegenstand einer Sichtprüfung.
- Den Namen `frackwürdig` immer klein mit ü schreiben. Direkte, freundliche Ansprache, normale Groß- und Kleinschreibung. Authentische Fotos bevorzugen und vor Veröffentlichung die Zustimmung abgebildeter Personen einholen.

## Auftrittsankündigung

1. **Termin.** In der festen Fußleiste steht „Auftritt selbst eingeben“ mit einem goldenen Plus im Kreis. Ohne kommende Termine wird die Aktion als goldener Primärbutton angezeigt. Jede Gruppe hat eine gemeinsame weiße Karte mit dünnem grauem Rand. Eingerückte Linien trennen die einzeln anklickbaren Zeilen. Rechts zeigt ein Chevron die Auswahlmöglichkeit an. Ab dem heutigen lokalen Kalendertag erscheinen die Termine aufsteigend. „Nächster Auftritt“ enthält nur den ersten Termin. Unter „Weitere Auftritte“ stehen die übrigen kommenden Termine. Vergangene Auftritte stehen unter einer eigenen Überschrift in absteigender Reihenfolge. Leere Gruppen entfallen. Die gesamte Terminzeile öffnet direkt „Export“. „Auftritt selbst eingeben“ und unvollständige Entwürfe öffnen „Anpassen“. „Zurück“ stellt Scrollposition und Tastaturfokus wieder her.
2. **Anpassen.** Die Vorschau verwendet dieselbe abgedunkelte Bauchweiß-Fläche und Höhe wie „Gestalten“. Überschrift und Vergrößerungsbutton entfallen. Unter „Inhalt“ Titel mit manuellen Umbrüchen, Datum und Typ vorbelegen und bearbeiten. Bei manueller Eingabe mit dem heutigen lokalen Datum und Improshow starten. „[Titel eingeben]“ ist nur ein Platzhalter. Unter „Schrift“ die gekoppelte Größe von Titel und Datum zwischen 85 und 100 % der automatisch passenden Größe ändern. Die Vorschau sofort aktualisieren und den Export bei fehlenden oder ungültigen Angaben sowie Überlauf sperren. Änderungen je Termin innerhalb der laufenden Bearbeitung erhalten.
3. **Export.** Bei Listenterminen führen der dezente Button „Bearbeiten“ unter der Vorschau und Schritt 2 zur normalen Anpassen-Seite. „Zurück“ führt beim Direkteinstieg zur Liste, nach dem Anpassen wieder zur Bearbeitung. Automatisch erzeugtes Plakat mit deutschem Datum, festem Hintergrund und Lexend-Schriften anzeigen. Titel und Datum gemeinsam skalieren und im oberen 461 px hohen Bereich vertikal zentrieren. Der Grundlinienabstand im Titel beträgt 114 % der Schriftgröße. Vor dem Datum kommen 24 px hinzu. Bei „Improlangform“ steht „Improvisierte“ 53 px über „Langform“. Die zweite Zeile hat dieselbe Grundlinie wie „Improshow“. Ohne Anpassung als PNG mit 1080 × 1350 Pixeln und 300 dpi speichern oder bei vorhandener Dateifreigabe teilen.

## Späterer Umfang

Die Terminliste unabhängig vom App-Update online aktualisieren und bei Fehlern den letzten gültigen Stand mit Aktualisierungsdatum zeigen.

**Weitere Ideen ohne festgelegte Reihenfolge.** Textdekorationen wie Unterstreichung, Textmarker und Rahmen, Kontaktbogen für mehrere Testfälle und quadratische Posts in 1:1. Für die aktuelle Fassung sind weder Rich Text noch automatische Silbentrennung, freie Transformationen regulärer Inhalte oder horizontale und Overlay-Container vorgesehen.

## Abnahmekriterien

Im Generator müssen Vorschau und PNG bei identischen Einstellungen übereinstimmen. Vor Veröffentlichung beide Modi mit typischen und extremen Inhalten prüfen, ungültige Ergebnisse ausschließen und Export sowie Offline-Nutzung auf Zielgeräten verifizieren. Den tatsächlichen Prüfstand führt [STATUS.md](STATUS.md).
