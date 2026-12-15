# Projektstand · 15. Dezember 2026

Der geprüfte MVP-Stand ist `v0.1.0` (Commit `4ce4b16`). Beide Haupt-Apps sind lokal nutzbar. Die Entwickler-Vorschau ist als eigenständiges Testwerkzeug abgeschlossen. Der Generator ist seit Commit `8fada1b` auf GitHub Pages veröffentlicht. Auf Android mit Chrome gelang der Offline-Start bis zum PNG-Export. Auch unter iOS gelangen der Start über den Home-Bildschirm und der PNG-Export im Flugmodus.

## Einstieg für die nächste Sitzung

**Nächster Schritt** ist der Praxistest des dynamischen Layouts auf Android und iOS. Dabei auch die neue Auftrittsankündigung mit Listenauswahl und manueller Eingabe offline prüfen.

1. `git status --short` prüfen und vorhandene Änderungen berücksichtigen.
2. [README](README.md) für Start, Adressen, Tests und Veröffentlichung lesen. Lokal öffnet der Projektstamm die Entwickler-Vorschau und die beiden Haupt-Apps haben eigene Unterpfade. Auf GitHub Pages öffnet die Projektadresse direkt den Generator.
3. Je nach Aufgabe [Anforderungen](REQUIREMENTS.md), [Architektur und Einstiegspunkte](ARCHITECTURE.md) oder [Rezeptformat](LAYOUT_SPEC.md) heranziehen. Die Designquellen liegen außerhalb des Repositories, siehe Anforderungen.
4. Vor Änderungen einen Ausgangsfall in der betroffenen App nachvollziehen. Für den Generator die [Layoutregeln](LAYOUT_REFACTORING.md) beachten. Pages versioniert den Cache automatisch. Für lokale Tests ein frisches Browserprofil verwenden.

## Was funktioniert

Für „Freier Post“ sind Überschrift und Foto vorausgewählt. Mindestens ein beliebiges Textfeld muss gefüllt sein. Ohne geladenes Foto entsteht automatisch ein Textpost. Das Logo wird unter „Layout“ geschaltet.

| Bereich | Aktueller Stand |
|---|---|
| Auftrittsankündigung | Listentermine öffnen direkt den Export. „Bearbeiten“ oder Schritt 2 öffnet das gleiche Formular wie die manuelle Eingabe. |
| Freier Post | Vier frei anwählbare Schritte mit Direktexport, dynamischem Layout, Live-Vorschau, individuellem Bildausschnitt je Variante und PNG als Feedpost (1080 × 1350 px) oder Story (1080 × 1920 px). PWA mit Offline-Cache und bedingter Dateifreigabe. |
| Layoutkonfigurator | Desktop-Oberfläche mit Elementbaum, Canvas-Auswahl, Eigenschaften und Testinhalten. Neu, Duplizieren, Verschachteln, Umordnen, Rückgängig/Wiederholen, JSON-Import und -Export sowie PNG-Probe. |
| Entwickler-Vorschau | Separater Testkatalog, lokale JSON-Dateien, Hilfslinien und 100-%-Ansicht. Besteht unabhängig von den Haupt-Apps weiter. |
| Gemeinsame Basis | Vertikale Layout-Engine, Canvas 2D, Originalschriften, transparentes Logo, kombinierbare Kanten, Befestigungen und Drehungen. Sieben Vorlagen in 1080 × 1350 px und drei Testdatensätze. |

## Zuletzt abgeschlossen

- 15. Dezember 2026 · Optionale Bearbeitung für Listentermine. „Zurück“ vom Export führt je nach Einstieg zur Terminliste oder zu „Anpassen“. Unvollständige Entwürfe öffnen direkt die Bearbeitung.

- 15. Dezember 2026 · Auftrittsankündigungen mit editierbaren Angaben und Schriftregler (85–100 % für Titel und Datum). Änderungen bleiben je Karte bis zur Rückkehr zur Moduswahl erhalten.

- Freie Posts unterstützen Feed und Story mit und ohne Foto. Beide PNG-Formate im Browser mit der jeweiligen Vorschau verglichen. Auftrittsankündigungen bleiben bei 4:5.

- Terminkarten mit direktem Wechsel zur Vorschau, Rückkehr zur Scrollposition und Fokus auf der Karte. Manuelle Eingaben schalten den Export erst bei gültigem Titel und Datum frei.

- 14. Dezember 2026 · [Auftrittsankündigung](apps/post-generator/announcement.js) nach dem Python-Skript umgesetzt. Elf CSV-Termine als [JSON](public/data/auftritte.json) übernommen. Hintergrundbild und Schriften stimmen mit der Vorlage überein. Titel und Datum werden gemeinsam skaliert und über dem Pinguin zentriert. Der Grundlinienabstand vor dem Datum ist 24 px größer als im Titel. „Improvisierte Langform“ steht zweizeilig auf dem Plakat.

