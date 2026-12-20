"""Prüft die Versionsbildung in einer temporären Kopie."""
import base64
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import unittest


class PagesBuild(unittest.TestCase):
    def test_update(self):
        root = Path(__file__).resolve().parents[1]
        with tempfile.TemporaryDirectory() as work:
            source = Path(work) / "source"
            for folder in ("apps/post-generator", "packages", "public", "frackwuerdig-ui"):
                shutil.copytree(root / folder, source / folder)

            def build(name):
                target = Path(work) / name
                subprocess.run([sys.executable, root / ".github/build_pages.py", target],
                               cwd=source, check=True)
                worker = (target / "sw.js").read_text(encoding="utf-8")
                client = (target / "pwa.js").read_text(encoding="utf-8")
                version = worker.splitlines()[0]
                self.assertRegex(version, r'^const build="[0-9a-f]{16}";$')
                self.assertIn(version, client)
                hashes = json.loads(worker.split("const integrity=", 1)[1].split(";")[0])
                self.assertEqual(hashes["./"], hashes["index.html"])
                for resource in ("public/assets/logos/bildmarke.svg",
                                 "public/assets/logos/wortmarke.svg",
                                 "public/assets/logos/wortbildmarke nebeneinander.svg",
                                 "public/assets/logos/wortbildmarke uebereinander.svg",
                                 "deko.js", "packages/renderer/motifs.js", "public/assets/fonts/CaveatBrush-Regular.ttf",
                                 "announcement.js", "public/data/auftritte.json", "frackwuerdig-ui/segments.css",
                                 "public/assets/backgrounds/background.png"):
                    self.assertIn(resource, hashes)
                for path in target.rglob("*"):
                    if not path.is_file() or path.suffix == ".txt" or path.name == "sw.js":
                        continue
                    digest = hashlib.sha256(path.read_bytes()).digest()
                    self.assertEqual(hashes[path.relative_to(target).as_posix()],
                                     "sha256-" + base64.b64encode(digest).decode())
                return version

            first = build("first")
            (source / "README.md").write_text("Neue Dokumentation", encoding="utf-8")
            self.assertEqual(first, build("docs"))
            self.assertFalse((Path(work) / "first/public/templates").exists())
            engine = source / "packages/layout-engine/free-post.js"
            with engine.open("a", encoding="utf-8") as file:
                file.write("\n// Test")
            self.assertNotEqual(first, build("changed"))


if __name__ == "__main__":
    unittest.main()
