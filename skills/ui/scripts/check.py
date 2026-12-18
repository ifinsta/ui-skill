#!/usr/bin/env python3
"""The design gate. Python 3.9+, standard library only.

Usage
  check.py                                    check the kit's CSS, the examples and the contrast contract
  check.py --css DIR --html DIR               check another project's stylesheets and pages
  check.py --brownfield --css DIR --html DIR  audit an existing project without enforcing c-/o-/u- BEM or @layer
  check.py --prefix ifinsta- --css DIR        allow a project class prefix alongside BEMIT
  check.py --css a.css --html p.html --no-contrast
  check.py --rules                            print every rule this gate enforces

Exit status 1 when any error is found. Warnings never fail the gate.

A line may opt out of a CSS rule with a trailing  /* literal: <reason> */
comment. The reason is the point: an exception nobody can explain is a bug.
"""
from __future__ import annotations

import argparse
import re
import subprocess
import sys
from html.parser import HTMLParser
from pathlib import Path

from gradient_gate import GRADIENT

HERE = Path(__file__).resolve().parent
SKILL = HERE.parent
TOKEN_FILES = {"tokens.css", "themes.css"}
FREE_FILES = {"reset.css"}  # may use !important / element resets

RULES = """
CSS
  css/bem            class selectors follow BEMIT: c-/o-/u- block, __element, --modifier;
                     state classes is-*/has-*; scoped token classes t-*/tok-* (terminal, code)
  css/no-id          no #id selectors (specificity creep)
  css/layer          every stylesheet wraps its rules in @layer
  css/color-literal  no hex/rgb/hsl/oklch/named colours outside tokens.css and themes.css
  css/no-gradient   no gradients anywhere: backgrounds, masks, paint, charts or decorative effects
  css/radius         border-radius uses var(--radius-*), 0, 50% or inherit
  css/shadow         no blurred box-shadow except var(--shadow-overlay) and var(--focus-halo)
  css/z-index        z-index uses var(--z-*) or -1/0/1
  css/outline-none   never remove focus outlines
  css/min-text       no text smaller than 12 px / 0.75rem (meaningful text is never fine print)
  css/outline-offset focus rings hug the element: no positive outline-offset (0 or an inset negative only)
  css/important      no !important outside reset/utilities
  css/physical       logical properties only (margin-inline, inset-inline-start, text-align: start)
  css/third-party    no url()/@import pointing at another origin
  css/transition-all no `transition: all`
  css/depth          selectors have at most 4 compound parts
HTML
  html/doc           <html lang>, <meta charset>, <meta viewport>, <title>
  html/third-party   no scripts, styles, images, fonts or frames from another origin
  html/csp           no inline styles, executable scripts, event handlers or javascript URLs
  html/alt           every <img> has alt; meaningful <svg> has role="img" and a name
  html/name          every button, link and form control has an accessible name
  html/tabindex      no positive tabindex
  html/skip          a skip link to #main and an element with id="main"
  html/headings      exactly one <h1>, no skipped heading levels
  html/ids           ids are unique; aria-*/for/commandfor/href="#..." references resolve
  html/contract      every class used in a page is defined in the CSS
  html/primary-cta   at most one visible .c-button--primary per app shell or section (warning)
CONTRAST
  contrast           every @contrast pair passes in every theme x brand (scripts/contrast.py)
"""

BEM = re.compile(r"^(?:[cou]-[a-z0-9]+(?:-[a-z0-9]+)*(?:__[a-z0-9]+(?:-[a-z0-9]+)*)?(?:--[a-z0-9]+(?:-[a-z0-9]+)*)?"
                 r"|(?:is|has)-[a-z0-9]+(?:-[a-z0-9]+)*|(?:t|tok)-[a-z0-9]+)$")
COLOR_LITERAL = re.compile(r"(#[0-9a-fA-F]{3,8}\b|\brgba?\(|\bhsla?\(|\boklch\(|\boklab\(|\blab\(|\blch\(|"
                           r"(?<![\w-])(?:white|black|red|green|blue|gray|grey|orange|yellow|purple|pink|rebeccapurple)(?![\w-]))")
PHYSICAL = re.compile(r"(?<![\w-])(margin-left|margin-right|padding-left|padding-right|border-left|border-right|"
                      r"left|right|text-align:\s*(?:left|right)|float:\s*(?:left|right))\s*:?", re.I)
