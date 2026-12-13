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
- Für einen manuellen Vergleich im Generator nur die Überschrift ausfüllen und „Foto“ ausschalten. Danach ein Foto aktivieren, den Ausschnitt wählen, die Layouts wechseln und ein PNG speichern. Im Konfigurator dieselbe Vorlage mit denselben Texten, Einstellungen und demselben Ausschnitt prüfen.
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

## Vorlage bereitstellen

1. Im Konfigurator mit mehreren Testinhalten prüfen und „JSON exportieren“ wählen. Der Download ändert die bereitgestellten Vorlagen nicht.
2. Rezept als `<id>.v<version>.json` in `public/templates/` ablegen. Bei neuer Fassung `version` erhöhen. Dateinamen in [manifest.json](public/templates/manifest.json) pflegen. Die Reihenfolge bestimmt die Reihenfolge der Vorschläge.
3. Für die Entwickler-Vorschau den Pfad bei Bedarf zusätzlich in [catalog.json](apps/preview/catalog.json) eintragen. Im Abschnitt `fixtures` stehen die gemeinsamen Testdatensätze von Konfigurator und Vorschau.
4. Bei Änderungen an zwischengespeicherten Dateien, auch Vorlagen und gemeinsamen Modulen, `cacheName` in [sw.js](apps/post-generator/sw.js) erhöhen. Neue Ressourcen in der statischen Pfadliste berücksichtigen. Vorlagendateien liest der Worker aus dem Manifest.
5. Zusammengehörige Dateien gemeinsam ausliefern. Den Generator online öffnen, nach der Installation des neuen Workers alle Generatorfenster schließen und erneut öffnen. Neue Vorlage und Offline-Start prüfen.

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
