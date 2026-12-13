# Architektur und Entscheidungen

Dieses Dokument beschreibt die umgesetzten Entscheidungen. [STATUS.md](STATUS.md) enthält Abnahmestand, Einschränkungen und nächste Aufgaben. Die genauen Layoutregeln stehen in [LAYOUT_SPEC.md](LAYOUT_SPEC.md).

## Anwendungen und Zuständigkeiten

| Einstieg | Zuständigkeit |
|---|---|
| [Generator](apps/post-generator/main.js) | Eingabestatus, Vorlagenfilter, Vorschaukarten, Anpassungen pro Vorlage, Export und Teilen. |
| [Textoptionen](apps/post-generator/text.js) | Textanpassungen und Bearbeitung mit Live-Vorschau im Generator. |
| [Fotoeffekte](apps/post-generator/effects.js) | Auswahl für Kanten, Befestigung und Rotation. [modifiers.js](packages/shared/modifiers.js) definiert die Optionen, [decorations.js](packages/renderer/decorations.js) zeichnet die Effekte. |
| [Konfigurator](apps/template-editor/main.js) | Bearbeiteter Baum, Auswahl, Verlauf, Import/Export und separate Testdaten. [fields.js](apps/template-editor/fields.js) erzeugt die Eigenschaften und Freigaben. |
| [Entwickler-Vorschau](apps/preview/main.js) | Eigener Einstieg über [index.html](index.html) im Projektstamm. Lädt Testfälle und Rezepte unabhängig voneinander und ruft Engine und Renderer direkt auf. |
| [Gemeinsame Schicht](packages/shared/studio.js) | Initialisierung der Haupt-Apps, Laden von Fonts, Assets und Rezepten, Validierung, Formaterkennung und Farbvarianten. [crop.js](packages/shared/crop.js) wird von allen drei Oberflächen verwendet. |
| [Layout-Engine](packages/layout-engine/layout.js) | Berechnet die Szene mit einer übergebenen Textmessfunktion. Keine Bindung an Formular oder Elementbaum der Bedienoberfläche. |
| [Renderer](packages/renderer/canvas.js) | Zeichnet die berechneten Befehle in Reihenfolge auf Canvas 2D. |

## Warum diese Struktur?

**Statische ES-Module.** Alle drei Oberflächen laufen ohne Paketinstallation, Build, Anmeldung oder eigenen Anwendungsserver. Das erleichtert lokale Tests und statisches Hosting. React, TypeScript, Vite, Yoga, Vitest und Playwright waren frühe Optionen. Sie sind keine Abhängigkeiten des aktuellen Projekts. Die automatisierten Tests sind Browserseiten mit JavaScript.

**Getrennte Oberflächen, gemeinsames Ergebnis.** Gruppenmitglieder arbeiten auf dem Handy mit Inhalten und einer begrenzten Auswahl. Gestalter brauchen am Desktop direkten Zugriff auf die Layoutregeln. Die Vorschau dient der Fehlersuche mit reproduzierbaren Eingaben. Die gemeinsame Berechnung verhindert, dass Editor, Generator und PNG unterschiedliche Positionen oder Zeilenumbrüche verwenden.

**Inhalt vor Vorlage.** Die Eingabe enthält Rollen, optionales Logo und einen Bildausschnitt. Das Rezept beschreibt die Platzverteilung und Gestaltung. Die CI liefert Farben und Assetnamen. Testinhalte und Fotos werden getrennt gehalten. Dadurch kann derselbe Inhalt mehrere Vorlagen durchlaufen und ein Rezept ohne personenbezogene Bilddaten weitergegeben werden.

**Vertikale Stapel genügen.** Typische Posts bestehen aus Kopfzeile, Text und Foto. Ein Foto als Canvas-Hintergrund und Flächen hinter Texten decken auch die Vollbildfälle ab. Damit entfallen horizontale Container, frei positionierbare Überlagerungen, Anker und eine allgemeine Flexbox-Bibliothek. Die kleinere Regelsprache macht Reihenfolge und Platzverteilung im Editor nachvollziehbar. Neue Anordnungen innerhalb dieser Regeln gehören in JSON.

## Weg vom Inhalt zum PNG

