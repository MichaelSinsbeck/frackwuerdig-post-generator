# Projektstand · 19. Dezember 2026

Der letzte Release ist `v0.16.1` (Commit `2924df6`). Der Neustartdialog für `v1.0.0` ist vorbereitet. Im Arbeitsstand bleibt der Postgenerator mit den Modi „Freier Post“ und „Auftrittsankündigung“. Die bisherigen Adressen des Generators bleiben erhalten.

## Einstieg für die nächste Sitzung

**Nächster Schritt** ist der Praxistest des Deko-Editors und des dynamischen Layouts auf Android und iOS. Besonders kleine Griffe, Bildschirmtastatur, Ebenensortierung und den Export angeschnittener Motive prüfen. Dabei auch die neue Auftrittsankündigung mit Listenauswahl und manueller Eingabe offline prüfen.

1. `git status --short` prüfen und vorhandene Änderungen berücksichtigen.
2. [README](README.md) für Start, Tests und Veröffentlichung lesen. Der Projektstamm öffnet den Postgenerator.
3. Bei Bedarf [Anforderungen](REQUIREMENTS.md) und [Architektur](ARCHITECTURE.md) heranziehen.
4. Vor Änderungen einen Ausgangsfall in der App nachvollziehen. Für lokale Tests ein frisches Browserprofil verwenden.

## UI/UX für die nächste Sitzung

Die folgenden Unterlagen enthalten die Entscheidungen aus dem Review, offene Fragen und Prüfkriterien. Vorschläge sind noch keine Umsetzungsaufträge. Der Ordner `incoming/` wird lokal von Git ignoriert.

| Thema | Arbeitsgrundlage |
|---|---|
| Bisherige Entscheidungen und Alternativen | [Startseite, Inhalte, Terminliste, Typografie und Sprache](incoming/ux-entscheidungen.md) |
| Haus, Hauptmenü und Export | [Sitzungsentwurf, Bearbeitung fortsetzen, Warnungen und Abschluss](incoming/ux-entwurf-export.md) |
| Freier Post | [Werkzeugleiste, Vorschau, Desktop und reine Fotoposts](incoming/ux-gestalten.md) |
| Mobile Bearbeitung | [Deko, Rückgängig, Berührungsflächen, Regler und Zuschnitt](incoming/ux-deko-touch.md) |
| Tests mit Gruppenmitgliedern | [Aufgaben, Beobachtungen und Geräteprüfung](incoming/ux-praxistest.md) |

## Offene Aufgaben

### Praxistests und Robustheit

- [ ] Mehrere echte frackwürdig-Posts auf dem Handy erstellen und Probleme sowie fehlende Funktionen festhalten.
- [ ] [Praxistest](incoming/ux-praxistest.md) durchführen. Gruppenmitglieder ohne vorherige Erklärung einen freien Post und eine Auftrittsankündigung erstellen lassen. Beobachten, wo sie zögern, Funktionen übersehen oder Hilfe brauchen.
- [ ] Auf Android und iOS Galerieauswahl, Zuschnitt, Bildschirmtastatur, feste Navigation und Moduswechsel im Hoch- und Querformat prüfen.
- [ ] Auf beiden Plattformen PNG in der Galerie prüfen und das native Teilen testen, sofern verfügbar.
- [ ] Auf schwächeren Geräten große Fotos, Live-Vorschau und lange Texte testen.
- [ ] Fehlende Grafiken einzeln abfangen, damit die übrigen Funktionen nutzbar bleiben.

### UI/UX

