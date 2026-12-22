# frackwürdig · Posts gestalten

**Für eine neue Sitzung zuerst [STATUS.md](STATUS.md) lesen.** Die [Anforderungen](REQUIREMENTS.md) beschreiben Bedienung und Designvorgaben, die [Architektur](ARCHITECTURE.md) erklärt technische Entscheidungen.

## Lokal starten

Im Projektstamm mit Python 3 starten. Weitere Pakete oder ein Build sind nicht erforderlich.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

[Postgenerator öffnen](http://127.0.0.1:8765/). Die Startseite leitet zu [apps/post-generator/](http://127.0.0.1:8765/apps/post-generator/) weiter.

Mit Strg+C im Serverterminal beenden. Module, JSON und Assets werden über HTTP geladen. Ohne laufenden Server ist die Adresse nur bei bereits vollständig zwischengespeichertem Generator nutzbar.

## Oberfläche vergleichen

Bei laufendem Testserver die [Vergleichsansicht](http://127.0.0.1:8765/docs/oberflaeche.html) öffnen. Jede Spalte zeigt eine unabhängig bedienbare App. „CSS neu laden“ übernimmt Änderungen an den beiden Stylesheets und erhält die Eingaben. Nach Änderungen an HTML oder JavaScript die Seite neu laden und gegebenenfalls den lokalen Offline-Cache aktualisieren.

## Prüfen

- [Generatortests](http://127.0.0.1:8765/tests/apps.html) in einem frischen Browserprofil öffnen und die Meldung über der eingebetteten App abwarten. Die Tests verwenden den Service Worker und prüfen auch die Fotoeffekte.
- Mit `python3 tests/test_pages.py` den Pages-Build und die Prüfsummen testen.
- Für einen manuellen Vergleich im Generator nur ein Textfeld ausfüllen und direkt „Export“ wählen. Danach ein Foto hinzufügen, die Fotomodi wechseln, den Regler an beiden Enden prüfen und das PNG mit der Vorschau vergleichen.
- Die farbigen Ränder von [testbild.svg](tests/fixtures/testbild.svg) zeigen Beschnitt, der Kreis zeigt Verzerrungen.

## Auf dem Handy testen

Im Projektstamm unter Linux starten. Einen bereits laufenden Testserver vorher mit Strg+C beenden.

```sh
./wlan-test.py
```

Das Skript ermittelt die WLAN-Adresse mit `ip` und zeigt den Link zum Postgenerator an. Diesen auf dem Handy im selben WLAN öffnen. Nach Codeänderungen genügt ein Neuladen der Seite. Das Terminal geöffnet lassen und den Test mit Strg+C beenden.

Bei mehreren Netzwerken die Adresse mit `ip -brief address` prüfen und bei Bedarf selbst angeben, zum Beispiel `./wlan-test.py --ip 192.168.2.224`. Einen anderen Port wählt `./wlan-test.py --port 8767`.

Nur im vertrauenswürdigen WLAN verwenden. Andere Geräte können während des Tests auf den Inhalt von `apps/post-generator`, `packages` und `public` zugreifen. Das Skript verlinkt diese Ordner in einem temporären Verzeichnis und räumt es beim Beenden wieder auf.

Für Installation, Offline-Test und unterstützte native Freigabe auf dem Handy HTTPS verwenden. Nach „Offline verfügbar“ die App schließen, die Verbindung trennen und erneut starten. Der aktuelle Post bleibt nur während der Sitzung erhalten.

## Generator aktualisieren

1. Für Pages die Änderungen auf `main` veröffentlichen. Die Build-Kennung wird automatisch berechnet. Neue Ressourcen im Packskript und für den lokalen Server in der Pfadliste von [sw.js](apps/post-generator/sw.js) berücksichtigen.
2. Die Änderung und den Offline-Start prüfen. Beim direkten Start aus dem Projektstamm steht unter ⓘ bei „Build“ der Wert „lokal“. Für Änderungen an lokal zwischengespeicherten Dateien die lokale Kennung `local-v50` im Worker erhöhen oder ein frisches Browserprofil verwenden.

## GitHub Pages

Unter Settings → Pages → Build and deployment einmalig „GitHub Actions“ als Quelle wählen. Der [Workflow](.github/workflows/pages.yml) veröffentlicht bei jedem Push auf `main` den Generator direkt im Projektverzeichnis von GitHub Pages. Über Actions lässt sich der Workflow auch manuell starten. Die Zieladresse steht im erfolgreichen Deployment.

[Das Packskript](.github/build_pages.py) legt den Generator im Wurzelverzeichnis der Ausgabe ab und passt seine relativen Verweise auf `packages` und `public` an. Es übernimmt die gemeinsamen Module, die benötigten Grafiken, Schriften samt Lizenzen, CI-Daten und die Terminliste. Bei neuen Ressourcen auch das Packskript und den Offline-Cache prüfen.

Für einen lokalen Test unter dem Projektpfad im Projektstamm ausführen und anschließend `http://127.0.0.1:8765/frackwuerdig-post-generator/` öffnen.

```sh
ausgabe=$(mktemp -d)
python3 .github/build_pages.py "$ausgabe/frackwuerdig-post-generator"
python3 -m http.server 8765 --bind 127.0.0.1 --directory "$ausgabe"
```

Der Generator ist öffentlich. Das Robots-Meta-Tag bittet Suchmaschinen, die Seite und ihre Bilder aus dem Index zu lassen. Es gibt keinen Zugangsschutz. Tests und Dokumentation bleiben im öffentlichen Repository einsehbar.

## Freier Post

Unter **Inhalte** gibst du die Überschrift ein und wählst Feed oder Story. Unterüberschrift, Fließtext und Foto kannst du hinzufügen. Über den Papierkorb entfernst du ein optionales Textfeld samt Inhalt. Unter **Gestalten** wechselst du direkt unter der Vorschau zwischen **Layout**, **Bild**, **Text** und **Extras**. Ohne Foto entfällt „Bild“. Die App merkt sich beim Wechsel die Scrollposition je Bereich und bei der Rückkehr aus dem Export das zuletzt gewählte Werkzeug. Über das Symbol rechts neben der Vorschau kannst du den ganzen Post vergrößern. Mit einem Tipp an eine beliebige Stelle oder der Escape-Taste kehrst du an dieselbe Stelle in den Einstellungen zurück. Die App zeigt nur passende Optionen an. Fotoeffekte gibt es bei „Klassisch“ und „Randlos“, die Texthinterlegung bei „Vollbild“.

Unter **Inhalte** und bei **Klassisch** kannst du den Bildausschnitt frei ziehen. Bei **Randlos** und **Vollbild** gibt das Layout das Seitenverhältnis vor.

Bei **Randlos** gestaltest du die Fotokante zum Text. Liegt das Foto zwischen Logobalken und Text, gilt deine Auswahl für beide Kanten. Der Bildausschnitt bleibt im Editor rechteckig. Schnitte blenden nur Teile des Fotos am Rand aus. Mit „Ohne“ siehst du wieder den ganzen Ausschnitt.

„Bildausschnitt ändern“, „Fotoeffekte“, „Texte bearbeiten“, „Freiräume bearbeiten“ und „Dekorationen“ öffnen jeweils einen Dialog über der abgedunkelten Arbeitsfläche. Mit **Übernehmen** behältst du die Änderungen, mit **Abbrechen** verwirfst du sie. Über die Schrittleiste kannst du auch direkt von „Inhalte“ zum **Export** springen. „Zurück“ im Export bringt dich zum Ausgangsschritt.

## Freiräume

Unter **Gestalten → Extras → Freiräume bearbeiten** wählst du einen Doppelpfeil in der Vorschau oder eine Position in der Liste. Ziehe den Regler, um Platz zu schaffen. Die Prozentangabe bezieht sich bei Höhe und Breite auf die Postbreite. Bereits platzierte Dekorationen bleiben dabei an Ort und Stelle. Die Hilfslinien sind nur im Editor sichtbar.

Je nach Layout kannst du Platz neben Bild und Text, zwischen beiden oder über und unter dem Inhalt reservieren. Auch zwischen benachbarten Texten lässt sich der Abstand vergrößern. Ohne Unterüberschrift geht das direkt zwischen Überschrift und Fließtext.

Der Regler endet dort, wo der verbleibende Platz für Bild und Text zu knapp wird. Änderst du später den Inhalt oder das Layout, entfallen unpassende Positionen und die übrigen Freiräume werden bei Bedarf proportional verkleinert. Stelle den Regler auf null oder nutze **Alle Freiräume zurücksetzen**, um wieder die automatischen Abstände zu verwenden.

## Freie Dekorationen

Öffne unter **Gestalten → Extras** den Editor mit **Dekorationen**. Mit **Neu** wählst du ein Motiv aus. Es erscheint in der Mitte. Ziehe es zum Verschieben und nutze die Punkte für Größe, Drehung oder einzelne Anker. Mit **Ebenen** kannst du auch verdeckte Motive auswählen und am Griff vor oder hinter Texte und Logo ziehen. Die Pfeiltasten am Griff ändern ebenfalls die Reihenfolge.

Unter **Neu → Logos** stehen Bildmarke, Wortmarke und die Wort-Bild-Marke neben- oder übereinander zur Auswahl. Alle vier Logos lassen sich verschieben und proportional skalieren. Sie bleiben aufrecht und behalten ihre Originalfarben. Das Logo in der Kopfzeile lässt sich weiterhin unabhängig unter „Layout“ ein- und ausschalten.

**Schrift** und **Kontur** öffnen die jeweilige Farbpalette. Bei einfarbigen Motiven gibt es nur **Farbe**. Tippe auf eine Farbe, um sie anzuwenden, oder daneben, um die Palette zu schließen. Ausgegraute Werkzeuge sind für die aktuelle Auswahl nicht verfügbar.

Bei einem neuen Textmotiv öffnet sich die Texteingabe automatisch. Mit **Text** kannst du sie erneut öffnen. Während du schreibst, siehst du die Änderungen direkt im Post. Die Eingabetaste setzt einen Zeilenumbruch. **Fertig** behält den Text. **Abbrechen** stellt den vorherigen Text wieder her. In beiden Fällen bleibt das Motiv ausgewählt. Das Einklappen der Bildschirmtastatur allein beendet die Eingabe nicht. Erst **Übernehmen** schließt den Editor und speichert alle Dekorationen im laufenden Post. Der Papierkorb löscht die Auswahl. Änderungen am Grundlayout erhalten die Dekorationen. Beim Wechsel zwischen Feed und Story löscht die App alle Dekorationen nach Bestätigung.

[Motivkatalog und Bedienung](DECORATIONS.md) · [Gestaltungsentwürfe](docs/dekorationen.html)

## Auftrittstermine pflegen

Die [Terminliste](public/data/auftritte.json) enthält alle Auftritte als JSON-Array. Pro Auftritt einen Eintrag ergänzen, zum Beispiel `{"titel":"Diesmal aber wirklich","datum":"2027-01-14","typ":"Improshow"}`. Erlaubte Typen sind `Improshow` und `Improlangform`. Das Datum ist ein Kalendertag im Format JJJJ-MM-TT. Ab dem heutigen Tag erscheinen die Termine in aufsteigender Reihenfolge. Unter „Nächster Auftritt“ steht der erste Termin auf einer weißen Karte mit goldenem Streifen links. „Weitere Auftritte“ listet die übrigen kommenden Termine. Vergangene Auftritte folgen darunter, der jüngste zuerst. Änderungen werden mit der App veröffentlicht und offline gespeichert. Beim lokalen Test ein frisches Browserprofil verwenden.

Die gesamte Terminzeile öffnet direkt den Export. „Bearbeiten“ unter der Vorschau und Schritt 2 öffnen „Anpassen“. „Auftritt selbst eingeben“ in der festen Fußleiste führt direkt zu „Anpassen“. Dort lassen sich Titel, Zeilenumbrüche, Datum und Typ ändern. Der Regler „Schriftgröße“ skaliert Titel und Datum gemeinsam von 85 bis 100 % der automatisch ermittelten Größe. Die App merkt sich Änderungen je Termin während der laufenden Bearbeitung. Die JSON-Datei bleibt unverändert. Uhrzeit, Ort, Eintritt und Logo gehören zum [Hintergrund](public/assets/backgrounds/background.png). Bei einem Wechsel dieser Angaben das Hintergrundbild austauschen. Titel und Datum bilden einen vertikal zentrierten Block über dem Pinguin. Bei längeren Titeln verkleinert die App beide Schriftgrößen gemeinsam.

## Startseite

Die Texte in [index.html](apps/post-generator/index.html) stehen unter dem Kommentar „Startseite: Texte der Moduswahl“. Die Überschrift steht vor den Karten. Je Karte enthält `cardText` den Titel und die Beschreibung. `&shy;` erlaubt einen Zeilenumbruch im langen Titel. Beide Karten öffnen ihren jeweiligen Arbeitsablauf.

### Bearbeitung fortsetzen

Über das Haus kehrst du ohne Rückfrage zur Startseite zurück. Die Karte **Bearbeitung fortsetzen** bringt dich zum letzten Schritt zurück, auch nach dem Speichern oder Teilen.

- Ein freier Post bleibt erhalten, sobald du „Gestalten“ oder direkt „Export“ erreicht hast. Bis dahin gehen Eingaben und Foto beim Wechsel ins Hauptmenü verloren.
- Bei einer eigenen oder individuell geänderten Ankündigung musst du einmal „Export“ erreichen. Die bloße Auswahl eines hinterlegten Termins genügt nicht.
- Bei späteren ungültigen Eingaben zeigt die Karte die letzte gültige Vorschau. Im Editor findest du deine aktuellen Eingaben.

Beim Start eines neuen Posts zeigt „Neuen Post starten?“ den Titel der bisherigen Bearbeitung. „Abbrechen“ oder Escape erhält sie. Erst „Neu starten“ verwirft sie und öffnet den gewählten Modus. Browser und installierte App halten die Bearbeitung nur im Arbeitsspeicher. Neuladen, Schließen oder das Beenden durch das Betriebssystem kann sie löschen.

Unter ⓘ erscheint **App installieren**, sobald der Browser die Installation anbietet. Nach einem Abbruch kann der Button erst bei einem neuen Angebot wieder erscheinen. Auf iPhone und iPad erklärt ein Hinweis den Weg über Safari. Beim Start vom Home-Bildschirm bleibt der Hinweis verborgen. In einem normalen Safari-Tab kann er auch nach der Installation erscheinen.

## Neue Version veröffentlichen

Nach wichtigen Features fragt Codex, ob eine neue Version entstehen soll, und zeigt die passenden Git-Befehle. Als Orientierung wird aus `v0.1.0` für neue Funktionen `v0.2.0` und für reine Fehlerkorrekturen `v0.1.1`.

Vor dem Vorschlag den letzten erreichbaren Release-Tag, die bereits vergebenen Nummern und den vorgesehenen Commit prüfen.

```bash
git status -sb
git tag --list 'v*' --sort=-version:refname
git describe --tags --abbrev=0 --match 'v[0-9]*'
```

Beispiel für einen getesteten, bereits lokal committeten Stand auf `main`. Falls noch Änderungen zum Release gehören, zuerst gezielt aufnehmen und committen. Den Tag vor dem Push von `main` erstellen, damit Pages ihn beim Build sieht.

```bash
git log -1 --oneline
git tag -a v0.2.0 -m "v0.2.0 – Dynamische Layouts, Auftrittsankündigungen und Stories"
git push --atomic origin main refs/tags/v0.2.0
```

Ist der Commit bereits auf `origin/main`, genügt `git push origin refs/tags/v0.2.0`. Ein reiner Tag-Push löst keinen Pages-Build aus. In diesem Fall den Workflow „Postgenerator veröffentlichen“ in GitHub Actions für `main` manuell starten. Anschließend unter ⓘ Version und Release-Datum prüfen.

## Updates der installierten App

Der Workflow prüft mit `python3 tests/test_pages.py` die Versionsbildung und Prüfsummen. Im Protokoll des anschließenden Packschritts steht die veröffentlichte Build-Kennung. Sie steht unter ⓘ auf der Startseite. Version und Release-Datum stammen bei Pages vom letzten erreichbaren Git-Tag im Format `v0.1.0`. Bei unveränderten App-Dateien bleibt sie gleich, auch wenn ein neuer Commit die Dokumentation aktualisiert.

Beim Start, nach mindestens 30 Minuten im Hintergrund und bei Rückkehr ins Netz prüft der Generator auf Updates. Der Download läuft im Hintergrund. Bei leerem Formular wird die neue Fassung automatisch geladen. Eingaben, geänderte Feldauswahl, Fotoauswahl und weitere Bearbeitungsschritte schützen den laufenden Post. Auch im Hauptmenü verhindert eine fortsetzbare Bearbeitung den automatischen Updatewechsel. Bei mehreren offenen Generatorfenstern kann sich die Aktivierung verzögern. Den Post vor manuellem Neuladen oder Schließen exportieren.

### Auf dem Handy prüfen

1. Beim ersten Wechsel von v22 die App online öffnen, den Download abwarten, alle Generatorfenster einschließlich Browser-Tabs schließen und neu starten. Auf der Startseite unter ⓘ die Build-Kennung mit dem letzten Packschritt vergleichen.
2. Für den nächsten Test einen Post anfangen. Eine Änderung am Generator auf `main` veröffentlichen und das erfolgreiche Deployment abwarten. Die App kurz offline und wieder online bringen. Prüfen, dass der angefangene Post erhalten bleibt.
3. PNG exportieren und über das Haus zur Startseite wechseln. Prüfen, dass die Karte erhalten bleibt und die alte Kennung unter ⓘ noch sichtbar ist. Nach Sicherung des PNG einen neuen freien Post bestätigen und leer über das Haus zurückkehren. Dann die neue Kennung und die Änderung prüfen. Bei leerem Formular soll der Wechsel beim Online-Start automatisch erfolgen.
4. App nach dem Export schließen, im Flugmodus erneut starten und ein PNG erstellen. Weder Neuinstallation noch Löschen der Websitedaten gehören zum Update.
