#!/usr/bin/env python3
"""Contrast gate for the token files. Python 3.9+, standard library only.

Usage
  contrast.py                          check every @contrast pair in every theme x brand
  contrast.py --css a.css b.css        check other token files (same conventions)
  contrast.py "#5f6773" "#ffffff"      ad-hoc: WCAG ratio and APCA Lc for two colours
  contrast.py --table                  print every resolved colour token per theme

How it works
  Token files declare colours once with light-dark(). This script evaluates
  them the way a browser would for each mode (light, dark, dim, warm, contrast) and
  each brand listed in an `@brand` comment, resolving var(), light-dark(),
  hex, rgb() and color-mix(in srgb, ...). It then checks every
  `@contrast <fg> <bg> <min>` line found in the files' comments.
  `@contrast-enhanced <fg> <bg> <min>` lines are the AAA (7:1) contract; they
  are checked again with data-contrast="enhanced" applied in every mode but
  the high-contrast theme, which already exceeds it.
  `@surface <a> <b> <min>` lines are advisory (card vs page separation) and
  only warn.

Exit status is 1 when any required pair fails, so it can gate CI.
"""
from __future__ import annotations

import argparse
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
DEFAULT_CSS = [HERE.parent / "assets/css/tokens.css", HERE.parent / "assets/css/themes.css"]
MODES = {"light": "light", "dark": "dark", "dim": "dark", "warm": "light", "contrast": "dark"}


# --------------------------------------------------------------------------- colour maths
def srgb_to_linear(c: float) -> float:
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def luminance(rgb) -> float:
    r, g, b = (srgb_to_linear(v / 255) for v in rgb[:3])
    return 0.2126 * r + 0.7152 * g + 0.0722 * b


def wcag_ratio(fg, bg) -> float:
    a, b = luminance(fg), luminance(bg)
    hi, lo = max(a, b), min(a, b)
    return (hi + 0.05) / (lo + 0.05)


def apca_lc(text, bg) -> float:
    """APCA-W3 0.0.98G lightness contrast (Lc). Positive = dark on light."""
    def y(rgb):
        r, g, b = ((v / 255) ** 2.4 for v in rgb[:3])
        yy = 0.2126729 * r + 0.7151522 * g + 0.0721750 * b
        return yy if yy > 0.022 else yy + (0.022 - yy) ** 1.414
    yt, yb = y(text), y(bg)
    if abs(yb - yt) < 0.0005:
        return 0.0
    if yb > yt:
        s = (yb ** 0.56 - yt ** 0.57) * 1.14
        return 0.0 if s < 0.1 else (s - 0.027) * 100
    s = (yb ** 0.65 - yt ** 0.62) * 1.14
    return 0.0 if s > -0.1 else (s + 0.027) * 100


def over(fg, bg):
    """Composite an rgba colour over an opaque one."""
    a = fg[3] if len(fg) > 3 else 1.0
    return tuple(round(fg[i] * a + bg[i] * (1 - a)) for i in range(3)) + (1.0,)


# --------------------------------------------------------------------------- CSS parsing
def strip_comments(text: str) -> str:
    return re.sub(r"/\*.*?\*/", "", text, flags=re.S)


def parse_blocks(text: str):
    """Yield (context, selector, {prop: value}) for every rule, any nesting depth."""
    text = strip_comments(text)
    out, stack, buf = [], [], ""
    i = 0
    while i < len(text):
        ch = text[i]
        if ch == "{":
            stack.append([buf.strip(), ""])
            buf = ""
        elif ch == "}":
            prelude, body = stack.pop()
            body += buf
            decls = {}
            for part in split_top(body, ";"):
                if ":" in part and part.strip().startswith("--"):
                    k, v = part.split(":", 1)
                    decls[k.strip()] = " ".join(v.split())
                elif ":" in part and part.strip().startswith("color-scheme"):
                    decls["color-scheme"] = part.split(":", 1)[1].strip()
            ctx = tuple(p for p, _ in stack)
            out.append((ctx, prelude, decls))
            buf = ""
        else:
            buf += ch
            if ch == ";" and stack:
                stack[-1][1] += buf
                buf = ""
        i += 1
    return out


def split_top(s: str, sep: str):
    depth, cur, parts = 0, "", []
    for ch in s:
        if ch == "(":
            depth += 1
        elif ch == ")":
            depth -= 1
        if ch == sep and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    if cur.strip():
        parts.append(cur)
    return parts


def in_media(ctx) -> bool:
    return any(c.startswith("@media") or c.startswith("@supports") for c in ctx)


def selector_list(prelude: str):
    return [s.strip() for s in split_top(prelude, ",")]


