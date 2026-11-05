#!/usr/bin/env python3
"""Local HTML -> print PDF with size validation and optional production boxes.

Chrome/Chromium and PyMuPDF >=1.24 are required for validated PDF export.
This does NOT produce PDF/X, a CMYK separation or an accessible tagged PDF.
"""
from __future__ import annotations

import argparse
import functools
import http.server
import os
import re
import shutil
import subprocess
import sys
import tempfile
import threading
from pathlib import Path
from urllib.parse import quote

from print_preflight import inspect_pdf, mm_pt, presets

SKILL = Path(__file__).resolve().parent.parent


def find_chrome():
    candidates = (os.getenv("CHROME", ""), "google-chrome", "google-chrome-stable",
                  "chromium", "chromium-browser",
                  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
                  r"C:\Program Files\Google\Chrome\Application\chrome.exe")
    for candidate in candidates:
        if candidate:
            path = shutil.which(candidate) or (candidate if Path(candidate).is_file() else None)
            if path:
                return str(path)
    raise RuntimeError("Chrome/Chromium not found; set CHROME=/path/to/chrome")


class Quiet(http.server.SimpleHTTPRequestHandler):
    def log_message(self, *_):
        pass


def validate_source(path, root, preset):
    html = path.read_text(encoding="utf-8")
    if not re.search(r'data-print-preset\s*=\s*["\']' + re.escape(preset) + r'["\']', html):
        raise ValueError("HTML data-print-preset does not match --preset")
    count = len(re.findall(r'class\s*=\s*["\'][^"\']*\bc-print-sheet\b', html))
    if count < 1:
        raise ValueError("No c-print-sheet pages found")
    if len(re.findall(r'c-print-sheet--' + re.escape(preset) + r'\b', html)) != count:
        raise ValueError("All c-print-sheet pages must use the selected preset")
    # Block remote active resources. Content authors should vendor assets.
    if re.search(r'(?:src|href)\s*=\s*["\']\s*(?:https?:)?//', html, flags=re.I):
        raise ValueError("Remote page resources are prohibited; vendor assets locally")
    if re.search(r'<(?:script|iframe|object|embed)\b', html, flags=re.I):
        raise ValueError("Print templates may not execute scripts or external documents")
    if not path.is_relative_to(root):
        raise ValueError("HTML source must be within the served --root")
    return count


def chrome_pdf(path, root, output, chrome):
    from socketserver import ThreadingMixIn
    class Server(ThreadingMixIn, http.server.HTTPServer):
        daemon_threads = True

    handler = functools.partial(Quiet, directory=str(root))
    with Server(("127.0.0.1", 0), handler) as srv:
        thread = threading.Thread(target=srv.serve_forever, daemon=True)
        thread.start()
        try:
            url = "http://127.0.0.1:" + str(srv.server_port) + "/" + quote(path.relative_to(root).as_posix())
            with tempfile.TemporaryDirectory(prefix="ui-print-chrome-") as profile:
                cmd = [chrome, "--headless=new", "--disable-gpu", "--no-sandbox",
                       "--disable-background-networking", "--no-first-run",
                       "--no-default-browser-check", "--no-pdf-header-footer",
                       "--print-to-pdf-no-header", "--virtual-time-budget=2500",
                       "--host-resolver-rules=MAP * ~NOTFOUND, EXCLUDE localhost, EXCLUDE 127.0.0.1",
                       f"--user-data-dir={profile}", f"--print-to-pdf={output}", url]
                proc = subprocess.run(cmd, capture_output=True, text=True, timeout=120)
            if proc.returncode or not output.is_file() or output.stat().st_size < 100:
                raise RuntimeError("Chromium PDF export failed: " + proc.stderr[-1200:])
        finally:
            srv.shutdown()
            thread.join(timeout=2)


