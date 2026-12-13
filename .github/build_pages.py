"""Erstellt die statische Pages-Ausgabe aus dem Projektstamm."""
import json
from pathlib import Path
import shutil
import sys

target = Path(sys.argv[1])
target.mkdir()  # Nur in ein neues Verzeichnis schreiben.

# Im Deployment liegt der Generator direkt an der Projektadresse.
app = Path("apps/post-generator")
for name in ("index.html", "style.css", "main.js", "effects.js", "text.js",
             "sw.js", "app.webmanifest", "icon-192.png", "icon-512.png"):
    source = app / name
    if source.suffix == ".png":
        shutil.copyfile(source, target / name)
    else:
        text = source.read_text(encoding="utf-8")
        for folder in ("packages", "public"):
            text = text.replace(f"../../{folder}/", f"./{folder}/")
        (target / name).write_text(text, encoding="utf-8")


def publish(path):
    dest = target / path
    dest.parent.mkdir(parents=True, exist_ok=True)
    shutil.copyfile(path, dest)


for pattern in ("packages/shared/*.js", "packages/shared/base.css",
                "packages/layout-engine/*.js", "packages/renderer/*.js",
                "public/assets/fonts/*.ttf", "public/assets/fonts/*OFL.txt",
                "public/assets/decorations/*.svg"):
    for path in Path().glob(pattern):
        publish(path)

publish(Path("public/data/ci.json"))
publish(Path("public/assets/logos/logo_header.svg"))
manifest = Path("public/templates/manifest.json")
publish(manifest)
for name in json.loads(manifest.read_text(encoding="utf-8")):
    if Path(name).name != name or not name.endswith(".json"):
        raise ValueError(name)
    recipe = manifest.parent / name
    json.loads(recipe.read_text(encoding="utf-8"))
    publish(recipe)