# --------------------------------------------------------------------------- evaluation
# --------------------------------------------------------------------------- OKLCH
def _lin(c):
    return c / 12.92 if c <= 0.04045 else ((c + 0.055) / 1.055) ** 2.4


def _enc(c):
    return 12.92 * c if c <= 0.0031308 else 1.055 * c ** (1 / 2.4) - 0.055


def srgb_to_oklch(rgb):
    r, g, b = (_lin(v / 255) for v in rgb[:3])
    l = (0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b) ** (1 / 3)
    m = (0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b) ** (1 / 3)
    s = (0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b) ** (1 / 3)
    L = 0.2104542553 * l + 0.7936177850 * m - 0.0040720468 * s
    A = 1.9779984951 * l - 2.4285922050 * m + 0.4505937099 * s
    B = 0.0259040371 * l + 0.7827717662 * m - 0.8086757660 * s
    import math
    return L, math.hypot(A, B), math.degrees(math.atan2(B, A)) % 360


def _oklch_lin(L, C, H):
    import math
    a, b = C * math.cos(math.radians(H)), C * math.sin(math.radians(H))
    l = (L + 0.3963377774 * a + 0.2158037573 * b) ** 3
    m = (L - 0.1055613458 * a - 0.0638541728 * b) ** 3
    s = (L - 0.0894841775 * a - 1.2914855480 * b) ** 3
    return (4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
            -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
            -0.0041960863 * l - 0.7034186147 * m + 1.7076147010 * s)


def oklch_to_srgb(L, C, H, alpha=1.0):
    """Gamut-map by reducing chroma (as CSS Color 4 does), then encode sRGB."""
    def inside(c):
        return all(-1e-4 <= v <= 1 + 1e-4 for v in _oklch_lin(L, c, H))
    if not inside(C):
        lo, hi = 0.0, C
        for _ in range(24):
            mid = (lo + hi) / 2
            lo, hi = (mid, hi) if inside(mid) else (lo, mid)
        C = lo
    rgb = _oklch_lin(L, C, H)
    return tuple(255 * min(1, max(0, _enc(min(1, max(0, v))))) for v in rgb) + (alpha,)


