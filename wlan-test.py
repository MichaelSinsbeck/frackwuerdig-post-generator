#!/usr/bin/env python3
"""Postgenerator für einen kurzen Test im eigenen WLAN bereitstellen."""

import argparse
import errno
import ipaddress
import json
import subprocess
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from tempfile import TemporaryDirectory

ROOT = Path(__file__).resolve().parent
FOLDERS = ("apps/post-generator", "packages", "public")


def wifi_address():
    interfaces = json.loads(subprocess.check_output(
        ["ip", "-j", "-4", "address", "show", "up", "scope", "global"]
    ))
    for interface in interfaces:
        name = interface["ifname"]
        if name.startswith("wl") or (Path("/sys/class/net") / name / "wireless").is_dir():
            for address in interface["addr_info"]:
                return address["local"]
    return None


class Handler(SimpleHTTPRequestHandler):
    def end_headers(self):
        self.send_header("Cache-Control", "no-store")
        super().end_headers()

    def send_head(self):
        # Auch Änderungen innerhalb derselben Sekunde neu laden.
        del self.headers["If-Modified-Since"]
        return super().send_head()


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--ip", type=ipaddress.IPv4Address, help="WLAN-IPv4-Adresse des Rechners")
    parser.add_argument("--port", default=8766, type=int, help="Standard ist 8766")
    args = parser.parse_args()
    if not 1 <= args.port <= 65535:
        parser.error("Bitte einen Port zwischen 1 und 65535 wählen.")
    host = str(args.ip) if args.ip else wifi_address()
    if not host or host == "0.0.0.0":
        parser.error("Bitte die WLAN-Adresse mit ip -brief address ermitteln und mit --ip angeben.")

    with TemporaryDirectory(prefix="frack-wlan-") as directory:
        (Path(directory) / "frackwuerdig-ui").mkdir()
        (Path(directory) / "frackwuerdig-ui/segments.css").symlink_to(ROOT / "frackwuerdig-ui/segments.css")
        for folder in FOLDERS:
            link = Path(directory) / folder
            link.parent.mkdir(exist_ok=True)
            link.symlink_to(ROOT / folder, target_is_directory=True)
        handler = partial(Handler, directory=directory)
        try:
            server = ThreadingHTTPServer((host, args.port), handler)
        except OSError as error:
            if error.errno == errno.EADDRINUSE:
                parser.error(f"Port {args.port} ist belegt. Alten Server mit Strg+C beenden oder --port 8767 verwenden.")
            parser.error(str(error))
        with server:
            print(f"Auf dem Handy öffnen → http://{host}:{args.port}/apps/post-generator/", flush=True)
            print("Nach Änderungen die Seite neu laden. Zum Beenden Strg+C drücken.", flush=True)
            try:
                server.serve_forever()
            except KeyboardInterrupt:
                print("\nWLAN-Test beendet.")


if __name__ == "__main__":
    main()
