# Projektstand · 12. Dezember 2026

Ausgangspunkt ist der geprüfte Quellstand `1ac4f4f` auf `main`. Beide Haupt-Apps sind lokal nutzbar. Die Entwickler-Vorschau ist als eigenständiges Testwerkzeug abgeschlossen. Für eine Veröffentlichung oder eine Abnahme auf echten Mobilgeräten liegt noch kein Nachweis vor.

## Einstieg für die nächste Sitzung

1. `git status --short` prüfen und vorhandene Änderungen berücksichtigen. Der letzte lokale Rechner- und WLAN-Test endete mit gestoppten Servern.
2. [README](README.md) für Start, Adressen, Tests und Veröffentlichung lesen. Der Projektstamm öffnet die Entwickler-Vorschau. Die beiden produktiven Oberflächen haben eigene Unterpfade.
3. Je nach Aufgabe [Anforderungen](REQUIREMENTS.md), [Architektur und Einstiegspunkte](ARCHITECTURE.md) oder [Rezeptformat](LAYOUT_SPEC.md) heranziehen. Die Designquellen liegen außerhalb des Repositories, siehe Anforderungen.
4. Vor Änderungen einen Ausgangsfall in der betroffenen App nachvollziehen. Für reine Gestaltungsänderungen zuerst prüfen, ob eine JSON-Vorlage genügt. Nach Änderungen am Generator die Cache-Version beachten.

## Was funktioniert

| Bereich | Aktueller Stand |
|---|---|
| Postgenerator | Vier Schritte vom Inhalt bis zum PNG, lokale Fotoauswahl mit optionalem Grundzuschnitt und individuellen Ausschnitten je Layout, frei scrollende Layoutvorschläge, vorlagenspezifische Anpassungen, feste Navigation und Moduszeile „Freier Post“. PWA mit Offline-Cache und bedingter Dateifreigabe. |
| Layoutkonfigurator | Desktop-Oberfläche mit Elementbaum, Canvas-Auswahl, Eigenschaften und Testinhalten. Neu, Duplizieren, Verschachteln, Umordnen, Rückgängig/Wiederholen, JSON-Import und -Export sowie PNG-Probe. |
| Entwickler-Vorschau | Separater Testkatalog, lokale JSON-Dateien, Hilfslinien und 100-%-Ansicht. Besteht unabhängig von den Haupt-Apps weiter. |
| Gemeinsame Basis | Vertikale Layout-Engine, Canvas 2D, Originalschriften, transparentes Logo, kombinierbare Kanten, Befestigungen und Drehungen. Sieben Vorlagen in 1080 × 1350 px und drei Testdatensätze. |

## Letzter Teststand

Nach Ergänzung der Textoptionen bestanden in Firefox mit temporärem Profil 101 Prüfungen der Haupt-Apps und 99 der Entwickler-Vorschau. Die Tests umfassen Live-Vorschau, manuelle Zeilenumbrüche, Layoutwechsel bei Überlauf, Invers und exportierte Textfreigaben. Alle sieben Vorlagen wurden mit drei Testdatensätzen geprüft, die neuen zusätzlich auf 16:9-Zuschnitt, Logooptionen und identische Ausgabe in Generator und Konfigurator. Der Kombinationstest prüft 270 unterschiedliche Renderings auf sichtbare Bildmitte und unterschiedliche Pixelwerte. Neun Beispiele wurden visuell geprüft. Geprüft wurden auch die direkte Fotoübernahme, Formatwahl, fester Vollbildausschnitt und getrennte Ausschnitte beim Layoutwechsel, sichtbare Navigation und Neustart.

Historische Ergebnisse aus Firefox mit temporärem Profil. Bei der Dokumentationsaktualisierung wurden die Browser-Tests nicht erneut ausgeführt.

