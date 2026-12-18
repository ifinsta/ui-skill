#!/usr/bin/env python3
"""Colour-vision-deficiency check. Python 3.9+, standard library only.

Usage
  cvd.py                 simulate protanopia, deuteranopia, tritanopia and
                         monochromacy for every theme; report colour pairs that
                         collapse together, and fail when such a pair has no
                         shape or line-style cue in the CSS
  cvd.py --verbose       list every pair that can collapse
  cvd.py --table         also print each simulated colour
  cvd.py "#b91c1c" "#047857"   ad-hoc: how far apart two colours stay in each
                         simulation (OKLab distance x100; under 10 is "close")

What it checks
  Status colours (ok, warn, bad, info) and the first four chart series are
  resolved per theme with scripts/contrast.py, run through the Machado et al.
  (2009) severity-1.0 matrices in linear sRGB, and compared in OKLab. Two
  colours under DELTA apart in any simulation count as "colour alone cannot
  tell these apart". That is allowed only when the kit also separates them
  another way: every .c-status variant must set its own --status-shape, and
  chart series 2-4 must set their own --dash. If a cue is missing, the gate
  fails. Colour is never the only channel.

This is a simulation of average severe deficiency, not a substitute for
testing with people. Pair it with the manual routine in
references/visual-accessibility.md.
"""
from __future__ import annotations

import argparse
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE))
import contrast as C  # noqa: E402

CSS = HERE.parent / "assets/css"
DELTA = 10.0

SIMS = {
    "protanopia": ((0.152286, 1.052583, -0.204868), (0.114503, 0.786281, 0.099216), (-0.003882, -0.048116, 1.051998)),
    "deuteranopia": ((0.367322, 0.860646, -0.227968), (0.280085, 0.672501, 0.047413), (-0.011820, 0.042940, 0.968881)),
    "tritanopia": ((1.255528, -0.076749, -0.178779), (-0.078411, 0.930809, 0.147602), (0.004733, 0.691367, 0.303900)),
}


def _lin(rgb):
    return [C.srgb_to_linear(v / 255) for v in rgb[:3]]


def _enc(v):
    v = min(1.0, max(0.0, v))
    return 255 * (12.92 * v if v <= 0.0031308 else 1.055 * v ** (1 / 2.4) - 0.055)


def simulate(rgb, kind):
    r, g, b = _lin(rgb)
    if kind == "monochromacy":
        y = 0.2126 * r + 0.7152 * g + 0.0722 * b
        return (_enc(y),) * 3
    m = SIMS[kind]
    return tuple(_enc(m[i][0] * r + m[i][1] * g + m[i][2] * b) for i in range(3))


def oklab(rgb):
    r, g, b = _lin(rgb)
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    return (0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s,
            1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s,
            0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s)


def distance(a, b):
    return 100 * math.dist(oklab(a), oklab(b))


KINDS = ["protanopia", "deuteranopia", "tritanopia", "monochromacy"]


def cues():
    """Which redundant cues does the CSS provide? Returns (shapes, dashes)."""
    fb = (CSS / "components/feedback.css").read_text(encoding="utf-8")
    dt = (CSS / "components/data.css").read_text(encoding="utf-8")
    shapes = {}
    for name in ("ok", "warn", "bad", "info"):
        m = re.search(rf"\.c-status--{name}\s*\{{[^}}]*--status-shape:\s*(url\([^;]+\));", fb)
        shapes[name] = m.group(1) if m else None
    dashes = {}
    for n in (1, 2, 3, 4):
        m = re.search(rf"\.c-chart__s{n}\s*\{{[^}}]*--dash:\s*([^;]+);", dt)
        dashes[n] = m.group(1).strip() if m else ("none" if n == 1 else None)
    return shapes, dashes


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("colors", nargs="*")
    ap.add_argument("--table", action="store_true")
    ap.add_argument("--verbose", action="store_true", help="list every pair that can collapse")
    args = ap.parse_args(argv)

    if args.colors:
        if len(args.colors) != 2:
            ap.error("provide exactly two colours")
        t = C.Theme([], "light", None)
        a, b = (t.eval(c, 0) for c in args.colors)
        print(f"normal vision        {distance(a, b):5.1f}")
        for k in KINDS:
            d = distance(simulate(a, k), simulate(b, k))
            print(f"{k:20} {d:5.1f}{'   close: add a shape or label' if d < DELTA else ''}")
        return 0

    raw = "\n".join(p.read_text(encoding="utf-8") for p in C.DEFAULT_CSS)
    blocks = C.parse_blocks(raw)
    shapes, dashes = cues()
    problems = []
    for name, shape in shapes.items():
        if not shape:
            problems.append(f".c-status--{name} has no --status-shape")
    if len({v for v in shapes.values() if v}) < 4:
        problems.append("status variants must each have a distinct --status-shape")
    for n, dash in dashes.items():
        if not dash:
            problems.append(f".c-chart__s{n} has no --dash")
    if len(set(dashes.values())) < 4:
        problems.append("chart series 1-4 must each have a distinct --dash")

    status = ["ok", "warn", "bad", "info"]
    close_total = 0
    for mode in C.MODES:
        th = C.Theme(blocks, mode, None)
        groups = {
            "status": {n: th.color(f"--color-fg-{n}") for n in status},
            "series": {f"viz-{i}": th.color(f"--color-viz-{i}") for i in (1, 2, 3, 4)},
        }
        if mode == "contrast":
            groups.pop("series")  # the high-contrast theme draws series in one ink, by dash
        for gname, cols in groups.items():
            names = list(cols)
            for kind in KINDS:
                sim = {n: simulate(cols[n], kind) for n in names}
                if args.table:
                    print(f"[{mode}] {gname} {kind}: " + " ".join(f"{n}={C.fmt(sim[n])}" for n in names))
                for i, a in enumerate(names):
                    for b in names[i + 1:]:
                        d = distance(sim[a], sim[b])
                        if d < DELTA:
                            close_total += 1
                            if args.verbose or problems:
                                print(f"close  {mode:9} {kind:13} {a:7} ~ {b:7} {d:4.1f}  -> needs a shape or line style (present)" if not problems else
                                  f"CLOSE  {mode:9} {kind:13} {a:7} ~ {b:7} {d:4.1f}")
    for p in problems:
        print(f"FAIL  {p}")
    print(f"\n{close_total} pair(s) can collapse under simulation; redundant cues "
          f"{'MISSING' if problems else 'present for every one (shapes for status, line styles for series)'}")
    return 1 if problems else 0


if __name__ == "__main__":
    sys.exit(main())
