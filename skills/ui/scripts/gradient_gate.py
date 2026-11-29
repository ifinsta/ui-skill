#!/usr/bin/env python3
"""No-gradients visual design gate (Python 3.9+, standard library only).

Reject CSS linear/radial/conic gradients, Canvas colour gradients and SVG
gradient elements in shipped design sources. This is a deliberately strict
flat-colour design contract. Automated source inspection cannot detect
gradients baked into raster imagery; visual proof review must catch those.
"""
from __future__ import annotations

import argparse
import json
import re
import sys
from pathlib import Path

SKILL = Path(__file__).resolve().parent.parent
EXTENSIONS = {".css", ".js", ".mjs", ".jsx", ".ts", ".tsx", ".svg", ".html", ".htm", ".kt", ".kts", ".java", ".xml"}
IGNORED_DIRS = {".git", "dist", "node_modules", "__pycache__", ".venv", "build"}
GRADIENT = re.compile(
    r"(?<![\w-])(?:(?:-webkit-|-moz-|-o-))?"
    r"(?:repeating-)?(?:linear|radial|conic)-gradient\s*\("
    r"|(?<![\w-])-webkit-gradient\s*\("
    r"|\bcreate(?:Linear|Radial|Conic)Gradient\s*\("
    r"|<\s*(?:[\w-]+:)?(?:linearGradient|radialGradient|gradient)\b"
    r"|\bBrush\s*\.\s*(?:horizontalGradient|verticalGradient|linearGradient|radialGradient|sweepGradient)\s*\("
    r"|\b(?:LinearGradient|RadialGradient|SweepGradient)\s*\("
    r"|\bGradientDrawable\s*\.\s*Orientation\b",
    flags=re.I,
)


def strip_comments_keep_lines(source: str) -> str:
    """Exclude comment-only gradient references but preserve locations."""
    def blank(match):
        value = match.group(0)
        return "".join("\n" if ch == "\n" else " " for ch in value)
    source = re.sub(r"/\*.*?\*/", blank, source, flags=re.S)
    source = re.sub(r"<!--.*?-->", blank, source, flags=re.S)
    source = re.sub(r"(?m)^\s*//[^\n]*", blank, source)
    return source


def scan(root: Path):
    """Return violations in shipped files, excluding generated outputs."""
    root = Path(root).resolve()
    if not root.is_dir():
        raise ValueError("root directory not found: " + str(root))
    violations = []
    for file in sorted(root.rglob("*")):
        if not file.is_file() or file.suffix.lower() not in EXTENSIONS:
            continue
        relative = file.relative_to(root)
        if any(part in IGNORED_DIRS for part in relative.parts):
            continue
        if not file.resolve().is_relative_to(root):
            continue
        source = strip_comments_keep_lines(file.read_text(encoding="utf-8"))
        for match in GRADIENT.finditer(source):
            violations.append({
                "file": relative.as_posix(),
                "line": source.count("\n", 0, match.start()) + 1,
                "kind": match.group(0).strip(),
            })
    return violations


def main(argv=None):
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--root", type=Path, default=SKILL)
    parser.add_argument("--json", type=Path, help="Write machine-readable results")
    args = parser.parse_args(argv)
    try:
        violations = scan(args.root)
    except (OSError, UnicodeError, ValueError) as exc:
        print("Gradient gate error: " + str(exc), file=sys.stderr)
        return 2
    report = {"root": str(args.root.resolve()), "gradient_violations": violations,
              "passed": not violations}
    for v in violations:
        print(f"ERROR {v['file']}:{v['line']}: gradient forbidden: {v['kind']}")
    print(f"No-gradients gate: {len(violations)} violation(s); " +
          ("PASS" if not violations else "FAIL"))
    if args.json:
        args.json.parent.mkdir(parents=True, exist_ok=True)
        args.json.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")
    return 1 if violations else 0


if __name__ == "__main__":
    sys.exit(main())
