#!/usr/bin/env python3
"""Bundle the kit into one stylesheet. Python 3.9+, standard library only.

Follows the @import list in ui.css in order, keeps the @layer order statement
first, rewrites relative url()s so they still resolve from the bundle's
location, and strips comments (keep them with --keep-comments).

Usage
  bundle.py > dist/ui.css
  bundle.py --out static/ui/ui.min.css --minify
  bundle.py --entry path/to/ui.css --out build/ui.css
"""
from __future__ import annotations

import argparse
import os
import re
import sys
from pathlib import Path

ENTRY = Path(__file__).resolve().parent.parent / "assets/css/ui.css"
IMPORT = re.compile(r'@import\s+url\(\s*["\']?([^"\')]+)["\']?\s*\)\s*([^;]*);')
URL = re.compile(r'url\(\s*(["\']?)(?!data:|https?:|/|#)([^"\')]+)\1\s*\)')


def strip_comments(css: str) -> str:
    return re.sub(r"/\*.*?\*/", "", css, flags=re.S)


def minify(css: str) -> str:
    css = re.sub(r"\s+", " ", css)
    css = re.sub(r"\s*([{};,>])\s*", r"\1", css)
    css = css.replace(";}", "}")
    return css.strip() + "\n"


def inline(path: Path, out_dir: Path, seen: set, keep_comments: bool) -> str:
    path = path.resolve()
    if path in seen:
        return ""
    seen.add(path)
    css = path.read_text(encoding="utf-8")
    if not keep_comments:
        css = strip_comments(css)

    def fix_url(m):
        target = (path.parent / m.group(2)).resolve()
        rel = os.path.relpath(target, out_dir).replace(os.sep, "/")
        return f'url("{rel}")'

    def do_import(m):
        child = path.parent / m.group(1)
        layer = m.group(2).strip()
        body = inline(child, out_dir, seen, keep_comments)
        if layer.startswith("layer("):
            return f"@layer {layer[6:-1]} {{\n{body}\n}}"
        return body

    # Inline imports behind placeholders so their url()s are not rewritten twice.
    bodies = []

    def hold(m):
        bodies.append(do_import(m))
        return f"/*__import_{len(bodies) - 1}__*/"

    css = URL.sub(fix_url, IMPORT.sub(hold, css))
    for i, body in enumerate(bodies):
        css = css.replace(f"/*__import_{i}__*/", body)
    return css


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--entry", type=Path, default=ENTRY)
    ap.add_argument("--out", type=Path, help="write here (default: stdout, urls relative to the entry)")
    ap.add_argument("--minify", action="store_true")
    ap.add_argument("--keep-comments", action="store_true")
    args = ap.parse_args(argv)
    out_dir = (args.out.parent if args.out else args.entry.parent).resolve()
    css = inline(args.entry, out_dir, set(), args.keep_comments)
    # The layer order statement must stay first.
    order = re.search(r"@layer\s+[\w\s,]+;", css)
    if order:
        css = order.group(0) + "\n" + css.replace(order.group(0), "", 1)
    if args.minify:
        css = minify(css)
    if args.out:
        args.out.parent.mkdir(parents=True, exist_ok=True)
        args.out.write_text(css, encoding="utf-8")
        print(f"wrote {args.out} ({len(css.encode()) // 1024} KB)", file=sys.stderr)
    else:
        sys.stdout.write(css)
    return 0


if __name__ == "__main__":
    sys.exit(main())