class Theme:
    def __init__(self, blocks, mode: str, brand: str | None, feel: str | None = None, seed: str | None = None,
                 enhanced: bool = False):
        self.scheme = MODES[mode]
        self.vars: dict[str, str] = {}
        for ctx, prelude, decls in blocks:
            if in_media(ctx):
                continue
            sels = selector_list(prelude)
            if ":root" in sels:
                self.vars.update({k: v for k, v in decls.items() if k.startswith("--")})
        overlays = [f'[data-theme="{mode}"]']
        if brand:
            overlays.append(f'[data-brand="{brand}"]')
        for target in overlays:
            for ctx, prelude, decls in blocks:
                if not in_media(ctx) and target in selector_list(prelude):
                    self.vars.update({k: v for k, v in decls.items() if k.startswith("--")})
        if feel:
            # [data-feel="x"] blocks; a :not([data-theme="m"]) guard excludes mode m
            for ctx, prelude, decls in blocks:
                if in_media(ctx):
                    continue
                for sel in selector_list(prelude):
                    if not sel.startswith(f'[data-feel="{feel}"]'):
                        continue
                    if f':not([data-theme="{mode}"])' in sel or (sel != f'[data-feel="{feel}"]' and ":not(" not in sel):
                        continue
                    self.vars.update({k: v for k, v in decls.items() if k.startswith("--")})
        if enhanced and mode != "contrast":
            # the data-contrast="enhanced" preference, then its per-mode refinement
            for target in ('[data-contrast="enhanced"]:not([data-theme="contrast"])',
                           f'[data-theme="{mode}"][data-contrast="enhanced"]'):
                for ctx, prelude, decls in blocks:
                    if not in_media(ctx) and target in selector_list(prelude):
                        self.vars.update({k: v for k, v in decls.items() if k.startswith("--")})
        if brand and mode == "contrast":
            for ctx, prelude, decls in blocks:
                if not in_media(ctx) and '[data-theme="contrast"][data-brand]' in selector_list(prelude):
                    self.vars.update(decls)
        if seed:
            self.vars["--seed"] = seed

    def color(self, name: str):
        return self.eval(f"var({name})", 0)

    def eval(self, expr: str, depth: int):
        if depth > 40:
            raise ValueError(f"cycle while resolving {expr}")
        e = expr.strip()
        m = re.fullmatch(r"var\(\s*(--[\w-]+)\s*(?:,(.*))?\)", e, re.S)
        if m:
            name, fallback = m.group(1), m.group(2)
            if name in self.vars:
                return self.eval(self.vars[name], depth + 1)
            if fallback is not None:
                return self.eval(fallback, depth + 1)
            raise KeyError(name)
        if e.startswith("light-dark("):
            a, b = split_top(e[len("light-dark("):-1], ",")
            return self.eval(a if self.scheme == "light" else b, depth + 1)
        if e.startswith("color-mix("):
            parts = split_top(e[len("color-mix("):-1], ",")
            space = parts[0].strip()
            if space != "in srgb":
                raise ValueError(f"only srgb color-mix is evaluated: {e}")
            (c1, p1), (c2, p2) = (self._mix_arg(p, depth) for p in parts[1:3])
            if p1 is None and p2 is None:
                p1 = p2 = 0.5
            elif p1 is None:
                p1 = 1 - p2
            elif p2 is None:
                p2 = 1 - p1
            tot = p1 + p2
            a1, a2 = c1[3] * p1 / tot, c2[3] * p2 / tot
            alpha = a1 + a2
            if alpha == 0:
                return (0, 0, 0, 0.0)
            rgb = tuple((c1[i] * a1 + c2[i] * a2) / alpha for i in range(3))
            return rgb + (alpha * min(1.0, tot),)
        if e.startswith("oklch("):
            body = e[len("oklch("):-1].strip()
            alpha = 1.0
            if "/" in body:
                body, a = body.rsplit("/", 1)
                alpha = float(a.strip().rstrip("%")) / (100 if a.strip().endswith("%") else 1)
            env = {}
            if body.startswith("from "):
                rest = body[5:].strip()
                # origin is the first top-level token
                depth_, i = 0, 0
                while i < len(rest):
                    ch = rest[i]
                    if ch == "(":
                        depth_ += 1
                    elif ch == ")":
                        depth_ -= 1
                    elif ch == " " and depth_ == 0:
                        break
                    i += 1
                origin, body = rest[:i], rest[i:].strip()
                L0, C0, H0 = srgb_to_oklch(self.eval(origin, depth + 1))
                env = {"l": L0, "c": C0, "h": H0}
            parts = split_top(body.replace("  ", " "), " ")
            parts = [p for p in parts if p.strip()]

            def num(tok):
                tok = tok.strip()
                if tok in env:
                    return env[tok]
                m2 = re.fullmatch(r"(min|max)\((.*)\)", tok)
                if m2:
                    vals = [num(x) for x in split_top(m2.group(2), ",")]
                    return min(vals) if m2.group(1) == "min" else max(vals)
                if tok.endswith("%"):
                    return float(tok[:-1]) / 100
                return float(tok)
            L, C, H = (num(p) for p in parts[:3])
            return oklch_to_srgb(L, C, H, alpha)
        if e == "transparent":
            return (0, 0, 0, 0.0)
        if e.startswith("#"):
            h = e[1:]
            if len(h) in (3, 4):
                h = "".join(c * 2 for c in h)
            vals = [int(h[i:i + 2], 16) for i in range(0, len(h), 2)]
            return tuple(vals[:3]) + ((vals[3] / 255) if len(vals) == 4 else 1.0,)
        m = re.fullmatch(r"rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)\s*(?:[/,]\s*([\d.]+%?))?\s*\)", e)
        if m:
            a = m.group(4)
            alpha = 1.0 if a is None else (float(a[:-1]) / 100 if a.endswith("%") else float(a))
            return (float(m.group(1)), float(m.group(2)), float(m.group(3)), alpha)
        if e in ("white", "black"):
            return (255, 255, 255, 1.0) if e == "white" else (0, 0, 0, 1.0)
        raise ValueError(f"cannot evaluate colour: {e}")

    def _mix_arg(self, part: str, depth: int):
        part = part.strip()
        m = re.search(r"\s([\d.]+)%$", part)
        pct = None
        if m:
            pct = float(m.group(1)) / 100
            part = part[: m.start()].strip()
        return self.eval(part, depth + 1), pct


def token(name: str) -> str:
    return name if name.startswith("--") else f"--color-{name}"


def fmt(rgb) -> str:
    return "#" + "".join(f"{round(v):02x}" for v in rgb[:3])