- 14. Dezember 2026 · Rechtsbündige Ausrichtung für alle freien Posts und vier Textfarben für Vollbild ohne Hinterlegung. Schwarz und Weiß gelten auch für die Überschrift.

- 14. Dezember 2026 · Klassisch und Textposts bieten „Ohne“ und „Mit Logo“. Bei sichtbarem Logo bleiben oben immer 260 px frei. Nur Randlos und Vollbild bieten „Ohne“, „Overlay“ und „Hinterlegt“. Klassischer Zuschnitt mit frei wählbarem Seitenverhältnis. Die temporäre Hilfslinie liegt außerhalb des Export-Canvas.

- 14. Dezember 2026 · [Freier Post](packages/layout-engine/free-post.js) erzeugt den Layoutbaum aus Fotomodus, Textposition und Reglerwert. [Layout-Engine](packages/layout-engine/layout.js) misst den Text und verteilt den Platz. Generator, Textdialog, Offline-Cache und Pages-Ausgabe sind umgestellt. Die JSONs bleiben für Konfigurator und Vorschau erhalten. Keine Migration erforderlich, frühere IndexedDB-Daten bleiben unberührt.

- Die sieben [Layoutnamen und ihre Reihenfolge](LAYOUT_SPEC.md#referenzen) sind in den Rezepten und beiden Katalogen vereinheitlicht. IDs und Dateinamen bleiben erhalten.
- „Nur Text“ nimmt den vollständigen frackwürdig-Standardtext mit Überschrift und Unterüberschrift auf. Nur für den Fließtext dieser Vorlage entfällt die feste Zeilengrenze.
- Die angepasste [Logo-SVG](public/assets/logos/logo_header.svg) enthält den seitlichen Abstand von 64 px bereits. Die Layouts brauchen dafür keinen zusätzlichen Rand.

## Letzter Teststand

Am 15. Dezember 2026 bestanden in Firefox Headless mit frischem Offline-Cache 548 Prüfungen der Haupt-Apps und 99 der Vorschau. [Geometrietests](tests/free-post.js) prüfen beide Fotoorientierungen, Textkombinationen, Außenkanten und Reglergrenzen. Der Browser vergleicht den PNG-Export mit der Vorschau. Die vertikale Zentrierung wurde an allen elf gerenderten Plakaten nachgemessen. Manuelle Improlangform, Schalttag, Dateiname und 300 dpi wurden im Browser geprüft. Der Pages-Build-Test bestand. Die manuelle Rückmeldung zum freien Post war positiv. Ein gesonderter Offline-Test des Umbaus auf Android und iOS sowie die Veröffentlichung stehen aus.

### Frühere Tests

Mit der automatischen Updatefunktion bestanden in frischen Firefox-Profilen 117 Prüfungen der Haupt-Apps und 99 der Vorschau. Der [Build-Test](tests/test_pages.py) prüft die Kennung bei Dokumentations- und Vorlagenänderungen sowie die Prüfsummen. Ein separater lokaler Firefox-Test mit mehreren Pages-Ausgaben bestätigte den Wechsel bei leerem Formular, die Prüfung nach simulierten 31 Minuten im Hintergrund, den Erhalt der Überschrift bis zum Neustart des Posts und die weitere Offline-Nutzung nach einer beschädigten Vorlage.

Am 13. Dezember 2026 bestanden beide Testsuiten auf Commit `4ce4b16` in Firefox im Headless-Modus mit jeweils einem frischen temporären Profil.

- [Haupt-Apps](tests/apps.html) bestanden 104 Prüfungen, darunter den [Standardtext](tests/apps.js) mit manuellen und automatischen Umbrüchen. Weitere Fälle prüfen Zuschnitt, Layoutwechsel, Textoptionen und übereinstimmende Canvas-Ausgabe beider Apps.
- [Entwickler-Vorschau](tests/preview.html) bestand 99 Prüfungen nach der Umbenennung der Layouts. Der Kombinationstest prüfte 270 Kombinationen der Fotoeffekte.
- Eine separate Pixelmessung der Logo-SVG aus dem Cache `frack-post-v20` ergab links und rechts jeweils 64 px. Diese Messung gehört nicht zur automatisierten Testsuite.
- Nach Veröffentlichung von Cache v22 ließ sich der installierte Generator unter Android mit Chrome im Flugmodus neu öffnen und ein Post vollständig bis zum PNG-Export erstellen. Die aktive Cache-Version auf dem Gerät wurde nicht ausgelesen.

## Bekannte Grenzen und Stolperstellen

- **Vorlagenkatalog.** Der Konfigurator lädt alle gelisteten Dateien gemeinsam. Eine fehlende oder syntaktisch kaputte Datei kann seinen Start verhindern. Der Editor öffnet den ersten Eintrag und verwendet dessen Typografie als Vorgabe. „Neu“ setzt außerdem die ID `textpost` und die aktuelle Struktur ihres Textcontainers voraus. Vor Umbenennung oder Entfernung diese Abhängigkeiten prüfen.
- **Prüfung und Freigabe.** Es gibt programmatische Prüfungen, kein vollständiges JSON Schema. Ein erfolgreicher Export belegt die Berechenbarkeit für den aktuellen Testinhalt. Weitere Inhalte, Varianten und die Lesbarkeit vor Fotos separat prüfen. Die Entwickler-Vorschau durchläuft weniger Prüfungen als die Haupt-Apps.
- **Arbeitsstand.** Keine Speicherung beim Neuladen. Bestehende IndexedDB-Entwürfe bleiben unberührt, die Oberfläche bietet keinen Zugriff mehr.
- **PWA.** Bei scheinbar unverändertem Generator zuerst den aktiven Service Worker und die Cache-Version prüfen. Websitedaten zu löschen entfernt auch Entwürfe. Der WLAN-Test über HTTP reicht für die Oberfläche, aber nicht zur PWA-Abnahme.
- **Alte Fotodekorationen.** „Polaroid“ mit gleichmäßigem 16-px-Rand heißt jetzt „Foto“. Neue Polaroids haben unten 80 px Rand. Für die Freigabe der drei Gruppen siehe Layout-Spezifikation.

## To-do-Liste · Stand 14. Dezember 2026

Der aktuelle Funktionsumfang von „Freier Post“ bildet das MVP. Neue Ideen sammeln wir ab sofort im Feature-Backlog. Über die Umsetzung entscheiden wir nach den ersten Praxistests.

### 1. MVP festhalten

- [x] Projektdokumentation geprüft und in `4ce4b16` festgehalten.
- [x] Commit `4ce4b16` mit dem Git-Tag `v0.1.0` markiert.
- [x] Beide Browser-Testsuiten auf dem markierten Stand erneut ausgeführt und die Ergebnisse unter „Letzter Teststand“ dokumentiert.

### 2. Hosting und Deployment

- [x] Öffentliches Repository beibehalten. Nur den Generator öffentlich bereitstellen und Suchmaschinen per Robots-Meta-Tag um Ausschluss aus dem Index bitten.
- [x] Kostenloses GitHub Pages unter der Projektadresse auf `github.io` wählen. Eigene Domain später prüfen.
- [x] [Workflow](.github/workflows/pages.yml) für jeden Push auf `main` vorbereiten. Lokaler Firefox-Test unter dem Projektpfad erfolgreich, 39 Cache-Einträge unter diesem Pfad. Beide Testsuiten erneut bestanden (104 und 99 Prüfungen).
- [x] GitHub Actions als Pages-Quelle aktiviert. Erstes Deployment von `8fada1b` erfolgreich.
- [x] Am HTTPS-Unterpfad alle 41 Dateien mit der lokalen Ausgabe abgeglichen. Firefox meldet „Offline verfügbar“, der Service Worker ist aktiv und die Schriften sind geladen.

### 3. PWA und Updates

- [x] Android mit Chrome: Installation und Online-Nutzung erfolgreich.
- [x] App unter iOS installiert und über den Home-Bildschirm gestartet.
- [x] Android im Flugmodus erneut geprüft. Nach dem Update gelangen Neustart und PNG-Export. Mit Cache v21 zeigte Chrome im Flugmodus „Du bist offline“. Die Ursache auf dem Gerät ist offen. Lokal scheiterte v21 bei einer Startadresse mit Zusatzparametern. Mit v22 startete die Pages-Ausgabe in Firefox nach Abschalten des Testservers unter dem Projektpfad, mit `?source=home` und über `index.html`.
- [ ] Entscheiden, ob ein Installationsbutton oder ein Installationshinweis sinnvoll ist.
- [x] Unter iOS im Flugmodus über den Home-Bildschirm gestartet und ein PNG erfolgreich exportiert.
- [x] Nach dem Ausschalten des Flugmodus lud die App auf Android die Vorlagen wieder korrekt. Der zuvor einmal beobachtete Hänger bei „Lade Vorlagen“ trat beim erneuten Test nicht auf.
- [x] Automatische Prüfung beim Start, nach 30 Minuten im Hintergrund und bei Rückkehr ins Netz umgesetzt. Cache-Wechsel mit geänderter Vorlage lokal getestet. Vorübergehende Build-Anzeige im Export.
- [x] Erste Fassung mit Build-Anzeige auf einem installierten Gerät nach mehreren Anläufen bestätigt. Zweite Fassung am Platzhalter „Frack an, Bühne frei!“ im Überschriftenfeld erkennbar.
- [x] Automatischer Wechsel auf Android ohne Neuinstallation bestätigt. Beim Neuladen wanderte „Weiter“ aus dem sichtbaren Bereich, bis die App erneut in den Vordergrund kam.
- [x] Android-Test mit Build `bd9532cd454aa23e` bestanden. „Weiter“ ist nach dem Update ohne App-Wechsel wieder an der richtigen Stelle. Der Button bewegt sich beim Neuladen kurz. Das ist vorerst akzeptiert.

### 4. Praxistests und Robustheit

- [ ] Mehrere echte frackwürdig-Posts auf dem Handy erstellen und Probleme sowie fehlende Funktionen festhalten.
- [ ] Auf Android und iOS Galerieauswahl, Zuschnitt, Bildschirmtastatur, feste Navigation und Karussell im Hoch- und Querformat prüfen.
- [ ] Auf beiden Plattformen PNG in der Galerie prüfen und das native Teilen testen, sofern verfügbar.
- [ ] Auf schwächeren Geräten große Fotos, mehrere Vorschauen und lange Texte testen.
- [ ] Fehlerhafte Vorlagen und fehlende Grafiken einzeln abfangen, damit die übrigen Vorlagen nutzbar bleiben.

### Feature-Backlog

#### 5. Layoutlogik und freier Post

- [x] Für „Freier Post“ Layoutvorlagen und Matching durch sechs dynamisch berechnete Grundvarianten ersetzen. Schrittnavigation, kontextabhängigen Schieberegler und Logoauswahl anpassen. Details und Abnahmekriterien in [LAYOUT_REFACTORING.md](LAYOUT_REFACTORING.md).
- [x] Posttyp „Feed“ oder „Story“ unter „Layout“ für freie Posts wählen. Bildausschnitte bleiben pro Format erhalten.
- [ ] Neue Layoutideen mit den Erfahrungen aus den Praxistests abgleichen und priorisieren.
- [ ] Freiform-Dekorationen als separates, optionales Feature ermöglichen (siehe [Abschnitt 3, Schritt 4](LAYOUT_REFACTORING.md#3-benutzerführung)). Vorab Bedienung und Auswirkungen auf Rezeptformat, Layout-Engine, Renderer und Konfigurator klären.
- [ ] Zusätzliche Optionen für randlose Bilder klären.
- [ ] Konfiguration der Schriftgrößen - manuell lassen oder smarte Logik implementieren?

**Offene Ideen** sind noch nicht zur Umsetzung beschlossen.

- [ ] Automatische Zwischenspeicherung des aktuellen Posts prüfen.
- [ ] Textdekorationen wie Unterstreichungen, Textmarker und Rahmen besprechen.
- [ ] Bedarf an quadratischen Posts (1:1) klären.
- [ ] Kontaktbogen zum Vergleich mehrerer Testfälle in der Entwickler-Vorschau erwägen.

#### 6. Moduswahl und Auftrittsankündigungen

- [x] Infodialog mit Version, Release-Datum, Build, Offline-Status und manueller Updateprüfung auf der Startseite. Build-Anzeige im Export entfernt.

- [x] Das Layout für die Auftrittsankündigung mit einem Beispielauftritt umsetzen und prüfen.

- [x] Festlegen, welche Angaben aus der Auftrittsliste kommen und welche zentral vorgegeben werden.
- [x] `public/data/auftritte.json` mit Beispieldaten für kommende Auftritte anlegen.
- [x] Auswahl kommender Auftritte mit lokalem Datum und deutscher Zeitangabe umsetzen.
- [ ] Termine online aktualisieren und bei Ladefehlern den letzten gültigen Stand mit Aktualisierungsdatum anzeigen.
- [x] Ankündigung automatisch erstellen und vor dem Export optionale Änderungen in „Anpassen“ ermöglichen.
- [x] Moduswahl mit „Auftrittsankündigung“ und „Freier Post“. Rückkehr zur Startseite verwirft den Post.


#### 7. Kleinigkeiten

Schnell behebbare Bugs und Mängel

- [ ] Icon für PWA verbessern -> Pinguin größer machen.

### Bereits erledigt · Freier Post

- [x] „Foto unten · Randlos“ mit Foto unten über die gesamte Breite erstellen.
- [x] „Foto oben · Randlos“ mit optionaler Logoüberlagerung und schaltbarer Hinterlegung erstellen.
- [x] Beide Vorlagen in den Katalog aufnehmen und mit und ohne Logo, verschiedenen Fotoformaten und langen Texten prüfen.
- [x] Textausrichtung, Vollbildposition, Hinterlegung, inverse Schrift und Textbearbeitung mit Live-Vorschau ergänzen.
- [x] Längere Texte in „Nur Text“ ermöglichen.
- [x] Namen der Layouts vereinheitlichen.
- [x] Logo an den seitlichen Layouträndern ausrichten.
