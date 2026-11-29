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
# A conservative local-kit bundler, not a full CSS compiler. Recognize quoted
# strings/comments before imports and URLs; reject unsupported import syntax
# rather than silently discard its conditions.
STRING = r"""(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')"""
COMMENT = r"/\*.*?\*/"
URL = r"url\(\s*(?:" + STRING + r"|[^)\s]+)\s*\)"
TOKENS = re.compile(
    r"(?P<comment>" + COMMENT + r")|(?P<import>@import\b[^;]*;)"
    r"|(?P<url>" + URL + r")|(?P<string>" + STRING + r")|(?P<badimport>@import\b)",
    re.I | re.S,
)
IMPORT = re.compile(
    r"@import\s+(?:url\(\s*(?P<url>" + STRING + r"|[^)\s]+)\s*\)|(?P<string>" + STRING + r"))\s*"
    r"(?P<layer>layer(?:\([a-zA-Z_][\w.-]*\))?)?\s*;", re.I
)


def unquote(value):
    return value[1:-1] if value[:1] in ("'", '"') else value


def strip_comments(css: str) -> str:
    # A comment can separate CSS tokens, so retain an empty delimiter.
    return TOKENS.sub(lambda m: "/**/" if m.lastgroup == "comment" else m.group(), css)


def minify(css: str) -> str:
    # Avoid changing quoted content, selectors, custom properties or calc().
    # Conservative compression removes comment bodies and outer whitespace.
    return strip_comments(css).strip() + "\n"


def inline(path: Path, out_dir: Path, seen: set, keep_comments: bool) -> str:
    path = path.resolve()
    if path in seen:
        raise ValueError(f"cyclic CSS import: {path}")
    seen.add(path)
    try:
        css = path.read_text(encoding="utf-8")

        def replace(m):
            value = m.group()
            kind = m.lastgroup
            if kind == "comment":
                return value if keep_comments else "/**/"
            if kind == "string":
                return value
            if kind in ("import", "badimport"):
                match = IMPORT.fullmatch(value)
                if not match:
                    raise ValueError(f"unsupported CSS import (conditions must be preserved): {value}")
                name = unquote(match.group("url") or match.group("string"))
                if re.match(r"^(?:[a-z][a-z0-9+.-]*:|/|#)", name, re.I) or any(c in name for c in ("\\", "?", "#", "%")):
                    raise ValueError(f"unsupported non-local or escaped CSS import: {name}")
                body = inline(path.parent / name, out_dir, seen, keep_comments)
                layer = match.group("layer")
                if layer:
                    label = layer[6:-1] if layer.lower().startswith("layer(") else ""
                    return f"@layer {label} {{\n{body}\n}}"
                return body
            name = unquote(value[value.index("(")+1:-1].strip())
            if re.match(r"^(?:[a-z][a-z0-9+.-]*:|/|#)", name, re.I):
                return value
            if "\\" in name:
                raise ValueError(f"unsupported escaped relative CSS URL: {name}")
            # Preserve fragment/query suffixes and percent encoding.
            target, suffix = re.match(r"^([^?#]*)(.*)$", name).groups()
            rel = os.path.relpath(path.parent / target, out_dir).replace(os.sep, "/")
            if any(c in rel for c in ('"', "\n", "\r")):
                raise ValueError("unsupported CSS URL path")
            return f'url("{rel}{suffix}")'

        return TOKENS.sub(replace, css)
    finally:
        seen.remove(path)


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--entry", type=Path, default=ENTRY)
    ap.add_argument("--out", type=Path, help="write here (default: stdout, urls relative to the entry)")
    ap.add_argument("--minify", action="store_true")
    ap.add_argument("--keep-comments", action="store_true")
    args = ap.parse_args(argv)
    out_dir = (args.out.parent if args.out else args.entry.parent).resolve()
    try:
        css = inline(args.entry, out_dir, set(), args.keep_comments)
    except (OSError, ValueError) as exc:
        print(f"NOT VERIFIED: {exc}", file=sys.stderr)
        return 2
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
