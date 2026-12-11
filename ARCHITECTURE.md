# Architektur

Status: Entwurf 0.1. Technologieauswahl ist vorgeschlagen, nicht endgültig bestätigt.

## Komponenten

Monorepo mit zwei React/Vite-Anwendungen in TypeScript. Gemeinsame Pakete für Layout-Engine, Canvas-2D-Renderer und Datentypen/Validierung. Statisches Hosting auf GitHub Pages; kein Backend erforderlich. Beide Apps verwenden dieselbe Rendering-Pipeline.

Datenfluss: Layoutrezept + konkrete Inhalte + CI + freigegebene Anpassungen → Schema-/Semantikprüfung → Layoutberechnung → berechnete Zeichenliste + Diagnosen → Vorschau/PNG.

Die Engine besitzt keine UI-Abhängigkeit. Textvermessung über eine injizierbare Schnittstelle; tatsächliche Fonts vor Vermessung und Rendern laden. Renderer interpretiert keine Layoutregeln, sondern zeichnet berechnete Positionen, Zeilen, Transformationen, Clipping und Ebenen. Vorschau skaliert das Ergebnis visuell, Export nutzt Zielauflösung. Browserübergreifend pixelidentische Rasterung ist nicht garantiert.

## Technische Optionen

- TypeScript, React, Vite; Workspace-Paketmanager noch festzulegen.
- Yoga als Kandidat für Flexbox-Berechnung; vor Festlegung Prototyp mit Typografiegruppen, verschachtelten Containern und intrinsischen Overlays. Eigene Ergänzungen für Textfit und Anker. Alternative: kleine eigene hierarchische Engine.
- Canvas 2D für Messung/Rendering, SVG für vertrauenswürdige lokale Assets.
- JSON Schema plus semantische Validierung (Referenzen, Zyklen, Wertebereiche).
- IndexedDB für Entwürfe inklusive lokaler Bilddaten; Service Worker für Offline-Ressourcen.
- Vitest für Engine-Tests, Playwright für Browser- und Exporttests.

## Daten und Veröffentlichung

`public/data/auftritte.json`: ISO-Datum YYYY-MM-DD, Titel, optional ID, Uhrzeit, Ort, Typ. Datum als lokales Kalenderdatum behandeln. `public/data/ci.json`: Farbrollen, Fonts, Assets. `public/templates/`: versionierte Rezepte plus später ein Manifest zur Auffindbarkeit. GitHub Pages liefert keine automatische Verzeichnisliste; Manifest beim Build erzeugen oder pflegen. Ressourcen über deployment-relative URLs laden. Gemeinsame Ressourcen beim Build für beide Apps bereitstellen.

Termine network-first mit Cache-Fallback; App-Shell, Fonts und Vorlagen versioniert cachen. Updates konsistent veröffentlichen; Entwürfe referenzieren Vorlagenversion oder speichern Rezept-Snapshot. Fehlerhafte neue Daten dürfen den letzten gültigen Stand nicht ersetzen. Keine externen Bild-URLs ohne geklärtes CORS; lokale Fotos bleiben lokal. Importierte JSONs sind Daten, kein ausführbarer Code.

## Entwicklungsphasen

1. Schema und Engine-Prototyp mit Textmessung, Containern und Overlays.
2. Entwickler-Vorschau für manuell geschriebene JSONs.
3. Drei reale Referenzvorlagen und automatisierte Regressionstests.
4. Visueller Vorlageneditor.
5. Mobile Hauptapp mit Matching, Carousel und Export.
6. Auftrittsdaten, Entwürfe, PWA, Deployment und Gerätetests.

Keine Abhängigkeiten installiert und kein Build eingerichtet: dieses Paket ist ausschließlich das Projektgerüst.
