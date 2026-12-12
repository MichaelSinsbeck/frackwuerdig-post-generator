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
| Postgenerator | Vier Schritte vom Inhalt bis zum PNG, lokale Fotoauswahl mit optionalem Grundzuschnitt und individuellen Ausschnitten je Layout, frei scrollende Layoutvorschläge, vorlagenspezifische Anpassungen, lokale Entwürfe. PWA mit Offline-Cache und bedingter Dateifreigabe. |
| Layoutkonfigurator | Desktop-Oberfläche mit Elementbaum, Canvas-Auswahl, Eigenschaften und Testinhalten. Neu, Duplizieren, Verschachteln, Umordnen, Rückgängig/Wiederholen, JSON-Import und -Export sowie PNG-Probe. |
| Entwickler-Vorschau | Separater Testkatalog, lokale JSON-Dateien, Hilfslinien und 100-%-Ansicht. Besteht unabhängig von den Haupt-Apps weiter. |
| Gemeinsame Basis | Vertikale Layout-Engine, Canvas 2D, Originalschriften, transparentes Logo, kombinierbare Kanten, Befestigungen und Drehungen. Fünf Vorlagen in 1080 × 1350 px und drei Testdatensätze. |

## Letzter Teststand

Nach Einführung der Fotogestaltung bestanden in Firefox mit temporärem Profil 56 Prüfungen der Haupt-Apps und 63 der Entwickler-Vorschau. Der Kombinationstest prüft 270 unterschiedliche Renderings auf sichtbare Bildmitte und unterschiedliche Pixelwerte. Neun Beispiele wurden visuell geprüft. Geprüft wurden auch die direkte Fotoübernahme, Formatwahl, fester Vollbildausschnitt und getrennte Ausschnitte im Entwurf.

Historische Ergebnisse aus Firefox mit temporärem Profil. Bei der Dokumentationsaktualisierung wurden die Browser-Tests nicht erneut ausgeführt.

- `tests/apps.html` meldete **41 bestandene Prüfungen** nach der Umstellung auf vier Schritte. Geprüft wurden u. a. Auswahl durch Scrollen und Ziehen, Rücknavigation, Entwurf mit Foto, PNG des gewählten Layouts, Editoroperationen und identische Canvas-Ausgabe beider Apps im selben Browser. Sichtprüfung bei 390 und 320 CSS-Pixeln Breite.
- `tests/preview.html` meldete **61 bestandene Prüfungen** für Geometrie, Ausschnitte, Textüberlauf, Dekorationen, Vorlagen und Export. Die Zahlen sind Momentaufnahmen. Einzelne Tests hängen von Browserfunktionen ab.
- Ein separater Offline-Versuch mit der früheren Generatoroberfläche gelang nach Abschalten des Testservers und erneutem Öffnen der App. Die aktuelle Integration prüft den Cache. Ein kompletter Offline-Neustart nach dem Umbau auf vier Schritte steht aus.

## Empfohlene nächste Arbeit

Die [Arbeitsnotizen](notizen.md) sammeln konkrete Änderungswünsche für die mobile Oberfläche. Als Erstes mit dem Nutzer klären, welche Felder beim Öffnen vorausgewählt sein sollen und welche weiteren Aktionen in „Anpassen“ gehören. Insbesondere das nachträgliche Abschalten des Logos ist eine offene Idee. Bisher sind alle fünf Häkchen gesetzt und das Logo wird unter „Inhalte“ geschaltet.

Für die technische Abnahme bieten sich folgende Schritte an.

1. **Echte Geräte und HTTPS.** Auf Android und iOS Foto aus der Galerie, Hoch- und Querformat, Kantenanfasser, Bildschirmtastatur, freie Karussellbewegung und Zurücknavigation prüfen. Einen Entwurf mit Foto nach Neustart öffnen. PNG in der Galerie prüfen und über das native Menü teilen, soweit angeboten. Nach „Offline verfügbar“ im Flugmodus neu öffnen und exportieren.
2. **Update und Veröffentlichung.** Ziel für statisches Hosting festlegen. GitHub Pages wurde erwogen. Unter dem tatsächlichen Unterpfad testen, ob Vorlagen, Fonts, Icons und Service Worker laden. Mit einem alten Entwurf und einer neuen Rezeptversion den Cache-Wechsel erproben.
3. **Robustheit.** Große Handyfotos, Speicherbedarf mehrerer Canvas-Vorschauen und lange Texte auf schwächeren Geräten testen. Fehler bei fehlenden Assets und fehlerhaften Rezepten einzeln abfangen. Strategie für Entwürfe mit nicht mehr angebotenen Vorlagenversionen entscheiden.
4. **Spätere Funktionen** erst nach Abstimmung beginnen. Der getrennte Ankündigungsmodus, denkbare Textdekorationen und weitere Ausgabeformate sind in den [Anforderungen](REQUIREMENTS.md) abgegrenzt.

## Bekannte Grenzen und Stolperstellen

- **Vorlagenkatalog.** Beide Haupt-Apps laden alle gelisteten Dateien gemeinsam. Eine fehlende oder syntaktisch kaputte Datei kann den Start beider Apps verhindern. Der Editor öffnet den ersten Eintrag und verwendet dessen Typografie als Vorgabe. „Neu“ setzt außerdem die ID `textpost` und die aktuelle Struktur ihres Textcontainers voraus. Vor Umbenennung oder Entfernung diese Abhängigkeiten prüfen.
- **Prüfung und Freigabe.** Es gibt programmatische Prüfungen, kein vollständiges JSON Schema. Ein erfolgreicher Export belegt die Berechenbarkeit für den aktuellen Testinhalt. Weitere Inhalte, Varianten und die Lesbarkeit vor Fotos separat prüfen. Die Entwickler-Vorschau durchläuft weniger Prüfungen als die Haupt-Apps.
- **Entwürfe.** Gespeichert wird ein Vorlagenschlüssel, kein vollständiger Rezeptstand. Fehlt der Schlüssel beim Wiederöffnen, kann ein anderer passender Vorschlag ausgewählt werden. Wechsel von Host, Port oder HTTP zu HTTPS führt zu einem anderen lokalen Speicherbereich.
- **PWA.** Bei scheinbar unverändertem Generator zuerst den aktiven Service Worker und die Cache-Version prüfen. Websitedaten zu löschen entfernt auch Entwürfe. Der WLAN-Test über HTTP reicht für die Oberfläche, aber nicht zur PWA-Abnahme.
- **Alte Fotodekorationen.** „Polaroid“ mit gleichmäßigem 16-px-Rand heißt jetzt „Foto“. Neue Polaroids haben unten 80 px Rand. Für die Freigabe der drei Gruppen siehe Layout-Spezifikation.
