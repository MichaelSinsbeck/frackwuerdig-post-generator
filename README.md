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

- [Tests der Haupt-Apps](http://127.0.0.1:8765/tests/apps.html) und [Tests der Entwickler-Vorschau](http://127.0.0.1:8765/tests/preview.html) im Browser öffnen und jeweils die Meldung über der eingebetteten Anwendung abwarten. Für reproduzierbare Ergebnisse ein separates Browserprofil verwenden. Die Tests der Haupt-Apps verwenden IndexedDB und den Service Worker.
- Für einen manuellen Vergleich im Generator nur die Überschrift ausfüllen und „Foto“ ausschalten. Danach ein Foto aktivieren, den Ausschnitt wählen, die Layouts wechseln und ein PNG speichern. Im Konfigurator dieselbe Vorlage mit denselben Texten, Einstellungen und demselben Ausschnitt prüfen.
- In der Entwickler-Vorschau lassen sich Vorlagen und Testdaten unabhängig kombinieren. Startbeispiele sind [Fotopost](public/templates/fotopost.v1.json) und [Testinhalt](tests/fixtures/fotopost.json). Die Auswahlliste hat Vorrang vor der optionalen `template`-Angabe. Bei katalogisierten Testdaten ist `foto.src` relativ zur JSON-Datei. Bei einer per Dateidialog geöffneten JSON-Datei das Foto separat auswählen.
- Die farbigen Ränder von [testbild.svg](tests/fixtures/testbild.svg) zeigen Beschnitt, der Kreis zeigt Verzerrungen. „Zurücksetzen“ lädt den Testinhalt neu. Bei Änderungen an den JSON-Dateien die Vorschau neu laden.

## Auf dem Handy testen

Die Adresse 127.0.0.1 bezeichnet auf dem Handy das Handy selbst. Für einen kurzen Bedienungstest im eigenen WLAN die aktuelle WLAN-IPv4-Adresse des Rechners mit `ip -brief address` ermitteln. Die folgenden Bash-Befehle stellen eine Kopie des Generators und seiner Ressourcen bereit. `WLAN_IP` durch die aktuelle Adresse ersetzen.

```sh
WLAN_IP="192.168.1.23"
TESTDIR=$(mktemp -d)
mkdir "$TESTDIR/apps"
cp -R apps/post-generator "$TESTDIR/apps/"
cp -R packages public "$TESTDIR/"
python3 -m http.server 8766 --bind "$WLAN_IP" --directory "$TESTDIR"
```

Im selben WLAN auf dem Handy zum Beispiel `http://192.168.1.23:8766/apps/post-generator/` öffnen. Andere Geräte im Netz können die Kopie ebenfalls erreichen. Nach dem Test mit Strg+C beenden. Änderungen am Projekt erscheinen erst in einer neu erstellten Kopie.

Für Installation, Offline-Test und unterstützte native Freigabe auf dem Handy HTTPS verwenden. Nach „Offline verfügbar“ die App schließen, die Verbindung trennen und erneut starten. Für den Vergleich gespeicherter Entwürfe dieselbe Browserumgebung und Adresse verwenden.

## Vorlage bereitstellen

1. Im Konfigurator mit mehreren Testinhalten prüfen und „JSON exportieren“ wählen. Der Download ändert die bereitgestellten Vorlagen nicht.
2. Rezept als `<id>.v<version>.json` in `public/templates/` ablegen. Bei neuer Fassung `version` erhöhen. Dateinamen in [manifest.json](public/templates/manifest.json) pflegen. Die Reihenfolge bestimmt die Reihenfolge der Vorschläge.
3. Für die Entwickler-Vorschau den Pfad bei Bedarf zusätzlich in [catalog.json](apps/preview/catalog.json) eintragen. Im Abschnitt `fixtures` stehen die gemeinsamen Testdatensätze von Konfigurator und Vorschau.
4. Bei Änderungen an zwischengespeicherten Dateien, auch Vorlagen und gemeinsamen Modulen, `cacheName` in [sw.js](apps/post-generator/sw.js) erhöhen. Neue Ressourcen in der statischen Pfadliste berücksichtigen. Vorlagendateien liest der Worker aus dem Manifest.
5. Zusammengehörige Dateien gemeinsam ausliefern. Den Generator online öffnen, nach der Installation des neuen Workers alle Generatorfenster schließen und erneut öffnen. Neue Vorlage und Offline-Start prüfen.
