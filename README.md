# frackwürdig – Post-Generator

Projektgerüst für zwei clientseitige Webapps mit gemeinsamer Layout-Engine. Noch keine Implementierung oder installierbare App.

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

Leere Ordner enthalten `.gitkeep`. Originale CI-Assets und Auftrittsdaten sind noch einzufügen. Technische Empfehlungen und offene Entscheidungen sind in den Spezifikationen gekennzeichnet.
