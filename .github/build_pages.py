"""Erstellt die statische Pages-Ausgabe aus dem Projektstamm."""
import base64
import hashlib
import json
from pathlib import Path
import re
import shutil
import subprocess
import sys

target = Path(sys.argv[1])
target.mkdir()  # Nur in ein neues Verzeichnis schreiben.

# Im Deployment liegt der Generator direkt an der Projektadresse.
app = Path("apps/post-generator")
for name in ("index.html", "style.css", "main.js", "pwa.js", "effects.js", "deko.js", "text.js", "announcement.js",
             "sw.js", "app.webmanifest", "pinguin-180.png", "pinguin-192.png",
             "pinguin-512.png", "pinguin-1024.png"):
    source = app / name
    if source.suffix == ".png":
        shutil.copyfile(source, target / name)
    else:
        text = source.read_text(encoding="utf-8")
        for folder in ("packages", "public", "frackwuerdig-ui"):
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

publish(Path("frackwuerdig-ui/segments.css"))
publish(Path("public/data/ci.json"))
publish(Path("public/data/auftritte.json"))
publish(Path("public/assets/backgrounds/background.png"))
for logo in ("logo_header.svg", "bildmarke.svg", "wortmarke.svg",
             "wortbildmarke nebeneinander.svg", "wortbildmarke uebereinander.svg"):
    publish(Path("public/assets/logos") / logo)

# Bei Pages das letzte erreichbare Release samt Tag-Datum verwenden.
if Path(".git").exists():
    def git(*args):
        return subprocess.check_output(["git", *args], text=True).strip()

    tag = git("describe", "--tags", "--abbrev=0", "--match", "v[0-9]*", "--always")
    if re.fullmatch(r"v[0-9]+(?:[.][0-9]+){2}", tag):
        date = git("for-each-ref", "--format=%(creatordate:short)", f"refs/tags/{tag}")
        html = target / "index.html"
        text = html.read_text(encoding="utf-8")
        text = re.sub(r'id="version">[^<]*', f'id="version">{tag[1:]}', text)
        text = re.sub(r'id="released" datetime="[^"]*"', f'id="released" datetime="{date}"', text)
        html.write_text(text, encoding="utf-8")

# Vor dem Einsetzen der Kennung hashen, damit der Build reproduzierbar bleibt.
files = sorted(p for p in target.rglob("*") if p.is_file())
digest = hashlib.sha256()
for path in files:
    digest.update(path.relative_to(target).as_posix().encode() + b"\0")
    digest.update(hashlib.sha256(path.read_bytes()).digest())
build = digest.hexdigest()[:16]
print("Build", build)


def replace_once(path, marker, value):
    text = path.read_text(encoding="utf-8")
    if text.count(marker) != 1:
        raise ValueError(f"{path}: {marker}")
    path.write_text(text.replace(marker, value), encoding="utf-8")


worker = target / "sw.js"
for path in (worker, target / "pwa.js"):
    replace_once(path, 'const build="lokal";', f'const build="{build}";')

# Prüfsummen verhindern, dass Dateien verschiedener Deployments vermischt werden.
integrity = {}
for path in files:
    if path == worker or path.suffix == ".txt":
        continue
    checksum = hashlib.sha256(path.read_bytes()).digest()
    integrity[path.relative_to(target).as_posix()] = "sha256-" + base64.b64encode(checksum).decode()
integrity["./"] = integrity["index.html"]
replace_once(worker, "const integrity=null;", f"const integrity={json.dumps(integrity)};")