SYSTEM_COLORS = {"canvas", "canvastext", "highlight", "highlighttext", "buttontext", "buttonface", "linktext",
                 "graytext", "field", "fieldtext", "mark", "marktext", "accentcolor", "accentcolortext"}


class Report:
    def __init__(self):
        self.errors, self.warnings = 0, 0

    def error(self, where, rule, msg):
        self.errors += 1
        print(f"ERROR {where}  [{rule}] {msg}")

    def warn(self, where, rule, msg):
        self.warnings += 1
        print(f"warn  {where}  [{rule}] {msg}")


# =========================================================================== CSS
def css_files(paths):
    out = []
    for p in paths:
        p = Path(p)
        out += sorted(p.rglob("*.css")) if p.is_dir() else [p]
    return [f for f in out if "dist" not in f.parts]


def strip_comments_keep_lines(text):
    return re.sub(r"/\*.*?\*/", lambda m: "\n" * m.group(0).count("\n") + (" LITERAL " if "literal:" in m.group(0) else ""), text, flags=re.S)


def class_allowed(cls: str, prefixes: tuple[str, ...] = ()) -> bool:
    if BEM.match(cls):
        return True
    return any(cls.startswith(p) and len(cls) > len(p) for p in prefixes)


def unlayered_selectors(source):
    # Bounded structural check; not a general CSS parser.
    tokens = re.finditer(r"""(?:"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*')|[{};]""", source)
    stack = []
    start = 0
    for match in tokens:
        token = match.group()
        if token not in ("{", "}", ";"):
            continue
        prelude = source[start:match.start()].strip()
        if token == "{":
            layer = bool(re.match(r"@layer(?:\s|$)", prelude))
            inside_layer = layer or any(stack)
            if prelude and not prelude.startswith("@") and not inside_layer:
                yield source.count("\n", 0, match.start()) + 1
            stack.append(inside_layer)
        elif token == "}" and stack:
            stack.pop()
        start = match.end()