# --------------------------------------------------------------------------- main
def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("colors", nargs="*", help="two colours for an ad-hoc check")
    ap.add_argument("--css", nargs="+", type=Path, default=DEFAULT_CSS)
    ap.add_argument("--table", action="store_true", help="print resolved colour tokens")
    ap.add_argument("--quiet", action="store_true", help="only print failures")
    ap.add_argument("--minimum", type=float, default=4.5, help="minimum WCAG ratio for an ad-hoc pair")
    args = ap.parse_args(argv)
    if not 1 <= args.minimum <= 21:
        ap.error("--minimum must be between 1 and 21")
    if args.colors and len(args.colors) != 2:
        ap.error("provide exactly two colours for an ad-hoc check")

    if len(args.colors) == 2:
        t = Theme([], "light", None)
        fg, bg = (t.eval(c, 0) for c in args.colors)
        if bg[3] != 1:
            print("NOT VERIFIED: background must be opaque", file=sys.stderr)
            return 2
        fg = over(fg, bg)
        ratio = wcag_ratio(fg, bg)
        print(f"WCAG {ratio:.2f}:1   APCA Lc {apca_lc(fg, bg):.1f}")
        return 0 if ratio + 1e-9 >= args.minimum else 1

    raw = "\n".join(p.read_text(encoding="utf-8") for p in args.css)
    blocks = parse_blocks(raw)
    pairs = re.findall(r"@contrast\s+([\w-]+)\s+([\w-]+)\s+([\d.]+)", raw)
    if not pairs and not args.table:
        print("NOT VERIFIED: no @contrast pairs found", file=sys.stderr)
        return 2
    enhanced_pairs = re.findall(r"@contrast-enhanced\s+([\w-]+)\s+([\w-]+)\s+([\d.]+)", raw)
    surfaces = re.findall(r"@surface\s+([\w-]+)\s+([\w-]+)\s+([\d.]+)", raw)
    brands = [None] + sum((m.split() for m in re.findall(r"@brand\s+([\w ]+)", raw)), [])
    feels = [None] + sum((m.split() for m in re.findall(r"@feel\s+([\w ]+)", raw)), [])
    seeds = sum((m.split() for m in re.findall(r"@seed\s+([#\w ]+)", raw)), [])
    combos = [(b, None) for b in brands] + [("seed", sd) for sd in seeds]

    if args.table:
        for mode in MODES:
            th = Theme(blocks, mode, None)
            print(f"\n[{mode}]")
            for k in sorted(v for v in th.vars if v.startswith("--color-")):
                try:
                    print(f"  {k:28} {fmt(th.color(k))}")
                except (KeyError, ValueError) as exc:
                    print(f"  {k:28} ? ({exc})")
        return 0

    failures, warnings, checked = 0, 0, 0
    runs = [(False, pairs)] + ([(True, enhanced_pairs)] if enhanced_pairs else [])
    for enhanced, run_pairs in runs:
        for mode in MODES:
            if enhanced and mode == "contrast":
                continue  # the high-contrast theme already exceeds 7:1 and ignores the preference
            for (brand, seed), feel in [(c, f) for c in combos for f in feels]:
                th = Theme(blocks, mode, brand, feel, seed, enhanced)
                label = mode + (f"+{brand}" if brand else "") + (f":{seed}" if seed else "") + (f"/{feel}" if feel else "")
                if enhanced:
                    label += "+AAA"
                for fg_n, bg_n, minimum in run_pairs:
                    try:
                        bg = th.color(token(bg_n))
                        if bg[3] < 1:
                            bg = over(bg, th.color("--color-bg-canvas"))
                        fg = over(th.color(token(fg_n)), bg)
                    except (KeyError, ValueError) as exc:
                        print(f"ERROR {label:16} {fg_n} on {bg_n}: {exc}")
                        failures += 1
                        continue
                    if fg[3] == 0 or (mode == "contrast" and fg_n.startswith("viz")):
                        continue
                    checked += 1
                    ratio = wcag_ratio(fg, bg)
                    ok = ratio + 1e-9 >= float(minimum)
                    if not ok:
                        failures += 1
                    if not ok or not args.quiet:
                        mark = "ok  " if ok else "FAIL"
                        print(f"{mark} {label:16} {fg_n:14} on {bg_n:16} {ratio:5.2f}:1 "
                              f"(min {minimum})  Lc {apca_lc(fg, bg):6.1f}  {fmt(fg)} / {fmt(bg)}")
                if brand is None and not enhanced:
                    for a_n, b_n, minimum in surfaces:
                        a, b = th.color(token(a_n)), th.color(token(b_n))
                        ratio = wcag_ratio(a, b)
                        if ratio < float(minimum) and mode != "contrast":
                            warnings += 1
                            print(f"warn {label:16} {a_n} vs {b_n} {ratio:.2f}:1 (advise {minimum}): "
                                  "surfaces may merge in a bright room; rely on the hairline")
    print(f"\n{checked} pairs checked, {failures} failed, {warnings} advisory warnings")
    if not checked and not failures:
        print("NOT VERIFIED: no applicable contrast pairs", file=sys.stderr)
        return 2
    return 1 if failures else 0


if __name__ == "__main__":
    sys.exit(main())
