# frackwürdig · Posts gestalten

**Für eine neue Sitzung zuerst [STATUS.md](STATUS.md) lesen.** Die [Anforderungen](REQUIREMENTS.md) beschreiben Bedienung und Designvorgaben, die [Architektur](ARCHITECTURE.md) erklärt technische Entscheidungen und die [Layout-Spezifikation](LAYOUT_SPEC.md) beschreibt das Rezeptformat.

## Lokal starten

Im Projektstamm mit Python 3 starten. Weitere Pakete oder ein Build sind nicht erforderlich.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
```

| Anwendung | Lokale Adresse |
|---|---|
| Postgenerator | [Post erstellen](http://127.0.0.1:8765/apps/post-generator/) |
| Layoutkonfigurator | [Vorlagen bearbeiten](http://127.0.0.1:8765/apps/template-editor/) |
| Entwickler-Vorschau | [Layout testen](http://127.0.0.1:8765/) |

Mit Strg+C im Serverterminal beenden. Module, JSON und Assets werden über HTTP geladen. Ohne laufenden Server ist die Adresse nur bei bereits vollständig zwischengespeichertem Generator nutzbar.

## Prüfen

- [Tests der Haupt-Apps](http://127.0.0.1:8765/tests/apps.html) und [Tests der Entwickler-Vorschau](http://127.0.0.1:8765/tests/preview.html) im Browser öffnen und jeweils die Meldung über der eingebetteten Anwendung abwarten. Für reproduzierbare Ergebnisse ein separates Browserprofil verwenden. Die Tests der Haupt-Apps verwenden den Service Worker.
- Für einen manuellen Vergleich im Generator nur ein Textfeld ausfüllen und direkt „Export“ wählen. Danach ein Foto hinzufügen, die Fotomodi wechseln, den Regler an beiden Enden prüfen und das PNG mit der Vorschau vergleichen.
- In der Entwickler-Vorschau lassen sich Vorlagen und Testdaten unabhängig kombinieren. Startbeispiele sind [Fotopost](public/templates/fotopost.v1.json) und [Testinhalt](tests/fixtures/fotopost.json). Die Auswahlliste hat Vorrang vor der optionalen `template`-Angabe. Bei katalogisierten Testdaten ist `foto.src` relativ zur JSON-Datei. Bei einer per Dateidialog geöffneten JSON-Datei das Foto separat auswählen.
- Die farbigen Ränder von [testbild.svg](tests/fixtures/testbild.svg) zeigen Beschnitt, der Kreis zeigt Verzerrungen. „Zurücksetzen“ lädt den Testinhalt neu. Bei Änderungen an den JSON-Dateien die Vorschau neu laden.

## Auf dem Handy testen

Im Projektstamm unter Linux starten. Einen bereits laufenden Testserver vorher mit Strg+C beenden.

```sh
./wlan-test.py
```

Das Skript ermittelt die WLAN-Adresse mit `ip` und zeigt den Link zum Postgenerator an. Diesen auf dem Handy im selben WLAN öffnen. Nach Codeänderungen genügt ein Neuladen der Seite. Das Terminal geöffnet lassen und den Test mit Strg+C beenden.

Bei mehreren Netzwerken die Adresse mit `ip -brief address` prüfen und bei Bedarf selbst angeben, zum Beispiel `./wlan-test.py --ip 192.168.2.224`. Einen anderen Port wählt `./wlan-test.py --port 8767`.

Nur im vertrauenswürdigen WLAN verwenden. Andere Geräte können während des Tests auf den Inhalt von `apps/post-generator`, `packages` und `public` zugreifen. Das Skript verlinkt diese Ordner in einem temporären Verzeichnis und räumt es beim Beenden wieder auf.

Für Installation, Offline-Test und unterstützte native Freigabe auf dem Handy HTTPS verwenden. Nach „Offline verfügbar“ die App schließen, die Verbindung trennen und erneut starten. Der aktuelle Post bleibt nur während der Sitzung erhalten.

## Vorlagen für Konfigurator und Entwickler-Vorschau bereitstellen

Der Generator verwendet [dynamische Layoutregeln](packages/layout-engine/free-post.js). JSON-Vorlagen werden nur von den beiden Entwicklungswerkzeugen geladen.

1. Im Konfigurator mit mehreren Testinhalten prüfen und „JSON exportieren“ wählen. Der Download ändert die bereitgestellten Vorlagen nicht.
2. Rezept als `<id>.v<version>.json` in `public/templates/` ablegen. Bei neuer Fassung `version` erhöhen. Dateinamen in [manifest.json](public/templates/manifest.json) pflegen. Der Konfigurator öffnet den ersten Eintrag.
3. Für die Entwickler-Vorschau den Pfad bei Bedarf zusätzlich in [catalog.json](apps/preview/catalog.json) eintragen. Im Abschnitt `fixtures` stehen die gemeinsamen Testdatensätze von Konfigurator und Vorschau.

## Generator aktualisieren

1. Für Pages die Änderungen auf `main` veröffentlichen. Die Build-Kennung wird automatisch berechnet. Neue Ressourcen im Packskript und für den lokalen Server in der Pfadliste von [sw.js](apps/post-generator/sw.js) berücksichtigen.
2. Die Änderung und den Offline-Start prüfen. Beim direkten Start aus dem Projektstamm steht unter ⓘ bei „Build“ der Wert „lokal“. Für Änderungen an lokal zwischengespeicherten Dateien die lokale Kennung `local-v17` im Worker erhöhen oder ein frisches Browserprofil verwenden.

## GitHub Pages

Unter Settings → Pages → Build and deployment einmalig „GitHub Actions“ als Quelle wählen. Der [Workflow](.github/workflows/pages.yml) veröffentlicht bei jedem Push auf `main` den Generator direkt im Projektverzeichnis von GitHub Pages. Über Actions lässt sich der Workflow auch manuell starten. Die Zieladresse steht im erfolgreichen Deployment.

[Das Packskript](.github/build_pages.py) legt den Generator im Wurzelverzeichnis der Ausgabe ab und passt seine relativen Verweise auf `packages` und `public` an. Es übernimmt die gemeinsamen Module, die benötigten Grafiken, Schriften samt Lizenzen, CI-Daten und die im Manifest aufgeführten Rezepte. Bei neuen Ressourcen auch das Packskript und den Offline-Cache prüfen.

Für einen lokalen Test unter dem Projektpfad im Projektstamm ausführen und anschließend `http://127.0.0.1:8765/frackwuerdig-post-generator/` öffnen.