def check_css(files, rep: Report, *, brownfield: bool = False, prefixes: tuple[str, ...] = ()):
    classes = set()
    for f in files:
        raw = f.read_text(encoding="utf-8")
        name = f.name
        text = strip_comments_keep_lines(raw)
        for match in GRADIENT.finditer(text):
            line = text.count("\n", 0, match.start()) + 1
            rep.error(f"{f}:{line}", "css/no-gradient",
                      "gradients are prohibited; use solid tokens, photography or flat vector geometry")
        is_entry = "@import" in text and "{" not in text.split("@import")[0] and text.count("{") == 0
        if not brownfield and not is_entry and "@layer" not in text:
            rep.error(f, "css/layer", "rules are not inside an @layer block")
        elif not brownfield and not is_entry:
            for line in unlayered_selectors(text):
                rep.error(f"{f}:{line}", "css/layer", "selector outside an @layer block")
        lines = text.split("\n")
        in_forced = 0
        depth = 0
        for no, line in enumerate(lines, 1):
            where = f"{f}:{no}"
            literal = "LITERAL" in line
            code = line.replace("LITERAL", "")
            if "forced-colors" in code:
                in_forced = depth + 1
            depth += code.count("{") - code.count("}")
            if in_forced and depth < in_forced:
                in_forced = 0

            # selectors: the text before each "{" on this line
            preludes = [part for seg in code.split("}") for part in seg.split("{")[:-1]]
            for selector in preludes:
                if selector.strip().startswith("@"):
                    continue
                if ":" in selector and re.search(r"^\s*[-\w]+\s*:", selector) and not re.search(r"[.#\[]|::?[a-z-]+\(", selector):
                    selector = ""
                for cls in re.findall(r"\.(-?[_a-zA-Z][\w-]*)", re.sub(r"\[[^\]]*\]|url\([^)]*\)|\d+\.\d+", "", selector)):
                    classes.add(cls)
                    if not brownfield and not class_allowed(cls, prefixes):
                        rep.error(where, "css/bem", f".{cls} is not a BEM name (c-block__element--modifier)")
                if not brownfield and re.search(r"(?<![\w\"'=&-])#[a-zA-Z][\w-]*", re.sub(r"\[[^\]]*\]", "", selector)) and name not in TOKEN_FILES:
                    rep.error(where, "css/no-id", f"id selector in `{selector.strip()}`")
                for part in selector.split(","):
                    compounds = [c for c in re.split(r"\s+|>|\+|~", part.strip()) if c]
                    if len(compounds) > 4:
                        rep.warn(where, "css/depth", f"`{part.strip()}` has {len(compounds)} parts")

            decl = ";".join(seg.split("{")[-1] for seg in code.split("}"))
            if not brownfield and name not in TOKEN_FILES and not literal:
                for m in COLOR_LITERAL.finditer(re.sub(r"var\([^)]*\)|url\([^)]*\)|\"[^\"]*\"|'[^']*'", "", decl)):
                    if in_forced and m.group(0).lower() in SYSTEM_COLORS:
                        continue
                    if re.search(r"^\s*--", decl) and name in TOKEN_FILES:
                        continue
                    rep.error(where, "css/color-literal", f"literal colour `{m.group(0)}`; use a --color-* token")
            m = re.search(r"border(?:-[a-z-]+)?-radius\s*:\s*([^;]+)", decl)
            if not brownfield and m and not literal and name not in TOKEN_FILES:
                val = m.group(1).strip()
                parts = [p for p in re.split(r"\s+(?![^(]*\))", val) if p]
                if not all(p.startswith("var(--radius") or p in ("0", "50%", "inherit", "100%", "calc(var(--radius-lg)", "!important") for p in parts):
                    rep.error(where, "css/radius", f"radius `{val}`; use var(--radius-*)")
            m = re.search(r"box-shadow\s*:\s*([^;]+)", decl)
            if not brownfield and m and not literal:
                val = m.group(1).strip()
                for shadow in re.split(r",(?![^(]*\))", val):
                    s = shadow.strip()
                    if s in ("none",) or s.startswith("var(--shadow-overlay") or s.startswith("var(--focus-halo") or s.startswith("var(--"):
                        continue
                    lengths = re.findall(r"(?<![\w(-])(-?\d*\.?\d+)(px|rem|em)?\b", re.sub(r"var\([^)]*\)|color-mix\([^)]*\)", "", s))
                    blur = lengths[2][0] if len(lengths) >= 3 else "0"
                    if float(blur) != 0:
                        rep.error(where, "css/shadow", f"blurred shadow `{s}`; in-flow surfaces are flat (use a hairline)")
            m = re.search(r"z-index\s*:\s*([^;]+)", decl)
            if not brownfield and m and not literal:
                v = m.group(1).strip()
                if not (v.startswith("var(--z-") or v in ("-1", "0", "1", "auto")):
                    rep.error(where, "css/z-index", f"z-index `{v}`; use var(--z-*)")
            if re.search(r"outline\s*:\s*(none|0)\b", decl) and not literal:
                rep.error(where, "css/outline-none", "focus outline removed; keep :focus-visible visible")
            for m in re.finditer(r"outline-offset\s*:\s*([^;]+)", decl):
                v = m.group(1).strip()
                if not literal and not (v == "0" or v.startswith("-") or v.startswith("var(--focus-offset")):
                    rep.error(where, "css/outline-offset", f"outline-offset `{v}`; focus rings hug the element (use 0 or an inset negative)")
            for m in re.finditer(r"(?:^|[;\s])(font-size|--text-[\w-]+)\s*:\s*([\d.]+)(px|rem)\b", decl):
                px = float(m.group(2)) * (16 if m.group(3) == "rem" else 1)
                if not literal and px < 12 - 1e-6:
                    rep.error(where, "css/min-text", f"{m.group(1)}: {m.group(2)}{m.group(3)} is under 12 px; meaningful text is never smaller than 0.75rem")
            if not brownfield and "!important" in decl and not literal and name not in FREE_FILES and "utilities" not in name:
                rep.error(where, "css/important", "!important outside reset/utilities")
            if not brownfield and not literal:
                for m in PHYSICAL.finditer(decl):
                    prop = m.group(1).lower()
                    if prop in ("left", "right") and not re.search(rf"(?<![\w-]){prop}\s*:", decl):
                        continue
                    if re.search(r"(?:at|to)\s+(?:left|right)|right\s+\d|left\s+\d|\bcenter\b", decl) and prop in ("left", "right"):
                        continue
                    rep.error(where, "css/physical", f"`{prop}`; use the logical property")
            if re.search(r"url\(\s*['\"]?(?:https?:)?//", decl) or re.search(r"@import\s+(?:url\()?\s*['\"]?(?:https?:)?//", code):
                rep.error(where, "css/third-party", "resource from another origin; self-host it")
            if re.search(r"transition\s*:\s*all\b", decl):
                rep.error(where, "css/transition-all", "`transition: all`; list the properties")
        # Multi-line selector lists: collect every class from every prelude.
        for prelude in re.findall(r"([^{};]+)\{", text):
            if prelude.strip().startswith("@"):
                continue
            for cls in re.findall(r"\.(-?[_a-zA-Z][\w-]*)", re.sub(r"\[[^\]]*\]|url\([^)]*\)|\d*\.\d+", "", prelude)):
                if not brownfield and cls not in classes and not class_allowed(cls, prefixes):
                    rep.error(f, "css/bem", f".{cls} is not a BEM name")
                classes.add(cls)
    return classes