- [ ] [Bearbeitung fortsetzen](README.md#bearbeitung-fortsetzen) auf Android und iOS nach App-Wechsel, offline und mit wartendem Update prüfen.
- [ ] Beim Praxistest prüfen, ob „Neuen Post starten?“ verständlich zeigt, welche Bearbeitung verloren geht und wie man sie behält.
- [ ] Entscheiden, ob [reine Fotoposts](incoming/ux-gestalten.md) künftig erlaubt sein sollen. Vorerst bleibt die Überschrift Pflicht.
- [ ] Die [Werkzeugleiste](incoming/ux-gestalten.md) auf Android und iOS im Hoch- und Querformat mit Gruppenmitgliedern erproben.
- [ ] Berührungsflächen prüfen und bei Bedarf vergrößern, besonders bei Deko-Griffen, Farbauswahl, Zuschnitt und kleinen Symbolbuttons.
- [ ] Einzeilige Deko-Leiste im Story-Format auf echten Geräten prüfen. Auf Lesbarkeit, Farbauswahl und automatischen Tastaturstart bei Textmotiven achten.
- [ ] Änderungen an Dekorationen rückgängig machen und wiederholen können.
- [ ] Prüfen, ob nach dem Export die Aktion „Neuen Post erstellen“ angeboten werden soll.
- [x] Reglerprüfung zurückgestellt. Im kompakteren Layout ist kaum noch Scrollen nötig. Die Regler selbst sind unverändert.

### PWA und Updates

- [ ] Unter ⓘ auf Android den Installationsdialog und auf iOS den Safari-Hinweis prüfen. Nach dem Start vom Home-Bildschirm sollten beide ausgeblendet sein.

### Feature-Backlog

Der aktuelle Funktionsumfang von „Freier Post“ bildet das MVP. Neue Ideen sammeln wir ab sofort im Feature-Backlog. Über die Umsetzung entscheiden wir nach den ersten Praxistests.

#### Layout und freier Post

- [ ] Neue Layoutideen mit den Erfahrungen aus den Praxistests abgleichen und priorisieren.
- [x] Unter Extras [Freiräume](README.md#freiräume) neben und zwischen Elementen reservieren.
- [ ] Freiraum-Markierungen auf Android und iOS bei dicht stehenden Texten prüfen.
- [ ] Seitliche Ränder im Vollbild-Layout prüfen und ggf. anpassen. Mit Hinterlegung addieren sich Außenrand und Innenabstand des Textrechtecks und verringern die nutzbare Textbreite. Ohne Hinterlegung prüfen, wie die Textkanten optisch bündig mit dem Logo oben abschließen können.
- [ ] Konfiguration der Schriftgrößen - manuell lassen oder smarte Logik implementieren?

#### Dekorationen

- [ ] Später ergänzen – einzelne Dekorationen duplizieren.
- [ ] Später ergänzen – Dekorationen spiegeln.

#### Zurückgestellte UI/UX-Ideen

- [ ] Auf kleinen Displays und im Querformat beobachten, ob sich [Regler beim Scrollen](incoming/ux-deko-touch.md) weiterhin versehentlich verstellen. Bei erneutem Auftreten die Gestensteuerung prüfen.

- [ ] Eigene Sicherheitsabfragen in CI-Farben für das Verwerfen eines Entwurfs und das Löschen ausgefüllter Textfelder gestalten.

- [ ] Auf dem Desktop Vorschau und Werkzeuge nebeneinander anzeigen.
- [ ] Foto, Text und Dekorationen durch Antippen in der Vorschau bearbeiten.
- [ ] Wochentage in der Terminliste anzeigen.
- [ ] Begriffe und Beschriftungen in der gesamten App vereinheitlichen.

### Umgesetzt · UI/UX am 18. Dezember 2026

- [x] Sechs feste Deko-Werkzeuge mit Beschriftung, schwebende Farbpaletten und eigener Textmodus mit automatischem Einstieg bei neuen Textmotiven.

### Umgesetzt · UI/UX am 17. Dezember 2026

- [x] Feste Werkzeugleiste mit Symbolen über Layout, Foto, Text und Deko. Auswahl und individuelle Scrollpositionen bleiben beim Wechsel erhalten. Ohne Foto sind drei Bereiche sichtbar.

- [x] Moduskarten sprachlich angeglichen und den direkten Weg zur fertigen Ankündigung beschrieben.
- [x] Termine in einer weißen Karte je Gruppe mit eingerückten Trennlinien und durchgehend 16 px für beide Textzeilen zusammengefasst und „Auftritt selbst eingeben“ in die feste Fußleiste verschoben.

- [x] Schritte nummeriert und frühere Schritte mit Haken markiert.
- [x] Überschrift als Pflichtfeld festgelegt. Unterüberschrift und Fließtext lassen sich einzeln hinzufügen und per Papierkorb entfernen.
- [x] Foto-Checkbox entfernt und Formatwahl sowie Fotomodi mit schematischen Grafiken ergänzt.
- [x] Freier oder fester Bildzuschnitt ohne Verhältniswahl und Zahlenwert.
- [x] Berührungsfläche von „Zurücksetzen“ vergrößert.
- [x] Pflichtangaben erklärt und fehlende Eingaben direkt am Feld markiert.
- [x] Haus ohne Rückfrage und „Bearbeitung fortsetzen“ mit letzter gültiger Miniatur im Arbeitsspeicher umgesetzt. Rückfrage erst beim Ersetzen. Speichern und Teilen erhalten den Post.
- [x] Start des PNG-Downloads bestätigen.

## Was funktioniert

Für „Freier Post“ ist die Überschrift erforderlich. Unterüberschrift, Fließtext und Foto sind optional. Ohne geladenes Foto entsteht automatisch ein Textpost. Das Logo wird unter „Layout“ geschaltet.

| Bereich | Aktueller Stand |
|---|---|
| Auftrittsankündigung | Listentermine öffnen direkt den Export. „Bearbeiten“ oder Schritt 2 öffnet das gleiche Formular wie die manuelle Eingabe. |
| Freier Post | Drei frei anwählbare Schritte (Inhalte, Gestalten, Export) mit 31 optionalen Dekorationen, Direktexport, dynamischem Layout, Live-Vorschau, individuellem Bildausschnitt je Variante und PNG als Feedpost (1080 × 1350 px) oder Story (1080 × 1920 px). PWA mit Offline-Cache und bedingter Dateifreigabe. |

## Letzter Teststand

Am 19. Dezember 2026 bestanden 1.101 Prüfungen in Firefox Headless und der Pages-Build-Test. Der Neustartdialog nutzt das Muster des Formatwechsels und fokussiert „Abbrechen“.

Am 18. Dezember 2026 bestanden 1.095 Prüfungen in Firefox Headless und der Pages-Build-Test. Geprüft wurden alle 31 Motive, die Werkzeugzeile bei 320, 360 und 390 px, Farbauswahl und Textmodus mit simulierter Bildschirmtastatur.

Am 17. Dezember 2026 bestanden 1.055 Prüfungen in Firefox Headless und der Pages-Build-Test. Geprüft wurden unter anderem Direktexport, Terminauswahl, spätere ungültige Eingaben, Miniaturen und Abbruch beim Ersetzen.

Am 17. Dezember 2026 bestanden mit der Werkzeugleiste 1.032 Prüfungen in Firefox Headless und der Pages-Build-Test. Geprüft wurden unter anderem der Wechsel per Tastatur, die Scrollposition beim Wechsel und nach dem Export sowie die Rückkehr zu Layout nach Entfernen des Fotos.

Am 16. Dezember 2026 bestanden mit den Randlos-Effekten 1.001 Prüfungen in Firefox Headless mit frischem Profil und der Pages-Build-Test. Geprüft wurden unter anderem die Kantenauswahl, der unveränderte Zuschnitt in Feed und Story, die Neigungen und der PNG-Vergleich mit zwei Doppellinien. Praxistests auf Android und iOS stehen aus.

Am 16. Dezember 2026 bestanden 846 Prüfungen in Firefox Headless mit frischem Profil und der Pages-Build-Test. Die Tests prüfen die vier Dialoge und die Deko-Texteingabe bei simulierter Bildschirmtastatur. Sie decken außerdem die Großansicht für Feed und Story, kontextabhängige Optionen, Rückkehr aus den Editoren und das Verwerfen von Änderungen ab. Den neuen Ablauf noch auf Android und iOS prüfen.

Am 15. Dezember 2026 bestanden in Firefox Headless mit frischem Offline-Cache 736 Prüfungen des Generators einschließlich des [Kombinationstests für 270 Fotoeffekte](tests/effects.js). Die [Deko-Tests](tests/deko.js) prüfen alle 31 Motive und vergleichen den PNG-Download mit der Vorschau. Die lokale Pages-Ausgabe startete nach simuliertem Serverausfall unter dem Unterpfad mit `?source=home` und exportierte ein Ticket als Teil des Posts. Vor dem Deko-Umbau waren bei 172 Vergleichen mit dem Stand vor dem Aufräumen die SHA-256-Prüfsummen der Canvas-Pixel identisch. [Geometrietests](tests/free-post.js) prüfen beide Fotoorientierungen, Textkombinationen, Außenkanten und Reglergrenzen. Der Browser vergleicht den PNG-Export mit der Vorschau. Die vertikale Zentrierung wurde an allen elf gerenderten Plakaten nachgemessen. Manuelle Improlangform, Schalttag, Dateiname und 300 dpi wurden im Browser geprüft. Der Pages-Build-Test bestand. In Firefox wurden der lokale Einstieg und die Pages-Ausgabe unter einem Unterpfad geprüft. Nach simuliertem Serverausfall erreichten beide Modi die Exportansicht. Die manuelle Rückmeldung zum freien Post war positiv. Ein gesonderter Offline-Test des Umbaus auf Android und iOS sowie die Veröffentlichung stehen aus.

## Bekannte Grenzen und Stolperstellen

- **Arbeitsstand.** Keine Speicherung beim Neuladen. Bestehende IndexedDB-Entwürfe bleiben unberührt, die Oberfläche bietet keinen Zugriff mehr.
- **PWA.** Bei scheinbar unverändertem Generator zuerst den aktiven Service Worker und die Cache-Version prüfen. Websitedaten zu löschen entfernt auch Entwürfe. Der WLAN-Test über HTTP reicht für die Oberfläche, aber nicht zur PWA-Abnahme.

## Zuletzt abgeschlossen

- [x] [Fotoeffekte für den Fotomodus „Randlos“](incoming/Fotoeffekte%20für%20den%20Fotomodus%20Randlos.md) ergänzt. Eine Auswahl gilt auch für beide Kanten zwischen Logobalken und Text.

- [x] Bildausschnitt, Fotoeffekte, Texte und Dekorationen als einheitliche Dialoge umgesetzt. „Fertig“ beendet im Deko-Editor nur die Texteingabe.
- [x] Deko-Editor nach Schrittwechsel mit gespeicherten Logo-Dekorationen wieder öffnen. Abbrechen und Übernehmen mit allen vier Logos getestet.
- [x] „Anpassen“ verwendet die kompakte Vorschaufläche aus „Gestalten“ ohne Überschrift und Vergrößerungsbutton.

- [x] Im Deko-Editor Platz für die umfangreichsten Optionen reserviert. Die Vorschau und die Positionen von Plus und Ebenen bleiben bei allen 31 Motiven stabil.

- [x] [Kompakte Navigation und adaptive Vorschau](incoming/UI-Optimierung%20Kompakte%20Navigation.md) umgesetzt. Beide Modi zeigen drei gleich breite Schrittbalken. In „Gestalten“ öffnet sich die Großansicht vor dem abgedunkelten Editor. Ein Tipp an beliebiger Stelle schließt sie.

- 16. Dezember 2026 · Posttyp unter „Inhalte“, gemeinsame Ansicht „Gestalten“ mit Layout, Foto, Text und Deko. Fotoeffekte und Dekorationen lassen sich in eigenen Ansichten übernehmen oder verwerfen.

- Textposts haben unter „Layout“ einen eigenen Regler für die vertikale Textposition. „Zurücksetzen“ stellt die bisherige Zentrierung wieder her.

- 15. Dezember 2026 · [Deko-Editor](DECORATIONS.md) für freie Posts mit sichtbaren Anfassern, Ebenenmenü und Caveat Brush. Der bestätigte Wechsel zwischen Feed und Story entfernt die Dekorationen.

- Entwicklervorschau, Vorlageneditor und JSON-Rezepte entfernt. [Regeln für freie Posts](packages/layout-engine/free-post.js) und [Layoutberechnung](packages/layout-engine/layout.js) arbeiten direkt mit den Optionen des Generators. Keine Datenmigration erforderlich.
- 15. Dezember 2026 · Optionale Bearbeitung für Listentermine. „Zurück“ vom Export führt je nach Einstieg zur Terminliste oder zu „Anpassen“. Unvollständige Entwürfe öffnen direkt die Bearbeitung.

- 15. Dezember 2026 · Auftrittsankündigungen mit editierbaren Angaben und Schriftregler (85–100 % für Titel und Datum). Änderungen bleiben je Karte bis zur Rückkehr zur Moduswahl erhalten.

- Freie Posts unterstützen Feed und Story mit und ohne Foto. Beide PNG-Formate im Browser mit der jeweiligen Vorschau verglichen. Auftrittsankündigungen bleiben bei 4:5.

- Terminkarten mit direktem Wechsel zur Vorschau, Rückkehr zur Scrollposition und Fokus auf der Karte. Manuelle Eingaben schalten den Export erst bei gültigem Titel und Datum frei.

- 14. Dezember 2026 · [Auftrittsankündigung](apps/post-generator/announcement.js) nach dem Python-Skript umgesetzt. Elf CSV-Termine als [JSON](public/data/auftritte.json) übernommen. Hintergrundbild und Schriften stimmen mit der Vorlage überein. Titel und Datum werden gemeinsam skaliert und über dem Pinguin zentriert. Der Grundlinienabstand vor dem Datum ist 24 px größer als im Titel. „Improvisierte Langform“ steht zweizeilig auf dem Plakat.

- 14. Dezember 2026 · Rechtsbündige Ausrichtung für alle freien Posts und vier Textfarben für Vollbild ohne Hinterlegung. Schwarz und Weiß gelten auch für die Überschrift.

- 14. Dezember 2026 · Klassisch und Textposts bieten „Ohne“ und „Mit Logo“. Bei sichtbarem Logo bleiben oben immer 260 px frei. Nur Randlos und Vollbild bieten „Ohne“, „Overlay“ und „Hinterlegt“. Klassischer Zuschnitt mit frei wählbarem Seitenverhältnis. Die temporäre Hilfslinie liegt außerhalb des Export-Canvas.

- Die angepasste [Logo-SVG](public/assets/logos/logo_header.svg) enthält den seitlichen Abstand von 64 px bereits. Die Layouts brauchen dafür keinen zusätzlichen Rand.

## Erledigte Aufgaben

### MVP festhalten

- [x] Projektdokumentation geprüft und in `4ce4b16` festgehalten.
- [x] Commit `4ce4b16` mit dem Git-Tag `v0.1.0` markiert.
- [x] Beide Browser-Testsuiten auf dem markierten Stand erneut ausgeführt und die Ergebnisse unter „Letzter Teststand“ dokumentiert.

### Hosting und Deployment

- [x] Öffentliches Repository beibehalten. Nur den Generator öffentlich bereitstellen und Suchmaschinen per Robots-Meta-Tag um Ausschluss aus dem Index bitten.
- [x] Kostenloses GitHub Pages unter der Projektadresse auf `github.io` wählen. Eigene Domain später prüfen.
- [x] [Workflow](.github/workflows/pages.yml) für jeden Push auf `main` vorbereiten. Lokaler Firefox-Test unter dem Projektpfad erfolgreich, 39 Cache-Einträge unter diesem Pfad. Beide Testsuiten erneut bestanden (104 und 99 Prüfungen).
- [x] GitHub Actions als Pages-Quelle aktiviert. Erstes Deployment von `8fada1b` erfolgreich.
- [x] Am HTTPS-Unterpfad alle 41 Dateien mit der lokalen Ausgabe abgeglichen. Firefox meldet „Offline verfügbar“, der Service Worker ist aktiv und die Schriften sind geladen.

### PWA und Updates

- [x] Installationsbutton bei verfügbarem Browserangebot und manuellen iOS-Hinweis im Infodialog ergänzt.
- [x] PWA-Icon und Splash-Screen nach Neuinstallation auf dem Handy geprüft. Beide werden wie gewünscht angezeigt.
- [x] Android mit Chrome: Installation und Online-Nutzung erfolgreich.
- [x] App unter iOS installiert und über den Home-Bildschirm gestartet.
- [x] Android im Flugmodus erneut geprüft. Nach dem Update gelangen Neustart und PNG-Export. Mit Cache v21 zeigte Chrome im Flugmodus „Du bist offline“. Die Ursache auf dem Gerät ist offen. Lokal scheiterte v21 bei einer Startadresse mit Zusatzparametern. Mit v22 startete die Pages-Ausgabe in Firefox nach Abschalten des Testservers unter dem Projektpfad, mit `?source=home` und über `index.html`.
- [x] Unter iOS im Flugmodus über den Home-Bildschirm gestartet und ein PNG erfolgreich exportiert.
- [x] Automatische Prüfung beim Start, nach 30 Minuten im Hintergrund und bei Rückkehr ins Netz umgesetzt. Cache-Wechsel mit geändertem App-Inhalt lokal getestet. Vorübergehende Build-Anzeige im Export.
- [x] Erste Fassung mit Build-Anzeige auf einem installierten Gerät nach mehreren Anläufen bestätigt. Zweite Fassung am Platzhalter „Frack an, Bühne frei!“ im Überschriftenfeld erkennbar.
- [x] Automatischer Wechsel auf Android ohne Neuinstallation bestätigt. Beim Neuladen wanderte „Weiter“ aus dem sichtbaren Bereich, bis die App erneut in den Vordergrund kam.
- [x] Android-Test mit Build `bd9532cd454aa23e` bestanden. „Weiter“ ist nach dem Update ohne App-Wechsel wieder an der richtigen Stelle. Der Button bewegt sich beim Neuladen kurz. Das ist vorerst akzeptiert.

### Freier Post

- [x] Für „Freier Post“ Layoutvorlagen und Matching durch sechs dynamisch berechnete Grundvarianten ersetzen. Schrittnavigation, kontextabhängigen Schieberegler und Logoauswahl anpassen. Details und Abnahmekriterien in [LAYOUT_REFACTORING.md](LAYOUT_REFACTORING.md).
- [x] Posttyp „Feed“ oder „Story“ unter „Layout“ für freie Posts wählen. Bildausschnitte bleiben pro Format erhalten.
- [x] [Freiform-Dekorationen](DECORATIONS.md) als optionalen vierten Schritt mit [31 Motiven](docs/dekorationen.html) umgesetzt.
  - [x] Das frackwürdig-Logo in vier Varianten unter „Deko → + → Logos“ ergänzt. Alle vier Varianten bleiben aufrecht. Das Kopfzeilenlogo bleibt unabhängig.
- [x] „Foto unten · Randlos“ mit Foto unten über die gesamte Breite erstellen.
- [x] „Foto oben · Randlos“ mit optionaler Logoüberlagerung und schaltbarer Hinterlegung erstellen.
- [x] Textausrichtung, Vollbildposition, Hinterlegung, inverse Schrift und Textbearbeitung mit Live-Vorschau ergänzen.
- [x] Längere Texte in „Nur Text“ ermöglichen.
- [x] Namen der Layouts vereinheitlichen.
- [x] Logo an den seitlichen Layouträndern ausrichten.

### Moduswahl und Auftrittsankündigungen

- [x] Infodialog mit Version, Release-Datum, Build, Offline-Status und manueller Updateprüfung auf der Startseite. Build-Anzeige im Export entfernt.
- [x] Das Layout für die Auftrittsankündigung mit einem Beispielauftritt umsetzen und prüfen.
- [x] Festlegen, welche Angaben aus der Auftrittsliste kommen und welche zentral vorgegeben werden.
- [x] `public/data/auftritte.json` mit Beispieldaten für kommende Auftritte anlegen.
- [x] Auswahl kommender Auftritte mit lokalem Datum und deutscher Zeitangabe umsetzen.
- [x] Die Terminliste wird über das bestehende PWA-Update aktualisiert. Da sich die Termine voraussichtlich nur einmal im Jahr ändern, verzichten wir auf eine separate Online-Aktualisierung und die Anzeige des Aktualisierungsdatums.
- [x] Ankündigung automatisch erstellen und vor dem Export optionale Änderungen in „Anpassen“ ermöglichen.
- [x] Moduswahl mit „Auftrittsankündigung“ und „Freier Post“.