```sh
ausgabe=$(mktemp -d)
python3 .github/build_pages.py "$ausgabe/frackwuerdig-post-generator"
python3 -m http.server 8765 --bind 127.0.0.1 --directory "$ausgabe"
```

Der Generator ist öffentlich. Das Robots-Meta-Tag bittet Suchmaschinen, die Seite und ihre Bilder aus dem Index zu lassen. Es gibt keinen Zugangsschutz. Konfigurator, Entwickler-Vorschau, Tests und Dokumentation bleiben im öffentlichen Repository einsehbar.

## Auftrittstermine pflegen

Die [Terminliste](public/data/auftritte.json) enthält alle Auftritte als JSON-Array. Pro Auftritt einen Eintrag ergänzen, zum Beispiel `{"titel":"Diesmal aber wirklich","datum":"2027-01-14","typ":"Improshow"}`. Erlaubte Typen sind `Improshow` und `Improlangform`. Das Datum ist ein Kalendertag im Format JJJJ-MM-TT. Alle gültigen Termine erscheinen chronologisch, auch vergangene. Änderungen werden mit der App veröffentlicht und offline gespeichert. Beim lokalen Test ein frisches Browserprofil verwenden.

Eine Terminkarte öffnet direkt den Export. „Bearbeiten“ unter der Vorschau und Schritt 2 öffnen „Anpassen“. „Daten selbst eingeben“ führt direkt zu „Anpassen“. Unter „Inhalt“ lassen sich Titel, Zeilenumbrüche, Datum und Typ ändern. Unter „Schrift“ skaliert der Regler Titel und Datum gemeinsam von 85 bis 100 % der automatisch ermittelten Größe. Die App merkt sich Änderungen je Termin bis zur Rückkehr zur Startseite. Die JSON-Datei bleibt unverändert. Uhrzeit, Ort, Eintritt und Logo gehören zum [Hintergrund](public/assets/backgrounds/background.png). Bei einem Wechsel dieser Angaben das Hintergrundbild austauschen. Titel und Datum bilden einen vertikal zentrierten Block über dem Pinguin. Bei längeren Titeln verkleinert die App beide Schriftgrößen gemeinsam.

## Startseite

Die Texte in [index.html](apps/post-generator/index.html) stehen unter dem Kommentar „Startseite: Texte der Moduswahl“. Die Überschrift und der einleitende Satz stehen vor den Karten. Je Karte enthält `cardText` den Titel und die Beschreibung. `&shy;` erlaubt einen Zeilenumbruch im langen Titel. Beide Karten öffnen ihren jeweiligen Arbeitsablauf.

Der Pfeil in der Moduszeile und „Neuen Post erstellen“ führen zur Startseite und verwerfen alle Eingaben. Die Navigation innerhalb des freien Posts behält die Eingaben.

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

Beim Start, nach mindestens 30 Minuten im Hintergrund und bei Rückkehr ins Netz prüft der Generator auf Updates. Der Download läuft im Hintergrund. Bei leerem Formular wird die neue Fassung automatisch geladen. Eingaben, geänderte Feldauswahl, Fotoauswahl und weitere Bearbeitungsschritte schützen den laufenden Post. Nach dem Export verwirft „Neuen Post erstellen“ wie bisher den aktuellen Post und übernimmt ein bereitstehendes Update. Bei mehreren offenen Generatorfenstern kann sich die Aktivierung verzögern. Den Post vor manuellem Neuladen oder Schließen exportieren.

### Auf dem Handy prüfen

1. Beim ersten Wechsel von v22 die App online öffnen, den Download abwarten, alle Generatorfenster einschließlich Browser-Tabs schließen und neu starten. Auf der Startseite unter ⓘ die Build-Kennung mit dem letzten Packschritt vergleichen.
2. Für den nächsten Test einen Post anfangen. Eine Änderung am Generator auf `main` veröffentlichen und das erfolgreiche Deployment abwarten. Die App kurz offline und wieder online bringen. Prüfen, dass der angefangene Post erhalten bleibt.
3. PNG exportieren und „Neuen Post erstellen“ wählen. Unter ⓘ die neue Kennung prüfen und im freien Post die Änderung prüfen. Bei leerem Formular soll der Wechsel beim Online-Start automatisch erfolgen.
4. App nach dem Export schließen, im Flugmodus erneut starten und ein PNG erstellen. Weder Neuinstallation noch Löschen der Websitedaten gehören zum Update.