# =========================================================================== HTML
VOID = {"area", "base", "br", "col", "embed", "hr", "img", "input", "link", "meta", "source", "track", "wbr"}


class Page(HTMLParser):
    def __init__(self):
        super().__init__(convert_charrefs=True)
        self.stack = []        # (tag, attrs, text-parts)
        self.elements = []     # (tag, attrs, text, line, ancestors)
        self.ids = {}
        self.refs = []
        self.classes = set()
        self.headings = []
        self.labels_for = set()
        self.in_script = False
        self.script_body = ""
        self.style_blocks = 0
        self.inline_scripts = []

    def handle_starttag(self, tag, attrs):
        a = {k: (v if v is not None else "") for k, v in attrs}
        line = self.getpos()[0]
        if "id" in a:
            self.ids.setdefault(a["id"], []).append(line)
        for c in a.get("class", "").split():
            self.classes.add((c, line))
        for k in ("aria-controls", "aria-labelledby", "aria-describedby", "for", "commandfor", "aria-owns"):
            if a.get(k):
                for ref in a[k].split():
                    self.refs.append((k, ref, line))
        if tag == "a" and a.get("href", "").startswith("#") and len(a["href"]) > 1:
            self.refs.append(("href", a["href"][1:], line))
        if tag == "label" and a.get("for"):
            self.labels_for.add(a["for"])
        if tag in ("h1", "h2", "h3", "h4", "h5", "h6"):
            self.headings.append((int(tag[1]), line))
        if tag == "style":
            self.style_blocks += 1
        if tag == "script":
            self.in_script = True
            self.script_body = ""
            self.script_attrs = a
        entry = [tag, a, [], line, [s[0] for s in self.stack], [s[1] for s in self.stack]]
        if tag not in VOID:
            self.stack.append(entry)
        self.elements.append(entry)

    def handle_startendtag(self, tag, attrs):
        self.handle_starttag(tag, attrs)
        if tag not in VOID and self.stack and self.stack[-1][0] == tag:
            self.stack.pop()

    def handle_endtag(self, tag):
        if tag == "script":
            self.in_script = False
            if self.script_body.strip() and "src" not in self.script_attrs and self.script_attrs.get("type") not in ("application/ld+json", "importmap"):
                self.inline_scripts.append(self.getpos()[0])
        for i in range(len(self.stack) - 1, -1, -1):
            if self.stack[i][0] == tag:
                done = self.stack[i:]
                self.stack = self.stack[:i]
                text = " ".join(" ".join(e[2]) for e in done if e[1].get("aria-hidden") != "true" and "hidden" not in e[1])
                if i > 0 or self.stack:
                    pass
                if self.stack:
                    self.stack[-1][2].append(text)
                break

    def handle_data(self, data):
        if self.in_script:
            self.script_body += data
            return
        if self.stack:
            self.stack[-1][2].append(data)


def text_of(entry):
    return " ".join(entry[2]).strip()


def has_name(entry):
    tag, a = entry[0], entry[1]
    if a.get("aria-label", "").strip() or a.get("aria-labelledby") or a.get("title", "").strip():
        return True
    if text_of(entry):
        return True
    if tag == "input" and a.get("type") in ("submit", "button", "reset") and a.get("value"):
        return True
    return False


