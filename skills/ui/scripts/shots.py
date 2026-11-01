#!/usr/bin/env python3
"""Render pages in every theme and width. Python 3.9+, standard library only.

Needs a Chrome or Chromium binary (it is a tool you look with, not a
dependency the design ships). Pages are served over a local HTTP server so
same-origin SVG sprites and masks load as they will in production.

Usage
  shots.py                                    every example x light, dark, phone
  shots.py --pages dashboard checkout         some pages (names or paths)
  shots.py --themes light dark dim contrast   choose themes
  shots.py --widths 1280 390                  choose widths (390 = phone)
  shots.py --root ./site --pages index.html   another project's static pages
  shots.py --out /tmp/shots --height 2400 --brand forest

Writes <out>/<page>--<theme>--<width>.png and prints the paths. Then LOOK at
them: heavy edges, clipped text, unstyled elements, a wrong-coloured button,
art fighting content, anything flat next to its neighbours.
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import shutil
import socketserver
import subprocess
import sys
import threading
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
CANDIDATES = [
    os.environ.get("CHROME", ""),
    "/opt/pw-browsers/chromium/chrome-linux/chrome",
    "google-chrome", "google-chrome-stable", "chromium", "chromium-browser",
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
    r"C:\Program Files\Google\Chrome\Application\chrome.exe",
]


def find_chrome() -> str:
    for c in CANDIDATES:
        if not c:
            continue
        path = shutil.which(c) or (c if Path(c).exists() else None)
        if path:
            return path
    for p in Path("/opt/pw-browsers").glob("chromium-*/chrome-linux*/chrome"):
        return str(p)
    sys.exit("No Chrome/Chromium found. Set CHROME=/path/to/chrome.")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *args):
        pass


def serve(root: Path):
    handler = functools.partial(Quiet, directory=str(root))
    srv = socketserver.ThreadingTCPServer(("127.0.0.1", 0), handler)
    srv.daemon_threads = True
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv, srv.server_address[1]


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--root", type=Path, default=SKILL, help="directory to serve")
    ap.add_argument("--pages", nargs="*", help="page names or paths relative to root")
    ap.add_argument("--themes", nargs="*", default=["light", "dark"])
    ap.add_argument("--widths", nargs="*", type=int, default=[1280, 390])
    ap.add_argument("--height", type=int, default=1800)
    ap.add_argument("--brand")
    ap.add_argument("--out", type=Path, default=Path.cwd() / "shots")
    args = ap.parse_args(argv)

    root = args.root.resolve()
    if args.pages:
        pages = []
        for p in args.pages:
            cand = [root / p, root / f"{p}.html", root / "examples" / p, root / "examples" / f"{p}.html"]
            hit = next((c for c in cand if c.is_file()), None)
            if not hit:
                sys.exit(f"page not found: {p}")
            pages.append(hit)
    else:
        pages = sorted((root / "examples").glob("*.html")) or sorted(root.glob("*.html"))

    chrome = find_chrome()
    args.out.mkdir(parents=True, exist_ok=True)
    srv, port = serve(root)
    try:
        for page in pages:
            rel = page.relative_to(root).as_posix()
            for theme in args.themes:
                for width in args.widths:
                    q = f"theme={theme}" + (f"&brand={args.brand}" if args.brand else "")
                    url = f"http://127.0.0.1:{port}/{rel}?{q}"
                    height = args.height if width > 600 else max(args.height, 2400)
                    dest = args.out / f"{page.stem}--{theme}{'-' + args.brand if args.brand else ''}--{width}.png"
                    cmd = [chrome, "--headless=new", "--no-sandbox", "--disable-gpu", "--hide-scrollbars",
                           "--force-device-scale-factor=1", f"--window-size={width},{height}",
                           "--virtual-time-budget=4000", "--run-all-compositor-stages-before-draw",
                           f"--screenshot={dest}", url]
                    res = subprocess.run(cmd, capture_output=True, text=True, timeout=90)
                    if res.returncode != 0 or not dest.exists():
                        print(f"FAILED {url}\n{res.stderr[-800:]}")
                        continue
                    print(dest)
    finally:
        srv.shutdown()
    return 0


if __name__ == "__main__":
    sys.exit(main())
