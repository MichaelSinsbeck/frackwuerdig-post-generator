# Architektur

Status: Entwurf 0.1. Technologieauswahl ist vorgeschlagen, nicht endgültig bestätigt.

## Komponenten

Monorepo mit zwei Hauptanwendungen und einer separaten Entwickler-Vorschau. Alle drei laufen mit nativen JavaScript-Modulen ohne Build. Gemeinsame Pakete für Layout-Engine, Canvas-2D-Renderer und Datentypen/Validierung. Statisches Hosting auf GitHub Pages; kein Backend erforderlich. Beide Apps verwenden dieselbe Rendering-Pipeline.

Datenfluss: Layoutrezept + konkrete Inhalte + CI + freigegebene Anpassungen → Schema-/Semantikprüfung → Layoutberechnung → berechnete Zeichenliste + Diagnosen → Vorschau/PNG.

Die Engine besitzt keine UI-Abhängigkeit. Textvermessung über eine injizierbare Schnittstelle; tatsächliche Fonts vor Vermessung und Rendern laden. Renderer interpretiert keine Layoutregeln, sondern zeichnet berechnete Positionen, Zeilen, Bildausschnitte, Clipping und Ebenen. Vorschau skaliert das Ergebnis visuell, Export nutzt Zielauflösung. Browserübergreifend pixelidentische Rasterung ist nicht garantiert.

## Technische Optionen

- Gemeinsame Ressourcen, Validierung und Bildauswahl unter `packages/shared/`. Die Browser laden Schriften und Vorlagen direkt vom statischen Server.
- Eigene vertikale Layout-Engine mit verschachtelten Containern und gemeinsamer Textskalierung. Die Vorschau liegt in `apps/preview/`.

- Canvas 2D für Messung/Rendering, SVG für vertrauenswürdige lokale Assets.
- JSON Schema plus semantische Validierung (Referenzen, Zyklen, Wertebereiche).
- IndexedDB für Entwürfe inklusive lokaler Bilddaten; Service Worker für Offline-Ressourcen.
- Vitest für Engine-Tests, Playwright für Browser- und Exporttests.

## Daten und Veröffentlichung

`public/data/auftritte.json`: ISO-Datum YYYY-MM-DD, Titel, optional ID, Uhrzeit, Ort, Typ. Datum als lokales Kalenderdatum behandeln. `public/data/ci.json`: Farbrollen, Fonts, Assets. `public/templates/`: versionierte Rezepte mit manifest.json zur Auffindbarkeit. GitHub Pages liefert keine automatische Verzeichnisliste; Manifest beim Build erzeugen oder pflegen. Ressourcen über deployment-relative URLs laden. Gemeinsame Ressourcen beim Build für beide Apps bereitstellen.

Termine network-first mit Cache-Fallback; App-Shell, Fonts und Vorlagen versioniert cachen. Updates konsistent veröffentlichen; Entwürfe referenzieren Vorlagenversion oder speichern Rezept-Snapshot. Fehlerhafte neue Daten dürfen den letzten gültigen Stand nicht ersetzen. Keine externen Bild-URLs ohne geklärtes CORS; lokale Fotos bleiben lokal. Importierte JSONs sind Daten, kein ausführbarer Code.

## Implementierungsstand

Der mobile Generator nutzt IndexedDB, eine Web-App-Manifestdatei und einen Service Worker mit Gültigkeitsbereich `apps/post-generator/`. Der Desktop-Konfigurator arbeitet lokal mit importierten oder bereitgestellten Rezepten und gibt JSON per Download aus. Vorlagen werden separat veröffentlicht. Beide verwenden `packages/shared/studio.js` sowie dieselbe Engine und denselben Renderer wie die Entwickler-Vorschau. Browser-Tests liegen in `tests/apps.html` und `tests/preview.html`. Terminankündigungen sind für eine spätere Phase vorgesehen.