1. Die Haupt-Apps laden über `studio()` den [CI-Datensatz](public/data/ci.json), das [Vorlagenmanifest](public/templates/manifest.json), die lokalen Assets und die in [base.css](packages/shared/base.css) registrierten Schriften. Die echten Schriftmetriken müssen vor dem Umbruch verfügbar sein.
2. Der Generator prüft in `matches()` Pflichtfelder, nicht unterstützte Eingaben und das Format des Ausschnitts. `makeSlide()` rendert jeden Kandidaten mit seinen Einstellungen. Nur erfolgreiche Ergebnisse gelangen ins Karussell. Der Editor rendert dagegen das bearbeitete Rezept mit gewählten Testdaten.
3. `withColors()` wendet eine benannte Farbabbildung an. `studio().render` prüft Rezept und Format und berücksichtigt eine freigegebene Textskalierung. Die Engine verarbeitet dann den aktiven Baum, misst den Text und berechnet die Zeichenliste samt Elementgrenzen.
4. `draw()` zeichnet in Zielauflösung. Editor und Vorschau legen Hilfslinien auf einen zweiten Canvas. Im Generator stammen Anpassungsvorschau und PNG vom ausgewählten gerenderten Layout. Die visuelle Verkleinerung per CSS ändert das Exportmaß nicht.

**Erkenntnis zur Schärfe.** Bei einem Vergleich in Firefox brachten das Runden der Textkoordinaten und 2×/4×-Supersampling keinen eindeutigen Schärfegewinn. Beide Versuche wurden zurückgebaut. Bei Schärfefragen zuerst den PNG-Ausschnitt in der 100-%-Ansicht der Entwickler-Vorschau vergleichen. Browser und Betriebssystem können Schrift unterschiedlich rastern.

## Speicherung und Auslieferung

- Die Arbeitskopie bleibt im Speicher. „Neuen Post erstellen“ setzt Inhalte, Foto, Ausschnitte und Layoutoptionen zurück. Der Generator greift nicht mehr auf die frühere Entwurfsdatenbank zu.
- JSON-Export im Konfigurator und Veröffentlichung sind getrennt. Nur das gepflegte Manifest bestimmt das Angebot der Haupt-Apps. Die Vorschau liest [catalog.json](apps/preview/catalog.json). Auch der Konfigurator bezieht daraus seine Testdatensätze. Beim Bereitstellen des Editors gehören daher Katalog und Fixtures mit auf den Server.
- Der [Service Worker](apps/post-generator/sw.js) kontrolliert nur den Generator. Er lädt bei der Installation die aufgelisteten Ressourcen sowie alle manifestierten Rezepte und beantwortet spätere Anfragen zuerst aus dem versionierten Cache. Damit werden gemeinsame Dateien auch offline nutzbar, während Editor und Vorschau außerhalb des Gültigkeitsbereichs bleiben. Das [PWA-Manifest](apps/post-generator/app.webmanifest) beschreibt die installierbare App und ist unabhängig vom Vorlagenmanifest.
- Die Dateipfade sind relativ zum Projekt aufgebaut. Für GitHub Pages legt das [Packskript](.github/build_pages.py) den Generator direkt im Ausgabeverzeichnis ab und passt seine Verweise auf `packages` und `public` an. Die Verzeichnisstruktur innerhalb dieser beiden Ordner bleibt erhalten. Das Verfahren für neue Vorlagen und Cache-Updates steht in der [README](README.md).

### Automatische Updates auf GitHub Pages

Das Packskript bildet aus den sortierten Pfaden und Inhalten der Ausgabe eine 16-stellige hexadezimale SHA-256-Kennung. Diese setzt es in [pwa.js](apps/post-generator/pwa.js) und [sw.js](apps/post-generator/sw.js) ein. Die Anzeige stammt aus dem laufenden Client. Der Worker erhält anschließend SHA-256-Prüfsummen für alle Offline-Dateien einschließlich des versionierten Clients. Der Browser prüft die angeforderten Dateien beim Befüllen des neuen Caches. Schlägt die Installation fehl, bleibt der bisherige Worker aktiv. Erst bei Aktivierung werden ältere Caches des Generators entfernt.

Der Client prüft den Arbeitsstand vor der Aktivierungsanforderung und erneut vor dem Neuladen bei `controllerchange`. Der wartende Worker ruft `skipWaiting()` nur auf Anforderung und ohne weitere offene Generatorfenster auf. Die erste Installation löst kein Neuladen aus. Prüfzeitpunkte und Gerätetest stehen in der [README](README.md#updates-der-installierten-app).