def check_html(files, css_classes, rep: Report, *, brownfield: bool = False):
    for f in files:
        html = f.read_text(encoding="utf-8")
        p = Page()
        p.feed(html)
        p.close()
        els = p.elements
        tags = [e[0] for e in els]
        html_el = next((e for e in els if e[0] == "html"), None)
        if not html_el or not html_el[1].get("lang"):
            rep.error(f, "html/doc", "<html> has no lang")
        if not any(e[0] == "meta" and "charset" in e[1] for e in els):
            rep.error(f, "html/doc", "no <meta charset>")
        if not any(e[0] == "meta" and e[1].get("name") == "viewport" for e in els):
            rep.error(f, "html/doc", "no <meta name=viewport>")
        if "title" not in tags:
            rep.error(f, "html/doc", "no <title>")
        if p.style_blocks:
            rep.error(f, "html/csp", "<style> block; move rules to a stylesheet")
        for line in p.inline_scripts:
            rep.error(f"{f}:{line}", "html/csp", "inline <script> body; load a same-origin file")

        by_id = {e[1]["id"]: e for e in els if "id" in e[1]}
        def named(e):
            a = e[1]
            if a.get("aria-labelledby"):
                return any(text_of(by_id[ref]) or by_id[ref][1].get("aria-label", "").strip()
                           for ref in a["aria-labelledby"].split() if ref in by_id)
            return has_name(e)

        def external(value):
            # URL schemes are case insensitive; strip browser-ignored controls.
            return bool(re.match(r"^(?:https?:)?//", re.sub(r"[\x00-\x20]", "", value), re.I))

        shell_primaries = []
        for e in els:
            tag, a, _, line, anc, anc_attrs = e[0], e[1], e[2], e[3], e[4], e[5]
            where = f"{f}:{line}"
            cls_tokens = set(a.get("class", "").split())
            if "c-button--primary" in cls_tokens and "dialog" not in anc and "hidden" not in a:
                anc_classes = [set(aa.get("class", "").split()) for aa in anc_attrs]
                in_demo = any("c-demo-section" in cs or "c-theme-tile" in cs for cs in anc_classes)
                in_shell_main = any("c-shell__main" in cs for cs in anc_classes)
                if in_shell_main and not in_demo:
                    shell_primaries.append(line)
            for attr, value in a.items():
                if attr.startswith("on") and len(attr) > 2:
                    rep.error(where, "html/csp", f"inline event handler {attr}; use an external script")
                if attr in ("href", "src", "action", "formaction", "xlink:href") and re.match(
                    r"^javascript:", re.sub(r"[\x00-\x20]", "", value), re.I
                ):
                    rep.error(where, "html/csp", f"javascript URL in {attr}")
            if tag == "iframe" and "srcdoc" in a:
                rep.error(where, "html/csp", "iframe srcdoc embeds a document; use a reviewed same-origin source")
            if any(external(a.get(k, "")) for k in ("action", "formaction")):
                rep.error(where, "html/third-party", "external form destination")
            if "style" in a:
                rep.error(where, "html/csp", f"style=\"\" on <{tag}>; use a class")
            for attr in ("src", "href", "srcset", "poster", "data"):
                v = a.get(attr, "")
                remote = external(v) or (attr == "srcset" and bool(re.search(r"(?:^|,)[\s]*(?:https?:)?//", v, re.I)))
                if remote and not (tag == "a" or (tag == "link" and a.get("rel") in ("canonical", "alternate"))):
                    rep.error(where, "html/third-party", f"<{tag} {attr}=\"{v}\"> loads from another origin")
            if tag == "img" and "alt" not in a:
                rep.error(where, "html/alt", "<img> without alt (use alt=\"\" for decoration)")
            if tag == "svg" and "svg" not in anc:
                hidden = a.get("aria-hidden") == "true"
                if not hidden and a.get("role") != "img":
                    rep.error(where, "html/alt", "<svg> is neither aria-hidden nor role=\"img\"")
                elif a.get("role") == "img" and not (a.get("aria-label") or a.get("aria-labelledby")):
                    rep.warn(where, "html/alt", "role=\"img\" svg: prefer aria-labelledby pointing at its <title>")
            if tag in ("button", "a") and not named(e):
                if tag == "a" and "href" not in a:
                    continue
                rep.error(where, "html/name", f"<{tag}> has no accessible name (text or aria-label)")
            if tag == "input" and a.get("type") in ("button", "image") and not (named(e) or a.get("alt", "").strip()):
                rep.error(where, "html/name", "input button has no accessible name")
            if tag in ("input", "select", "textarea") and a.get("type") not in ("hidden", "submit", "button", "reset", "image"):
                explicit = any(label[0] == "label" and a.get("id") and label[1].get("for") == a.get("id") and text_of(label) for label in els)
                labelled = explicit or "label" in anc or named(e)
                if not labelled:
                    rep.error(where, "html/name", f"<{tag} name={a.get('name', '?')}> has no label")
            ti = a.get("tabindex")
            if ti and ti.lstrip("-").isdigit() and int(ti) > 0:
                rep.error(where, "html/tabindex", f"tabindex=\"{ti}\" breaks the reading order")

        if len(shell_primaries) > 1:
            rep.warn(f"{f}:{shell_primaries[1]}", "html/primary-cta",
                     f"{len(shell_primaries)} visible .c-button--primary elements in .c-shell__main (lines {shell_primaries}); keep one primary action per view")

        has_skip = any(e[0] == "a" and e[1].get("href") == "#main" for e in els)
        if not has_skip:
            rep.error(f, "html/skip", "no skip link to #main")
        if "main" not in p.ids:
            rep.error(f, "html/skip", "no element with id=\"main\"")

        h1s = [l for lv, l in p.headings if lv == 1]
        if len(h1s) != 1:
            rep.error(f, "html/headings", f"{len(h1s)} <h1> elements (want exactly one)")
        prev = 0
        for lv, line in p.headings:
            if prev and lv > prev + 1:
                rep.warn(f"{f}:{line}", "html/headings", f"heading jumps from h{prev} to h{lv}")
            prev = lv

        for i, lines in p.ids.items():
            if len(lines) > 1:
                rep.error(f"{f}:{lines[1]}", "html/ids", f"id \"{i}\" is used {len(lines)} times")
        for kind, ref, line in p.refs:
            if ref not in p.ids:
                rep.error(f"{f}:{line}", "html/ids", f"{kind}=\"{ref}\" points at no element")

        if not brownfield and css_classes is not None:
            missing = {}
            for c, line in p.classes:
                if c not in css_classes and not c.startswith("js-"):
                    missing.setdefault(c, line)
            for c, line in sorted(missing.items(), key=lambda x: x[1]):
                rep.error(f"{f}:{line}", "html/contract", f"class \"{c}\" is not defined in the CSS")