- `tests/apps.html` meldete **41 bestandene Prüfungen** nach der Umstellung auf vier Schritte. Geprüft wurden u. a. Auswahl durch Scrollen und Ziehen, Rücknavigation, Entwurf mit Foto, PNG des gewählten Layouts, Editoroperationen und identische Canvas-Ausgabe beider Apps im selben Browser. Sichtprüfung bei 390 und 320 CSS-Pixeln Breite.
- `tests/preview.html` meldete **61 bestandene Prüfungen** für Geometrie, Ausschnitte, Textüberlauf, Dekorationen, Vorlagen und Export. Die Zahlen sind Momentaufnahmen. Einzelne Tests hängen von Browserfunktionen ab.
- Ein separater Offline-Versuch mit der früheren Generatoroberfläche gelang nach Abschalten des Testservers und erneutem Öffnen der App. Die aktuelle Integration prüft den Cache. Ein kompletter Offline-Neustart nach dem Umbau auf vier Schritte steht aus.

## Empfohlene nächste Arbeit

Die [Arbeitsnotizen](notizen.md) sammeln konkrete Änderungswünsche für die mobile Oberfläche. Beim Start und bei „Neuen Post erstellen“ sind nur Überschrift und Foto vorausgewählt. Das Logo ist standardmäßig sichtbar und wird unter „Anpassen“ für alle Layouts geschaltet. Die Gruppe „Foto“ enthält Zuschnitt und Effekte.

Für die technische Abnahme bieten sich folgende Schritte an.

1. **Echte Geräte und HTTPS.** Auf Android und iOS Foto aus der Galerie, Hoch- und Querformat, Kantenanfasser, Bildschirmtastatur, freie Karussellbewegung und Zurücknavigation prüfen. PNG in der Galerie prüfen und über das native Menü teilen, soweit angeboten. Nach „Offline verfügbar“ im Flugmodus neu öffnen und exportieren.
2. **Update und Veröffentlichung.** Ziel für statisches Hosting festlegen. GitHub Pages wurde erwogen. Unter dem tatsächlichen Unterpfad testen, ob Vorlagen, Fonts, Icons und Service Worker laden. Mit einer neuen Rezeptversion den Cache-Wechsel erproben.
3. **Robustheit.** Große Handyfotos, Speicherbedarf mehrerer Canvas-Vorschauen und lange Texte auf schwächeren Geräten testen. Fehler bei fehlenden Assets und fehlerhaften Rezepten einzeln abfangen.
4. **Spätere Funktionen** erst nach Abstimmung beginnen. Der getrennte Ankündigungsmodus, denkbare Textdekorationen und weitere Ausgabeformate sind in den [Anforderungen](REQUIREMENTS.md) abgegrenzt.

## Bekannte Grenzen und Stolperstellen

- **Vorlagenkatalog.** Beide Haupt-Apps laden alle gelisteten Dateien gemeinsam. Eine fehlende oder syntaktisch kaputte Datei kann den Start beider Apps verhindern. Der Editor öffnet den ersten Eintrag und verwendet dessen Typografie als Vorgabe. „Neu“ setzt außerdem die ID `textpost` und die aktuelle Struktur ihres Textcontainers voraus. Vor Umbenennung oder Entfernung diese Abhängigkeiten prüfen.
- **Prüfung und Freigabe.** Es gibt programmatische Prüfungen, kein vollständiges JSON Schema. Ein erfolgreicher Export belegt die Berechenbarkeit für den aktuellen Testinhalt. Weitere Inhalte, Varianten und die Lesbarkeit vor Fotos separat prüfen. Die Entwickler-Vorschau durchläuft weniger Prüfungen als die Haupt-Apps.
- **Arbeitsstand.** Keine Speicherung beim Neuladen. Bestehende IndexedDB-Entwürfe bleiben unberührt, die Oberfläche bietet keinen Zugriff mehr.
- **PWA.** Bei scheinbar unverändertem Generator zuerst den aktiven Service Worker und die Cache-Version prüfen. Websitedaten zu löschen entfernt auch Entwürfe. Der WLAN-Test über HTTP reicht für die Oberfläche, aber nicht zur PWA-Abnahme.
- **Alte Fotodekorationen.** „Polaroid“ mit gleichmäßigem 16-px-Rand heißt jetzt „Foto“. Neue Polaroids haben unten 80 px Rand. Für die Freigabe der drei Gruppen siehe Layout-Spezifikation.

