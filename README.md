# frackwürdig – Post-Generator

## Lokal starten

Im Projektordner starten, ohne weitere Pakete zu installieren:

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

| Anwendung | Adresse |
|---|---|
| Postgenerator | [Post erstellen](http://127.0.0.1:8765/apps/post-generator/) |
| Layoutkonfigurator | [Vorlagen bearbeiten](http://127.0.0.1:8765/apps/template-editor/) |
| Entwickler-Vorschau | [Layout testen](http://127.0.0.1:8765/) |

Mit Strg+C im Terminal endet der Server. Alle Anwendungen benötigen HTTP oder HTTPS zum Laden ihrer Module und Daten.

## Postgenerator

1. **Inhalte** – Häkchen neben dem jeweiligen Element setzen, Texte eingeben und ein Foto auswählen. Die Überschrift ist erforderlich. Das Feld „Fließtext“ verwendet den Slot `kommentar`. Für einen Textpost „Foto“ ausschalten.
2. **Layout** – Frei durch die Vorschläge scrollen oder mit der Maus ziehen. Der goldene Rahmen markiert die Auswahl. Eine Karte antippen oder die Pfeile nutzen, um ein Layout zu zentrieren.
3. **Anpassen** – Ausschnitt ändern und die von der Vorlage freigegebenen Optionen prüfen.
4. **Export** – PNG in Zielauflösung speichern oder auf unterstützten Geräten teilen.

Zurück über die Schrittnummern oder die Pfeiltaste. Die Eingaben bleiben erhalten. Im Menü oben rechts speichert „Entwurf sichern“ jeweils einen neuen Stand samt Originalfoto, Ausschnitt und Layoutwahl in IndexedDB. Entwürfe gelten nur für diesen Browser und diese Adresse. Beim Löschen der Websitedaten gehen sie verloren. Fotos bleiben lokal.

Für die PWA ist HTTPS oder localhost erforderlich. Nach dem Hinweis „Offline verfügbar“ ist der Generator auch ohne Verbindung nutzbar. Die lokale Adresse 127.0.0.1 ist nur am Rechner selbst erreichbar. Auf dem Smartphone für die Installation die per HTTPS bereitgestellte Generatoradresse öffnen.

## Layoutkonfigurator

Vorlage wählen, duplizieren oder mit „Neu“ beginnen. Im Baum oder im Canvas ein Element auswählen. Erneutes Anklicken im Canvas wählt den übergeordneten Bereich. Ein neues Element wird im gewählten Container oder neben dem gewählten Blatt angelegt. Über „Verschieben nach“ die Gruppe wechseln, über die Pfeile die Reihenfolge. Die feste Logo-Kopfzeile bleibt ganz oben.

Unter „Gesamte Vorlage“ sind Ausgabeformat, Hintergrund, Freigaben und Farbvarianten einstellbar. Ein Wechsel zu einem Hintergrundfoto entfernt den regulären Fotoknoten. „Rückgängig“ stellt ihn wieder her. Testtexte und Testfoto sind unabhängig vom Rezept. „JSON exportieren“ lädt die Vorlage herunter. Der PNG-Export enthält keine Hilfslinien.

Für eine Veröffentlichung die exportierte JSON-Datei unter `public/templates/` ablegen und ihren Dateinamen in `public/templates/manifest.json` eintragen. Bei einer neuen Version die Versionsnummer erhöhen. Für Releases mit Änderungen an Dateien des Generators oder an den Vorlagen den Cache-Namen in `apps/post-generator/sw.js` erhöhen. Damit bekommt die nächste Service-Worker-Version einen eigenen vollständigen Cache. Bereits geöffnete Generatorfenster schließen und die Anwendung wieder öffnen. Die Entwickler-Vorschau hat ihren eigenen Testkatalog.

[Integrationstests für beide Apps](http://127.0.0.1:8765/tests/apps.html) prüfen Generator, Editor, Bildgleichheit und lokalen Speicher.

## Entwickler-Vorschau

Die Vorschau startet mit den Testinhalten. Texte bearbeiten, optional ein eigenes Foto wählen und das Ergebnis als PNG speichern. Änderungen bleiben im Arbeitsspeicher. „Zurücksetzen“ stellt die geladenen Testdaten wieder her. Nach Änderungen an den JSON-Dateien die Seite neu laden.

Die eigenständige Entwickler-Vorschau liegt in `apps/preview/`. Sie nutzt die gemeinsame vertikale Engine und den Canvas-Renderer. Hilfslinien liegen auf einem zweiten Canvas und erscheinen nicht im PNG.

Über die Auswahllisten lassen sich die Einträge aus `apps/preview/catalog.json` kombinieren. Unter „Eigene JSON-Dateien“ können weitere Vorlagen und Testdaten ohne Codeänderung ausprobiert werden. Bei lokalen Inhaltsdateien das Foto separat auswählen, da der Browser keine benachbarten Dateien automatisch öffnen darf.

Beim Auswählen eines Fotos den Rahmen verschieben oder an seinen Kanten und Ecken ziehen. Im Modus „Frei“ lässt sich jede Kante einzeln bewegen. Bei festem Seitenverhältnis bleibt die gegenüberliegende Kantenmitte verankert. Alternativ die Regler verwenden. „Ausschnitt bearbeiten“ öffnet den Dialog erneut. Ein Layoutwechsel behält den Ausschnitt bei. „Zurücksetzen“ lädt den ausgewählten Testinhalt neu.

[Browser-Tests starten](http://127.0.0.1:8765/tests/preview.html). Die Seite testet die Geometrie und bedient die echte Vorschau in einem eingebetteten Fenster.

## Einstieg

1. [REQUIREMENTS.md](REQUIREMENTS.md): Anforderungen und Bedienabläufe.
2. [ARCHITECTURE.md](ARCHITECTURE.md): Architektur und technische Entscheidungen.
3. [LAYOUT_SPEC.md](LAYOUT_SPEC.md): vorgeschlagener Vertrag für Layout-JSON und Engine.

## Struktur

- `apps/post-generator`: mobile PWA für Gruppenmitglieder.
- `apps/template-editor`: Desktop-Editor für Layoutrezepte.
- `packages/layout-engine`: Berechnung und Validierung.
- `packages/renderer`: gemeinsame Vorschau und PNG-Ausgabe.
- `packages/shared`: Datentypen, Schema, CI und Datenzugriff.
- `public/assets`: Schriften, Logos, Dekorationen.
- `public/data`: Auftrittsdaten und CI-Definition.
- `public/templates`: veröffentlichte Layoutrezepte.
- `tests/fixtures`: Referenzinhalte und Layout-Testfälle.

Leere Ordner enthalten `.gitkeep`. Der spätere Modus für Auftrittsankündigungen und echte Termine sind noch nicht enthalten. Technische Empfehlungen und offene Entscheidungen sind in den Spezifikationen gekennzeichnet.

## CI-Farben

Die gemeinsame Farbpalette liegt in [public/data/ci.json](public/data/ci.json). Vorlagen verwenden die Farb-IDs aus `colors`. Ohne eigene Hintergrundfarbe gilt die unter `defaultBackgroundColor` hinterlegte Farb-ID (`frackschwarz`).

## Referenzinhalte für den ersten Rendertest

[tests/fixtures/fotopost.json](tests/fixtures/fotopost.json) enthält Beispielinhalte für die Vorlage [Fotopost](public/templates/fotopost.v1.json). Die Layoutauswahl der Vorschau hat Vorrang vor der optionalen `template`-Angabe. Unter `content` stehen die Eingaben für deren Slots. Die Checkbox „Logo anzeigen“ übernimmt ihren Anfangswert aus `content.logo`.

`foto.src` ist relativ zur JSON-Datei. Für einen Test mit einem echten Foto die Bilddatei neben die JSON-Datei legen und den Pfad anpassen. Das mitgelieferte Testbild macht Beschnitt an den Farbrändern und Verzerrung am Kreis sichtbar. Bei `contain` zeigt die Vorlage den gewählten Ausschnitt vollständig. Mit `allowUpscale: false` bleiben kleine Fotos in Originalgröße. Bei `cover` wird der Bildausschnitt an den Rahmen angepasst. Das Testbild dient nur der Entwicklung.