def main(argv=None) -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--css", nargs="*", default=[SKILL / "assets/css", SKILL / "examples"])
    ap.add_argument("--html", nargs="*", default=[SKILL / "examples"])
    ap.add_argument("--brownfield", action="store_true",
                    help="audit an existing project without enforcing kit BEM prefixes, @layer, or class contract")
    ap.add_argument("--prefix", action="append", default=[],
                    help="allow an additional class prefix (e.g. --prefix ifinsta-) in css/bem")
    ap.add_argument("--no-contrast", action="store_true")
    ap.add_argument("--rules", action="store_true")
    args = ap.parse_args(argv)
    if args.rules:
        print(RULES)
        return 0
    rep = Report()
    files = css_files(args.css)
    prefixes = tuple(args.prefix)
    classes = check_css(files, rep, brownfield=args.brownfield, prefixes=prefixes) if files else None
    pages = []
    for h in args.html:
        h = Path(h)
        pages += sorted(h.rglob("*.html")) if h.is_dir() else [h]
    check_html(pages, classes, rep, brownfield=args.brownfield)
    status = 0
    if not args.no_contrast:
        token_files = [f for f in files if f.name in TOKEN_FILES]
        if token_files:
            cmd = [sys.executable, str(HERE / "contrast.py"), "--quiet", "--css", *map(str, token_files)]
            res = subprocess.run(cmd, capture_output=True, text=True)
            print(res.stdout.strip())
            status = res.returncode
            if res.stderr:
                print(res.stderr.strip(), file=sys.stderr)
        else:
            print("NOT VERIFIED: no recognized contrast token files; provide tokens.css/themes.css or explicitly use --no-contrast", file=sys.stderr)
            status = 2
    if not files and not pages:
        print("NOT VERIFIED: no CSS or HTML files found", file=sys.stderr)
        status = 2
    print(f"\ncss files: {len(files)}  pages: {len(pages)}  errors: {rep.errors}  warnings: {rep.warnings}")
    return 1 if rep.errors else status


if __name__ == "__main__":
    sys.exit(main())