def add_press_boxes(source, output, spec, marks=False):
    """Reimpose a full-bleed page into marks margin, set physical trim/bleed boxes."""
    try:
        import fitz
    except ImportError as exc:
        raise RuntimeError("PyMuPDF >=1.24 is required for press output") from exc
    trimw, trimh = map(mm_pt, spec["trim"])
    bleed = mm_pt(spec["bleed"])
    margin = mm_pt(7) if marks else 0.0
    with fitz.open(str(source)) as original:
        with fitz.open() as out:
            for index, existing in enumerate(original):
                width, height = existing.rect.width, existing.rect.height
                media = out.new_page(width=width + 2 * margin, height=height + 2 * margin)
                media.show_pdf_page(fitz.Rect(margin, margin, margin + width, margin + height),
                                    original, index)
                trim = fitz.Rect(margin + bleed, margin + bleed,
                                 margin + bleed + trimw, margin + bleed + trimh)
                bled = fitz.Rect(margin, margin, margin + width, margin + height)
                media.set_trimbox(trim)
                media.set_bleedbox(bled)
                if marks:
                    draw_crop_marks(media, trim, bled, margin)
            out.save(str(output), garbage=4, deflate=True)


def draw_crop_marks(page, trim, bled, margin):
    """Crop marks stay OUTSIDE the bleed, aligned with the trim edges."""
    if margin <= 0:
        return
    stop = mm_pt(1)
    for x in (trim.x0, trim.x1):
        page.draw_line((x, 0), (x, max(0, bled.y0 - stop)), color=(0, 0, 0), width=.3)
        page.draw_line((x, bled.y1 + stop), (x, page.rect.height), color=(0, 0, 0), width=.3)
    for y in (trim.y0, trim.y1):
        page.draw_line((0, y), (max(0, bled.x0 - stop), y), color=(0, 0, 0), width=.3)
        page.draw_line((bled.x1 + stop, y), (page.rect.width, y), color=(0, 0, 0), width=.3)


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__)
    ap.add_argument("html", type=Path)
    ap.add_argument("--root", type=Path, default=SKILL)
    ap.add_argument("--preset", choices=sorted(presets()), required=True)
    ap.add_argument("--mode", choices=["proof", "press"], default="proof")
    ap.add_argument("--marks", action="store_true", help="Crop marks outside bleed (press only)")
    ap.add_argument("--out", type=Path, required=True)
    ap.add_argument("--strict-images", action="store_true")
    args = ap.parse_args(argv)
    if args.marks and args.mode != "press":
        ap.error("--marks is only valid with --mode press")
    root, src = args.root.resolve(), args.html.resolve()
    try:
        count = validate_source(src, root, args.preset)
        args.out.parent.mkdir(parents=True, exist_ok=True)
        with tempfile.TemporaryDirectory(prefix="ui-print-") as temp:
            raw = Path(temp) / "raw.pdf"
            chrome_pdf(src, root, raw, find_chrome())
            # Verify raw page size, not just Chromium return code.
            import fitz
            spec = presets()[args.preset]
            target = [mm_pt(v + 2 * spec["bleed"]) for v in spec["trim"]]
            with fitz.open(str(raw)) as d:
                if len(d) != count:
                    raise RuntimeError(f"Expected {count} pages, rendered {len(d)}")
                for i, page in enumerate(d):
                    if abs(page.rect.width - target[0]) > 0.85 or abs(page.rect.height - target[1]) > 0.85:
                        raise RuntimeError(f"Page {i+1} does not match full-bleed {args.preset} media")
            if args.mode == "press":
                add_press_boxes(raw, args.out, spec, args.marks)
                report = inspect_pdf(args.out, args.preset, "press")
                if report["errors"] or (args.strict_images and report["warnings"]):
                    args.out.unlink(missing_ok=True)
                    raise RuntimeError("Press preflight failed: " + "; ".join(report["errors"] + report["warnings"]))
            else:
                shutil.copyfile(raw, args.out)
        print(f"Exported {count} {args.preset} pages to {args.out} ({args.mode}); PDF/X NOT certified")
        return 0
    except (OSError, ValueError, RuntimeError, ImportError, subprocess.TimeoutExpired) as exc:
        print(f"print export failed: {exc}", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
