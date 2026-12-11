# Funktionale Anforderungen

Status: Entwurf 0.1 – Grundlage für die Implementierung, keine abschließende Freigabe.

## Ziel

Gruppenmitglieder erstellen CI-konforme Posts ohne grafische Vorkenntnisse. Inhalte werden zuerst erfasst, passende Layouts danach angeboten. Gestalter definieren adaptive Rezepte statt einzelner fertiger Bilder.

## Post-Generator

Die meisten Posts bestehen von oben nach unten aus einer optionalen Logo-Kopfzeile, einem Textblock und einem Foto.

1. Zunächst freie Posts mit dem Layouttyp Fotopost erstellen. Auftrittsankündigungen folgen später als eigener Modus mit engeren Vorgaben.
2. Elemente auswählen: Logo (nur ein/aus, feste Größe), Überschrift, Unterüberschrift, Kommentar, Foto. Textfelder erscheinen bei Auswahl. Foto lokal auswählen, Ausschnitt festlegen und später ändern; Hoch-/Querformat automatisch erkennen, quadratische Bilder ebenfalls behandeln.
3. Bei Auftrittsankündigungen kommende Termine aus zentralem JSON laden; Titel und Datum übernehmen. Uhrzeit, Ort und Typ optional aus Daten bzw. zentralen Vorgaben beziehen.
4. Vorlagen nach benötigten, optionalen und nicht unterstützten Inhaltselementen sowie Bildformat filtern. Fehlende optionale Elemente entfallen samt Dekoration und Abständen. Der verfügbare Platz wird neu verteilt. Nur gültig berechenbare Layouts anzeigen; bei keinem Treffer verständliche Hinweise geben.
5. Carousel mit tatsächlich gerenderten Vorschauen; Layout auswählen, zurück zur Inhaltseingabe ohne Datenverlust.
6. Nur freigegebene Anpassungen anbieten, insbesondere Bildausschnitt, Zoom, Farbvariante und ggf. begrenzte Textskalierung. Nach jeder Änderung neu validieren.
7. PNG in Zielauflösung exportieren; auf Mobilgeräten speichern bzw. teilen, sofern unterstützt.

Mobile First, Touch-Bedienung, keine Anmeldung, keine Übertragung lokaler Fotos. Installierbare PWA; nach vollständigem Caching offline nutzbar. Termine online aktualisieren, bei Fehler letzten Stand mit Aktualisierungsdatum anzeigen.

## Vorlageneditor

Desktop First. Links Elementbaum mit Hinzufügen, Löschen, Umordnen und Verschachteln; Mitte Live-Vorschau mit optionalen Elementgrenzen; rechts typabhängige Eigenschaften; unten Testinhalte. Selektion in Baum und Vorschau synchronisieren. Regeln statt freier Positionierung bearbeiten. JSON importieren, validieren und exportieren. Fehler am betroffenen Element anzeigen. Testinhalte getrennt vom Rezept halten.

Testfälle: kurze/lange Titel, lange Einzelwörter, manuelle Umbrüche, fehlende optionale Elemente, Hoch-/Quer-/Quadratfoto, langer Kommentar. Kontaktbogen als gewünschte Erweiterung. Technische Gültigkeit ersetzt keine ästhetische Prüfung.

## Vorgeschlagene Entscheidungen (noch nicht ausdrücklich bestätigt)

- A: Eine Vorlage pro Ausgabeformat; zunächst 1080 × 1350 px, später 1:1 und 9:16 durch Duplizieren/Anpassen.
- B: Feste semantische Inhaltsslots, zunächst ein Foto und je ein Text pro Rolle; derselbe Slot darf mehrfach referenziert werden.
- C: Automatische und manuelle Umbrüche, optional ausgewogene Zeilen und Großschreibung; zunächst keine Silbentrennung oder Rich Text.
- D: Benannte Farbvarianten pro Vorlage, einschließlich passender Logos und Dekorationen.
- E: Freigaben pro Eigenschaft mit Grenzen; keine freie Gestaltung in der Hauptapp.
- F: Lokale Entwürfe in IndexedDB, keine Cloud-Synchronisierung.
- G: Zentrale CI-Definition mit semantischen Farben, Lexend/Caveat, Logos, SVG-Assets und Standardabständen.

## Abnahme der ersten Version

Fünf Referenzlayouts (Fotopost, Foto oben, zwei Vollbildvarianten und Textpost) funktionieren mit unterschiedlichen Inhalten. Beide Apps zeigen bei identischen Eingaben dasselbe Layout. Ungültige Layouts werden nicht exportiert. Offline-Erstellung funktioniert nach erfolgreichem initialem Laden. Keine Original-Assets oder echten Termine in diesem Gerüst enthalten.