## To-do-Liste · Stand 13. Dezember 2026

### Freier Post

- [x] „Fotopost randlos“ mit Foto unten über die gesamte Breite erstellen.
- [x] „Foto oben randlos“ mit optionaler Logoüberlagerung und schaltbarer Hinterlegung erstellen.
- [x] Beide Vorlagen in den Katalog aufnehmen und mit und ohne Logo, verschiedenen Fotoformaten und langen Texten prüfen.
- [x] Textausrichtung, Vollbildposition, Hinterlegung, inverse Schrift und Textbearbeitung mit Live-Vorschau ergänzen.
- [ ] Längere Texte in Textpost ermöglichen
- [x] Namen der Layouts konsistent machen
- [ ] Layoutränder mit Logo konsistent machen
- [ ] Freiform-Dekorationen ermöglichen

### Moduswahl und Auftrittsankündigungen

Für eine spätere Ausbaustufe vorgesehen. Vor der Umsetzung die Datenfelder und das Ankündigungslayout abstimmen.

- [ ] Festlegen, welche Angaben aus der Auftrittsliste kommen und welche zentral vorgegeben werden.
- [ ] `public/data/auftritte.json` mit Beispieldaten für kommende Auftritte anlegen.
- [ ] Auswahl kommender Auftritte mit lokalem Datum und deutscher Zeitangabe umsetzen.
- [ ] Termine online aktualisieren und bei Ladefehlern den letzten gültigen Stand mit Aktualisierungsdatum anzeigen.
- [ ] Ankündigung nach Auswahl des Auftritts gemäß Designguide automatisch erstellen und ohne weitere Konfiguration zum Export führen.
- [ ] Startseite mit den Auswahlkarten „Freier Post“ und „Auftrittsankündigung“ nach dem Mockup umsetzen.

### Veröffentlichung und PWA

- [ ] Hosting festlegen und bei Wahl von GitHub Pages das Repository dafür vorbereiten.
- [ ] Am tatsächlichen HTTPS-Unterpfad prüfen, ob Vorlagen, Schriften, Grafiken, Manifest und Service Worker laden.
- [ ] Festlegen und umsetzen, wie neue App-Versionen aktiviert werden, ohne laufende Arbeiten zu verlieren. Den Cache-Wechsel mit einer geänderten Vorlage testen.
- [ ] Entscheiden, ob ein Installationsbutton oder ein Installationshinweis sinnvoll ist.

### Gerätetests und Robustheit

- [ ] Auf Android und iOS Galerieauswahl, Zuschnitt, Bildschirmtastatur, feste Navigation und Karussell im Hoch- und Querformat prüfen.
- [ ] Auf beiden Plattformen PNG in der Galerie prüfen und das native Teilen testen, sofern verfügbar.
- [ ] App über HTTPS installieren, nach „Offline verfügbar“ im Flugmodus neu öffnen und ein PNG exportieren.
- [ ] Auf schwächeren Geräten große Fotos, mehrere Vorschauen und lange Texte testen.
- [ ] Fehlerhafte Vorlagen und fehlende Grafiken einzeln abfangen, damit die übrigen Vorlagen nutzbar bleiben.

### Ideen zur Entscheidung

Diese Punkte sind noch nicht zur Umsetzung beschlossen.

- [ ] Automatische Zwischenspeicherung des aktuellen Posts prüfen.
- [ ] Textdekorationen wie Unterstreichungen, Textmarker und Rahmen besprechen.
- [ ] Bedarf an quadratischen Posts (1:1) und Storys (9:16) klären.
- [ ] Kontaktbogen zum Vergleich mehrerer Testfälle in der Entwickler-Vorschau erwägen.
