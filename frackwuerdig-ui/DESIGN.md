# frackwürdig UI-Kit

Gestaltungsgrundlage ist der Postgenerator v1.0.0 (e9779a7). Öffne [beispiel.html](beispiel.html) direkt im Browser. Die Vorschau zeigt Karte, Formular, Farben, Icons und native Dialoge. Sie braucht weder Server noch Build.

## Neues Projekt

Kopiere den kompletten Ordner einschließlich beider Schriftlizenzen neben die neue index.html. Binde im head in dieser Reihenfolge ein.

```html
<meta name="viewport" content="width=device-width, initial-scale=1">
<link rel="stylesheet" href="frackwuerdig-ui/base.css">
<link rel="stylesheet" href="frackwuerdig-ui/components.css">
<link rel="stylesheet" href="frackwuerdig-ui/segments.css">
<link rel="stylesheet" href="frackwuerdig-ui/layout.css">
<link rel="stylesheet" href="app.css">
```

Die letzte Datei ist für eigene Ergänzungen optional. Die CSS-Dateien gestalten auch native HTML-Elemente global. Beim Übernehmen von HTML aus der Demo den Bildpfad von icons/ auf frackwuerdig-ui/icons/ ändern. Die Schriftpfade sind relativ zu base.css. Die Kopie erhält spätere Änderungen nur durch erneutes Übertragen.

## Grundgerüst

```html
<body class="app">
  <header class="topbar">
    <img class="brand" src="frackwuerdig-ui/icons/bildmarke.svg" alt="frackwürdig">
    <strong>Probenplan</strong>
  </header>
  <main class="content">
    <form class="stack" id="probe">
      <h1>Probe anlegen</h1>
      <label class="field">Ort<input name="ort" required></label>
    </form>
  </main>
  <footer class="actions">
    <button class="primary" form="probe">Probe anlegen</button>
  </footer>
</body>
```

Ergänze die Formularverarbeitung im neuen Projekt. Die Demo speichert keine Daten.

## Gestaltungsregeln

- Verwende --ink für Text und Kopfzeile, --paper für den Inhalt, --panel für Außenflächen und Aktionsleiste. Gold (--gold) hebt die wichtigste Aktion hervor. Setze --red sparsam als Akzent ein. Fehler erhalten eine verständliche Meldung mit .error und einen Bezug zum Feld über aria-describedby.
- Lexend trägt die Bedienoberfläche. Nutze --page-title (24 px) für die Seitenüberschrift, --title (19 px) für Gruppen, --action (16 px) für Aktionen, --label (15 px) für Hinweise, --control (14 px) für kompakte Bedienelemente und --caption (12 px) für Zusatzangaben. CaveatBrush eignet sich für kurze dekorative Texte.
- .app zentriert den Inhalt bis 580 px Breite. Die Seite scrollt im Browser. So bleiben auch längere Formulare erreichbar. .content nutzt --edge für Seitenränder. Gruppiere zusammengehörige Elemente in .stack. --group trennt Gruppen, --option einzelne Optionen und --field-gap Beschriftung und Eingabe.
- .modeCard mit .cardText und strong bietet einen Einstieg in eine Aufgabe. Beschreibe in einem Satz, was nach dem Antippen passiert. Für Navigation zu einer URL nutze einen Link, für Aktionen einen Button.
- Halte Schaltflächen mindestens 44 px hoch, in .actions und Dialogen 48 px. Verwende pro Ansicht eine .primary. Benenne Aktionen konkret, etwa „Probe anlegen“. Verwende die Du-Form.
- Icons haben ein 24er-Raster, Strichstärke 2 und runde Linienenden. Verwende bei rein dekorativen Bildern leeres alt. Gib reinen Icon-Buttons einen zugänglichen Namen. Für helle Icons in .topbar nutze button.icon mit img.
- Öffne dialog über showModal(), benenne ihn über aria-labelledby oder aria-label und biete einen sichtbaren Schließen-Button an. Erhalte sichtbaren Tastaturfokus.

## Segmented Buttons

Verwende [segments.css](segments.css) für eine Auswahl aus mehreren gleichrangigen Optionen. Gib der Gruppe mit `role="group"` einen zugänglichen Namen. Setze bei genau einem nativen Button `aria-pressed="true"` und bei allen anderen `false`. Aktualisiere diese Werte beim Auswählen. Tab bewegt den Fokus, Leertaste oder Eingabe aktiviert den Button.

| Variante | Breite und Einsatz |
|---|---|
| Compact · `.segments` | Zentriert und höchstens so breit wie der Container. Der breiteste Inhalt inklusive Icon und Innenabstand bestimmt die gemeinsame Segmentbreite. Für Logo, Textposition, Ausrichtung, Hinterlegung, Textfarbe und Rotation. |
| Full Width · `.segments.segments--full` | Verteilt die ganze Containerbreite gleichmäßig. Für grundlegende Entscheidungen wie Feed oder Story und den Fotomodus. |

Beide Varianten verwenden `--panel` mit 12 px Radius und 4 px Innenabstand. Die Gruppe ist einschließlich Innenabstand mindestens 48 px hoch. Die Touchflächen reichen über die gesamte Gruppenhöhe. Alle sichtbaren Segmente sind gleich groß, mindestens 40 px hoch und haben 8 px Radius sowie 3 px vertikalen und 12 px horizontalen Innenabstand. Beschriftungen dürfen umbrechen. Lexend Regular in `--control` (14 px) und `--ink` bleibt in allen Zuständen gleich. Icons folgen der Textfarbe über `currentColor`. Rahmen, Trennlinien und Schatten entfallen.

Die Auswahl ist weiß, alle übrigen Flächen sind transparent. Auf Geräten mit Hover erhalten aktive, nicht ausgewählte Optionen 45 % Weiß beim Überfahren. Beim Drücken erscheinen 75 % Weiß. Der Tastaturfokus erhält eine innenliegende 2-px-Kontur. Deaktivierte Buttons bleiben bei halber Deckkraft ohne Hover- oder Druckeffekt. Bei erzwungenen Farben kennzeichnen Systemfarben die Auswahl und deaktivierte Optionen. Bei reduzierter Bewegung entfällt der 100-ms-Farbwechsel.

## Prüfung und Pflege

Prüfe schmale Displays ab 320 px, Querformat, Desktop, lange Texte und Tastaturbedienung. Teste auf dem Handy, ob fokussierte Felder bei geöffneter Tastatur erreichbar bleiben. Vergleiche Änderungen mit beispiel.html. Halte projektspezifische Regeln in app.css getrennt.

## Text für die AGENTS.md im neuen Repository

> Lies vor UI-Arbeiten frackwuerdig-ui/DESIGN.md. Verwende die dort beschriebenen CSS-Dateien, Gestaltungsvorgaben und lokalen Assets. Orientiere dich an frackwuerdig-ui/beispiel.html. Prüfe neue Ansichten mobil und am Desktop.
