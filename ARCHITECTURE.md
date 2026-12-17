# Architektur des Postgenerators

Der [Postgenerator](apps/post-generator/index.html) läuft als statische Webapp mit ES-Modulen und Canvas 2D. Die [lokale Startseite](index.html) leitet zur App weiter. Auf GitHub Pages liegt die App direkt unter der Projektadresse. [Anforderungen](REQUIREMENTS.md) und [Projektstand](STATUS.md) beschreiben die Bedienung und offene Aufgaben.

## Ablauf

[main.js](apps/post-generator/main.js) steuert Moduswahl, Navigation, Arbeitsstand und Export. [studio.js](packages/shared/studio.js) lädt die [CI-Daten](public/data/ci.json), Lexend, Logo und Fotodekorationen. Die Texte werden nach dem Laden der Schriften im Browser gemessen. Eingaben und Fotos bleiben lokal im Arbeitsspeicher. Nach Erreichen der [Fortsetzen-Kriterien](README.md#bearbeitung-fortsetzen) blendet das Haus den Editor nur aus. Formular, Canvas, Werkzeug und Terminzuordnungen bleiben bestehen. Die separate verkleinerte Vorschau übersteht ungültige Eingaben. Fortsetzen zeigt den Editor und stellt die Scrollposition wieder her. Ohne fortsetzbare Arbeit oder nach bestätigtem Neustart leert `resetEditor` den Zustand. `setupUpdates` berücksichtigt die unterbrochene Bearbeitung auch im Hauptmenü.

### Freier Post

1. [free-post.js](packages/layout-engine/free-post.js) legt Ausgabeformat, Schriftregeln, Fotomodus, Textposition und Balanceregler fest. [text.js](apps/post-generator/text.js) steuert die Textoptionen und den Bearbeitungsdialog.
2. [layout.js](packages/layout-engine/layout.js) misst den Textblock und ermittelt bei Bedarf per binärer Suche die größte zulässige Schriftgröße. Die aktive Logo-Kopfzeile reserviert 260 px, außer bei überlagertem randlosem Foto oben. Im Vollbild bleibt das Logo über dem Hintergrundfoto, der Text berücksichtigt den Schutzraum.
3. Bei Klassisch und Randlos interpoliert der Regler die Fotohöhe zwischen Minimum, automatischer Aufteilung und Maximum. Im Vollbild bewegt er den Textblock. [crop.js](packages/shared/crop.js) bearbeitet den Bildausschnitt. Der Generator merkt sich die Ausschnitte je Format und Variante.
4. [canvas.js](packages/renderer/canvas.js) zeichnet die Szene in Zielauflösung. [effects.js](apps/post-generator/effects.js) bietet die in [modifiers.js](packages/shared/modifiers.js) definierten Kombinationen an. [decorations.js](packages/renderer/decorations.js) zeichnet die Effekte. Bei Randlos gibt das Layout die zu gestaltenden Kanten in `image.sides` vor. Schnittmasken liegen innerhalb des Fotorechtecks. Handgezeichnete Linien sind auf der Fotokante zentriert. Die Hilfslinie bleibt außerhalb des Canvas.
5. [deko.js](apps/post-generator/deko.js) verwaltet die Auswahl und die Gesten auf einer separaten Bedienfläche. Im Arbeitsstand enthält `layers` die Objekte von hinten nach vorne. Ein `null`-Eintrag steht für die feste Gruppe aus Texten und Logo. Der Renderer zeichnet die hinteren Objekte nach `photoEnd` Foto-Befehlen und die vorderen nach den übrigen Befehlen. [motifs.js](packages/renderer/motifs.js) erzeugt die Pfade in lokalen Koordinaten und leitet die Größe von Caveat Brush aus `penWidth` ab. Beim Ziehen verwendet der Renderer die bereits berechnete Szene erneut.

### Auftrittsankündigung

[announcement.js](apps/post-generator/announcement.js) lädt die [Termine](public/data/auftritte.json), validiert die Eingaben und zeichnet das feste Plakat. Es skaliert Titel und Datum gemeinsam und ergänzt die PNG-Auflösung von 300 dpi.

### Export und Auslieferung

Beide Modi exportieren den sichtbaren Canvas über `toBlob`. Seine CSS-Größe beeinflusst die PNG-Auflösung nicht. Der [Service Worker](apps/post-generator/sw.js) speichert die benötigten Ressourcen lokal. Beim Pages-Build übernimmt das [Packskript](.github/build_pages.py) die Pfadanpassung und Versionierung.

### Automatische Updates auf GitHub Pages

Das Packskript bildet aus den sortierten Pfaden und Inhalten der Ausgabe eine 16-stellige hexadezimale SHA-256-Kennung. Diese setzt es in [pwa.js](apps/post-generator/pwa.js) und [sw.js](apps/post-generator/sw.js) ein. Die Anzeige stammt aus dem laufenden Client. Der Worker erhält anschließend SHA-256-Prüfsummen für alle Offline-Dateien einschließlich des versionierten Clients. Der Browser prüft die angeforderten Dateien beim Befüllen des neuen Caches. Schlägt die Installation fehl, bleibt der bisherige Worker aktiv. Erst bei Aktivierung werden ältere Caches des Generators entfernt.

Der Client prüft den Arbeitsstand vor der Aktivierungsanforderung und erneut vor dem Neuladen bei `controllerchange`. Der wartende Worker ruft `skipWaiting()` nur auf Anforderung und ohne weitere offene Generatorfenster auf. Die erste Installation löst kein Neuladen aus. Prüfzeitpunkte und Gerätetest stehen in der [README](README.md#updates-der-installierten-app).
